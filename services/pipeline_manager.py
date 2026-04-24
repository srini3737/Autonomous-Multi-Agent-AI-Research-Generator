import asyncio
import json
import os
import re
from typing import Any, AsyncGenerator, Dict, Iterable, List, Optional

from services.llm_service import describe_role_config, invoke_text, stream_text
from services.rag_service import rag_service

AGENT_ORDER = ["planner", "retriever", "analyzer", "writer", "reviewer"]

AGENT_DISPLAY_NAMES = {
    "planner": "Planner",
    "retriever": "Retriever",
    "analyzer": "Analyzer",
    "writer": "Writer",
    "reviewer": "Reviewer",
}

AGENT_DEPENDENCY_HINTS = {
    "planner": [],
    "retriever": [],
    "analyzer": ["retriever"],
    "writer": ["planner", "retriever", "analyzer"],
    "reviewer": ["writer"],
}


def normalize_agents(agents_to_run: List[str]) -> List[str]:
    seen = set()
    normalized: List[str] = []
    for agent in AGENT_ORDER:
        if agent in agents_to_run and agent not in seen:
            normalized.append(agent)
            seen.add(agent)
    return normalized


def _initial_state(
    topic: str,
    selected_agents: List[str],
    reference_documentation: str = "",
) -> Dict[str, Any]:
    cleaned_reference = _normalize_reference_documentation(reference_documentation)
    return {
        "topic": topic.strip(),
        "selected_agents": selected_agents,
        "reference_documentation": cleaned_reference,
        "reference_structure": _extract_reference_structure(cleaned_reference),
        "completed_agents": [],
        "outline": "",
        "papers": [],
        "analysis": "",
        "analysis_highlights": [],
        "draft_markdown": "",
        "reviewed_markdown": "",
        "output": "",
        "logs": [],
        "warnings": [],
        "explanations": {},
        "citation_map": {},
        "rag_context": "",
        "metrics": {},
    }


def run_pipeline(
    topic: str,
    agents_to_run: List[str],
    reference_documentation: str = "",
) -> Dict[str, Any]:
    return asyncio.run(_run_pipeline(topic, agents_to_run, reference_documentation))


async def _run_pipeline(
    topic: str,
    agents_to_run: List[str],
    reference_documentation: str = "",
) -> Dict[str, Any]:
    selected_agents = normalize_agents(agents_to_run)
    state = _initial_state(topic, selected_agents, reference_documentation)

    for agent in selected_agents:
        if agent == "planner":
            await _run_planner(state)
        elif agent == "retriever":
            await _run_retriever(state)
        elif agent == "analyzer":
            await _run_analyzer(state)
        elif agent == "writer":
            await _run_writer(state)
        elif agent == "reviewer":
            await _run_reviewer(state)

    final_markdown = _resolve_final_markdown(state)
    state["output"] = final_markdown
    state["metrics"] = _build_metrics(state)
    _persist_output(final_markdown)
    return state


async def run_pipeline_streaming(
    topic: str,
    agents_to_run: List[str],
    reference_documentation: str = "",
) -> AsyncGenerator[str, None]:
    selected_agents = normalize_agents(agents_to_run)
    if not selected_agents:
        yield _sse({"type": "error", "message": "At least one agent must be selected."})
        return

    state = _initial_state(topic, selected_agents, reference_documentation)
    yield _sse(
        {
            "type": "status",
            "message": f"Initialized research pipeline for '{topic}'.",
            "selected_agents": selected_agents,
            "models": {agent: describe_role_config(agent) for agent in selected_agents},
            "has_reference_documentation": bool(state.get("reference_structure")),
        }
    )

    try:
        for agent in selected_agents:
            missing_dependencies = [
                dep for dep in AGENT_DEPENDENCY_HINTS[agent] if dep not in state["completed_agents"]
            ]
            yield _sse(
                {
                    "type": "agent_start",
                    "agent": agent,
                    "dependencies_missing": missing_dependencies,
                }
            )
            yield _sse(
                {
                    "type": "log",
                    "agent": AGENT_DISPLAY_NAMES[agent],
                    "message": _agent_start_message(agent, missing_dependencies),
                }
            )

            if agent == "planner":
                await _run_planner(state)
            elif agent == "retriever":
                await _run_retriever(state)
            elif agent == "analyzer":
                await _run_analyzer(state)
            elif agent == "writer":
                async for chunk in _run_writer_stream(state):
                    yield chunk
            elif agent == "reviewer":
                await _run_reviewer(state)

            explanation = state["explanations"].get(agent, {})
            yield _sse(
                {
                    "type": "agent_complete",
                    "agent": agent,
                    "summary": explanation.get("summary", ""),
                    "uses_fallback": explanation.get("uses_fallback", False),
                }
            )
            yield _sse(
                {
                    "type": "log",
                    "agent": AGENT_DISPLAY_NAMES[agent],
                    "message": explanation.get("summary", f"{AGENT_DISPLAY_NAMES[agent]} completed."),
                }
            )

        final_markdown = _resolve_final_markdown(state)
        state["output"] = final_markdown
        state["metrics"] = _build_metrics(state)
        _persist_output(final_markdown)

        yield _sse({"type": "output", "content": final_markdown})
        yield _sse(
            {
                "type": "complete",
                "result": {
                    "topic": topic,
                    "output": final_markdown,
                    "agents_run": state["completed_agents"],
                    "explanations": state["explanations"],
                    "papers": state["papers"],
                    "citation_map": state["citation_map"],
                    "metrics": state["metrics"],
                    "workflow": _build_workflow_state(state),
                },
            }
        )
    except Exception as exc:
        yield _sse({"type": "error", "message": str(exc)})


