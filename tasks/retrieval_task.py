from crewai import Task

def create_retrieval_task(agent, topic):
    return Task(
        description=(
            f'Conduct a comprehensive search on arXiv for 8 highly relevant academic papers on "{topic}". '
            'For each paper, extract the full metadata: Title, Authors, Abstract, Year, and Link. '
            'These papers will serve as the foundational context for the RAG writeup. '
            'Format the output into a professionally styled bib-log: '
            'Index [N] -> Authors (Year). "Full Title". [URL]'
        ),
        expected_output='A structured bibliography of 8 key papers with comprehensive summaries and links.',
        agent=agent
    )
