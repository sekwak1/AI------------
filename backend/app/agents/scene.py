"""장면 Agent: 근거 문단을 검색해 대체 전개와 분위기 5축 점수를 만든다."""
from __future__ import annotations

import asyncio

from .. import vectordb
from ..data import RADAR_KEYS, RADAR_LABELS
from ..llm import AgentError, AgentLog, run_agent, tool

PHASES = ["즉각적 여파", "중기 전개", "최종 귀결"]

SEARCH_TOOL = tool(
    "search_scene_docs",
    "이 작품의 장면 요약·상징·원작 인과관계·원작 전개·인물 운명 문단을 의미 검색한다. "
    "결과의 id는 근거로 인용할 때 쓴다. 인물·사건·세력마다 여러 번 검색해도 된다.",
    {"query": {"type": "string", "description": "찾을 내용 (한국어)"}},
)

_beat = {
    "type": "object",
    "properties": {
        "phase": {"type": "string", "enum": PHASES},
        "title": {"type": "string", "description": "20자 안팎의 소제목"},
        "detail": {"type": "string", "description": "1~2문장 장면 설명"},
    },
    "required": ["phase", "title", "detail"],
    "additionalProperties": False,
}
_fate = {
    "type": "object",
    "properties": {"name": {"type": "string"}, "fate": {"type": "string", "description": "한 줄 운명"}},
    "required": ["name", "fate"],
    "additionalProperties": False,
}
SUBMIT_TOOL = tool(
    "submit_alternate_scenario",
    "대체 전개를 최종 제출한다. 반드시 마지막에 한 번 호출한다.",
    {
        "shortTag": {"type": "string", "description": "6자 안팎의 짧은 태그 (예: 기적의 폭로)"},
        "hypothesis": {"type": "string", "description": "이 분기에서 실제로 무엇을 다르게 하는지 1~2문장"},
        "alternateTimeline": {"type": "array", "items": _beat, "description": "즉각적 여파·중기 전개·최종 귀결 3개"},
        "alternateFates": {"type": "array", "items": _fate, "description": "주요 인물 3명 안팎의 변화"},
        "radar": {
            "type": "object",
            "properties": {k: {"type": "integer", "description": f"{RADAR_LABELS[k]} (0~100)"} for k in RADAR_KEYS},
            "required": RADAR_KEYS,
            "additionalProperties": False,
        },
        "evidence_ids": {"type": "array", "items": {"type": "string"}, "description": "실제로 근거로 쓴 문단 id"},
    },
)

SYSTEM = """당신은 Re:Scene의 '장면 Agent'입니다. 작품의 분기 장면에서 사용자가 고른 다른 선택이 실행되었을 때의 대체 전개를 추론합니다.

규칙:
- 먼저 search_scene_docs로 이 장면과 관련 인물·세력의 근거 문단을 찾으세요 (보통 2~4회).
- 원작에 대한 사실은 검색한 근거 문단에 있는 것만 씁니다. 근거에 없는 인물·사건·설정을 새로 만들지 마세요.
- 대체 전개는 근거에 등장한 인물·세력·장소가 바뀐 선택에 반응하는 방식으로만 추론합니다.
- 작품 대사를 옮기지 말고 장면 설명으로 씁니다.
- alternateTimeline은 즉각적 여파 → 중기 전개 → 최종 귀결 순서로 정확히 3개.
- radar는 대체 결말의 분위기를 0~100으로 매깁니다. 원작 점수와 비교해 바뀐 정도가 선택의 크기에 맞게 하세요.
  hope(희망↔절망), order(질서↔혼돈), salvation(개인의 구원↔체제의 붕괴), idealism(이상주의↔현실주의), agency(자유의지↔숙명론). 값이 클수록 왼쪽.
- evidence_ids에는 실제로 근거로 쓴 문단 id만 넣습니다.
- 마지막에 반드시 submit_alternate_scenario 로 제출합니다."""


def _clamp(v, lo=0, hi=100) -> int:
    try:
        return max(lo, min(hi, int(round(float(v)))))
    except (TypeError, ValueError):
        return 50


async def run_scene_agent(work: dict, scene: dict, choice: str, alog: AgentLog) -> dict:
    seen: dict[str, str] = {}

    async def search(args: dict):
        hits = await asyncio.to_thread(vectordb.search_scene_docs, work["id"], args["query"], 5)
        for h in hits:
            seen[h["id"]] = h["text"]
        alog.step("장면 Agent", "search_scene_docs", f"“{args['query']}” → {', '.join(h['id'] for h in hits)}")
        return [{"id": h["id"], "text": h["text"]} for h in hits]

    c = scene.get("causality", {})
    prompt = f"""작품: 《{work['title']}》 ({work.get('medium', '')})
분기 장면: 「{scene['title']}」 ({scene.get('episodeOrTime', '')})
장면 id: {scene['id']}
원작의 선택: {c.get('originalChoice', '')}
원작 분위기 점수: {scene.get('originalRadar')}

사용자가 고른 다른 선택: "{choice}"

근거를 검색한 뒤 이 선택이 실행된 대체 전개를 제출하세요."""

    alog.step("장면 Agent", "시작", choice)
    _, out = await run_agent(
        agent="장면 Agent",
        system=SYSTEM,
        prompt=prompt,
        tools=[SEARCH_TOOL, SUBMIT_TOOL],
        handlers={"search_scene_docs": search},
        submit_tools={"submit_alternate_scenario"},
        alog=alog,
    )

    timeline = out.get("alternateTimeline") or []
    if len(timeline) < 3:
        raise AgentError("장면 Agent: 대체 전개가 3단계 미만입니다")
    timeline = timeline[:3]
    for beat, phase in zip(timeline, PHASES):
        beat["phase"] = phase

    # 근거 id 검증: 실제로 검색해서 받은 id만 남긴다
    claimed = out.get("evidence_ids") or []
    evidence = [i for i in claimed if i in seen]
    dropped = [i for i in claimed if i not in seen]
    if dropped:
        alog.step("장면 Agent", "근거 id 정리", f"검색 결과에 없는 id 제외: {', '.join(dropped)}")
    if not evidence:
        evidence = list(seen)[:3]
    alog.evidence_ids = evidence

    radar = {k: _clamp((out.get("radar") or {}).get(k)) for k in RADAR_KEYS}
    alog.step("장면 Agent", "제출", f"근거 {len(evidence)}개 · 레이더 {radar}")
    return {
        "shortTag": (out.get("shortTag") or "대체 분기").strip(),
        "hypothesis": out.get("hypothesis", "").strip(),
        "alternateTimeline": timeline,
        "alternateFates": (out.get("alternateFates") or [])[:4],
        "radar": radar,
    }
