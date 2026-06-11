from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import AppException, NotFoundException
from app.models.resume import Resume
from app.services.dify_service import run_workflow
from app.services.file_service import save_upload_file
from app.services.text_extract_service import extract_text
from app.utils.file_utils import safe_delete_file


def _preview(text: str, length: int = 300) -> str:
    return text[:length]


async def create_resume_from_upload(db: Session, file: UploadFile) -> dict:
    saved = await save_upload_file(file, settings.resume_upload_dir)
    raw_text = extract_text(saved["file_path"], saved["file_type"])
    resume = Resume(**saved, raw_text=raw_text)
    try:
        db.add(resume)
        db.commit()
        db.refresh(resume)
    except SQLAlchemyError as exc:
        db.rollback()
        safe_delete_file(saved["file_path"])
        raise AppException(f"数据库提交失败：{exc}") from exc

    outputs = await run_workflow("resume_extract", {"resume_text": raw_text})
    resume.extracted_info = outputs.get("extracted_info", outputs)
    try:
        db.commit()
        db.refresh(resume)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc

    return {
        "id": resume.id,
        "file_name": resume.file_name,
        "original_file_name": resume.original_file_name,
        "file_type": resume.file_type,
        "raw_text_preview": _preview(resume.raw_text),
        "extracted_info": resume.extracted_info,
        "created_at": resume.created_at,
    }


def list_resumes(db: Session) -> list[Resume]:
    return list(db.scalars(select(Resume).order_by(Resume.created_at.desc())).all())


def get_resume(db: Session, resume_id: int) -> Resume:
    resume = db.get(Resume, resume_id)
    if not resume:
        raise NotFoundException("简历不存在")
    return resume


def delete_resume(db: Session, resume_id: int) -> None:
    resume = get_resume(db, resume_id)
    file_path = resume.file_path
    try:
        db.delete(resume)
        db.commit()
        safe_delete_file(file_path)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc
