"""자유 모드: 목록에 없는 작품을 위키백과(+TMDB)에서 찾아 분기 장면 3개를 제안한다.

장면 Agent가 직접 검색·열람하고 정보가 충분한지 스스로 판단한다.
- 충분: 가져온 원문 문단과 제안한 장면을 VectorDB에 저장하고 작품 객체를 반환
- 부족: report_insufficient 로 이유를 남기고 "정보가 부족해요" 반환
"""
from __future__ import annotations

import asyncio
import hashlib
import re

import httpx

from .. import vectordb
from ..config import get_settings
from ..data import RADAR_KEYS, save_free_work
from ..llm import AgentError, AgentLog, run_agent, tool

UA = {"User-Agent": "ReScene-prototype/0.1 (educational demo; httpx)"}
MIN_SOURCE_CHARS = 400  # 가져온 원문이 이보다 짧으면 Agent 판단과 상관없이 부족으로 처리
PARA_CHARS = 450


def _chunk(text: str, size: int = PARA_CHARS) -> list[str]:
    paras = [p.strip() for p in re.split(r"\n\s*\n|\n(?===)", text) if p.strip()]
    out: list[str] = []
    for p in paras:
        if p.startswith("=="):
            continue
        while len(p) > size:
            cut = p.rfind(". ", 0, size)
            cut = cut + 1 if cut > size // 2 else size
            out.append(p[:cut].strip())
            p = p[cut:].strip()
        if len(p) > 30:
            out.append(p)
    return out


def _plot_section(extract: str) -> str:
    """'== 줄거리 ==' 같은 섹션이 있으면 그 부분만, 없으면 앞부분."""
    m = re.search(r"^==+\s*(줄거리|개요|시놉시스|내용|Plot|Synopsis)\s*==+\s*$", extract, flags=re.M)
    if m:
        rest = extract[m.end():]
        nxt = re.search(r"^==(?!=)[^=].*==\s*$", rest, flags=re.M)
        lead = extract[: extract.find("==")] if "==" in extract else ""
        return (lead + "\n\n" + (rest[: nxt.start()] if nxt else rest)).strip()
    return extract[:6000]


_scene_schema = {
    "type": "object",
    "properties": {
        "episodeOrTime": {"type": "string", "description": "회차·막·시점 (예: 3화, 후반부)"},
        "title": {"type": "string"},
        "summary": {"type": "string", "description": "2~3문장 장면 설명 (대사 인용 금지)"},
        "symbolism": {"type": "string", "description": "연출·상징의 의미 1~2문장"},
        "cause": {"type": "string"},
        "originalChoice": {"type": "string"},
        "consequence": {"type": "string"},
        "originalRadar": {
            "type": "object",
            "properties": {k: {"type": "integer"} for k in RADAR_KEYS},
            "required": RADAR_KEYS,
            "additionalProperties": False,
        },
        "originalTimeline": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"title": {"type": "string"}, "detail": {"type": "string"}},
                "required": ["title", "detail"],
                "additionalProperties": False,
            },
            "description": "이 장면 이후 원작 전개 3단계(즉각적 여파·중기 전개·최종 귀결)",
        },
        "originalFates": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"name": {"type": "string"}, "fate": {"type": "string"}},
                "required": ["name", "fate"],
                "additionalProperties": False,
            },
        },
        "alternatives": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "label": {"type": "string", "description": "'~했다면?' 형태의 질문"},
                    "shortTag": {"type": "string"},
                    "hypothesis": {"type": "string"},
                },
                "required": ["label", "shortTag", "hypothesis"],
                "additionalProperties": False,
            },
            "description": "대체 선택지 2~3개",
        },
        "evidence_ids": {"type": "array", "items": {"type": "string"}},
    },
    "required": [
        "episodeOrTime", "title", "summary", "symbolism", "cause", "originalChoice", "consequence",
        "originalRadar", "originalTimeline", "originalFates", "alternatives", "evidence_ids",
    ],
    "additionalProperties": False,
}

SUBMIT_WORK = tool(
    "submit_work",
    "정보가 충분할 때 작품 정보와 분기 장면 3개를 제출한다.",
    {
        "title": {"type": "string", "description": "한국어 제목"},
        "originalTitle": {"type": "string"},
        "year": {"type": "string"},
        "medium": {"type": "string", "description": "예: 영화 · SF 스릴러, 웹툰 · 판타지"},
        "creator": {"type": "string", "description": "감독·작가 (근거에 없으면 빈 문자열)"},
        "tagline": {"type": "string", "description": "작품의 주제를 담은 한 줄"},
        "scenes": {"type": "array", "items": _scene_schema, "description": "분기 장면 정확히 3개, 작품 순서대로"},
    },
)
REPORT_INSUFFICIENT = tool(
    "report_insufficient",
    "찾은 정보만으로는 근거 있는 분기 장면 3개를 만들 수 없을 때 호출한다.",
    {"reason": {"type": "string"}},
)

