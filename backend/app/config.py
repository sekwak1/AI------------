"""환경설정. backend/.env 를 읽고, 키가 없으면 mock 모드로 동작한다."""
from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"
KNOWLEDGE_DIR = BACKEND_DIR / "knowledge"
CHROMA_DIR = BACKEND_DIR / "chroma_data"

load_dotenv(BACKEND_DIR / ".env", override=False)

DEFAULT_MODEL = "claude-opus-5-5"
DEFAULT_EMBEDDING_MODEL = "jhgan/ko-sroberta-multitask"


@dataclass(frozen=True)
class Settings:
    anthropic_api_key: str | None
    model: str
    effort: str
    tmdb_api_key: str | None
    embedding_model: str
    forced_mode: str | None  # RESCENE_MODE=mock 이면 키가 있어도 mock

    @property
    def mode(self) -> str:
        if self.forced_mode == "mock" or not self.anthropic_api_key:
            return "mock"
        return "live"


@lru_cache
def get_settings() -> Settings:
    def env(name: str) -> str | None:
        value = os.getenv(name, "").strip()
        return value or None

    return Settings(
        anthropic_api_key=env("ANTHROPIC_API_KEY"),
        model=env("MODEL") or DEFAULT_MODEL,
        effort=env("EFFORT") or "medium",
        tmdb_api_key=env("TMDB_API_KEY"),
        embedding_model=env("EMBEDDING_MODEL") or DEFAULT_EMBEDDING_MODEL,
        forced_mode=(env("RESCENE_MODE") or "").lower() or None,
    )
