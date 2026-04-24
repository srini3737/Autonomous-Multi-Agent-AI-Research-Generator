import os
import re
from typing import Any, Dict, List, Optional

import arxiv
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

try:
    from langchain_huggingface import HuggingFaceEmbeddings
except Exception:  # pragma: no cover - optional runtime dependency path
    HuggingFaceEmbeddings = None

try:
    from langchain_community.vectorstores import Chroma
except Exception:  # pragma: no cover - optional runtime dependency path
    Chroma = None


class RAGService:
    def __init__(self, collection_name: str = "research_papers"):
        self.collection_name = collection_name
        self.persist_directory = "./chroma_db"
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1200,
            chunk_overlap=180,
            add_start_index=True,
        )
        self._vectorstore = None
        self._vectorstore_error: Optional[str] = None
        self.paper_catalog: List[Dict[str, Any]] = []

    def _ensure_vectorstore(self):
        if self._vectorstore is not None or self._vectorstore_error is not None:
            return self._vectorstore

        if HuggingFaceEmbeddings is None or Chroma is None:
            self._vectorstore_error = "Vector store dependencies are unavailable."
            return None

        try:
            embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
            self._vectorstore = Chroma(
                collection_name=self.collection_name,
                embedding_function=embeddings,
                persist_directory=self.persist_directory,
            )
        except Exception as exc:  # pragma: no cover - environment dependent
            self._vectorstore_error = str(exc)
            self._vectorstore = None

        return self._vectorstore

    def search_arxiv(self, query: str, max_results: int = 8) -> List[Dict[str, Any]]:
        client = arxiv.Client()
        search = arxiv.Search(
            query=query,
            max_results=max_results,
            sort_by=arxiv.SortCriterion.Relevance,
        )

        papers: List[Dict[str, Any]] = []
        for index, result in enumerate(client.results(search), start=1):
            papers.append(
                {
                    "id": self._slugify(f"{result.title}-{result.published.year}-{index}"),
                    "index": index,
                    "title": result.title.strip(),
                    "authors": ", ".join(author.name for author in result.authors),
                    "summary": self._clean_text(result.summary),
                    "link": result.entry_id,
                    "pdf_url": getattr(result, "pdf_url", ""),
                    "year": result.published.year,
                    "published": result.published.date().isoformat(),
                }
            )
        return papers

    def ingest_arxiv_summaries(self, papers: List[Dict[str, Any]], topic: str = "") -> None:
        if not papers:
            return

        new_papers: List[Dict[str, Any]] = []
        seen_ids = {paper["id"] for paper in self.paper_catalog if "id" in paper}
        for paper in papers:
            paper_id = paper.get("id") or self._slugify(
                f"{paper.get('title', 'paper')}-{paper.get('year', 'na')}"
            )
            paper["id"] = paper_id
            if paper_id not in seen_ids:
                new_papers.append(paper)
                seen_ids.add(paper_id)

        self.paper_catalog.extend(new_papers)
        if not new_papers:
            return

        vectorstore = self._ensure_vectorstore()
        if vectorstore is None:
            return

        documents: List[Document] = []
        ids: List[str] = []
        for paper in new_papers:
            content = (
                f"Topic: {topic or 'General research'}\n"
                f"Title: {paper.get('title', 'Unknown Title')}\n"
                f"Authors: {paper.get('authors', 'Unknown Authors')}\n"
                f"Year: {paper.get('year', 'Unknown Year')}\n"
                f"Abstract: {paper.get('summary', '')}\n"
                f"URL: {paper.get('link', '')}"
            )
            metadata = {
                "paper_id": paper["id"],
                "title": paper.get("title", "Unknown Title"),
                "authors": paper.get("authors", "Unknown Authors"),
                "year": paper.get("year", "Unknown Year"),
                "link": paper.get("link", ""),
                "topic": topic,
                "source": "arxiv",
            }
            documents.append(Document(page_content=content, metadata=metadata))
            ids.append(paper["id"])

        try:
            chunks = self.text_splitter.split_documents(documents)
            chunk_ids = [
                f"{doc.metadata.get('paper_id', ids[min(i, len(ids) - 1)])}-{i}"
                for i, doc in enumerate(chunks)
            ]
            vectorstore.add_documents(chunks, ids=chunk_ids)
        except Exception as exc:  # pragma: no cover - environment dependent
            self._vectorstore_error = str(exc)
            self._vectorstore = None

    def retrieve_context(self, query: str, k: int = 5) -> str:
        bundle = self.retrieve_context_bundle(query, k=k)
        if not bundle["snippets"]:
            return "No specific academic context found for this query."
        return bundle["context_text"]

    def retrieve_context_bundle(self, query: str, k: int = 5) -> Dict[str, Any]:
        vectorstore = self._ensure_vectorstore()
        if vectorstore is not None:
            try:
                results = vectorstore.similarity_search(query, k=k)
                snippets = [
                    {
                        "content": doc.page_content,
                        "title": doc.metadata.get("title", "Untitled source"),
                        "authors": doc.metadata.get("authors", ""),
                        "year": doc.metadata.get("year", ""),
                        "link": doc.metadata.get("link", ""),
                    }
                    for doc in results
                ]
                if snippets:
                    return {
                        "context_text": self._format_snippets(snippets),
                        "snippets": snippets,
                        "mode": "vector",
                    }
            except Exception as exc:  # pragma: no cover - environment dependent
                self._vectorstore_error = str(exc)
                self._vectorstore = None

        ranked = self._lexical_search(query, k=k)
        return {
            "context_text": self._format_snippets(ranked),
            "snippets": ranked,
            "mode": "lexical" if ranked else "none",
        }

    def list_known_papers(self) -> List[Dict[str, Any]]:
        return list(self.paper_catalog)

    def _lexical_search(self, query: str, k: int = 5) -> List[Dict[str, Any]]:
        if not self.paper_catalog:
            return []

        terms = [term for term in re.split(r"\W+", query.lower()) if term]
        scored: List[tuple[int, Dict[str, Any]]] = []
        for paper in self.paper_catalog:
            haystack = " ".join(
                [
                    paper.get("title", ""),
                    paper.get("summary", ""),
                    paper.get("authors", ""),
                ]
            ).lower()
            score = sum(haystack.count(term) for term in terms)
            scored.append((score, paper))

        ranked = [paper for score, paper in sorted(scored, key=lambda item: item[0], reverse=True) if score > 0]
        if ranked:
            return ranked[:k]
        return self.paper_catalog[:k]

    @staticmethod
    def _format_snippets(snippets: List[Dict[str, Any]]) -> str:
        blocks = []
        for index, snippet in enumerate(snippets, start=1):
            content = snippet.get("content") or snippet.get("summary") or ""
            blocks.append(
                f"Source {index}: {snippet.get('title', 'Untitled source')}\n"
                f"Authors: {snippet.get('authors', 'Unknown authors')}\n"
                f"Year: {snippet.get('year', 'Unknown year')}\n"
                f"{content}\n"
                f"Link: {snippet.get('link', '')}"
            )
        return "\n\n".join(blocks)

    @staticmethod
    def _clean_text(text: str) -> str:
        return re.sub(r"\s+", " ", text or "").strip()

    @staticmethod
    def _slugify(value: str) -> str:
        cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", value).strip("-").lower()
        return cleaned or "paper"


rag_service = RAGService()
