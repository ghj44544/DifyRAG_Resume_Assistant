from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class JobCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    company: str | None = Field(default=None, max_length=255)
    jd_text: str = Field(..., min_length=1)


class JobBase(BaseModel):
    id: int
    title: str
    company: str | None = None
    extracted_info: dict[str, Any] | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class JobListItem(JobBase):
    pass


class JobDetail(JobBase):
    jd_text: str
    updated_at: datetime


class JobMatchListItem(BaseModel):
    id: int
    resume_id: int
    job_id: int
    match_score: int | None = None
    match_result: dict[str, Any] | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
