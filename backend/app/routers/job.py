from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.response import success_response
from app.db.database import get_db
from app.schemas.common import ApiResponse
from app.schemas.job import JobCreate, JobDetail, JobListItem, JobMatchListItem
from app.services import job_service, match_service

router = APIRouter()


@router.post("", response_model=ApiResponse[JobDetail])
async def create_job(payload: JobCreate, db: Session = Depends(get_db)):
    return success_response(await job_service.create_job(db, payload))


@router.get("", response_model=ApiResponse[list[JobListItem]])
def list_jobs(db: Session = Depends(get_db)):
    return success_response(job_service.list_jobs(db))


@router.get("/{job_id}", response_model=ApiResponse[JobDetail])
def get_job(job_id: int, db: Session = Depends(get_db)):
    return success_response(job_service.get_job(db, job_id))


@router.delete("/{job_id}", response_model=ApiResponse[None])
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job_service.delete_job(db, job_id)
    return success_response()


@router.get("/{job_id}/matches", response_model=ApiResponse[list[JobMatchListItem]])
def get_job_matches(job_id: int, db: Session = Depends(get_db)):
    return success_response(match_service.list_matches_by_job(db, job_id))
