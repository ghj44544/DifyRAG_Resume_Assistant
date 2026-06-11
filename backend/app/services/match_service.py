import json

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.exceptions import AppException, NotFoundException
from app.models.match import ResumeJobMatch
from app.schemas.match import MatchAnalyzeRequest
from app.services.dify_service import run_workflow
from app.services.job_service import get_job
from app.services.rag_service import build_rag_context
from app.services.resume_service import get_resume


def _to_dify_text(value) -> str:
    if isinstance(value, str):
        return value
    return json.dumps(value or {}, ensure_ascii=False)


async def analyze_match(db: Session, payload: MatchAnalyzeRequest) -> dict:
    resume = get_resume(db, payload.resume_id)
    job = get_job(db, payload.job_id)
    rag_context = build_rag_context(resume.raw_text, job.jd_text, top_k=payload.top_k)

    match_outputs = await run_workflow(
        "resume_match",
        {
            "resume_text": resume.raw_text,
            "resume_info": _to_dify_text(resume.extracted_info),
            "jd_text": job.jd_text,
            "jd_info": _to_dify_text(job.extracted_info),
            "rag_context": rag_context["all_context"],
        },
    )
    optimize_outputs = await run_workflow(
        "resume_optimize",
        {
            "resume_text": resume.raw_text,
            "jd_text": job.jd_text,
            "rag_context": rag_context["all_context"],
            "match_result": _to_dify_text(match_outputs.get("match_result")),
        },
    )
    interview_outputs = await run_workflow(
        "interview_question",
        {
            "resume_text": resume.raw_text,
            "jd_text": job.jd_text,
            "rag_context": rag_context["all_context"],
        },
    )

    match = ResumeJobMatch(
        resume_id=resume.id,
        job_id=job.id,
        retrieved_context=json.dumps(rag_context, ensure_ascii=False),
        match_score=match_outputs.get("match_score"),
        match_result=match_outputs.get("match_result"),
        missing_skills=match_outputs.get("missing_skills"),
        suggestions=match_outputs.get("suggestions"),
        optimized_resume=optimize_outputs.get("optimized_resume"),
        interview_questions=interview_outputs.get("interview_questions"),
    )
    try:
        db.add(match)
        db.commit()
        db.refresh(match)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc

    return {
        "match_id": match.id,
        "resume_id": resume.id,
        "job_id": job.id,
        "retrieved_context": {
            "job_requirement_context": rag_context["job_requirement_context"],
            "resume_template_context": rag_context["resume_template_context"],
            "interview_question_context": rag_context["interview_question_context"],
        },
        "match_score": match.match_score,
        "match_result": match.match_result,
        "missing_skills": match.missing_skills,
        "suggestions": match.suggestions,
        "optimized_resume": match.optimized_resume,
        "interview_questions": match.interview_questions,
    }


def get_match(db: Session, match_id: int) -> ResumeJobMatch:
    match = db.get(ResumeJobMatch, match_id)
    if not match:
        raise NotFoundException("匹配分析记录不存在")
    return match


def list_matches_by_resume(db: Session, resume_id: int) -> list[ResumeJobMatch]:
    get_resume(db, resume_id)
    stmt = select(ResumeJobMatch).where(ResumeJobMatch.resume_id == resume_id).order_by(ResumeJobMatch.created_at.desc())
    return list(db.scalars(stmt).all())


def list_matches_by_job(db: Session, job_id: int) -> list[ResumeJobMatch]:
    get_job(db, job_id)
    stmt = select(ResumeJobMatch).where(ResumeJobMatch.job_id == job_id).order_by(ResumeJobMatch.created_at.desc())
    return list(db.scalars(stmt).all())
