from typing import Any


def success_response(data: Any = None, message: str = "success") -> dict[str, Any]:
    return {"code": 200, "message": message, "data": data}


def error_response(message: str = "error", code: int = 500) -> dict[str, Any]:
    return {"code": code, "message": message, "data": None}
