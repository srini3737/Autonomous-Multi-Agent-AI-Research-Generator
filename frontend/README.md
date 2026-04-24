# Autonomous Research AI Frontend

This is the React, TypeScript, and Vite frontend for Autonomous Research AI. It connects to the FastAPI backend, starts streamed research runs, renders generated Markdown, and exposes workflow logs, agent explanations, retrieved paper details, citation metadata, confidence metrics, and export actions.

## Main Features

- Landing, signup, login, workspace, and active-run views.
- Local browser session persistence through `localStorage`.
- Agent selection for planner, retriever, analyzer, writer, and reviewer.
- Optional reference documentation input for structure-guided generation.
- Server-sent event parsing over `fetch()` streaming and `ReadableStream`.
- Live Markdown rendering as writer chunks arrive.
- Citation-aware retrieved-paper detail panels.
- Explainable agent modal views.
- Confidence metrics and workflow status.
- Markdown and PDF export helpers for generated papers.

## Environment

The frontend reads the backend URL from `VITE_API_URL`.

Create `frontend/.env.local` when the backend is not running at the default URL:

```env
VITE_API_URL=http://localhost:8000
```

Default:

```text
http://localhost:8000
```

## Commands

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Lint:

```bash
npm run lint
```

## Backend Contract

The frontend posts to:

```text
POST /api/generate
```

Request body:

```json
{
  "topic": "Research topic",
  "agents": ["planner", "retriever", "analyzer", "writer", "reviewer"],
  "reference_documentation": ""
}
```

The backend responds with `text/event-stream`. The UI currently handles these event types:

- `status`
- `log`
- `agent_start`
- `agent_complete`
- `stream`
- `output`
- `complete`
- `error`

The final `complete` event includes generated output, agent explanations, retrieved papers, citation metadata, confidence metrics, and workflow status.

## Important Files

- `src/App.tsx`: Top-level routing, local session state, generation flow, and SSE parsing.
- `src/components/AgentSelector.tsx`: Agent selection UI.
- `src/components/AgentWorkflow.tsx`: Run progress and workflow state.
- `src/components/TopicInput.tsx`: Topic and reference-documentation input.
- `src/components/ThinkingLogs.tsx`: Runtime log display.
- `src/components/OutputViewer.tsx`: Markdown output rendering.
- `src/components/ExplainableModal.tsx`: Agent explanation details.
- `src/components/RetrievedPapersPanel.tsx`: Source paper list.
- `src/components/PaperDetailsModal.tsx`: Citation and paper metadata.
- `src/components/ConfidenceMetrics.tsx`: Accuracy and research-depth metrics.
- `src/lib/types.ts`: Shared frontend data types.
- `src/lib/pdf.ts`: PDF download helper.

## Development Notes

- Keep `VITE_API_URL` aligned with the backend port.
- Routes are managed manually in `App.tsx` with browser history state.
- Authentication is local browser state only; it is not backed by a server identity provider.
- Generation expects a streaming response. A non-streaming backend response will not update the UI incrementally.
- The reference-documentation field guides structure and formatting rhythm; it is not treated as a citation source.
