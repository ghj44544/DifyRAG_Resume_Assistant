from fastapi import APIRouter

from app.core.config import settings
from app.core.response import success_response
from app.schemas.common import ApiResponse
from app.schemas.dify import DifyStatusResponse, DifyWorkflowTestRequest, DifyWorkflowTestResponse
from app.services.dify_service import WORKFLOW_API_KEYS, run_workflow

router = APIRouter()


def _is_configured(value: str) -> bool:
    return bool(value and value.strip() and not value.strip().startswith("your_"))


@router.get("/status", response_model=ApiResponse[DifyStatusResponse])
def get_dify_status():
    workflows = [
        {"workflow_type": workflow_type, "configured": _is_configured(key_getter())}
        for workflow_type, key_getter in WORKFLOW_API_KEYS.items()
    ]
    return success_response({"base_url": settings.dify_base_url, "workflows": workflows})


@router.post("/test", response_model=ApiResponse[DifyWorkflowTestResponse])
async def test_dify_workflow(payload: DifyWorkflowTestRequest):
    outputs = await run_workflow(payload.workflow_type, payload.inputs, payload.user)
    return success_response({"workflow_type": payload.workflow_type, "outputs": outputs})
