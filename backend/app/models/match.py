from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, JSON, func
from sqlalchemy.dialects.mysql import LONGTEXT
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class ResumeJobMatch(Base):
    __tablename__ = "resume_job_match"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    resume_id: Mapped[int] = mapped_column(ForeignKey("resume.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("job_description.id", ondelete="CASCADE"), nullable=False, index=True)
    retrieved_context: Mapped[str | None] = mapped_column(LONGTEXT, nullable=True)
    match_score: Mapped[int | None] = mapped_column(nullable=True)
    match_result: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    missing_skills: Mapped[list[Any] | None] = mapped_column(JSON, nullable=True)
    suggestions: Mapped[list[Any] | None] = mapped_column(JSON, nullable=True)
    optimized_resume: Mapped[str | None] = mapped_column(LONGTEXT, nullable=True)
    interview_questions: Mapped[list[Any] | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)

    resume = relationship("Resume", back_populates="matches")
    job = relationship("JobDescription", back_populates="matches")