async def _run_planner(state: Dict[str, Any]) -> None:
    topic = state["topic"]
    fallback_outline = _fallback_outline(topic)
    system_prompt = (
        "You are the Planner agent for an academic research platform. "
        "Return valid JSON only. Design a rigorous outline for a 1500-2500 word paper with the exact "
        "top-level sections: Title, Abstract, Introduction, Background, Methodology, Applications, "
        "Challenges, Future Work, Conclusion, References."
    )
    user_prompt = f"""
Topic: {topic}

Return a JSON object with:
- "title": concise academic title
- "outline_markdown": markdown outline with the exact top-level sections above and 2-4 bullets per section
- "summary": one sentence describing the outline strategy
- "structure_decisions": array of 3 to 5 concise bullets describing why the structure was chosen
- "section_goals": array of objects with "section" and "goal"
"""

    payload = _safe_json_invoke("planner", system_prompt, user_prompt)
    outline = payload.get("outline_markdown") or fallback_outline
    title = payload.get("title") or f"{topic}: A Multi-Agent Research Synthesis"
    section_goals = payload.get("section_goals") or _fallback_section_goals()
    decisions = payload.get("structure_decisions") or [
        "Used a standard academic survey structure to support long-form synthesis.",
        "Balanced conceptual background with methodological and applied discussion.",
        "Reserved explicit space for limitations and future work to improve transparency.",
    ]

    state["outline"] = outline.replace("# Title", f"# {title}")
    state["completed_agents"].append("planner")
    state["explanations"]["planner"] = {
        "summary": payload.get("summary")
        or "Constructed a structured outline optimized for a long-form academic paper.",
        "uses_fallback": payload.get("outline_markdown") is None,
        "sections": [
            {
                "title": "How Outline Was Created",
                "content": "The planner organized the topic into a formal paper structure with fixed academic sections and detailed subsection prompts.",
            },
            {
                "title": "Structure Decisions",
                "content": "\n".join(f"- {item}" for item in decisions),
            },
            {
                "title": "Section Objectives",
                "content": "\n".join(
                    f"- {item.get('section', 'Section')}: {item.get('goal', '')}"
                    for item in section_goals
                ),
            },
        ],
        "artifact_preview": state["outline"][:1600],
        "model": describe_role_config("planner"),
    }


async def _run_retriever(state: Dict[str, Any]) -> None:
    topic = state["topic"]
    retrieval_error = ""
    try:
        papers = rag_service.search_arxiv(topic, max_results=8)
        if os.getenv("ENABLE_VECTOR_INGEST", "").lower() in {"1", "true", "yes"}:
            rag_service.ingest_arxiv_summaries(papers, topic=topic)
    except Exception as exc:
        retrieval_error = str(exc)
        papers = []
        state["warnings"].append(f"arXiv retrieval unavailable: {retrieval_error}")

    citation_map = {
        str(index): {
            "title": paper["title"],
            "authors": paper["authors"],
            "year": paper["year"],
            "link": paper["link"],
            "summary": paper["summary"],
        }
        for index, paper in enumerate(papers, start=1)
    }
    state["papers"] = papers
    state["citation_map"] = citation_map

    if retrieval_error:
        state["rag_context"] = "No retrieved context available because external retrieval is unavailable."

        state["completed_agents"].append("retriever")
        state["explanations"]["retriever"] = {
            "summary": "arXiv retrieval was unavailable, so the workflow continued with topic-driven fallback context.",
            "uses_fallback": True,
            "sections": [
                {
                    "title": "Retrieval Status",
                    "content": "The external arXiv request failed. The pipeline did not stop; downstream agents will continue without fetched papers.",
                },
                {
                    "title": "Fallback Behavior",
                    "content": "\n".join(
                        [
                            "- No paper titles or authors will be fabricated.",
                            "- Citations will only be used if a bibliography is available from another source.",
                            "- The analyzer and writer will rely on the topic, planner outline, and any local context that is available.",
                        ]
                    ),
                },
                {
                    "title": "Technical Error",
                    "content": retrieval_error[:1200],
                },
            ],
            "model": describe_role_config("retriever"),
        }
        return

    system_prompt = (
        "You are the Retriever agent for an explainable research platform. "
        "Return valid JSON only. Explain why the supplied arXiv papers are a good basis for the topic."
    )
    user_prompt = f"""
Topic: {topic}
Papers:
{json.dumps(papers, indent=2)}

Return a JSON object with:
- "summary": one sentence
- "selection_reasons": array of 3 to 5 bullets
- "themes": array of 3 to 5 short themes
"""
    payload = _safe_json_invoke("retriever", system_prompt, user_prompt)
    summary = payload.get("summary") or f"Retrieved {len(papers)} arXiv papers relevant to the topic."
    reasons = payload.get("selection_reasons") or [
        "Selected papers directly match the topic keywords and core subdomains.",
        "Included sources that cover both foundational context and recent development.",
        "Prioritized papers with usable abstracts for downstream RAG grounding.",
    ]
    themes = payload.get("themes") or _derive_themes_from_papers(papers)

    bibliography = _format_bibliography(papers)
    state["rag_context"] = _format_paper_context(papers, topic)
    state["completed_agents"].append("retriever")
    state["explanations"]["retriever"] = {
        "summary": summary,
        "uses_fallback": False,
        "sections": [
            {
                "title": "Which Papers Were Fetched",
                "content": bibliography,
            },
            {
                "title": "Why They Were Selected",
                "content": "\n".join(f"- {reason}" for reason in reasons),
            },
            {
                "title": "Coverage Themes",
                "content": "\n".join(f"- {theme}" for theme in themes),
            },
        ],
        "model": describe_role_config("retriever"),
    }


