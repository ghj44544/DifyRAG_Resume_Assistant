from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class MatchAnalyzeRequest(BaseModel):
    resume_id: int = Field(..., ge=1)
    job_id: int = Field(..., ge=1)
    top_k: int = Field(default=5, ge=1, le=20)


class MatchAnalyzeResponse(BaseModel):
    match_id: int
    resume_id: int
    job_id: int
    retrieved_context: dict[str, str]
    match_score: int | None = None
    match_result: dict[str, Any] | None = None
    missing_skills: list[Any] | None = None
    suggestions: list[Any] | None = None
    optimized_resume: str | None = None
    interview_questions: list[Any] | None = None


class MatchDetail(BaseModel):
    id: int
    resume_id: int
    job_id: int
    retrieved_context: str | None = None
    match_score: int | None = None
    match_result: dict[str, Any] | None = None
    missing_skills: list[Any] | None = None
    suggestions: list[Any] | None = None
    optimized_resume: str | None = None
    interview_questions: list[Any] | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
