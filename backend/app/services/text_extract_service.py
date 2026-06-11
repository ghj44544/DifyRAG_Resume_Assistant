from pathlib import Path

from docx import Document
from pypdf import PdfReader

from app.core.exceptions import BadRequestException


def extract_text(file_path: str, file_type: str) -> str:
    path = Path(file_path)
    if not path.exists():
        raise BadRequestException("文件不存在")

    try:
        if file_type == "pdf":
            reader = PdfReader(str(path))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        elif file_type == "docx":
            document = Document(str(path))
            text = "\n".join(paragraph.text for paragraph in document.paragraphs)
        elif file_type in {"txt", "md"}:
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                text = path.read_text(encoding="gbk")
        else:
            raise BadRequestException("文件格式不支持")
    except BadRequestException:
        raise
    except Exception as exc:
        raise BadRequestException(f"文件解析失败：{exc}") from exc

    text = text.strip()
    if not text:
        raise BadRequestException("文件内容为空或无法解析")
    return text
