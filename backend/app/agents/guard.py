"""검증: 실존 인물의 말을 지어낸 직접 인용을 막는다.

잡는 예:   니체는 "신은 죽었다"라고 말했다 / 아렌트가 '…'고 썼듯이 / “…”라고 마키아벨리는 강조했다
통과하는 예: 니체의 관점에서 보면 … / 마키아벨리는 이를 실패라 부르겠지만 (AI 평론가끼리의 반박)

흐름: 생성 → 검출되면 피드백과 함께 다시 생성 → 두 번 실패하면 문제 문장을 인용 없는 문장으로 바꾼다.
"""
from __future__ import annotations

import re
from typing import Awaitable, Callable

from ..llm import AgentLog

REAL_PEOPLE = [
    "니체", "프리드리히 니체", "아렌트", "한나 아렌트", "마키아벨리", "니콜로 마키아벨리",
    "소크라테스", "플라톤", "아리스토텔레스", "칸트", "헤겔", "마르크스", "쇼펜하우어", "키르케고르",
    "사르트르", "카뮈", "하이데거", "푸코", "홉스", "루소", "로크", "스피노자", "데카르트",
    "프로이트", "융", "비트겐슈타인", "베버", "공자", "맹자", "노자", "장자",
]
_NAMES = "|".join(sorted(map(re.escape, REAL_PEOPLE), key=len, reverse=True))
_QUOTE = r"[\"“”'‘’「」『』]"
_SAY = r"(?:말했|말한|썼|적었|했|주장했|강조했|선언했|단언했|경고했|역설했|남겼|이야기했)"

_PATTERNS = [
    # 따옴표 인용 + 라고/고 + 말했다 류, 같은 문장 안에 실존 인물 이름
    re.compile(rf"(?:{_NAMES})[^.!?。\n]{{0,60}}{_QUOTE}[^\"“”'‘’「」『』]{{2,}}{_QUOTE}\s*(?:이?라고|고)\s*{_SAY}"),
    re.compile(rf"{_QUOTE}[^\"“”'‘’「」『』]{{2,}}{_QUOTE}\s*(?:이?라고|고)\s*(?:{_NAMES})[^.!?。\n]{{0,20}}{_SAY}"),
    # 따옴표 없이: "니체는 … 라고 말했다"
    re.compile(rf"(?:{_NAMES})(?:은|는|이|가|께서)\s[^.!?。\n]{{2,80}}(?:이?라고|라며)\s*{_SAY}"),
    # "니체의 말처럼 …" 처럼 말 자체를 끌어오는 표현 + 따옴표
    re.compile(rf"(?:{_NAMES})의\s*(?:말|명언|문장|구절)(?:처럼|대로|을 빌리면)[^.!?。\n]{{0,40}}{_QUOTE}"),
]

_SENT_SPLIT = re.compile(r"(?<=[.!?。])\s+")


def has_fabricated_quote(text: str) -> bool:
    return any(p.search(text or "") for p in _PATTERNS)


def strip_quotes(text: str, fallback: str) -> str:
    """문제가 되는 문장만 빼고, 다 빠지면 인용 없는 대체 문장을 쓴다."""
    sentences = _SENT_SPLIT.split(text.strip())
    kept = [s for s in sentences if not has_fabricated_quote(s)]
    if not kept:
        return fallback
    if len(kept) < len(sentences):
        kept.append(fallback)
    return " ".join(kept)


FEEDBACK = (
    "방금 결과에 실존 인물이 실제로 한 말처럼 보이는 직접 인용(예: '니체는 \"…\"라고 말했다')이 있었습니다. "
    "실존 인물의 말을 따옴표로 인용하거나 '~라고 말했다/썼다'로 옮기지 말고, "
    "'~의 관점에서 보면', '~의 개념을 빌리면'처럼 개념을 풀어 쓰는 문장으로 다시 제출해 주세요."
)


async def guarded(
    generate: Callable[[str | None], Awaitable[dict]],
    fields: list[str],
    fallbacks: dict[str, str],
    alog: AgentLog,
    agent: str,
) -> dict:
    """generate(feedback) 를 최대 2번 시도. 두 번 다 걸리면 해당 필드를 인용 없는 문장으로 바꾼다."""
    feedback = None
    result: dict = {}
    for attempt in range(2):
        result = await generate(feedback)
        bad = [f for f in fields if has_fabricated_quote(str(result.get(f, "")))]
        if not bad:
            return result
        alog.quote_retries += 1
        alog.step(agent, "인용 검증 실패", f"{attempt + 1}회차 · {', '.join(bad)}")
        feedback = FEEDBACK
    for f in fields:
        if has_fabricated_quote(str(result.get(f, ""))):
            result[f] = strip_quotes(str(result[f]), fallbacks.get(f, ""))
            alog.quote_replaced += 1
    alog.step(agent, "인용 없는 문장으로 대체", ", ".join(fields))
    return result
