# Setup Guide

This guide gets Autonomous Research AI running locally. The backend is a FastAPI service that streams server-sent events, and the frontend is a React/Vite app that renders the live paper, workflow state, citations, and agent explanations.

## Prerequisites

- Python 3.10+
- Node.js 18+
- A Groq API key

## 1. Install Backend Dependencies

From the project root:

```bash
pip install -r requirements.txt
```

## 2. Configure Backend Environment

Create or update `.env` in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
OPENAI_API_KEY=NA
```

Required variables:

- `GROQ_API_KEY`: Used by the planner, retriever, analyzer, writer, and reviewer agents.
- `OPENAI_API_KEY`: Kept as `NA` for compatibility with imports that expect the variable to exist.

Optional variables:

- `ENABLE_VECTOR_INGEST=1`: Enables Chroma ingestion for retrieved arXiv summaries. Leave unset for the default lightweight retrieval path.

The backend also removes known dead local proxy values such as `http://127.0.0.1:9` during startup so local runs are not blocked by stale proxy settings.

## 3. Install Frontend Dependencies

From the `frontend` directory:

```bash
npm install
```

Create `frontend/.env.local` only when the backend is not running at the default URL:

```env
VITE_API_URL=http://localhost:8000
```

If `VITE_API_URL` is not set, the frontend uses `http://localhost:8000`.

## 4. Run the Backend

From the project root:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend URLs:

- API root: `http://localhost:8000`
- Health check: `http://localhost:8000/api/health`
- Interactive API docs: `http://localhost:8000/docs`

## 5. Run the Frontend

From `frontend/`:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## 6. Use the App

1. Open the frontend.
2. Sign up or sign in. This uses local browser storage only.
3. Choose the agents to include in the run.
4. Enter a research topic.
5. Optionally paste reference documentation to guide heading order, list/table rhythm, and formatting style.
6. Start the run and watch logs, workflow state, and streamed Markdown output.
7. Inspect retrieved papers, citation details, confidence metrics, and explainable agent panels.
8. Download the generated paper as Markdown or export it as PDF from the UI.

## 7. Build and Lint

From `frontend/`:

```bash
npm run build
npm run lint
```

## Backend API Summary

### `GET /api/health`

Checks whether the backend is running.

Example response:

```json
{
  "status": "ok",
  "version": "3.0.0"
}
```

### `POST /api/generate`

Starts a streamed paper generation run.

Request shape:

```json
{
  "topic": "Your research topic",
  "agents": ["planner", "retriever", "analyzer", "writer", "reviewer"],
  "reference_documentation": ""
}
```

Validation:

- `topic`: 3-500 characters.
- `agents`: at least one valid agent.
- `reference_documentation`: optional, up to 50,000 characters.

The response uses server-sent events. The frontend handles these event types:

- `status`: Pipeline initialization and model metadata.
- `agent_start`: Current agent and dependency warnings.
- `log`: Human-readable workflow log.
- `stream`: Live writer text chunk.
- `agent_complete`: Agent completion summary.
- `output`: Final Markdown paper.
- `complete`: Final result object with explanations, papers, citations, metrics, and workflow state.
- `error`: Runtime failure message.

## Generated Files

The latest generated paper is saved at:

```text
outputs/research_paper.md
```

The optional local Chroma directory is:

```text
chroma_db/
```

## Troubleshooting

### `GROQ_API_KEY is not set`

Confirm `.env` exists in the project root and contains a valid `GROQ_API_KEY`.

### Frontend cannot reach the backend

Check that the backend is running on port `8000`. If using a different backend URL, set `VITE_API_URL` in `frontend/.env.local`.

### arXiv retrieval fails

The pipeline continues with fallback context when arXiv is unavailable. Check runtime network access, then retry the run.

### Vector store setup is slow

Leave `ENABLE_VECTOR_INGEST` unset for normal local usage. Enable it only when you want Chroma-backed ingestion of retrieved abstracts.

### Generated output is shorter than expected

The writer requests long-form output, but final length depends on the Groq model response. Run the full agent set, include `writer` and `reviewer`, and provide reference documentation with the desired section structure when you need a longer paper.

### Browser shows an old frontend

Stop and restart `npm run dev`, then refresh the browser tab.
