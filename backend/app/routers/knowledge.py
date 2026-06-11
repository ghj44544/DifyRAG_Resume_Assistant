from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestException
from app.core.response import success_response
from app.db.database import get_db
from app.schemas.common import ApiResponse
from app.schemas.knowledge import (
    DocType,
    KnowledgeDocumentDetail,
    KnowledgeDocumentListItem,
    KnowledgeSearchRequest,
    KnowledgeSearchResult,
    KnowledgeTextCreate,
)
from app.services import knowledge_service

router = APIRouter()


@router.post("/upload", response_model=ApiResponse[KnowledgeDocumentListItem])
async def upload_knowledge(
    file: UploadFile = File(...),
    doc_type: DocType = Form(...),
    title: str | None = Form(default=None),
    db: Session = Depends(get_db),
):
    return success_response(await knowledge_service.upload_knowledge_document(db, file, doc_type, title))


@router.post("/text", response_model=ApiResponse[KnowledgeDocumentListItem])
def create_knowledge_text(payload: KnowledgeTextCreate, db: Session = Depends(get_db)):
    return success_response(knowledge_service.create_knowledge_text(db, payload))


@router.get("", response_model=ApiResponse[list[KnowledgeDocumentListItem]])
def list_knowledge(doc_type: DocType | None = None, db: Session = Depends(get_db)):
    return success_response(knowledge_service.list_knowledge_documents(db, doc_type))


@router.post("/search", response_model=ApiResponse[list[KnowledgeSearchResult]])
def search_knowledge(payload: KnowledgeSearchRequest):
    if payload.doc_type and payload.doc_type not in knowledge_service.DOC_TYPES:
        raise BadRequestException("知识库文档类型不支持")
    return success_response(knowledge_service.search_knowledge(payload.query, payload.top_k, payload.doc_type))


@router.get("/{document_id}", response_model=ApiResponse[KnowledgeDocumentDetail])
def get_knowledge(document_id: int, db: Session = Depends(get_db)):
    return success_response(knowledge_service.get_knowledge_document(db, document_id))


@router.delete("/{document_id}", response_model=ApiResponse[None])
def delete_knowledge(document_id: int, db: Session = Depends(get_db)):
    knowledge_service.delete_knowledge_document(db, document_id)
    return success_response()
