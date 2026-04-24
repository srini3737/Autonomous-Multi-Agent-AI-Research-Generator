from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile


@dataclass(frozen=True)
class Paragraph:
    style: str
    text: str


def heading(level: int, text: str) -> Paragraph:
    return Paragraph(style=f"Heading{level}", text=text)


def bullet(text: str) -> Paragraph:
    return Paragraph(style="ListBullet", text=text)


def body(text: str) -> Paragraph:
    return Paragraph(style="Normal", text=text)


DOCUMENT_TITLE = "Autonomous Multi-Agent AI Research Generator"


def build_content() -> list[Paragraph]:
    return [
        Paragraph("Title", DOCUMENT_TITLE),
        body("Full Project Documentation"),
        body("Prepared from the current codebase implementation and setup instructions."),
        heading(1, "Project Description"),
        heading(3, "System Overview"),
        body(
            "The Autonomous Multi-Agent AI Research Generator is a full-stack academic research platform "
            "that automates the planning, retrieval, analysis, writing, and review of long-form research papers. "
            "It combines a FastAPI backend, a React frontend, Groq-hosted language models, arXiv retrieval, and "
            "retrieval-augmented generation to produce grounded research manuscripts from a user-supplied topic."
        ),
        body(
            "The system exposes a streaming API that emits live pipeline status updates and incremental writer output. "
            "On the frontend, users can select which agents to run, observe workflow progress in real time, inspect "
            "retrieved papers, review explainability panels for each phase, and download the final manuscript as a PDF."
        ),
        heading(3, "Problem Domain"),
        body(
            "Producing a high-quality literature-backed research draft is time-consuming because it requires topic "
            "framing, evidence collection, synthesis of findings, structured writing, and editorial review. Many AI "
            "tools generate fluent text, but they do not provide transparent phase-by-phase reasoning, source grounding, "
            "or a workflow that mirrors how a serious research assistant would operate."
        ),
        body(
            "This project addresses that gap by using specialized agents for distinct research tasks. Instead of relying "
            "on a single model pass, the system separates planning, retrieval, analysis, writing, and review so that "
            "each stage contributes a clear artifact and a traceable explanation."
        ),
        heading(3, "Core Technology Used"),
        bullet("FastAPI and Uvicorn for backend API development and streaming delivery."),
        bullet("React 19, Vite, and TypeScript for the frontend user interface."),
        bullet("Groq-hosted LLMs through LangChain Groq for multi-role model execution."),
        bullet("arXiv API for academic source discovery."),
        bullet("Chroma and sentence-transformers embeddings for retrieval-augmented context storage."),
        bullet("Python 3.10+ and Node.js 18+ for runtime support."),
        heading(3, "Key Capabilities"),
        bullet("Selective execution of planner, retriever, analyzer, writer, and reviewer agents."),
        bullet("Streaming paper generation over Server-Sent Events."),
        bullet("RAG-backed grounding using arXiv summaries and vector or lexical retrieval."),
        bullet("Citation mapping and source-aware manuscript generation."),
        bullet("Explainability panels that summarize what each agent did."),
        bullet("Confidence metrics including research depth, citation usage, and word count."),
        bullet("Client-side PDF export with preserved document hierarchy."),
        heading(3, "Target Users"),
        bullet("Students preparing early-stage literature reviews and topic syntheses."),
        bullet("Researchers who need a fast first draft grounded in discoverable sources."),
        bullet("Technical writers and analysts creating structured background papers."),
        bullet("Demonstration teams showcasing agentic AI workflows with transparent reasoning."),
        heading(1, "Application Scenarios"),
        heading(2, "Scenario 1: Rapid Literature Survey Drafting"),
        body(
            "A user enters a research topic such as generative AI in healthcare, selects all five agents, and starts "
            "the pipeline. The planner builds a formal research outline, the retriever gathers relevant arXiv papers, "
            "the analyzer identifies key trends and challenges, the writer streams the manuscript live, and the reviewer "
            "refines the final paper into a more coherent academic draft."
        ),
        heading(2, "Scenario 2: Explainable Multi-Agent Demonstration"),
        body(
            "An instructor or product presenter uses the platform to demonstrate how a multi-agent system decomposes a "
            "complex task. The audience can watch workflow status, see which agent is active, inspect live logs, review "
            "retrieved papers, and open explainability panels that summarize decisions made in each stage."
        ),
        heading(2, "Scenario 3: Research Topic Exploration with Partial Pipelines"),
        body(
            "A user may choose to run only a subset of agents, such as retrieval and analysis, to explore a topic before "
            "requesting a full paper. This selective execution makes the system useful not only for final draft generation "
            "but also for preliminary evidence gathering and thematic understanding."
        ),
        heading(1, "Technical Architecture"),
        heading(3, "Architecture Summary"),
        body(
            "The platform follows a full-stack architecture. The frontend collects user input and visualizes execution. "
            "The FastAPI backend orchestrates the multi-agent pipeline and streams updates through a single generation "
            "endpoint. The retrieval layer searches arXiv and stores paper summaries in a Chroma vector database. The "
            "LLM service routes each role to a Groq model configuration optimized for that phase."
        ),
        heading(3, "Component Interaction and Data Flow"),
        bullet("Frontend: Collects topic and selected agents, starts generation, renders logs, workflow, paper output, and metrics."),
        bullet("API Layer: Exposes `/api/health` for health checks and `/api/generate` for streaming pipeline execution."),
        bullet("Pipeline Manager: Normalizes selected agents, initializes state, runs each agent in order, and assembles the final result."),
        bullet("Retriever Layer: Searches arXiv, ingests summaries, stores vectorized chunks, and prepares contextual snippets."),
        bullet("LLM Service: Selects model and temperature by role and handles both standard and streaming text generation."),
        bullet("Frontend Result Layer: Displays the manuscript, citations, source panels, explainability details, and PDF export."),
        heading(3, "Agent Responsibilities"),
        bullet("Planner: Produces the academic outline, section goals, and structural decisions."),
        bullet("Retriever: Finds relevant papers, stores summaries, and builds citation-ready source context."),
        bullet("Analyzer: Synthesizes trends, key insights, challenges, and future signals from retrieved material."),
        bullet("Writer: Expands the plan and evidence into long-form academic prose and streams the draft live."),
        bullet("Reviewer: Revises clarity, coherence, structure, and citation consistency in the final output."),
        heading(3, "Model Routing Configuration"),
        body(
            "The backend maps roles to Groq-hosted models. Planner, retriever, and analyzer use `llama-3.1-8b-instant` "
            "with lower temperatures for speed and structural consistency. Writer and reviewer use `llama-3.3-70b-versatile` "
            "to support longer-form generation and revision with better fluency."
        ),
        heading(1, "Pre-requisites"),
        heading(3, "Software Requirements"),
        bullet("Python 3.10 or later."),
        bullet("Node.js 18 or later."),
        bullet("A Groq API key configured in the environment."),
        bullet("Git and a terminal environment such as PowerShell or bash."),
        heading(3, "Backend Dependencies"),
        bullet("crewai"),
        bullet("langchain"),
        bullet("langchain-community"),
        bullet("langchain-groq"),
        bullet("langchain-huggingface"),
        bullet("sentence-transformers"),
        bullet("fastapi"),
        bullet("uvicorn"),
        bullet("chromadb"),
        bullet("arxiv"),
        bullet("python-dotenv"),
        bullet("rich"),
        bullet("sse-starlette"),
        bullet("pydantic"),
        heading(3, "Frontend Dependencies"),
        bullet("react and react-dom"),
        bullet("vite and typescript"),
        bullet("framer-motion"),
        bullet("react-markdown"),
        bullet("lucide-react"),
        bullet("tailwindcss-related build tooling"),
        heading(3, "Environment Configuration"),
        body("Create a `.env` file in the project root with the required keys."),
        bullet("`GROQ_API_KEY=your_groq_api_key_here`"),
        bullet("`OPENAI_API_KEY=NA`"),
        body(
            "The current implementation relies on the Groq key for active LLM execution. The OpenAI key placeholder is "
            "kept for compatibility with existing imports and surrounding project assumptions."
        ),
        heading(2, "Prior Knowledge Required"),
        bullet("Python programming and package installation."),
        bullet("Basic React and frontend development concepts."),
        bullet("REST APIs, JSON, and streaming responses."),
        bullet("Fundamentals of retrieval-augmented generation and LLM prompting."),
        bullet("Basic familiarity with research workflows and citation-backed writing."),
        heading(1, "Project Objectives"),
        bullet("Build an end-to-end multi-agent system for automated academic research drafting."),
        bullet("Combine source retrieval, synthesis, writing, and review in a transparent workflow."),
        bullet("Expose real-time pipeline progress and streamed writer output to the user."),
        bullet("Support selective agent execution for different research needs."),
        bullet("Present grounded outputs using retrieved papers, citation previews, and quality metrics."),
        bullet("Deliver a polished frontend experience with exportable PDF output."),
        heading(1, "System Workflow"),
        body("The current workflow can be described as five milestones that reflect the runtime behavior of the system."),
        body("Milestone 1: Input Collection and Pipeline Initialization"),
        bullet("User signs in or enters the workspace, chooses agents, and submits a research topic."),
        bullet("Frontend sends a POST request to `/api/generate` with the selected topic and agent list."),
        bullet("Backend validates the request, normalizes agent order, and initializes state for the run."),
        body("Milestone 2: Planning and Retrieval"),
        bullet("Planner generates a formal outline with fixed academic sections and section-level goals."),
        bullet("Retriever searches arXiv, builds a paper catalog, ingests summaries into Chroma when available, and prepares citation context."),
        body("Milestone 3: Analysis and Drafting"),
        bullet("Analyzer produces synthesized research insights such as trends, challenges, and future directions."),
        bullet("Writer uses the outline, retrieval context, and analysis to stream the manuscript to the frontend in real time."),
        body("Milestone 4: Review and Final Assembly"),
        bullet("Reviewer edits the draft for coherence and final polish."),
        bullet("Pipeline manager resolves the final markdown, calculates metrics, and persists the output."),
        body("Milestone 5: Presentation and Export"),
        bullet("Frontend renders the final manuscript, citation tooltips, retrieved paper panels, explainability summaries, and metrics."),
        bullet("User can copy the content, regenerate the run, or download the output as a structured PDF."),
        heading(1, "Frontend Module Description"),
        heading(3, "Workspace and Run Experience"),
        body(
            "The React application supports a workspace flow in which the user configures a run, transitions to a dedicated "
            "run page, and then observes the entire pipeline in progress. Routing is handled client-side and the UI stores "
            "basic session information in local storage."
        ),
        heading(3, "Major Interface Panels"),
        bullet("Agent Selector: Chooses which agents participate in the run."),
        bullet("Agent Workflow: Shows ordered pipeline stages, active agent state, and completion summaries."),
        bullet("Thinking Logs: Displays real-time messages emitted by the backend."),
        bullet("Output Viewer: Renders the manuscript as a styled research paper using Markdown."),
        bullet("Retrieved Papers Panel: Opens quick source cards and paper details."),
        bullet("Explainable Modal: Shows role-specific summaries, sections, and artifacts for completed agents."),
        bullet("Confidence Metrics: Visualizes quality indicators such as accuracy, research depth, and word count."),
        heading(1, "Backend Module Description"),
        heading(3, "FastAPI Entry Point"),
        body(
            "The backend entry file defines the FastAPI application, configures CORS for local development, validates user "
            "requests through Pydantic models, and returns a `StreamingResponse` for the generation endpoint."
        ),
        heading(3, "Pipeline Manager"),
        body(
            "The pipeline manager is the orchestration core of the system. It initializes state, enforces agent order, emits "
            "Server-Sent Events for status and logs, calls each agent stage, builds the final metrics payload, and saves the "
            "completed markdown paper to the `outputs` directory."
        ),
        heading(3, "RAG Service"),
        body(
            "The retrieval service searches arXiv, normalizes paper metadata, stores summaries in a Chroma collection when "
            "vector dependencies are available, and falls back to lexical ranking if vector search is unavailable. This design "
            "allows the system to remain functional even when advanced retrieval dependencies fail."
        ),
        heading(3, "LLM Service"),
        body(
            "The LLM service centralizes model selection, temperatures, and message construction for each role. It supports "
            "both standard invocation and streaming generation so the writer can emit partial content progressively."
        ),
        heading(1, "Folder Structure"),
        body("The project is organized into backend services, agent definitions, tasks, tools, frontend source, and generated outputs."),
        bullet("`main.py` - FastAPI entry point and API routes."),
        bullet("`services/` - Core orchestration, retrieval, and LLM integration."),
        bullet("`agents/` - Agent identity modules for planner, retriever, analyzer, writer, and reviewer."),
        bullet("`tasks/` - Task definitions corresponding to major workflow phases."),
        bullet("`tools/` - Utility modules such as arXiv search and project tooling."),
        bullet("`frontend/src/components/` - UI components for workflow, logs, papers, metrics, and explainability."),
        bullet("`frontend/src/lib/` - Shared types and PDF export logic."),
        bullet("`outputs/` - Generated research artifacts."),
        bullet("`chroma_db/` - Local vector database persistence."),
        heading(1, "API Specification"),
        heading(3, "GET /api/health"),
        body("Returns a basic health payload containing service status and application version."),
        heading(3, "POST /api/generate"),
        body(
            "Accepts a JSON body with a research topic and a list of selected agents. The endpoint streams status events, "
            "agent lifecycle events, logs, writer chunks, output payloads, and a final completion result."
        ),
        bullet("Request field `topic`: research subject entered by the user."),
        bullet("Request field `agents`: ordered or unordered list of selected pipeline stages."),
        bullet("Response type: `text/event-stream`."),
        heading(1, "Outputs"),
        bullet("Streaming manuscript preview in the frontend paper viewer."),
        bullet("Final resolved markdown output persisted in `outputs/research_paper.md`."),
        bullet("Client-side PDF download for the final paper."),
        bullet("Retrieved paper summaries with metadata and source links."),
        bullet("Explainability summaries and confidence metrics."),
        heading(1, "Testing and Validation"),
        heading(2, "Current Validation Approach"),
        body(
            "The repository does not currently contain a formal automated test suite for the complete backend and frontend "
            "workflow. Validation is performed primarily through manual end-to-end runs, health checks, dependency setup, "
            "and targeted build or type-check commands."
        ),
        heading(2, "Manual Functional Checks"),
        bullet("Verify that the frontend can submit a topic and selected agents."),
        bullet("Verify that `/api/generate` streams incremental events without blocking."),
        bullet("Verify that writer output appears progressively in the paper viewer."),
        bullet("Verify that retrieved papers, metrics, and explainability panels populate after completion."),
        bullet("Verify that PDF export produces a readable structured research paper."),
        heading(2, "Known Verification Notes"),
        bullet("TypeScript project checks can be run using `npx tsc -b` inside `frontend`."),
        bullet("Backend startup can be validated through `uvicorn main:app --reload --host 0.0.0.0 --port 8000`."),
        bullet("A full frontend production build may depend on environment-specific native tooling behavior."),
        heading(1, "Advantages and Limitations"),
        heading(2, "Advantages"),
        bullet("Clear separation of responsibilities across specialized agents."),
        bullet("Grounding support through arXiv retrieval and contextual snippets."),
        bullet("Real-time progress visibility through streaming logs and status updates."),
        bullet("Explainable AI presentation through per-agent summaries and artifacts."),
        bullet("Modern frontend with strong user-facing feedback and export support."),
        heading(2, "Limitations"),
        bullet("Source retrieval is currently centered on arXiv and may not cover all academic domains equally well."),
        bullet("Quality still depends on external model behavior and the relevance of retrieved papers."),
        bullet("The final persisted backend artifact remains markdown, while the polished PDF export happens on the client."),
        bullet("Formal automated regression tests are not yet part of the repository."),
        bullet("Some runtime behavior depends on optional vector-store dependencies and local environment configuration."),
        heading(2, "Future Enhancements"),
        bullet("Add persistent user projects and saved research histories."),
        bullet("Support more scholarly databases and richer citation formats."),
        bullet("Introduce automated backend and frontend test coverage."),
        bullet("Add richer PDF formatting such as cover pages, author blocks, references styling, and figure support."),
        bullet("Enable collaborative workflows and cloud deployment for shared usage."),
        bullet("Expand explainability with source-to-paragraph provenance tracing."),
        heading(1, "Setup and Execution"),
        body("Backend setup and frontend setup follow the current project instructions."),
        bullet("Install backend packages with `pip install -r requirements.txt`."),
        bullet("Install frontend packages with `npm install` inside `frontend`."),
        bullet("Run the backend with `uvicorn main:app --reload --host 0.0.0.0 --port 8000`."),
        bullet("Run the frontend with `npm run dev`."),
        bullet("Open `http://localhost:5173` and start a research run from the workspace."),
        heading(1, "Conclusion"),
        body(
            "The Autonomous Multi-Agent AI Research Generator demonstrates a practical agentic architecture for research "
            "automation. By combining planning, retrieval, analysis, writing, and review with a transparent full-stack "
            "interface, the system moves beyond single-prompt generation and toward a more structured and inspectable "
            "research workflow."
        ),
        body(
            "Its current implementation already provides strong educational and prototyping value through live streaming, "
            "retrieval grounding, explainability panels, and exportable outputs. With expanded test coverage, broader source "
            "integration, and deeper collaboration features, the platform can evolve into an even more capable research assistant."
        ),
        heading(1, "Appendix"),
        body("Project Root Path: `c:\\Users\\HOME\\OneDrive\\Desktop\\MA\\autonomous-research-ai`"),
        body("Primary Setup Reference: `SETUP.md`"),
        body("Backend Entry File: `main.py`"),
        body("Core Orchestration File: `services/pipeline_manager.py`"),
        body("Frontend Entry File: `frontend/src/App.tsx`"),
    ]


