from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "DifyRAG Resume Assistant"
    app_env: str = "development"
    app_host: str = "0.0.0.0"
    app_port: int = 8000

    database_url: str = "mysql+pymysql://root:password@localhost:3306/difyrag_resume_assistant"

    upload_dir: str = "uploads"
    resume_upload_dir: str = "uploads/resumes"
    knowledge_upload_dir: str = "uploads/knowledge"
    max_upload_size_mb: int = 20

    vector_store_type: str = "chroma"
    chroma_persist_dir: str = "vector_store/chroma"

    embedding_model_name: str = "BAAI/bge-small-zh-v1.5"

    dify_base_url: str = "http://localhost/v1"
    dify_resume_extract_api_key: str = Field(default="", repr=False)
    dify_jd_extract_api_key: str = Field(default="", repr=False)
    dify_resume_match_api_key: str = Field(default="", repr=False)
    dify_resume_optimize_api_key: str = Field(default="", repr=False)
    dify_interview_question_api_key: str = Field(default="", repr=False)

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
