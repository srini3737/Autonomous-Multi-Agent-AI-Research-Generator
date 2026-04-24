import arxiv
import os
from crewai.tools import tool
from services.rag_service import rag_service

@tool("Search arXiv")
def arxiv_search_tool(query: str) -> str:
    """
    Search arXiv for academic research papers and automatically indices them for RAG.
    Args:
        query: The research topic to search for.
    Returns:
        Formatted string containing the title, authors, abstract, and link of up to 8 relevant papers.
    """
    try:
        client = arxiv.Client()
        search = arxiv.Search(
            query=query,
            max_results=8,
            sort_by=arxiv.SortCriterion.Relevance
        )

        results_str = []
        papers_data = []
        
        for result in client.results(search):
            authors = ", ".join([author.name for author in result.authors])
            year = result.published.year
            
            paper_info = {
                "title": result.title,
                "authors": authors,
                "summary": result.summary,
                "link": result.entry_id,
                "year": year
            }
            papers_data.append(paper_info)
            
            results_str.append(
                f"Title: {result.title}\n"
                f"Authors: {authors}\n"
                f"Year: {year}\n"
                f"Abstract: {result.summary}\n"
                f"Link: {result.entry_id}\n"
                "---"
            )
        
        # Auto-ingest into RAG for later writing/analysis phases
        if papers_data:
            rag_service.ingest_arxiv_summaries(papers_data)

        return "\n\n".join(results_str) if results_str else "No papers found for the query."
    except Exception as e:
        return f"An error occurred while searching arXiv: {str(e)}"
