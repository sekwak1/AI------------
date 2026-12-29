"""Claude API tool-use 루프와 agent_log 기록.

모든 Agent는 같은 방식으로 동작한다:
1) 검색 도구(search_*)를 원하는 만큼 호출해 근거를 모은다
2) 마지막에 submit_* 도구로 결과를 구조화해 제출한다 (strict 스키마)
최신 모델은 tool_choice 강제를 지원하지 않으므로 프롬프트로 제출을 유도하고,
제출 없이 끝나면 한 번 더 요청한다.
"""
from __future__ import annotations

import asyncio
import json
import logging
import time
from collections import Counter
from dataclasses import dataclass, field
from typing import Any, Awaitable, Callable

from anthropic import AsyncAnthropic

from .config import get_settings

log = logging.getLogger("rescene.llm")

# 서버 측 refusal fallback("default")을 지원하는 모델
_FALLBACK_MODELS = {"claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1"}

_client: AsyncAnthropic | None = None


def client() -> AsyncAnthropic:
    global _client
    if _client is None:
        _client = AsyncAnthropic(api_key=get_settings().anthropic_api_key)
    return _client


class AgentError(RuntimeError):
    pass


@dataclass
class AgentLog:
    """응답의 agent_log 필드. 여러 Agent가 asyncio 안에서 함께 기록한다."""
    mode: str = "live"
    model: str = ""
    tools: Counter = field(default_factory=Counter)
    evidence_ids: list[str] = field(default_factory=list)
    critic_evidence: dict[str, list[str]] = field(default_factory=dict)
    rebuttal_rounds: int = 0
    extra_round_reason: str | None = None
    quote_retries: int = 0
    quote_replaced: int = 0
    llm_calls: int = 0
    steps: list[dict] = field(default_factory=list)
    started: float = field(default_factory=time.monotonic)
    extra: dict = field(default_factory=dict)

    def step(self, agent: str, action: str, detail: str = "") -> None:
        self.steps.append({"agent": agent, "action": action, "detail": detail})

    def to_dict(self) -> dict:
        return {
            "mode": self.mode,
            "model": self.model,
            "tools": dict(self.tools),
            "tool_calls_total": sum(self.tools.values()),
            "llm_calls": self.llm_calls,
            "evidence_ids": self.evidence_ids,
            "critic_evidence": self.critic_evidence,
            "rebuttal_rounds": self.rebuttal_rounds,
            "extra_round_reason": self.extra_round_reason,
            "quote_retries": self.quote_retries,
            "quote_replaced": self.quote_replaced,
            "steps": self.steps,
            "elapsed_ms": int((time.monotonic() - self.started) * 1000),
            **self.extra,
        }


ToolHandler = Callable[[dict], Awaitable[Any]]


def tool(name: str, description: str, properties: dict, required: list[str] | None = None) -> dict:
    """strict 스키마 도구 정의. (strict 모드는 minimum/maximum 등을 지원하지 않아 값 범위는 코드에서 맞춘다)"""
    return {
        "name": name,
        "description": description,
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": properties,
            "required": required if required is not None else list(properties),
            "additionalProperties": False,
        },
    }


async def _create(**kwargs):
    s = get_settings()
    kwargs.setdefault("model", s.model)
    kwargs.setdefault("max_tokens", 16000)
    kwargs.setdefault("output_config", {"effort": s.effort})
    if kwargs["model"] in _FALLBACK_MODELS:
        return await client().beta.messages.create(
            betas=["server-side-fallback-2026-07-01"], fallbacks="default", **kwargs
        )
    return await client().messages.create(**kwargs)


async def run_agent(
    *,
    agent: str,
    system: str,
    prompt: str,
    tools: list[dict],
    handlers: dict[str, ToolHandler],
    submit_tools: set[str],
    alog: AgentLog,
    max_turns: int = 8,
) -> tuple[str, dict]:
    """검색 도구를 돌리다 submit 도구가 호출되면 (도구 이름, 입력)을 반환한다."""
    messages: list[dict] = [{"role": "user", "content": prompt}]
    nudged = 0
    for _ in range(max_turns):
        alog.llm_calls += 1
        resp = await _create(system=system, tools=tools, messages=messages)

        if resp.stop_reason == "refusal":
            raise AgentError(f"{agent}: 모델이 응답을 거절했습니다")
        if resp.stop_reason == "max_tokens":
            raise AgentError(f"{agent}: 응답이 max_tokens에서 잘렸습니다")

        messages.append({"role": "assistant", "content": resp.content})
        if resp.stop_reason == "pause_turn":
            continue

        uses = [b for b in resp.content if b.type == "tool_use"]
        for b in uses:
            if b.name in submit_tools:
                alog.tools[b.name] += 1
                return b.name, dict(b.input)

        if not uses:
            if nudged >= 2:
                break
            nudged += 1
            names = " 또는 ".join(sorted(submit_tools))
            messages.append({"role": "user", "content": f"결과를 {names} 도구로 제출해 주세요."})
            continue

        async def run_one(b):
            alog.tools[b.name] += 1
            handler = handlers.get(b.name)
            if handler is None:
                return {"type": "tool_result", "tool_use_id": b.id, "content": f"알 수 없는 도구: {b.name}", "is_error": True}
            try:
                result = await handler(dict(b.input))
                content = result if isinstance(result, str) else json.dumps(result, ensure_ascii=False)
                return {"type": "tool_result", "tool_use_id": b.id, "content": content}
            except Exception as e:  # 도구 실패는 모델에게 알려 다른 방법을 찾게 한다
                log.warning("%s tool %s failed: %s", agent, b.name, e)
                return {"type": "tool_result", "tool_use_id": b.id, "content": f"도구 실행 실패: {e}", "is_error": True}

        results = await asyncio.gather(*(run_one(b) for b in uses))
        messages.append({"role": "user", "content": list(results)})

    raise AgentError(f"{agent}: {max_turns}턴 안에 결과를 제출하지 않았습니다")
