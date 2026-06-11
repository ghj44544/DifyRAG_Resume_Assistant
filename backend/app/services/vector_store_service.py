from functools import lru_cache
from pathlib import Path
from typing import Any

from app.core.config import settings
from app.core.exceptions import AppException
from app.services.embedding_service import get_embedding_service


class VectorStoreService:
    def __init__(self) -> None:
        try:
            import chromadb

            persist_dir = Path(settings.chroma_persist_dir).resolve()
            persist_dir.mkdir(parents=True, exist_ok=True)
            self.client = chromadb.PersistentClient(path=str(persist_dir))
            self.collection = self.client.get_or_create_collection(name="resume_knowledge")
        except Exception as exc:
            raise AppException(f"向量库初始化失败：{exc}") from exc

    def add_chunks(self, chunks: list[dict[str, Any]]) -> None:
        if not chunks:
            return
        try:
            texts = [item["chunk_text"] for item in chunks]
            ids = [item["vector_id"] for item in chunks]
            metadatas = [item["metadata"] for item in chunks]
            embeddings = get_embedding_service().embed_documents(texts)
            self.collection.add(ids=ids, documents=texts, metadatas=metadatas, embeddings=embeddings)
        except Exception as exc:
            raise AppException(f"向量库写入失败：{exc}") from exc

    def search(self, query: str, top_k: int = 5, doc_type: str | None = None) -> list[dict[str, Any]]:
        try:
            query_embedding = get_embedding_service().embed_query(query)
            where = {"doc_type": doc_type} if doc_type else None
            results = self.collection.query(
                query_embeddings=[query_embedding],
                n_results=top_k,
                where=where,
                include=["documents", "metadatas", "distances"],
            )
            documents = results.get("documents", [[]])[0]
            metadatas = results.get("metadatas", [[]])[0]
            distances = results.get("distances", [[]])[0]
            output = []
            for document, metadata, distance in zip(documents, metadatas, distances):
                output.append(
                    {
                        "chunk_text": document,
                        "score": round(1 / (1 + float(distance)), 4),
                        "metadata": metadata or {},
                    }
                )
            return output
        except Exception as exc:
            raise AppException(f"向量库检索失败：{exc}") from exc

    def delete_by_document_id(self, document_id: int) -> None:
        try:
            self.collection.delete(where={"document_id": document_id})
        except Exception as exc:
            raise AppException(f"向量库删除失败：{exc}") from exc


@lru_cache
def get_vector_store_service() -> VectorStoreService:
    return VectorStoreService()
