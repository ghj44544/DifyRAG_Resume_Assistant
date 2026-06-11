from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.response import success_response
from app.db.database import get_db
from app.schemas.common import ApiResponse
from app.schemas.match import MatchDetail
from app.schemas.resume import ResumeDetail, ResumeListItem, ResumeMatchListItem, ResumeUploadResponse
from app.services import match_service, resume_service

router = APIRouter()


@router.post("/upload", response_model=ApiResponse[ResumeUploadResponse])
async def upload_resume(file: UploadFile = File(...), db: Session = Depends(get_db)):
    data = await resume_service.create_resume_from_upload(db, file)
    return success_response(data)


@router.get("", response_model=ApiResponse[list[ResumeListItem]])
def list_resumes(db: Session = Depends(get_db)):
    return success_response(resume_service.list_resumes(db))


@router.get("/{resume_id}", response_model=ApiResponse[ResumeDetail])
def get_resume(resume_id: int, db: Session = Depends(get_db)):
    return success_response(resume_service.get_resume(db, resume_id))


@router.delete("/{resume_id}", response_model=ApiResponse[None])
def delete_resume(resume_id: int, db: Session = Depends(get_db)):
    resume_service.delete_resume(db, resume_id)
    return success_response()


@router.get("/{resume_id}/matches", response_model=ApiResponse[list[ResumeMatchListItem]])
def get_resume_matches(resume_id: int, db: Session = Depends(get_db)):
    return success_response(match_service.list_matches_by_resume(db, resume_id))
