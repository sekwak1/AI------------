"""Re:Scene 백엔드. 실행: cd backend && .venv/bin/uvicorn app.main:app --reload --port 8787"""
from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .config import get_settings
from .data import all_works, find_work_by_query
from .llm import AgentError, AgentLog
from .simulate import SimulateError, simulate

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("rescene")


@asynccontextmanager
async def lifespan(_: FastAPI):
    s = get_settings()
    log.info("mode=%s model=%s", s.mode, s.model)
    if s.mode == "live":
        from .vectordb import ingest

        stats = await asyncio.to_thread(ingest)
        log.info("VectorDB 준비: %s", stats)
    yield


app = FastAPI(title="Re:Scene API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class SimulateRequest(BaseModel):
    work_id: str
    scene_id: str
    alternative_id: str | None = None
    hypothesis: str | None = Field(default=None, max_length=300)
    critics: list[str] | None = None


class SearchWorkRequest(BaseModel):
    query: str = Field(min_length=1, max_length=100)


@app.get("/api/health")
def health():
    s = get_settings()
    return {"ok": True, "mode": s.mode, "model": s.model if s.mode == "live" else None}


@app.get("/api/works")
def works():
    return {"mode": get_settings().mode, "works": all_works()}


@app.post("/api/simulate")
async def api_simulate(req: SimulateRequest):
    try:
        return await simulate(req.work_id, req.scene_id, req.alternative_id, req.hypothesis, req.critics)
    except SimulateError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except AgentError as e:
        log.exception("agent failed")
        raise HTTPException(status_code=502, detail=f"AI 응답 생성 실패: {e}")


@app.post("/api/search_work")
async def api_search_work(req: SearchWorkRequest):
    found = find_work_by_query(req.query)
    if found:
        return {"status": "found", "work": found}
    if get_settings().mode == "mock":
        return {
            "status": "insufficient",
            "message": "정보가 부족해요",
            "reason": "mock 모드(ANTHROPIC_API_KEY 없음)에서는 자유 모드 검색을 쓸 수 없어요",
        }
    from .agents.freemode import search_work_live

    alog = AgentLog(mode="live", model=get_settings().model)
    try:
        result = await search_work_live(req.query, alog)
    except AgentError as e:
        log.exception("free mode failed")
        raise HTTPException(status_code=502, detail=f"AI 응답 생성 실패: {e}")
    result["agent_log"] = alog.to_dict()
    return result
