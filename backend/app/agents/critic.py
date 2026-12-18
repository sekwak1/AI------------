"""평론가 Agent 3명. 자기 사상 요약을 검색해 근거로 삼고 점수·핵심 비판·평론을 낸다."""
from __future__ import annotations

import asyncio

from .. import vectordb
from ..data import CRITICS
from ..llm import AgentLog, run_agent, tool
from .guard import guarded

SEARCH_TOOL = tool(
    "search_critic_notes",
    "당신이 관점을 빌려 온 사상가의 핵심 개념 요약 노트를 검색한다. 결과 id는 근거로 쓴다.",
    {"query": {"type": "string", "description": "찾을 개념이나 쟁점 (한국어)"}},
)
SUBMIT_TOOL = tool(
    "submit_critique",
    "평론을 최종 제출한다. 반드시 마지막에 한 번 호출한다.",
    {
        "score": {"type": "integer", "description": "0~100 점수"},
        "headline": {"type": "string", "description": "핵심 비판 한 줄 (60자 안팎)"},
        "analysis": {"type": "string", "description": "3~4문장 평론"},
        "note_ids": {"type": "array", "items": {"type": "string"}, "description": "근거로 쓴 노트 id"},
    },
)
REBUTTAL_TOOL = tool(
    "submit_rebuttal",
    "반박을 제출한다.",
    {"text": {"type": "string", "description": "2문장 안팎의 반박"}},
)


def persona(critic_id: str) -> str:
    c = CRITICS[critic_id]
    return f"""당신은 Re:Scene 평론회의 AI 평론가입니다. {c['name']}의 관점을 빌린 AI 평론가이지, {c['shortName']} 본인이 아닙니다.
사상 렌즈: {c['lens']}
채점 기준: {c['criterionDetail']}

규칙:
- search_critic_notes로 자기 사상 요약 노트를 1~3회 찾아 근거로 삼으세요.
- 실존 인물(사상가 본인 포함)의 말을 지어내 직접 인용하지 마세요. "~라고 말했다", 따옴표 인용 금지. 개념을 풀어 쓰세요.
- 작품 대사를 길게 옮기지 마세요.
- 점수는 위 채점 기준 하나로만 매기고, 기준에 따라 과감하게 높거나 낮게 줘도 됩니다.
- 말투는 단호한 평론가의 한국어 문어체."""


def scenario_text(work: dict, scene: dict, alt: dict) -> str:
    beats = "\n".join(f"- {b['phase']}: {b['title']} — {b['detail']}" for b in alt["alternateTimeline"])
    fates = "\n".join(f"- {f['name']}: {f['fate']}" for f in alt.get("alternateFates", []))
    return f"""작품: 《{work['title']}》 / 분기 장면: 「{scene['title']}」
원작의 선택: {scene.get('causality', {}).get('originalChoice', '')}
바꾼 선택: {alt['label']}
가설: {alt.get('hypothesis', '')}
대체 전개:
{beats}
인물 변화:
{fates}"""


async def run_critic(critic_id: str, work: dict, scene: dict, alt: dict, alog: AgentLog) -> dict:
    name = f"평론가 {CRITICS[critic_id]['shortName']}"
    seen: set[str] = set()

    async def search(args: dict):
        hits = await asyncio.to_thread(vectordb.search_critic_notes, critic_id, args["query"], 3)
        seen.update(h["id"] for h in hits)
        alog.step(name, "search_critic_notes", f"“{args['query']}” → {', '.join(h['id'] for h in hits)}")
        return [{"id": h["id"], "text": h["text"]} for h in hits]

    base_prompt = f"{scenario_text(work, scene, alt)}\n\n이 대체 결말을 당신의 채점 기준으로 평가해 submit_critique로 제출하세요."

    async def generate(feedback: str | None) -> dict:
        prompt = base_prompt + (f"\n\n[다시 작성 요청] {feedback}" if feedback else "")
        _, out = await run_agent(
            agent=name,
            system=persona(critic_id),
            prompt=prompt,
            tools=[SEARCH_TOOL, SUBMIT_TOOL],
            handlers={"search_critic_notes": search},
            submit_tools={"submit_critique"},
            alog=alog,
        )
        return out

    alog.step(name, "입장")
    out = await guarded(
        generate,
        ["headline", "analysis"],
        {
            "headline": f"{CRITICS[critic_id]['lens']}의 기준에서 다시 따져볼 선택이다.",
            "analysis": f"{CRITICS[critic_id]['shortName']}의 관점을 빌리면, 이 선택은 {CRITICS[critic_id]['criterionDetail']}라는 물음 앞에서 다시 평가되어야 한다.",
        },
        alog,
        name,
    )
    notes = [i for i in (out.get("note_ids") or []) if i in seen] or sorted(seen)[:2]
    alog.critic_evidence[critic_id] = notes
    score = max(0, min(100, int(out.get("score", 50))))
    alog.step(name, "채점", f"{score}점")
    return {"score": score, "headline": out.get("headline", "").strip(), "analysis": out.get("analysis", "").strip()}


async def write_rebuttal(
    critic_id: str,
    target_id: str,
    point: str,
    work: dict,
    scene: dict,
    alt: dict,
    critiques: dict,
    incoming: str | None,
    round_no: int,
    alog: AgentLog,
) -> str:
    name = f"평론가 {CRITICS[critic_id]['shortName']}"
    me, them = critiques[critic_id], critiques[target_id]
    tname = CRITICS[target_id]["shortName"]
    prompt = f"""{scenario_text(work, scene, alt)}

내 평론 ({me['score']}점): {me['headline']} / {me['analysis']}
{tname}(AI 평론가)의 평론 ({them['score']}점): {them['headline']} / {them['analysis']}
진행자가 짚은 쟁점: {point}
{f'직전 라운드에 내가 받은 반박: {incoming}' if incoming else ''}

{round_no}라운드 반박입니다. {tname}에게 2문장 안팎으로 반박해 submit_rebuttal로 제출하세요.
상대는 '{tname}'이라고 부르되, 상대를 사상가 본인이 아니라 그 관점의 AI 평론가로 대하고, 실존 인물의 말을 인용하지 마세요."""

    async def generate(feedback: str | None) -> dict:
        _, out = await run_agent(
            agent=name,
            system=persona(critic_id),
            prompt=prompt + (f"\n\n[다시 작성 요청] {feedback}" if feedback else ""),
            tools=[REBUTTAL_TOOL],
            handlers={},
            submit_tools={"submit_rebuttal"},
            alog=alog,
            max_turns=3,
        )
        return out

    out = await guarded(
        generate,
        ["text"],
        {"text": f"{tname}의 평가는 이 선택이 남긴 다른 결과를 충분히 보지 못했다."},
        alog,
        name,
    )
    alog.step(name, f"{round_no}라운드 반박", f"→ {tname}")
    return out.get("text", "").strip()
