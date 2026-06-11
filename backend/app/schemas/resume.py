from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ResumeBase(BaseModel):
    id: int
    file_name: str
    original_file_name: str
    file_type: str
    extracted_info: dict[str, Any] | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResumeUploadResponse(ResumeBase):
    raw_text_preview: str


class ResumeListItem(ResumeBase):
    pass


class ResumeDetail(ResumeBase):
    file_path: str
    raw_text: str
    updated_at: datetime


class ResumeMatchListItem(BaseModel):
    id: int
    resume_id: int
    job_id: int
    match_score: int | None = None
    match_result: dict[str, Any] | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
