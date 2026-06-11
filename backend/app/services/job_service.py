from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.exceptions import AppException, NotFoundException
from app.models.job import JobDescription
from app.schemas.job import JobCreate
from app.services.dify_service import run_workflow


async def create_job(db: Session, payload: JobCreate) -> JobDescription:
    job = JobDescription(title=payload.title, company=payload.company, jd_text=payload.jd_text)
    try:
        db.add(job)
        db.commit()
        db.refresh(job)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc

    outputs = await run_workflow("jd_extract", {"jd_text": payload.jd_text})
    job.extracted_info = outputs.get("extracted_info", outputs)
    try:
        db.commit()
        db.refresh(job)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc
    return job


def list_jobs(db: Session) -> list[JobDescription]:
    return list(db.scalars(select(JobDescription).order_by(JobDescription.created_at.desc())).all())


def get_job(db: Session, job_id: int) -> JobDescription:
    job = db.get(JobDescription, job_id)
    if not job:
        raise NotFoundException("岗位不存在")
    return job


def delete_job(db: Session, job_id: int) -> None:
    job = get_job(db, job_id)
    try:
        db.delete(job)
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc
