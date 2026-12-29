"""작품 데이터(works.json)와 자유 모드로 만든 작품, 평론가 메타데이터."""
from __future__ import annotations

import json
import threading
from functools import lru_cache

from .config import CHROMA_DIR, DATA_DIR

# src/data/critics.js 와 같은 내용 (프런트와 백엔드가 같은 페르소나를 쓴다)
CRITICS: dict[str, dict] = {
    "nietzsche": {
        "id": "nietzsche",
        "name": "프리드리히 니체",
        "shortName": "니체",
        "era": "1844–1900 · 실존·가치전복 철학자",
        "lens": "능동적 의지 발현",
        "criterionDetail": "주체가 기존 도덕과 운명의 각본을 깨고 스스로의 가치를 창조했는가",
    },
    "arendt": {
        "id": "arendt",
        "name": "한나 아렌트",
        "shortName": "아렌트",
        "era": "1906–1975 · 정치철학자·역사가",
        "lens": "공동체·시스템 영향",
        "criterionDetail": "사유 없는 복종을 멈추고 공적 영역과 타자와의 연대를 지켜냈는가",
    },
    "machiavelli": {
        "id": "machiavelli",
        "name": "니콜로 마키아벨리",
        "shortName": "마키아벨리",
        "era": "1469–1527 · 현실정치 사상가·역사가",
        "lens": "생존·권력 효율성",
        "criterionDetail": "감상적 명분을 걷어내고 권력 구도 속에서 실질적 생존과 승기를 잡았는가",
    },
}
CRITIC_ORDER = ["nietzsche", "arendt", "machiavelli"]
RADAR_KEYS = ["hope", "order", "salvation", "idealism", "agency"]
RADAR_LABELS = {
    "hope": "희망↔절망",
    "order": "질서↔혼돈",
    "salvation": "개인의 구원↔체제의 붕괴",
    "idealism": "이상주의↔현실주의",
    "agency": "자유의지↔숙명론",
}

FREE_WORKS_PATH = CHROMA_DIR / "free_works.json"
_lock = threading.Lock()


@lru_cache
def preset_works() -> list[dict]:
    with open(DATA_DIR / "works.json", encoding="utf-8") as f:
        return json.load(f)


def free_works() -> list[dict]:
    if not FREE_WORKS_PATH.exists():
        return []
    with open(FREE_WORKS_PATH, encoding="utf-8") as f:
        return json.load(f)


def save_free_work(work: dict) -> None:
    with _lock:
        works = [w for w in free_works() if w["id"] != work["id"]]
        works.append(work)
        FREE_WORKS_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(FREE_WORKS_PATH, "w", encoding="utf-8") as f:
            json.dump(works, f, ensure_ascii=False, indent=2)


def all_works() -> list[dict]:
    return preset_works() + free_works()


def find_work(work_id: str) -> dict | None:
    return next((w for w in all_works() if w["id"] == work_id), None)


def find_scene(work: dict, scene_id: str) -> dict | None:
    return next((s for s in work["scenes"] if s["id"] == scene_id), None)


def find_alternative(scene: dict, alt_id: str) -> dict | None:
    return next((a for a in scene.get("alternatives", []) if a["id"] == alt_id), None)


def _norm(s: str) -> str:
    return "".join(s.lower().split())


def find_work_by_query(query: str) -> dict | None:
    """src/data/works/index.js 의 findWorkByQuery 와 같은 규칙."""
    q = query.strip().lower()
    if not q:
        return None
    works = all_works()
    for w in works:
        names = [w["title"], w.get("originalTitle", ""), *w.get("aliases", [])]
        if any(n.lower() == q for n in names if n):
            return w
    nq = _norm(q)
    for w in works:
        names = [_norm(n) for n in [w["title"], w.get("originalTitle", ""), *w.get("aliases", [])] if n]
        # 한 글자 별칭('조' 등)이 '조커' 같은 다른 작품 검색을 가로채지 않도록 2글자 이상만 부분 일치
        if any(len(c) >= 2 and (c in nq or nq in c) for c in names):
            return w
    return None