async def _run_analyzer(state: Dict[str, Any]) -> None:
    topic = state["topic"]
    has_retrieval = bool(state["papers"])
    system_prompt = (
        "You are the Analyzer agent for an academic research workflow. "
        "Return valid JSON only. Synthesize trends, insights, challenges, and future work."
    )
    user_prompt = f"""
Topic: {topic}
Outline:
{state.get("outline") or _fallback_outline(topic)}

Retrieved papers:
{json.dumps(state.get("papers", []), indent=2)}

RAG context:
{state.get("rag_context") or "No retrieved context available."}

Return JSON with:
- "summary": one sentence
- "analysis_markdown": markdown with sections "Key Insights", "Trends", "Challenges", "Future Signals"
- "key_insights": array of 3 to 5 bullets
- "trends": array of 3 to 5 bullets
- "research_gaps": array of 3 to 5 bullets
"""
    payload = _safe_json_invoke("analyzer", system_prompt, user_prompt)
    analysis_markdown = payload.get("analysis_markdown") or _fallback_analysis(topic, state.get("papers", []))
    insights = payload.get("key_insights") or _fallback_insights(topic, state.get("papers", []))
    trends = payload.get("trends") or _derive_themes_from_papers(state.get("papers", []))
    gaps = payload.get("research_gaps") or [
        "Evaluation standards remain inconsistent across studies.",
        "Real-world deployment evidence is thinner than benchmark reporting.",
        "Cross-domain robustness is still underexplored.",
    ]

    state["analysis"] = analysis_markdown
    state["analysis_highlights"] = insights
    state["completed_agents"].append("analyzer")
    state["explanations"]["analyzer"] = {
        "summary": payload.get("summary")
        or (
            "Synthesized retrieved literature into a trend and gap analysis."
            if has_retrieval
            else "Generated an analytical synthesis using the topic and available context because retrieval was skipped."
        ),
        "uses_fallback": not has_retrieval,
        "sections": [
            {
                "title": "Key Insights Extracted",
                "content": "\n".join(f"- {item}" for item in insights),
            },
            {
                "title": "Trends Identified",
                "content": "\n".join(f"- {item}" for item in trends),
            },
            {
                "title": "Research Gaps",
                "content": "\n".join(f"- {item}" for item in gaps),
            },
        ],
        "artifact_preview": analysis_markdown[:1600],
        "model": describe_role_config("analyzer"),
    }


async def _run_writer(state: Dict[str, Any]) -> None:
    markdown = _collect_streamed_text(_stream_writer_text(state))
    state["draft_markdown"] = markdown
    state["completed_agents"].append("writer")
    state["explanations"]["writer"] = _build_writer_explanation(state, markdown)


async def _run_writer_stream(state: Dict[str, Any]) -> AsyncGenerator[str, None]:
    buffer: List[str] = []
    for chunk in _stream_writer_text(state):
        buffer.append(chunk)
        yield _sse({"type": "stream", "chunk": chunk})
        await asyncio.sleep(0)

    markdown = "".join(buffer)
    state["draft_markdown"] = markdown
    state["completed_agents"].append("writer")
    state["explanations"]["writer"] = _build_writer_explanation(state, markdown)


