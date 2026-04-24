from crewai import Task

def create_review_task(agent):
    return Task(
        description=(
            'Critically review the draft academic research article and produce the FINAL, publication-ready version. '
            'Your primary objective is to POLISH, EXPAND, and SUBSTANTIATE the paper to meet elite journal standards.\n\n'
            'EDITORIAL CHECKLIST:\n'
            '1. LENGTH: Minimum 1500–2500 words. If the draft is thin, expand the Methodology and Background sections.\n'
            '2. RAG VERIFICATION: Use [Retrieve RAG Context] to verify that technical claims match the retrieved literature.\n'
            '3. CITATION ACCURACY: Every inline [N] must map perfectly to a numbered References entry at the end.\n'
            '4. ACADEMIC TONE: Eliminate all passive voice where possible; ensure the prose is dense and authoritative.\n'
            '5. COHESION: Ensure the Abstract accurately reflects the Conclusion and the Introduction sets up the Methodology correctly.\n'
            '6. FORMATTING: Final output must be clean, professional Markdown with no meta-comments.'
        ),
        expected_output='A definitive, 1500-2500 word academic research paper in Markdown, fully cited and peer-reviewed.',
        agent=agent,
        output_file='outputs/research_paper.md'
    )
