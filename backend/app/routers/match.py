from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.response import success_response
from app.db.database import get_db
from app.schemas.common import ApiResponse
from app.schemas.match import MatchAnalyzeRequest, MatchAnalyzeResponse, MatchDetail
from app.services import match_service

router = APIRouter()


@router.post("/analyze", response_model=ApiResponse[MatchAnalyzeResponse])
async def analyze_match(payload: MatchAnalyzeRequest, db: Session = Depends(get_db)):
    return success_response(await match_service.analyze_match(db, payload))


@router.get("/{match_id}", response_model=ApiResponse[MatchDetail])
def get_match(match_id: int, db: Session = Depends(get_db)):
    return success_response(match_service.get_match(db, match_id))