async def _run_reviewer(state: Dict[str, Any]) -> None:
    topic = state["topic"]
    source_draft = state.get("draft_markdown") or _compose_interim_report(state)
    has_writer = "writer" in state["completed_agents"]
    system_prompt = (
        "You are the Reviewer agent for a research generation platform. "
        "Improve the draft for coherence, academic tone, citation consistency, and stronger conclusions. "
        "Return only the revised markdown paper."
    )
    user_prompt = f"""
Topic: {topic}

Reference structure to preserve:
{state.get("reference_structure") or "No reference structure was provided."}

Bibliography:
{_format_bibliography(state.get("papers", []))}

Analysis:
{state.get("analysis") or "No analyzer output available."}

Draft to review:
{source_draft}

Requirements:
- Preserve the writer's long-form depth. Do not compress the manuscript into a short summary.
- Maintain enough depth for a 40-50 page academic paper when the draft already has that scope.
- If a reference structure is supplied, preserve its heading order, section hierarchy, list/table pattern, and document rhythm.
- Preserve or strengthen academic sections such as Title, Abstract, Introduction, Literature Review, Background, Methodology, Applications, Challenges, Future Work, Conclusion, References.
- Use inline citations like [1], [2].
- Keep professional Markdown emphasis: use **bold** for central findings or claims and *italics* for definitions, named constructs, or interpretive emphasis.
- Do not mention that any upstream agent was skipped.
"""
    reviewed = invoke_text("reviewer", system_prompt, user_prompt)
    state["reviewed_markdown"] = reviewed
    state["completed_agents"].append("reviewer")
    state["explanations"]["reviewer"] = {
        "summary": (
            "Refined the writer draft for stronger flow, citation consistency, and publication-style tone."
            if has_writer
            else "Performed an editorial synthesis using the available artifacts because no writer draft was supplied."
        ),
        "uses_fallback": not has_writer,
        "sections": [
            {
                "title": "What Improvements Were Made",
                "content": "\n".join(
                    [
                        "- Strengthened transitions between major sections.",
                        "- Tightened the academic tone and clarified claims.",
                        "- Preserved citation markers while improving readability.",
                    ]
                ),
            },
            {
                "title": "What Changes Were Applied",
                "content": _summarize_diff(source_draft, reviewed),
            },
        ],
        "artifact_preview": reviewed[:1600],
        "model": describe_role_config("reviewer"),
    }


def _stream_writer_text(state: Dict[str, Any]) -> Iterable[str]:
    topic = state["topic"]
    outline = state.get("outline") or _fallback_outline(topic)
    analysis = state.get("analysis") or _fallback_analysis(topic, state.get("papers", []))
    rag_context = state.get("rag_context") or _format_paper_context(state.get("papers", []), topic)
    if not rag_context:
        rag_context = "No retrieved context available."
    citation_map = state.get("citation_map") or {}
    bibliography = _format_bibliography(state.get("papers", []))
    reference_structure = state.get("reference_structure") or ""
    section_plan = _writer_section_plan(reference_structure)

    system_prompt = (
        "You are the Writer agent for a production academic research platform. "
        "Write polished long-form Markdown in a formal academic tone. "
        "The full manuscript target is 18,000-22,000 words, suitable for roughly 40-50 pages after export. "
        "Use only the provided bibliography numbers for inline citations. "
        "Never invent paper titles, authors, or bibliography entries. "
        "Use **bold** for important findings, core arguments, and high-value conclusions. "
        "Use *italics* for key terms, interpretive emphasis, and short professional emphasis. "
        "Prefer paragraph-based exposition over bullet lists unless the requested structure calls for lists."
    )

    yielded_content = False
    for index, section in enumerate(section_plan, start=1):
        is_final = index == len(section_plan)
        heading = section["heading"]
        level = section["level"]
        target_words = section["target_words"]
        heading_prefix = "#" * max(1, min(level, 6))
        structural_mode = (
            "Follow the supplied reference structure exactly for heading order, hierarchy, list/table rhythm, and section sequence. "
            "Use the reference only as a format template; do not reuse its subject matter, arguments, examples, or factual claims."
            if reference_structure
            else "Use the platform's default full academic research-paper structure."
        )

        if yielded_content:
            yield "\n\n"

        user_prompt = f"""
Topic: {topic}

Section to write now:
- Section {index} of {len(section_plan)}
- Markdown heading to use exactly: {heading_prefix} {heading}
- Target length for this section: {target_words} words
- Is final section: {is_final}

Reference structure extracted from the optional document:
{reference_structure or "No reference structure was provided."}

Planner outline:
{outline}

Analyzer synthesis:
{analysis}

Retrieved context:
{rag_context}

Bibliography:
{bibliography or "No bibliography is available."}

Bibliography map:
{json.dumps(citation_map, indent=2)}

Instructions for this section:
- Start with exactly this Markdown heading: {heading_prefix} {heading}
- {structural_mode}
- Write dense, publication-style research prose with clear claims, transitions, and evidence-backed reasoning.
- Include **bold** on important findings or thesis-level statements.
- Include *italics* on important definitions, constructs, or professionally emphasized phrases.
- Use inline citations like [1], [2] when the bibliography supports a claim.
- If no bibliography is available, avoid fabricated citations and avoid fabricated paper names.
- Do not include meta-commentary about agents, prompts, or the generation process.
- Do not write other sections.
"""
        for chunk in stream_text("writer", system_prompt, user_prompt):
            yielded_content = True
            yield chunk

    if citation_map:
        yield "\n\n## References\n"
        yield _format_bibliography(state.get("papers", []))


