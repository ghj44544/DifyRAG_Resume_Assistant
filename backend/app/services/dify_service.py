from typing import Any

import httpx

from app.core.config import settings
from app.core.exceptions import AppException, BadRequestException

WORKFLOW_API_KEYS = {
    "resume_extract": lambda: settings.dify_resume_extract_api_key,
    "jd_extract": lambda: settings.dify_jd_extract_api_key,
    "resume_match": lambda: settings.dify_resume_match_api_key,
    "resume_optimize": lambda: settings.dify_resume_optimize_api_key,
    "interview_question": lambda: settings.dify_interview_question_api_key,
}


async def run_workflow(
    workflow_type: str,
    inputs: dict[str, Any],
    user: str = "difyrag-resume-user",
) -> dict[str, Any]:
    """
    Dify Workflow 输入输出约定见 README：
    resume_extract/jd_extract/resume_match/resume_optimize/interview_question
    均使用 response_mode=blocking，并从 data.outputs 读取结果。
    """
    key_getter = WORKFLOW_API_KEYS.get(workflow_type)
    if key_getter is None:
        raise BadRequestException(f"未知 workflow_type：{workflow_type}")

    api_key = key_getter()
    if not api_key:
        raise AppException(f"Dify API Key 未配置：{workflow_type}")

    url = f"{settings.dify_base_url.rstrip('/')}/workflows/run"
    payload = {
        "inputs": inputs,
        "response_mode": "blocking",
        "user": user,
    }
    headers = {"Authorization": f"Bearer {api_key}"}

    try:
        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(url, json=payload, headers=headers)
            response.raise_for_status()
            body = response.json()
    except httpx.HTTPStatusError as exc:
        raise AppException(f"Dify 调用失败：HTTP {exc.response.status_code} {exc.response.text}") from exc
    except Exception as exc:
        raise AppException(f"Dify 调用失败：{exc}") from exc

    outputs = body.get("data", {}).get("outputs")
    if not isinstance(outputs, dict):
        raise AppException("Dify 返回格式异常：缺少 data.outputs")
    return outputs
