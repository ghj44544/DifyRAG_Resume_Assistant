from functools import lru_cache

from app.core.config import settings
from app.core.exceptions import AppException


class EmbeddingService:
    def __init__(self, model_name: str) -> None:
        try:
            from sentence_transformers import SentenceTransformer

            self.model = SentenceTransformer(model_name)
        except Exception as exc:
            raise AppException(f"Embedding 模型加载失败：{exc}") from exc

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        try:
            embeddings = self.model.encode(texts, normalize_embeddings=True)
            return embeddings.tolist()
        except Exception as exc:
            raise AppException(f"Embedding 生成失败：{exc}") from exc

    def embed_query(self, query: str) -> list[float]:
        return self.embed_documents([query])[0]


@lru_cache
def get_embedding_service() -> EmbeddingService:
    return EmbeddingService(settings.embedding_model_name)