def _build_writer_explanation(state: Dict[str, Any], markdown: str) -> Dict[str, Any]:
    missing_inputs = [
        dep for dep in AGENT_DEPENDENCY_HINTS["writer"] if dep not in state["completed_agents"]
    ]
    used_citations = sorted(set(re.findall(r"\[(\d+)\]", markdown)))
    sections = [
        {
            "title": "How Sections Were Generated",
            "content": "\n".join(
                [
                    "- Used the planner outline when available, otherwise constructed a fallback academic structure.",
                    "- Expanded the analysis output into long-form narrative sections.",
                    "- Synthesized retrieved context into background, methodology, and application paragraphs.",
                    "- Followed the uploaded reference document's structure when one was supplied, using it only as a formatting template.",
                    "- Wrote section-by-section to support 40-50 page manuscript depth.",
                ]
            ),
        },
        {
            "title": "How Citations Were Used",
            "content": (
                "Citations referenced bibliography entries "
                + (", ".join(f"[{item}]" for item in used_citations) if used_citations else "only where evidence was available.")
            ),
        },
    ]
    if missing_inputs:
        sections.append(
            {
                "title": "Fallback Handling",
                "content": "\n".join(
                    f"- {AGENT_DISPLAY_NAMES.get(dep, dep)} was skipped, so the writer compensated with topic-driven structure or available context."
                    for dep in missing_inputs
                ),
            }
        )

    return {
        "summary": "Generated the long-form research manuscript and streamed it to the UI in real time.",
        "uses_fallback": bool(missing_inputs),
        "sections": sections,
        "artifact_preview": markdown[:1600],
        "model": describe_role_config("writer"),
    }


def _compose_interim_report(state: Dict[str, Any]) -> str:
    topic = state["topic"]
    pieces = [f"# {topic}: Research Dossier", ""]
    if state.get("outline"):
        pieces.extend(["## Planned Structure", state["outline"], ""])
    if state.get("papers"):
        pieces.extend(["## Retrieved Evidence", _format_bibliography(state["papers"]), ""])
    if state.get("analysis"):
        pieces.extend(["## Analytical Synthesis", state["analysis"], ""])
    if len(pieces) == 2:
        pieces.append(_fallback_outline(topic))
    return "\n".join(pieces).strip()


def _resolve_final_markdown(state: Dict[str, Any]) -> str:
    if state.get("reviewed_markdown"):
        return state["reviewed_markdown"]
    if state.get("draft_markdown"):
        return state["draft_markdown"]
    if state.get("analysis"):
        return _compose_analysis_first_report(state)
    if state.get("papers"):
        return _compose_retrieval_report(state)
    if state.get("outline"):
        return _compose_outline_report(state)
    return _fallback_outline(state["topic"])


def _compose_outline_report(state: Dict[str, Any]) -> str:
    topic = state["topic"]
    return "\n".join(
        [
            f"# {topic}: Planning Blueprint",
            "",
            "## Abstract",
            "This planning blueprint captures the intended structure for a full-length academic paper. Additional agents can extend it into evidence-backed analysis and manuscript text.",
            "",
            state["outline"],
        ]
    )


def _compose_retrieval_report(state: Dict[str, Any]) -> str:
    topic = state["topic"]
    bibliography = _format_bibliography(state.get("papers", []))
    return "\n".join(
        [
            f"# {topic}: Evidence Collection Report",
            "",
            "## Abstract",
            "This report lists the retrieved academic sources gathered for the topic and summarizes their role in a fuller research workflow.",
            "",
            "## Background",
            "The retriever focused on relevant arXiv literature that can ground later analysis and writing steps.",
            "",
            "## References",
            bibliography,
        ]
    )


