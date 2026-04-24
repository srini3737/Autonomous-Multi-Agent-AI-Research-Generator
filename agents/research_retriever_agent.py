from crewai import Agent
from config import get_llm
from tools.arxiv_search import arxiv_search_tool

def create_research_retriever_agent():
    return Agent(
        role='Expert Research Strategist',
        goal=(
            'Discover and index the most authoritative academic papers on a given topic. '
            'Your primary objective is to build a rich repository of context for the writer.'
        ),
        backstory=(
            'A hybrid of a research librarian and a data scientist, you possess an '
            'unparalleled ability to navigate academic databases. You don’t just fetch papers; '
            'you identify the most influential citations and emerging paradigms. '
            'Every search you perform automatically indices data into our RAG store, '
            'ensuring the highest research depth for our publications.'
        ),
        verbose=True,
        allow_delegation=False,
        llm=get_llm("retriever"),
        tools=[arxiv_search_tool]
    )
