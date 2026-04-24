"""
FastAPI entry point for the Autonomous Multi-Agent AI Research Generator.
"""

import os
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

load_dotenv()


def _clear_dead_local_proxy() -> None:
    dead_proxy_values = {"http://127.0.0.1:9", "https://127.0.0.1:9"}
    proxy_keys = [
        "HTTP_PROXY",
        "HTTPS_PROXY",
        "ALL_PROXY",
        "GIT_HTTP_PROXY",
        "GIT_HTTPS_PROXY",
        "http_proxy",
        "https_proxy",
        "all_proxy",
    ]
    for key in proxy_keys:
        if os.environ.get(key) in dead_proxy_values:
            os.environ.pop(key, None)


_clear_dead_local_proxy()
os.environ.setdefault("OPENAI_API_KEY", "NA")

from services.pipeline_manager import normalize_agents, run_pipeline_streaming

VALID_AGENTS = {"planner", "retriever", "analyzer", "writer", "reviewer"}


class GenerateRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500, description="Research topic")
    agents: List[str] = Field(
        default=["planner", "retriever", "analyzer", "writer", "reviewer"],
        description="List of agents to include in the pipeline",
    )
    reference_documentation: Optional[str] = Field(
        default="",
        max_length=50000,
        description="Optional reference document whose structure should guide the generated paper",
    )


app = FastAPI(
    title="Autonomous Research AI",
    description="Production-ready multi-agent academic research platform powered by Groq.",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    return {"status": "ok", "version": "3.0.0"}


@app.post("/api/generate")
async def generate(req: GenerateRequest):
    invalid = set(req.agents) - VALID_AGENTS
    if invalid:
        raise HTTPException(status_code=422, detail=f"Unknown agents: {sorted(invalid)}")

    normalized_agents = normalize_agents(req.agents)
    if not normalized_agents:
        raise HTTPException(status_code=422, detail="At least one agent must be selected.")

    async def event_stream():
        async for chunk in run_pipeline_streaming(
            req.topic,
            normalized_agents,
            reference_documentation=req.reference_documentation or "",
        ):
            yield chunk

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