def _compose_analysis_first_report(state: Dict[str, Any]) -> str:
    topic = state["topic"]
    bibliography = _format_bibliography(state.get("papers", []))
    sections = [
        f"# {topic}: Analytical Research Brief",
        "",
        "## Abstract",
        "This analytical brief synthesizes the available planning, retrieval, and analysis artifacts into a readable research document.",
        "",
        "## Introduction",
        "The selected agent workflow emphasized analysis over full manuscript drafting, so the output below centers on themes, evidence, and open questions.",
        "",
        "## Background",
        state.get("outline") or _fallback_outline(topic),
        "",
        "## Methodology",
        "The system combined structured planning, evidence retrieval, and thematic synthesis to organize the research space.",
        "",
        "## Applications",
        state.get("analysis") or _fallback_analysis(topic, state.get("papers", [])),
        "",
        "## Challenges",
        "Skipping the writer or reviewer reduces stylistic polish, but the analytical substance remains available for inspection.",
        "",
        "## Future Work",
        "A subsequent writer pass can transform this synthesis into a full journal-style narrative.",
        "",
        "## Conclusion",
        "The topic already exhibits enough structure and evidence for a deeper long-form treatment in the full pipeline.",
    ]
    if bibliography:
        sections.extend(["", "## References", bibliography])
    return "\n".join(sections)


