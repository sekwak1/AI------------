"""/api/simulate 처리: 장면 Agent → 평론가 3명(병렬) → 진행자. 응답은 프런트 Alternative 모양 + rebuttals + agent_log."""
from __future__ import annotations

import asyncio
import time

from . import mock
from .config import get_settings
from .data import CRITIC_ORDER, find_alternative, find_scene, find_work
from .llm import AgentLog


class SimulateError(ValueError):
    pass


def _resolve(work_id: str, scene_id: str):
    work = find_work(work_id)
    if not work:
        raise SimulateError(f"작품을 찾을 수 없어요: {work_id}")
    scene = find_scene(work, scene_id)
    if not scene:
        raise SimulateError(f"장면을 찾을 수 없어요: {scene_id}")
    return work, scene


def _critics(requested: list[str] | None) -> list[str]:
    ids = [c for c in CRITIC_ORDER if c in (requested or CRITIC_ORDER)]
    return ids or list(CRITIC_ORDER)


async def simulate(
    work_id: str,
    scene_id: str,
    alternative_id: str | None = None,
    hypothesis: str | None = None,
    critics: list[str] | None = None,
) -> dict:
    work, scene = _resolve(work_id, scene_id)
    ids = _critics(critics)
    preset = find_alternative(scene, alternative_id) if alternative_id else None
    custom = (hypothesis or "").strip()
    if not preset and len(custom) < 3:
        raise SimulateError("선택지 id나 3글자 이상의 가설이 필요해요")

    if get_settings().mode == "mock":
        # 미리 계산된 결과가 있는 선택지만 그대로 쓰고, 나머지(사용자 가설·자유 모드 선택지)는 키워드 엔진
        if preset and preset.get("critiques"):
            return mock.preset_result(preset, ids)
        return mock.custom_result(work, scene, preset["label"] if preset else custom, ids)

    return await simulate_live(work, scene, preset, custom, ids)


async def simulate_live(work: dict, scene: dict, preset: dict | None, custom: str, ids: list[str]) -> dict:
    from .agents.critic import run_critic
    from .agents.guard import strip_quotes
    from .agents.moderator import run_debate
    from .agents.scene import run_scene_agent
    from .vectordb import embedding_info

    s = get_settings()
    alog = AgentLog(mode="live", model=s.model)
    alog.extra["embedding"] = embedding_info()

    choice = preset["label"] if preset else custom
    generated = await run_scene_agent(work, scene, choice, alog)

    alt = {
        "id": preset["id"] if preset else f"custom-{scene['id']}-{int(time.time() * 1000)}",
        "label": choice,
        "shortTag": preset.get("shortTag") if preset else generated["shortTag"],
        "hypothesis": (preset.get("hypothesis") if preset else None) or generated["hypothesis"],
        "radar": generated["radar"],
        "alternateTimeline": generated["alternateTimeline"],
        "alternateFates": generated["alternateFates"],
    }
    if not preset:
        alt["isCustom"] = True

    results = await asyncio.gather(*(run_critic(cid, work, scene, alt, alog) for cid in ids))
    critiques = {cid: {**r, "rebuttalTo": None, "rebuttal": ""} for cid, r in zip(ids, results)}

    rebuttals, badge = await run_debate(work, scene, alt, critiques, ids, alog)
    badge["verdict"] = strip_quotes(badge["verdict"], "바뀐 선택은 원작과 다른 질문을 남겼다.")

    alt["critiques"] = critiques
    alt["badge"] = badge
    alt["rebuttals"] = rebuttals
    alt["agent_log"] = alog.to_dict()
    return alt
