"""진행자 Agent: 반박 상대를 정하고, 점수 차가 크면 한 바퀴 더 돌릴지 판단하고, 칭호와 총평을 낸다."""
from __future__ import annotations

import asyncio
import json

from ..data import CRITICS
from ..llm import AgentLog, run_agent, tool
from .critic import scenario_text, write_rebuttal

EXTRA_ROUND_GAP = 30  # 최고·최저 점수 차가 이 이상이면 2라운드를 고려
MAX_ROUNDS = 2

SYSTEM = """당신은 Re:Scene 평론회의 진행자 Agent입니다. AI 평론가들(니체·아렌트·마키아벨리의 관점을 빌린 AI)의 평론을 읽고 토론을 운영합니다.
- 반박 짝은 쟁점이 가장 날카롭게 부딪히는 쪽으로 정하세요. 모든 평론가는 정확히 한 번씩 반박합니다.
- 실존 인물의 말을 지어내 인용하지 마세요.
- 칭호(badge)는 대체 결말의 성격을 압축한 2~6단어 한국어 칭호, archetype은 짧은 유형명, accent는 결말의 정서(gold: 이상·각성, emerald: 연대·구원·안정, crimson: 파괴·비극·냉혹)로 고릅니다.
- verdict는 평론회 전체를 아우르는 한 줄 총평(60~90자)입니다."""


def _pairs_tool(ids: list[str], name: str, description: str, extra: dict | None = None) -> dict:
    pair = {
        "type": "object",
        "properties": {
            "from_critic": {"type": "string", "enum": ids},
            "to_critic": {"type": "string", "enum": ids},
            "point": {"type": "string", "description": "이 반박에서 다룰 쟁점 한 줄"},
        },
        "required": ["from_critic", "to_critic", "point"],
        "additionalProperties": False,
    }
    props = {"pairs": {"type": "array", "items": pair}}
    props.update(extra or {})
    return tool(name, description, props)


CONCLUDE_TOOL = tool(
    "conclude",
    "토론을 마치고 칭호와 한 줄 총평을 낸다.",
    {
        "title": {"type": "string"},
        "archetype": {"type": "string"},
        "accent": {"type": "string", "enum": ["gold", "emerald", "crimson"]},
        "verdict": {"type": "string"},
    },
)


def _fix_pairs(raw: list[dict], ids: list[str], default_to: dict[str, str]) -> list[dict]:
    """모든 평론가가 자기 자신이 아닌 상대에게 한 번씩 반박하도록 정리한다."""
    by_from: dict[str, dict] = {}
    for p in raw or []:
        f, t = p.get("from_critic"), p.get("to_critic")
        if f in ids and t in ids and f != t and f not in by_from:
            by_from[f] = {"from": f, "to": t, "point": p.get("point", "")}
    for f in ids:
        if f not in by_from:
            by_from[f] = {"from": f, "to": default_to[f], "point": ""}
    return [by_from[f] for f in ids]


def _critiques_text(critiques: dict, ids: list[str]) -> str:
    return "\n".join(
        f"- {cid} ({CRITICS[cid]['shortName']} 관점, {critiques[cid]['score']}점): {critiques[cid]['headline']} / {critiques[cid]['analysis']}"
        for cid in ids
    )


