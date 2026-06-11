from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.response import success_response
from app.routers import dify, job, knowledge, match, resume


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, version="1.0.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    app.include_router(resume.router, prefix="/api/resumes", tags=["resumes"])
    app.include_router(job.router, prefix="/api/jobs", tags=["jobs"])
    app.include_router(knowledge.router, prefix="/api/knowledge", tags=["knowledge"])
    app.include_router(match.router, prefix="/api/matches", tags=["matches"])
    app.include_router(dify.router, prefix="/api/dify", tags=["dify"])

    @app.get("/")
    def root():
        return success_response({"name": settings.app_name, "version": "1.0.0"})

    return app


app = create_app()
