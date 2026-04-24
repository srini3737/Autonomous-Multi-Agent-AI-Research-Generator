from crewai.tools import tool
from services.rag_service import rag_service

@tool("Retrieve RAG Context")
def rag_retrieve_tool(query: str) -> str:
    """
    Search the local RAG database for academic context and paper summaries.
    Args:
        query: Specific keyword or question to search for in retrieved papers.
    Returns:
        Relevant context snippets from arXiv paper summaries.
    """
    return rag_service.retrieve_context(query)