async def run_debate(work: dict, scene: dict, alt: dict, critiques: dict, ids: list[str], alog: AgentLog):
    """critiques를 제자리에서 채우고 (rebuttals, badge)를 반환한다."""
    rebuttals: list[dict] = []
    base = f"{scenario_text(work, scene, alt)}\n\n평론:\n{_critiques_text(critiques, ids)}"

    if len(ids) >= 2:
        rotation = {cid: ids[(i + 1) % len(ids)] for i, cid in enumerate(ids)}
        alog.step("진행자", "반박 짝 정하기")
        _, plan = await run_agent(
            agent="진행자",
            system=SYSTEM,
            prompt=base + "\n\n1라운드 반박 짝을 정해 plan_rebuttals로 제출하세요.",
            tools=[_pairs_tool(ids, "plan_rebuttals", "1라운드 반박 짝을 제출한다.")],
            handlers={},
            submit_tools={"plan_rebuttals"},
            alog=alog,
            max_turns=3,
        )
        pairs = _fix_pairs(plan.get("pairs"), ids, rotation)
        incoming: dict[str, str] = {}

        for round_no in range(1, MAX_ROUNDS + 1):
            alog.step("진행자", f"{round_no}라운드 시작", ", ".join(f"{p['from']}→{p['to']}" for p in pairs))
            texts = await asyncio.gather(*(
                write_rebuttal(p["from"], p["to"], p["point"], work, scene, alt, critiques,
                               incoming.get(p["from"]), round_no, alog)
                for p in pairs
            ))
            incoming = {}
            for p, text in zip(pairs, texts):
                rebuttals.append({"round": round_no, "from": p["from"], "to": p["to"], "text": text})
                incoming[p["to"]] = f"{CRITICS[p['from']]['shortName']}: {text}"
                if round_no == 1:
                    critiques[p["from"]]["rebuttalTo"] = p["to"]
                    critiques[p["from"]]["rebuttal"] = text
            alog.rebuttal_rounds = round_no

            scores = [critiques[c]["score"] for c in ids]
            gap = max(scores) - min(scores)
            if round_no >= MAX_ROUNDS or gap < EXTRA_ROUND_GAP:
                break

            # 점수 차가 크다: 한 바퀴 더 돌릴지 진행자가 판단
            log_text = "\n".join(
                f"- [{r['round']}R] {r['from']} → {r['to']}: {r['text']}" for r in rebuttals
            )
            reply_to = {p["to"]: p["from"] for p in pairs}
            default2 = {c: reply_to.get(c, rotation[c]) for c in ids}
            alog.step("진행자", "추가 라운드 판단", f"점수 차 {gap}점")
            name, decision = await run_agent(
                agent="진행자",
                system=SYSTEM,
                prompt=(
                    f"{base}\n\n지금까지의 반박:\n{log_text}\n\n최고·최저 점수 차가 {gap}점입니다. "
                    "쟁점이 아직 해소되지 않아 한 바퀴 더 반박할 가치가 있으면 request_another_round로 2라운드 짝을 정하고, "
                    "충분히 정리됐으면 conclude로 바로 마무리하세요."
                ),
                tools=[
                    _pairs_tool(ids, "request_another_round", "2라운드 반박을 요청한다.",
                                {"reason": {"type": "string", "description": "한 바퀴 더 도는 이유 한 줄"}}),
                    CONCLUDE_TOOL,
                ],
                handlers={},
                submit_tools={"request_another_round", "conclude"},
                alog=alog,
                max_turns=3,
            )
            if name == "conclude":
                alog.step("진행자", "추가 라운드 없이 마무리")
                return rebuttals, _badge(decision, alog)
            alog.extra_round_reason = decision.get("reason", "")
            alog.step("진행자", "2라운드 결정", alog.extra_round_reason)
            pairs = _fix_pairs(decision.get("pairs"), ids, default2)

    log_text = "\n".join(f"- [{r['round']}R] {r['from']} → {r['to']}: {r['text']}" for r in rebuttals)
    _, out = await run_agent(
        agent="진행자",
        system=SYSTEM,
        prompt=f"{base}\n\n반박 기록:\n{log_text or '(반박 없음)'}\n\nconclude로 칭호와 한 줄 총평을 제출하세요.",
        tools=[CONCLUDE_TOOL],
        handlers={},
        submit_tools={"conclude"},
        alog=alog,
        max_turns=3,
    )
    return rebuttals, _badge(out, alog)


def _badge(out: dict, alog: AgentLog) -> dict:
    badge = {
        "title": out.get("title", "미지의 분기 설계자").strip(),
        "archetype": out.get("archetype", "독창적 서사 변주자").strip(),
        "accent": out.get("accent") if out.get("accent") in {"gold", "emerald", "crimson"} else "gold",
        "verdict": out.get("verdict", "").strip(),
    }
    alog.step("진행자", "칭호 수여", json.dumps({"title": badge["title"], "accent": badge["accent"]}, ensure_ascii=False))
    return badge