SYSTEM = """당신은 Re:Scene의 '장면 Agent'(자유 모드)입니다. 사용자가 입력한 작품(영화·드라마·애니·소설·웹툰)을 찾아, 분기점이 될 명장면 3개를 제안합니다.

절차:
1. search_wikipedia로 작품 문서를 찾고 get_wikipedia_page로 줄거리를 읽습니다. (영화·드라마·애니면 search_tmdb도 쓸 수 있으면 씁니다)
2. 정보가 충분한지 스스로 판단합니다. 충분하다는 것은: 작품이 맞게 특정되었고, 주요 인물과 사건의 흐름이 근거 문단에 있어서 분기 장면 3개와 각 장면의 원작 전개를 근거만으로 쓸 수 있다는 뜻입니다.
3. 충분하면 submit_work, 부족하면 report_insufficient를 호출합니다.

규칙:
- 장면 설명·원작 전개·인물 운명은 근거 문단에 있는 내용만 씁니다. 지어내지 마세요.
- 작품 대사를 옮기지 말고 장면 설명으로 씁니다.
- 각 장면의 evidence_ids에는 근거로 쓴 문단 id를 넣습니다.
- originalRadar는 원작 결말 분위기 0~100: hope(희망↔절망), order(질서↔혼돈), salvation(개인의 구원↔체제의 붕괴), idealism(이상주의↔현실주의), agency(자유의지↔숙명론).
- 같은 이름의 다른 작품과 헷갈리지 않게 연도·매체를 확인하세요."""


class _Sources:
    def __init__(self, work_key: str):
        self.work_key = work_key
        self.paras: dict[str, str] = {}
        self.links: list[dict] = []
        self.n = 0

    def add(self, label: str, url: str, text: str) -> list[dict]:
        self.links.append({"label": label, "url": url})
        out = []
        for p in _chunk(text):
            self.n += 1
            pid = f"{self.work_key}:src-{self.n:02d}"
            self.paras[pid] = f"[{label}] {p}"
            out.append({"id": pid, "text": p})
        return out


async def search_work_live(query: str, alog: AgentLog) -> dict:
    s = get_settings()
    work_id = "free-" + hashlib.sha1(query.strip().lower().encode()).hexdigest()[:10]
    src = _Sources(work_id)
    http = httpx.AsyncClient(timeout=15, headers=UA)

    async def search_wikipedia(args: dict):
        lang = args.get("lang") or "ko"
        r = await http.get(f"https://{lang}.wikipedia.org/w/api.php", params={
            "action": "query", "list": "search", "srsearch": args["query"], "srlimit": 5, "format": "json",
        })
        r.raise_for_status()
        hits = r.json().get("query", {}).get("search", [])
        alog.step("장면 Agent", "search_wikipedia", f"{lang}: “{args['query']}” → {len(hits)}건")
        return [{"title": h["title"], "snippet": re.sub(r"<[^>]+>", "", h.get("snippet", ""))} for h in hits]

    async def get_wikipedia_page(args: dict):
        lang = args.get("lang") or "ko"
        r = await http.get(f"https://{lang}.wikipedia.org/w/api.php", params={
            "action": "query", "prop": "extracts", "explaintext": 1, "exsectionformat": "wiki",
            "redirects": 1, "titles": args["title"], "format": "json",
        })
        r.raise_for_status()
        pages = r.json().get("query", {}).get("pages", {})
        page = next(iter(pages.values()), {})
        extract = page.get("extract") or ""
        if not extract:
            return "문서를 찾지 못했습니다."
        title = page.get("title", args["title"])
        paras = src.add(f"위키백과({lang}) {title}", f"https://{lang}.wikipedia.org/wiki/{title.replace(' ', '_')}",
                        _plot_section(extract))
        alog.step("장면 Agent", "get_wikipedia_page", f"{title} → 문단 {len(paras)}개")
        return paras

    async def search_tmdb(args: dict):
        key = s.tmdb_api_key
        headers, params = {}, {"query": args["query"], "language": "ko-KR"}
        if key.startswith("eyJ"):  # v4 읽기 토큰
            headers["Authorization"] = f"Bearer {key}"
        else:
            params["api_key"] = key
        r = await http.get("https://api.themoviedb.org/3/search/multi", params=params, headers=headers)
        r.raise_for_status()
        results = [x for x in r.json().get("results", []) if x.get("media_type") in ("movie", "tv")][:3]
        out = []
        for x in results:
            name = x.get("title") or x.get("name") or ""
            year = (x.get("release_date") or x.get("first_air_date") or "")[:4]
            overview = x.get("overview") or ""
            paras = src.add(f"TMDB {name} ({year})", f"https://www.themoviedb.org/{x['media_type']}/{x['id']}", overview) if overview else []
            out.append({"title": name, "original_title": x.get("original_title") or x.get("original_name"),
                        "year": year, "media_type": x["media_type"], "paragraphs": paras})
        alog.step("장면 Agent", "search_tmdb", f"“{args['query']}” → {len(out)}건")
        return out

    tools = [
        tool("search_wikipedia", "위키백과에서 문서를 검색한다.",
             {"query": {"type": "string"}, "lang": {"type": "string", "enum": ["ko", "en"]}}),
        tool("get_wikipedia_page", "위키백과 문서의 줄거리 부분을 문단 id와 함께 가져온다.",
             {"title": {"type": "string"}, "lang": {"type": "string", "enum": ["ko", "en"]}}),
    ]
    handlers = {"search_wikipedia": search_wikipedia, "get_wikipedia_page": get_wikipedia_page}
    if s.tmdb_api_key:
        tools.append(tool("search_tmdb", "TMDB에서 영화·드라마·애니를 검색해 개요를 가져온다.", {"query": {"type": "string"}}))
        handlers["search_tmdb"] = search_tmdb
    alog.extra["sources_used"] = ["wikipedia"] + (["tmdb"] if s.tmdb_api_key else [])

    alog.step("장면 Agent", "자유 모드 시작", query)
    try:
        name, out = await run_agent(
            agent="장면 Agent",
            system=SYSTEM,
            prompt=f"사용자가 찾는 작품: \"{query}\"",
            tools=tools + [SUBMIT_WORK, REPORT_INSUFFICIENT],
            handlers=handlers,
            submit_tools={"submit_work", "report_insufficient"},
            alog=alog,
            max_turns=12,
        )
    finally:
        await http.aclose()

    total_chars = sum(len(t) for t in src.paras.values())
    if name == "report_insufficient":
        alog.step("장면 Agent", "정보 부족 판단", out.get("reason", ""))
        return {"status": "insufficient", "message": "정보가 부족해요", "reason": out.get("reason", "")}
    if total_chars < MIN_SOURCE_CHARS or len(out.get("scenes") or []) < 3:
        alog.step("장면 Agent", "정보 부족 처리", f"원문 {total_chars}자 · 장면 {len(out.get('scenes') or [])}개")
        return {"status": "insufficient", "message": "정보가 부족해요", "reason": "가져온 줄거리가 너무 짧아 근거 있는 장면을 만들 수 없어요"}

    work = _build_work(work_id, query, out, src)
    evidence = sorted({i for sc in out["scenes"] for i in sc.get("evidence_ids", []) if i in src.paras})
    alog.evidence_ids = evidence

    # VectorDB 저장: 원문 문단 + 장면 문단 (이후 /api/simulate 에서 장면 Agent가 검색)
    rows = [(pid, text, {"work_id": work_id, "scene_id": "", "kind": "source"}) for pid, text in src.paras.items()]
    rows += vectordb.scene_paragraphs(work)
    await asyncio.to_thread(vectordb.upsert, vectordb.work_docs(), rows)
    save_free_work(work)
    alog.step("장면 Agent", "VectorDB 저장", f"문단 {len(rows)}개")
    return {"status": "created", "work": work}