def paragraph_xml(paragraph: Paragraph) -> str:
    style = paragraph.style
    text = escape(paragraph.text)
    return (
        "<w:p>"
        "<w:pPr>"
        f"<w:pStyle w:val=\"{style}\"/>"
        "</w:pPr>"
        "<w:r>"
        "<w:t xml:space=\"preserve\">"
        f"{text}"
        "</w:t>"
        "</w:r>"
        "</w:p>"
    )


def document_xml(paragraphs: Iterable[Paragraph]) -> str:
    body_xml = "".join(paragraph_xml(paragraph) for paragraph in paragraphs)
    sect_pr = (
        "<w:sectPr>"
        "<w:pgSz w:w=\"12240\" w:h=\"15840\"/>"
        "<w:pgMar w:top=\"1440\" w:right=\"1440\" w:bottom=\"1440\" w:left=\"1440\" "
        "w:header=\"720\" w:footer=\"720\" w:gutter=\"0\"/>"
        "</w:sectPr>"
    )
    return (
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>"
        "<w:document xmlns:wpc=\"http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas\" "
        "xmlns:mc=\"http://schemas.openxmlformats.org/markup-compatibility/2006\" "
        "xmlns:o=\"urn:schemas-microsoft-com:office:office\" "
        "xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" "
        "xmlns:m=\"http://schemas.openxmlformats.org/officeDocument/2006/math\" "
        "xmlns:v=\"urn:schemas-microsoft-com:vml\" "
        "xmlns:wp14=\"http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing\" "
        "xmlns:wp=\"http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing\" "
        "xmlns:w10=\"urn:schemas-microsoft-com:office:word\" "
        "xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\" "
        "xmlns:w14=\"http://schemas.microsoft.com/office/word/2010/wordml\" "
        "xmlns:wpg=\"http://schemas.microsoft.com/office/word/2010/wordprocessingGroup\" "
        "xmlns:wpi=\"http://schemas.microsoft.com/office/word/2010/wordprocessingInk\" "
        "xmlns:wne=\"http://schemas.microsoft.com/office/2006/wordml\" "
        "xmlns:wps=\"http://schemas.microsoft.com/office/word/2010/wordprocessingShape\" "
        "mc:Ignorable=\"w14 wp14\">"
        "<w:body>"
        f"{body_xml}"
        f"{sect_pr}"
        "</w:body>"
        "</w:document>"
    )


