from pathlib import Path
from uuid import uuid4

import aiofiles
from fastapi import UploadFile

from app.core.config import settings
from app.core.exceptions import BadRequestException
from app.utils.file_utils import ensure_dir

ALLOWED_EXTENSIONS = {"pdf", "docx", "txt", "md"}


def _get_extension(filename: str | None) -> str:
    if not filename:
        raise BadRequestException("文件名不能为空")
    suffix = Path(filename).suffix.lower().lstrip(".")
    if suffix not in ALLOWED_EXTENSIONS:
        raise BadRequestException(f"文件格式不支持，仅支持：{', '.join(sorted(ALLOWED_EXTENSIONS))}")
    return suffix


async def save_upload_file(file: UploadFile, target_dir: str) -> dict[str, str]:
    file_type = _get_extension(file.filename)
    directory = ensure_dir(target_dir)
    file_name = f"{uuid4().hex}.{file_type}"
    file_path = (directory / file_name).resolve()

    if directory not in file_path.parents:
        raise BadRequestException("非法文件路径")

    max_size = settings.max_upload_size_mb * 1024 * 1024
    total_size = 0
    try:
        async with aiofiles.open(file_path, "wb") as out_file:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_size += len(chunk)
                if total_size > max_size:
                    raise BadRequestException(f"文件过大，最大允许 {settings.max_upload_size_mb}MB")
                await out_file.write(chunk)
    except Exception:
        if file_path.exists():
            file_path.unlink()
        raise
    finally:
        await file.close()

    return {
        "file_name": file_name,
        "original_file_name": Path(file.filename or file_name).name,
        "file_path": str(file_path),
        "file_type": file_type,
    }