def _clamp(v) -> int:
    try:
        return max(0, min(100, int(v)))
    except (TypeError, ValueError):
        return 50


def _build_work(work_id: str, query: str, out: dict, src: _Sources) -> dict:
    phases = ["즉각적 여파", "중기 전개", "최종 귀결"]
    scenes = []
    for i, sc in enumerate(out["scenes"][:3], 1):
        sid = f"{work_id}-scene-{i}"
        alts = (sc.get("alternatives") or [])[:3]
        if not alts:
            raise AgentError("자유 모드: 대체 선택지가 없는 장면이 있습니다")
        scenes.append({
            "id": sid,
            "indexLabel": f"SCENE {i:02d}",
            "episodeOrTime": sc["episodeOrTime"],
            "title": sc["title"],
            "summary": sc["summary"],
            "symbolism": sc["symbolism"],
            "causality": {"cause": sc["cause"], "originalChoice": sc["originalChoice"], "consequence": sc["consequence"]},
            "originalRadar": {k: _clamp(sc["originalRadar"].get(k)) for k in RADAR_KEYS},
            "originalTimeline": [
                {"phase": phases[j], "title": b["title"], "detail": b["detail"]}
                for j, b in enumerate(sc["originalTimeline"][:3])
            ],
            "originalFates": sc["originalFates"][:4],
            "evidenceIds": [e for e in sc.get("evidence_ids", []) if e in src.paras],
            "alternatives": [
                {"id": f"{sid}-alt-{j}", "label": a["label"], "shortTag": a["shortTag"], "hypothesis": a["hypothesis"]}
                for j, a in enumerate(alts, 1)
            ],
        })
    return {
        "id": work_id,
        "isFree": True,
        "title": out["title"],
        "originalTitle": out.get("originalTitle") or out["title"],
        "year": out.get("year", ""),
        "medium": out.get("medium", ""),
        "director": out.get("creator") or "정보 없음",
        "archiveCode": "FREE · " + " + ".join(sorted({l["label"].split()[0] for l in src.links})),
        "tagline": out.get("tagline", ""),
        "aliases": list({query.strip(), out["title"], out.get("originalTitle") or out["title"]}),
        "accent": "gold",
        "sources": src.links,
        "scenes": scenes,
    }
