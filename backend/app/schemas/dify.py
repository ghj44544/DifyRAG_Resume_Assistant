from typing import Any, Literal

from pydantic import BaseModel, Field

WorkflowType = Literal[
    "resume_extract",
    "jd_extract",
    "resume_match",
    "resume_optimize",
    "interview_question",
]


class DifyWorkflowStatus(BaseModel):
    workflow_type: WorkflowType
    configured: bool


class DifyStatusResponse(BaseModel):
    base_url: str
    workflows: list[DifyWorkflowStatus]


class DifyWorkflowTestRequest(BaseModel):
    workflow_type: WorkflowType
    inputs: dict[str, Any] = Field(default_factory=dict)
    user: str = "difyrag-resume-test-user"


class DifyWorkflowTestResponse(BaseModel):
    workflow_type: WorkflowType
    outputs: dict[str, Any]