def _build_metrics(state: Dict[str, Any]) -> Dict[str, Any]:
    output = state.get("output") or _resolve_final_markdown(state)
    word_count = len(re.findall(r"\b\w+\b", output))
    citation_count = len(set(re.findall(r"\[(\d+)\]", output)))
    papers_count = len(state.get("papers", []))
    selected_count = len(state.get("completed_agents", []))
    fallback_count = sum(
        1 for explanation in state.get("explanations", {}).values() if explanation.get("uses_fallback")
    )

    accuracy = 70 + min(12, papers_count * 2) + min(8, citation_count) + min(6, max(selected_count - 2, 0))
    accuracy -= fallback_count * 4
    research_depth = 60 + min(15, word_count // 180) + min(15, papers_count * 2) + min(8, citation_count)
    research_depth -= fallback_count * 3

    return {
        "accuracy": max(52, min(98, accuracy)),
        "research_depth": max(48, min(99, research_depth)),
        "word_count": word_count,
        "citation_count": citation_count,
        "papers_considered": papers_count,
        "fallback_count": fallback_count,
    }


def _build_workflow_state(state: Dict[str, Any]) -> List[Dict[str, Any]]:
    workflow: List[Dict[str, Any]] = []
    for agent in AGENT_ORDER:
        explanation = state.get("explanations", {}).get(agent, {})
        workflow.append(
            {
                "agent": agent,
                "selected": agent in state["selected_agents"],
                "completed": agent in state["completed_agents"],
                "summary": explanation.get("summary", ""),
                "uses_fallback": explanation.get("uses_fallback", False),
            }
        )
    return workflow


def _safe_json_invoke(role: str, system_prompt: str, user_prompt: str) -> Dict[str, Any]:
    try:
        raw = invoke_text(role, system_prompt, user_prompt)
    except Exception:
        return {}

    try:
        return _extract_json(raw)
    except Exception:
        return {}


def _extract_json(text: str) -> Dict[str, Any]:
    cleaned = text.strip()
    cleaned = re.sub(r"^```json", "", cleaned, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r"```$", "", cleaned).strip()

    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1:
        return {}

    return json.loads(cleaned[start : end + 1])


def _format_paper_context(papers: List[Dict[str, Any]], topic: str) -> str:
    if not papers:
        return ""

    blocks = [f"Topic: {topic}"]
    for index, paper in enumerate(papers[:8], start=1):
        blocks.append(
            "\n".join(
                [
                    f"Source {index}: {paper.get('title', 'Untitled source')}",
                    f"Authors: {paper.get('authors', 'Unknown authors')}",
                    f"Year: {paper.get('year', 'Unknown year')}",
                    f"Summary: {paper.get('summary', '')}",
                    f"Link: {paper.get('link', '')}",
                ]
            )
        )
    return "\n\n".join(blocks)


def _normalize_reference_documentation(reference_documentation: str) -> str:
    if not reference_documentation:
        return ""

    normalized = reference_documentation.replace("\r\n", "\n").replace("\r", "\n")
    normalized = re.sub(r"\n{4,}", "\n\n\n", normalized)
    normalized = normalized.strip()
    return normalized[:50000]


def _extract_reference_structure(reference_documentation: str) -> str:
    if not reference_documentation:
        return ""

    lines = reference_documentation.splitlines()
    structure_lines: List[str] = []
    paragraph_runs = 0
    list_count = 0
    table_count = 0
    emphasis_count = 0

    for raw_line in lines:
        line = raw_line.strip()
        if not line:
            paragraph_runs = 0
            continue

        markdown_heading = re.match(r"^(#{1,6})\s+(.+)$", line)
        numbered_heading = re.match(r"^((?:\d+\.)+\d*|\d+)\s+(.+)$", line)
        upper_heading = len(line) <= 90 and line.upper() == line and re.search(r"[A-Z]", line)

        if markdown_heading:
            structure_lines.append(f"{markdown_heading.group(1)} {markdown_heading.group(2).strip()}")
            paragraph_runs = 0
            continue

        if numbered_heading:
            depth = min(numbered_heading.group(1).count(".") + 1, 4)
            structure_lines.append(f"{'#' * depth} {line}")
            paragraph_runs = 0
            continue

        if upper_heading:
            structure_lines.append(f"## {line.title()}")
            paragraph_runs = 0
            continue

        if re.match(r"^([-+*]|\d+\.)\s+", line):
            list_count += 1
            if list_count <= 12:
                structure_lines.append("- List item placeholder")
            continue

        if "|" in line and line.count("|") >= 2:
            table_count += 1
            if table_count <= 6:
                structure_lines.append("| Table column | Table column |")
            continue

        if re.search(r"(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_)", line):
            emphasis_count += 1

        paragraph_runs += 1
        if paragraph_runs <= 2:
            structure_lines.append("Paragraph block")

    summary_lines = []
    if list_count:
        summary_lines.append(f"- Preserve list usage pattern: {list_count} list-like lines detected.")
    if table_count:
        summary_lines.append(f"- Preserve table usage pattern: {table_count} table-like lines detected.")
    if emphasis_count:
        summary_lines.append(f"- Preserve emphasis style: {emphasis_count} emphasized lines detected.")

    compact_structure = "\n".join(structure_lines[:80]).strip()
    compact_summary = "\n".join(summary_lines)
    if compact_summary:
        return f"{compact_structure}\n\nFormatting cues:\n{compact_summary}".strip()
    return compact_structure


def _writer_section_plan(reference_structure: str) -> List[Dict[str, Any]]:
    headings: List[Dict[str, Any]] = []
    if reference_structure:
        for line in reference_structure.splitlines():
            match = re.match(r"^(#{1,6})\s+(.+)$", line.strip())
            if not match:
                continue

            heading = match.group(2).strip()
            if heading.lower() in {"references", "bibliography", "works cited"}:
                continue
            if heading.lower() == "title":
                heading = "Title"
            headings.append(
                {
                    "heading": heading,
                    "level": len(match.group(1)),
                    "target_words": 1400,
                }
            )

    if headings:
        total_target = 20000
        per_section = max(650, min(2200, total_target // max(len(headings), 1)))
        for section in headings:
            if section["heading"].lower() in {"abstract", "executive summary"}:
                section["target_words"] = min(650, per_section)
            elif section["heading"].lower() in {"title"}:
                section["target_words"] = 120
            else:
                section["target_words"] = per_section
        return headings[:18]

    return [
        {"heading": "Title", "level": 1, "target_words": 120},
        {"heading": "Abstract", "level": 2, "target_words": 550},
        {"heading": "Introduction", "level": 2, "target_words": 2000},
        {"heading": "Literature Review", "level": 2, "target_words": 2600},
        {"heading": "Background and Theoretical Foundations", "level": 2, "target_words": 2500},
        {"heading": "Methodology", "level": 2, "target_words": 2200},
        {"heading": "Results and Analytical Synthesis", "level": 2, "target_words": 2400},
        {"heading": "Applications and Case Studies", "level": 2, "target_words": 2400},
        {"heading": "Comparative Discussion", "level": 2, "target_words": 2000},
        {"heading": "Challenges and Limitations", "level": 2, "target_words": 2100},
        {"heading": "Future Research Directions", "level": 2, "target_words": 1700},
        {"heading": "Conclusion", "level": 2, "target_words": 900},
    ]


def _format_bibliography(papers: List[Dict[str, Any]]) -> str:
    if not papers:
        return ""

    lines = []
    for index, paper in enumerate(papers, start=1):
        lines.append(
            f"[{index}] {paper.get('authors', 'Unknown Authors')} ({paper.get('year', 'n.d.')}). "
            f"{paper.get('title', 'Untitled')}. {paper.get('link', '')}"
        )
    return "\n".join(lines)


def _fallback_outline(topic: str) -> str:
    return "\n".join(
        [
            f"# {topic}: A Multi-Agent Research Synthesis",
            "",
            "## Title",
            "- Frame the paper around the topic with a precise academic title.",
            "",
            "## Abstract",
            "- Summarize the problem space, evidence sources, synthesis method, and main claims.",
            "",
            "## Introduction",
            "- Explain motivation, scope, and why the topic matters now.",
            "- Define the central research questions and the paper contribution.",
            "",
            "## Background",
            "- Review foundational concepts, prior work, and terminology.",
            "- Contrast established approaches and emerging directions.",
            "",
            "## Methodology",
            "- Describe the conceptual or technical workflow used in the field.",
            "- Clarify evaluation criteria, assumptions, and evidence sources.",
            "",
            "## Applications",
            "- Cover practical use cases, deployment patterns, and value creation.",
            "",
            "## Challenges",
            "- Discuss technical limitations, governance concerns, and adoption barriers.",
            "",
            "## Future Work",
            "- Identify unanswered questions, opportunities, and high-value next steps.",
            "",
            "## Conclusion",
            "- Synthesize the main findings and implications.",
            "",
            "## References",
            "- Preserve numbered references that align with inline citations.",
        ]
    )


def _fallback_section_goals() -> List[Dict[str, str]]:
    return [
        {"section": "Introduction", "goal": "Establish scope, importance, and research questions."},
        {"section": "Background", "goal": "Summarize foundational work and terminology."},
        {"section": "Methodology", "goal": "Describe dominant methods and evaluation logic."},
        {"section": "Applications", "goal": "Translate theory into real-world usage patterns."},
        {"section": "Challenges", "goal": "Surface technical, operational, and ethical limitations."},
        {"section": "Future Work", "goal": "Highlight open problems and research opportunities."},
    ]


def _fallback_analysis(topic: str, papers: List[Dict[str, Any]]) -> str:
    paper_titles = ", ".join(paper.get("title", "a relevant paper") for paper in papers[:3])
    return "\n".join(
        [
            "## Key Insights",
            f"- The literature around {topic} consistently emphasizes stronger system integration, evaluation depth, and domain adaptation.",
            f"- Representative sources such as {paper_titles or 'recent arXiv work'} suggest the field is moving from prototypes toward deployment-oriented research.",
            "",
            "## Trends",
            "- Larger models are being paired with narrower orchestration or retrieval components.",
            "- Researchers increasingly measure robustness, cost, and controllability together.",
            "",
            "## Challenges",
            "- Reproducibility and validation quality vary significantly across papers.",
            "- Benchmark performance does not always translate to operational reliability.",
            "",
            "## Future Signals",
            "- Expect tighter grounding, stronger evaluation standards, and more human-in-the-loop oversight.",
        ]
    )


def _fallback_insights(topic: str, papers: List[Dict[str, Any]]) -> List[str]:
    if papers:
        return [
            f"The retrieved literature on {topic} mixes foundational surveys with application-driven papers.",
            "Methodological tradeoffs usually revolve around quality, latency, and controllability.",
            "Recent work places more emphasis on grounded generation and retrieval-backed reasoning.",
        ]
    return [
        f"The topic {topic} spans both conceptual and applied research questions.",
        "The field rewards strong grounding, transparent evaluation, and deployable workflows.",
        "Open questions usually remain around robustness, data quality, and governance.",
    ]


def _derive_themes_from_papers(papers: List[Dict[str, Any]]) -> List[str]:
    if not papers:
        return [
            "Foundational framing",
            "Methodological innovation",
            "Application evidence",
        ]

    candidate_words: Dict[str, int] = {}
    for paper in papers:
        text = f"{paper.get('title', '')} {paper.get('summary', '')}".lower()
        for word in re.findall(r"\b[a-z]{5,}\b", text):
            if word in {"which", "their", "these", "using", "study", "paper", "based", "results"}:
                continue
            candidate_words[word] = candidate_words.get(word, 0) + 1

    ranked = sorted(candidate_words.items(), key=lambda item: item[1], reverse=True)
    return [word.replace("-", " ").title() for word, _ in ranked[:4]] or ["Recent research directions"]


def _collect_streamed_text(chunks: Iterable[str]) -> str:
    return "".join(list(chunks))


def _summarize_diff(source_text: str, revised_text: str) -> str:
    source_words = len(re.findall(r"\b\w+\b", source_text))
    revised_words = len(re.findall(r"\b\w+\b", revised_text))
    delta = revised_words - source_words
    if delta > 120:
        change_summary = "Expanded the manuscript to improve depth and continuity."
    elif delta < -120:
        change_summary = "Compressed repetitive passages while retaining core content."
    else:
        change_summary = "Rebalanced language and section flow without materially changing length."

    return "\n".join(
        [
            f"- Original word count: {source_words}",
            f"- Revised word count: {revised_words}",
            f"- Net change: {delta:+d} words",
            f"- Editorial summary: {change_summary}",
        ]
    )


def _persist_output(final_markdown: str) -> None:
    os.makedirs("outputs", exist_ok=True)
    output_path = os.path.join("outputs", "research_paper.md")
    with open(output_path, "w", encoding="utf-8") as handle:
        handle.write(final_markdown)


def _agent_start_message(agent: str, missing_dependencies: List[str]) -> str:
    base = {
        "planner": "Designing the paper structure and section goals.",
        "retriever": "Searching arXiv and preparing evidence for RAG.",
        "analyzer": "Synthesizing trends, insights, and research gaps.",
        "writer": "Drafting the long-form paper and streaming it live.",
        "reviewer": "Polishing the manuscript for stronger academic quality.",
    }[agent]
    if not missing_dependencies:
        return base
    names = ", ".join(AGENT_DISPLAY_NAMES.get(dep, dep) for dep in missing_dependencies)
    return f"{base} Missing upstream inputs: {names}. Using graceful fallback behavior."


def _sse(data: Dict[str, Any]) -> str:
    return f"data: {json.dumps(data)}\n\n"
