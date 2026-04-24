from crewai import Task

def create_writing_task(agent):
    return Task(
        description=(
            'Transform the research outline into a definitive, long-form academic research paper (1500–2500 words). '
            'This is NOT a summary; it is a full-scale academic manuscript. '
            'You MUST use the [Retrieve RAG Context] tool for EVERY section (Introduction, Background, Methodology, etc.) '
            'to ensure your writing is grounded in the retrieved arXiv literature.\n\n'
            'STRUCTURE REQUIREMENTS:\n'
            '1. Title: Academic and specific.\n'
            '2. Abstract: 200–300 words summarizing the core synthesis.\n'
            '3. 1. Introduction: 3+ dense paragraphs on motivation and scope.\n'
            '4. 2. Background & Literature Review: 4+ paragraphs synthesizing prior work (use RAG liberally).\n'
            '5. 3. Methodology: 3+ paragraphs detailing the technical or conceptual framework.\n'
            '6. 4. Applications & Use Cases: 3+ paragraphs on practical implementation.\n'
            '7. 5. Challenges & Limitations: 2+ paragraphs on current hurdles.\n'
            '8. 6. Future Research Directions: 2 paragraphs on the horizon.\n'
            '9. 7. Conclusion: Synthesis of findings.\n'
            '10. References: Numbered list [N] with full metadata and URLs.\n\n'
            'CRITICAL RULES:\n'
            '- Use inline citations [N] throughout every body paragraph.\n'
            '- Formal academic tone only (no "I", "we", or conversational filler).\n'
            '- Minimum 1500 words — depth is the primary metric of success.\n'
            '- Never truncate. Every section must be fully developed.'
        ),
        expected_output='A professional, long-form academic paper in Markdown with 1500+ words and comprehensive citations.',
        agent=agent
    )
