# Autonomous Research AI

Autonomous Research AI is a local FastAPI and React application for generating long-form academic research papers with an explainable multi-agent workflow. A user supplies a topic, chooses which agents should run, optionally pastes reference documentation to guide the paper structure, and receives a streamed Markdown manuscript with citations, retrieved-paper metadata, workflow logs, confidence metrics, and per-agent explanations.

## What It Does

- Plans an academic paper structure around the requested topic.
- Searches arXiv for relevant papers and builds a numbered citation map.
- Synthesizes research themes, trends, challenges, and gaps.
- Writes the manuscript section by section and streams the output to the UI.
- Optionally reviews and polishes the draft for tone, flow, and citation consistency.
- Saves the latest generated Markdown paper to `outputs/research_paper.md`.

The writer is configured for long-form output. With the full pipeline, it targets roughly 18,000-22,000 words, or about 40-50 pages after export, depending on model output length and the supplied reference structure.

## Architecture

The project has two runtime parts:

- `main.py`: FastAPI backend with health and streamed generation endpoints.
- `frontend/`: React, TypeScript, Vite, and Tailwind-based browser interface.

Core backend services:

- `services/llm_service.py`: Groq model routing, role-specific temperatures, normal calls, streaming calls, and model metadata.
- `services/pipeline_manager.py`: Agent ordering, dependency fallback behavior, server-sent events, long-form writing, explanations, metrics, and output persistence.
- `services/rag_service.py`: arXiv search, optional Chroma ingestion, vector retrieval when available, and lexical fallback over the local paper catalog.

Agent roles:

- `planner`: Creates the paper outline, title, structure decisions, and section goals.
- `retriever`: Searches arXiv, formats source metadata, and prepares citation context.
- `analyzer`: Extracts insights, trends, challenges, and research gaps.
- `writer`: Produces the long-form manuscript and streams each text chunk.
- `reviewer`: Revises the manuscript for academic tone, continuity, and citation consistency.

## Model Routing

The backend uses Groq through `langchain-groq`.

| Agent | Model | Temperature |
| --- | --- | --- |
| `planner` | `llama-3.1-8b-instant` | `0.2` |
| `retriever` | `llama-3.1-8b-instant` | `0.1` |
| `analyzer` | `llama-3.1-8b-instant` | `0.2` |
| `writer` | `llama-3.3-70b-versatile` | `0.35` |
| `reviewer` | `llama-3.3-70b-versatile` | `0.15` |

## Requirements

- Python 3.10+
- Node.js 18+
- A Groq API key

## Quick Start

Install backend dependencies from the project root:

```bash
pip install -r requirements.txt
```

Create `.env` in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
OPENAI_API_KEY=NA
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

Run the backend from the project root:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Run the frontend from `frontend/`:

```bash
npm run dev
```

Open `http://localhost:5173`.

## API

### `GET /api/health`

Returns backend status and API version.

```json
{
  "status": "ok",
  "version": "3.0.0"
}
```

### `POST /api/generate`

Starts a streamed research run.

Request body:

```json
{
  "topic": "Retrieval augmented generation in medical question answering",
  "agents": ["planner", "retriever", "analyzer", "writer", "reviewer"],
  "reference_documentation": ""
}
```

Rules:

- `topic` must be 3-500 characters.
- `agents` must contain at least one of `planner`, `retriever`, `analyzer`, `writer`, or `reviewer`.
- `reference_documentation` is optional and capped at 50,000 characters.

The endpoint returns `text/event-stream`. The frontend handles these event types:

- `status`: Pipeline initialization, selected agents, model metadata, and reference-document status.
- `agent_start`: Current agent plus any missing upstream dependencies.
- `log`: Human-readable workflow log.
- `stream`: Live writer text chunk.
- `agent_complete`: Agent completion summary and fallback flag.
- `output`: Final Markdown paper.
- `complete`: Final result object with explanations, papers, citations, metrics, and workflow state.
- `error`: Runtime failure message.

## Reference Documentation

The optional reference documentation field is used as a structure guide, not as a source to cite. The backend extracts headings, numbered sections, list patterns, table cues, and emphasis style, then asks the writer and reviewer to preserve that document rhythm while writing about the requested topic.

## Configuration

Backend environment variables:

- `GROQ_API_KEY`: Required. Used by every LLM-backed agent.
- `OPENAI_API_KEY`: Set to `NA` for compatibility with imports that expect it.
- `ENABLE_VECTOR_INGEST`: Optional. Set to `1`, `true`, or `yes` to ingest retrieved arXiv summaries into Chroma.

Frontend environment variables:

- `VITE_API_URL`: Optional. Defaults to `http://localhost:8000`.

Example `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

## Output

The backend writes the latest generated paper to:

```text
outputs/research_paper.md
```

When vector ingestion is enabled, Chroma stores local data under:

```text
chroma_db/
```

## Useful Commands

Run backend:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Run frontend:

```bash
cd frontend
npm run dev
```

Build frontend:

```bash
cd frontend
npm run build
```

Lint frontend:

```bash
cd frontend
npm run lint
```

## Notes

- arXiv retrieval requires runtime network access.
- The backend clears known dead local proxy values such as `http://127.0.0.1:9` before startup.
- Vector ingestion is optional; the default retrieval path works without Chroma-backed search.
- If an upstream agent is skipped, downstream agents continue with available artifacts and explicit fallback behavior.
- The reviewer output becomes the final paper when the reviewer runs. Otherwise, the best available artifact is returned.
- Frontend authentication is local browser state only. It is useful for the demo flow, but it is not a server-backed identity system.
