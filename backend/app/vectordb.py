"""ChromaDB 로컬 VectorDB.

컬렉션 두 개:
- work_docs:    작품 장면·줄거리·상징 설명을 문단 단위로 (자유 모드 작품의 줄거리도 여기에 저장)
- critic_notes: knowledge/critics/*.md 의 개념 요약을 '##' 섹션 단위로

임베딩은 한국어 전용 sentence-transformers 모델(기본 jhgan/ko-sroberta-multitask).
불러오지 못하면 Chroma 기본 임베딩으로 대체하고 그 사실을 embedding_info()에 남긴다.
mock 모드에서는 이 모듈을 import 하지 않는다 (torch 로딩 없이 바로 동작하도록).
"""
from __future__ import annotations

import hashlib
import logging
import re
import threading

import chromadb
from chromadb.utils import embedding_functions

from .config import CHROMA_DIR, KNOWLEDGE_DIR, get_settings
from .data import CRITIC_ORDER, preset_works

log = logging.getLogger("rescene.vectordb")

_client = None
_ef = None
_ef_info: dict = {}
_lock = threading.Lock()


def _embedding_function():
    global _ef, _ef_info
    if _ef is not None:
        return _ef
    model = get_settings().embedding_model
    try:
        _ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name=model)
        _ef(["임베딩 모델 확인"])  # 실제로 로드되는지 확인
        _ef_info = {"model": model, "fallback": False}
    except Exception as e:  # 모델 다운로드 실패, torch 없음 등
        log.warning("임베딩 모델 %s 로드 실패 → Chroma 기본 임베딩 사용: %s", model, e)
        _ef = embedding_functions.DefaultEmbeddingFunction()
        _ef_info = {"model": "chroma-default (all-MiniLM-L6-v2)", "fallback": True, "error": str(e)[:200]}
    return _ef


def embedding_info() -> dict:
    _embedding_function()
    return dict(_ef_info)


def _collection(base: str):
    """임베딩 모델이 바뀌면 다른 컬렉션을 쓰도록 이름에 모델 해시를 붙인다."""
    global _client
    with _lock:
        if _client is None:
            CHROMA_DIR.mkdir(parents=True, exist_ok=True)
            _client = chromadb.PersistentClient(path=str(CHROMA_DIR))
        ef = _embedding_function()
        tag = hashlib.sha1(_ef_info["model"].encode()).hexdigest()[:8]
        return _client.get_or_create_collection(
            name=f"{base}_{tag}", embedding_function=ef, metadata={"hnsw:space": "cosine"}
        )


def work_docs():
    return _collection("work_docs")


def critic_notes():
    return _collection("critic_notes")


# ---------- 문단 만들기 ----------

def scene_paragraphs(work: dict) -> list[tuple[str, str, dict]]:
    """(id, text, metadata) 목록. 대체 결말(AI 결과물)은 넣지 않고 원작 정보만 넣는다."""
    wid = work["id"]
    head = f"《{work['title']}》"
    out: list[tuple[str, str, dict]] = []
    overview = " ".join(
        x for x in [
            f"{head} ({work.get('originalTitle', '')}, {work.get('year', '')}, {work.get('medium', '')}).",
            work.get("tagline", ""),
        ] if x
    )
    out.append((f"{wid}:overview", overview, {"work_id": wid, "scene_id": "", "kind": "overview"}))

    for s in work["scenes"]:
        sid = s["id"]
        meta = lambda kind: {"work_id": wid, "scene_id": sid, "kind": kind}  # noqa: E731
        where = f"{head} 「{s['title']}」({s.get('episodeOrTime', '')})"
        out.append((f"{sid}:summary", f"{where} 사건 요약: {s['summary']}", meta("summary")))
        if s.get("symbolism"):
            out.append((f"{sid}:symbolism", f"{where} 연출과 상징: {s['symbolism']}", meta("symbolism")))
        c = s.get("causality") or {}
        if c:
            out.append((
                f"{sid}:causality",
                f"{where} 원작 인과관계 — 발단: {c.get('cause', '')} / 원작의 선택: {c.get('originalChoice', '')} / 귀결: {c.get('consequence', '')}",
                meta("causality"),
            ))
        for i, beat in enumerate(s.get("originalTimeline", []), 1):
            out.append((
                f"{sid}:canon-{i}",
                f"{where} 원작 전개 {beat['phase']} — {beat['title']}: {beat['detail']}",
                meta("canon"),
            ))
        fates = s.get("originalFates", [])
        if fates:
            text = "; ".join(f"{f['name']}: {f['fate']}" for f in fates)
            out.append((f"{sid}:fates", f"{where} 원작 등장인물의 운명 — {text}", meta("fates")))
    return out


def critic_paragraphs(critic_id: str) -> list[tuple[str, str, dict]]:
    path = KNOWLEDGE_DIR / "critics" / f"{critic_id}.md"
    text = path.read_text(encoding="utf-8")
    sections = re.split(r"^## ", text, flags=re.M)[1:]
    out = []
    for i, sec in enumerate(sections, 1):
        title, _, body = sec.partition("\n")
        body = " ".join(body.split())
        out.append((f"{critic_id}:{i:02d}", f"[{title.strip()}] {body}", {"critic": critic_id, "title": title.strip()}))
    return out


# ---------- 적재 ----------

def upsert(collection, rows: list[tuple[str, str, dict]]) -> None:
    if not rows:
        return
    ids, docs, metas = zip(*rows)
    collection.upsert(ids=list(ids), documents=list(docs), metadatas=list(metas))


def ingest(force: bool = False) -> dict:
    """작품 문단과 평론가 요약을 적재한다. 이미 있으면 건너뛴다 (force=True 면 다시)."""
    wd, cn = work_docs(), critic_notes()
    stats = {}
    if force or wd.count() == 0:
        rows = [r for w in preset_works() for r in scene_paragraphs(w)]
        upsert(wd, rows)
        stats["work_docs"] = len(rows)
    if force or cn.count() == 0:
        rows = [r for c in CRITIC_ORDER for r in critic_paragraphs(c)]
        upsert(cn, rows)
        stats["critic_notes"] = len(rows)
    stats["totals"] = {"work_docs": wd.count(), "critic_notes": cn.count()}
    stats["embedding"] = embedding_info()
    return stats


# ---------- 검색 ----------

def _query(collection, query: str, k: int, where: dict | None) -> list[dict]:
    res = collection.query(query_texts=[query], n_results=k, where=where)
    hits = []
    for i, doc_id in enumerate(res["ids"][0]):
        hits.append({
            "id": doc_id,
            "text": res["documents"][0][i],
            "score": round(1 - float(res["distances"][0][i]), 3),
        })
    return hits


def search_scene_docs(work_id: str, query: str, k: int = 5) -> list[dict]:
    return _query(work_docs(), query, k, {"work_id": work_id})


def search_critic_notes(critic_id: str, query: str, k: int = 3) -> list[dict]:
    return _query(critic_notes(), query, k, {"critic": critic_id})


def get_docs(ids: list[str]) -> dict[str, str]:
    if not ids:
        return {}
    res = work_docs().get(ids=ids)
    return dict(zip(res["ids"], res["documents"]))
