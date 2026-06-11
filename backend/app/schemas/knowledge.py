from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

DocType = Literal["job_requirement", "resume_template", "interview_question", "skill_standard", "other"]


class KnowledgeTextCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    doc_type: DocType = "other"
    text: str = Field(..., min_length=1)


class KnowledgeSearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    doc_type: DocType | None = None
    top_k: int = Field(default=5, ge=1, le=20)


class KnowledgeDocumentBase(BaseModel):
    id: int
    title: str
    file_name: str | None = None
    file_path: str | None = None
    doc_type: str
    chunk_count: int
    vector_status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class KnowledgeDocumentListItem(KnowledgeDocumentBase):
    pass


class KnowledgeChunkResponse(BaseModel):
    id: int
    document_id: int
    chunk_index: int
    chunk_text: str
    vector_id: str
    metadata_json: dict[str, Any] | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class KnowledgeDocumentDetail(KnowledgeDocumentBase):
    raw_text: str
    updated_at: datetime
    chunks: list[KnowledgeChunkResponse] = []


class KnowledgeSearchResult(BaseModel):
    chunk_text: str
    score: float
    metadata: dict[str, Any]