def styles_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:lang w:val="en-US"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="120" w:line="276" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:jc w:val="center"/>
      <w:spacing w:before="120" w:after="180"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="36"/>
      <w:szCs w:val="36"/>
      <w:color w:val="1F1F1F"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="240" w:after="80"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="28"/>
      <w:szCs w:val="28"/>
      <w:color w:val="2F5597"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="180" w:after="60"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="24"/>
      <w:szCs w:val="24"/>
      <w:color w:val="1F3763"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="140" w:after="40"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="22"/>
      <w:szCs w:val="22"/>
      <w:color w:val="404040"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="ListBullet">
    <w:name w:val="List Bullet"/>
    <w:basedOn w:val="Normal"/>
    <w:uiPriority w:val="99"/>
    <w:unhideWhenUsed/>
    <w:qFormat/>
    <w:pPr>
      <w:ind w:left="720" w:hanging="360"/>
      <w:spacing w:after="60"/>
    </w:pPr>
    <w:rPr>
      <w:sz w:val="22"/>
      <w:szCs w:val="22"/>
    </w:rPr>
  </w:style>
</w:styles>
"""


def content_types_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
"""


def package_rels_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"""


def document_rels_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
"""


def core_xml() -> str:
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
 xmlns:dc="http://purl.org/dc/elements/1.1/"
 xmlns:dcterms="http://purl.org/dc/terms/"
 xmlns:dcmitype="http://purl.org/dc/dcmitype/"
 xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>{escape(DOCUMENT_TITLE)}</dc:title>
  <dc:creator>Codex</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">{now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">{now}</dcterms:modified>
</cp:coreProperties>
"""


def app_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
 xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Office Word</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
  <Company></Company>
  <LinksUpToDate>false</LinksUpToDate>
  <SharedDoc>false</SharedDoc>
  <HyperlinksChanged>false</HyperlinksChanged>
  <AppVersion>16.0000</AppVersion>
</Properties>
"""


def build_docx(output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    paragraphs = build_content()

    with ZipFile(output_path, "w", compression=ZIP_DEFLATED) as archive:
        archive.writestr("[Content_Types].xml", content_types_xml())
        archive.writestr("_rels/.rels", package_rels_xml())
        archive.writestr("docProps/core.xml", core_xml())
        archive.writestr("docProps/app.xml", app_xml())
        archive.writestr("word/document.xml", document_xml(paragraphs))
        archive.writestr("word/styles.xml", styles_xml())
        archive.writestr("word/_rels/document.xml.rels", document_rels_xml())


if __name__ == "__main__":
    target = Path("outputs") / "Autonomous_Multi_Agent_AI_Research_Generator_Documentation.docx"
    build_docx(target)
    print(target.resolve())
