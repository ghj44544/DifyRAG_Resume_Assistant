from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.exceptions import AppException, NotFoundException
from app.models.knowledge import KnowledgeChunk, KnowledgeDocument
from app.schemas.knowledge import KnowledgeTextCreate
from app.services.file_service import save_upload_file
from app.services.text_extract_service import extract_text
from app.services.vector_store_service import get_vector_store_service
from app.utils.file_utils import safe_delete_file
from app.utils.text_splitter import split_text

DOC_TYPES = {"job_requirement", "resume_template", "interview_question", "skill_standard", "other"}


def _build_title(title: str | None, original_file_name: str | None) -> str:
    candidate = (title or "").strip() or (original_file_name or "").strip()
    return candidate or "未命名知识库文档"


def _create_document_with_chunks(
    db: Session,
    *,
    title: str,
    doc_type: str,
    raw_text: str,
    file_name: str | None = None,
    file_path: str | None = None,
) -> KnowledgeDocument:
    chunks = split_text(raw_text)
    document = KnowledgeDocument(
        title=title,
        file_name=file_name,
        file_path=file_path,
        doc_type=doc_type,
        raw_text=raw_text,
        chunk_count=len(chunks),
        vector_status="pending",
    )
    try:
        db.add(document)
        db.commit()
        db.refresh(document)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc

    chunk_payloads = []
    for index, chunk_text in enumerate(chunks):
        vector_id = f"knowledge-{document.id}-{index}"
        metadata = {
            "document_id": document.id,
            "title": document.title,
            "doc_type": document.doc_type,
            "chunk_index": index,
        }
        db.add(
            KnowledgeChunk(
                document_id=document.id,
                chunk_index=index,
                chunk_text=chunk_text,
                vector_id=vector_id,
                metadata_json=metadata,
            )
        )
        chunk_payloads.append({"vector_id": vector_id, "chunk_text": chunk_text, "metadata": metadata})

    try:
        db.commit()
        get_vector_store_service().add_chunks(chunk_payloads)
        document.vector_status = "indexed"
        db.commit()
        db.refresh(document)
    except Exception as exc:
        db.rollback()
        document.vector_status = "failed"
        db.add(document)
        db.commit()
        raise AppException(f"知识库向量化失败：{exc}") from exc
    return document


async def upload_knowledge_document(db: Session, file: UploadFile, doc_type: str, title: str | None = None) -> KnowledgeDocument:
    saved = await save_upload_file(file, settings.knowledge_upload_dir)
    raw_text = extract_text(saved["file_path"], saved["file_type"])
    return _create_document_with_chunks(
        db,
        title=_build_title(title, saved["original_file_name"]),
        doc_type=doc_type,
        raw_text=raw_text,
        file_name=saved["file_name"],
        file_path=saved["file_path"],
    )


def create_knowledge_text(db: Session, payload: KnowledgeTextCreate) -> KnowledgeDocument:
    return _create_document_with_chunks(
        db,
        title=payload.title,
        doc_type=payload.doc_type,
        raw_text=payload.text,
    )


def list_knowledge_documents(db: Session, doc_type: str | None = None) -> list[KnowledgeDocument]:
    stmt = select(KnowledgeDocument).order_by(KnowledgeDocument.created_at.desc())
    if doc_type:
        stmt = stmt.where(KnowledgeDocument.doc_type == doc_type)
    return list(db.scalars(stmt).all())


def get_knowledge_document(db: Session, document_id: int) -> KnowledgeDocument:
    stmt = (
        select(KnowledgeDocument)
        .options(selectinload(KnowledgeDocument.chunks))
        .where(KnowledgeDocument.id == document_id)
    )
    document = db.scalar(stmt)
    if not document:
        raise NotFoundException("知识库文档不存在")
    return document


def delete_knowledge_document(db: Session, document_id: int) -> None:
    document = get_knowledge_document(db, document_id)
    file_path = document.file_path
    get_vector_store_service().delete_by_document_id(document_id)
    try:
        db.delete(document)
        db.commit()
        safe_delete_file(file_path)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppException(f"数据库提交失败：{exc}") from exc


def search_knowledge(query: str, top_k: int = 5, doc_type: str | None = None) -> list[dict]:
    return get_vector_store_service().search(query=query, top_k=top_k, doc_type=doc_type)
