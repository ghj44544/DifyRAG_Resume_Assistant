from app.services.vector_store_service import get_vector_store_service


def _format_context(title: str, chunks: list[dict], limit_per_chunk: int = 800) -> str:
    lines = [f"【{title}】"]
    if not chunks:
        lines.append("暂无相关知识。")
        return "\n\n".join(lines)

    for index, item in enumerate(chunks, start=1):
        metadata = item.get("metadata", {})
        text = (item.get("chunk_text") or "")[:limit_per_chunk]
        lines.append(
            f"{index}. {text}\n"
            f"来源：document_id={metadata.get('document_id')}, "
            f"title={metadata.get('title')}, chunk_index={metadata.get('chunk_index')}"
        )
    return "\n\n".join(lines)


def build_rag_context(resume_text: str, jd_text: str, top_k: int = 5) -> dict[str, str]:
    vector_store = get_vector_store_service()

    job_requirement_chunks = vector_store.search(jd_text, top_k=top_k, doc_type="job_requirement")
    resume_template_chunks = vector_store.search(f"{jd_text}\n\n{resume_text}", top_k=top_k, doc_type="resume_template")
    interview_question_chunks = vector_store.search(jd_text, top_k=top_k, doc_type="interview_question")

    job_requirement_context = _format_context("岗位能力要求知识", job_requirement_chunks)
    resume_template_context = _format_context("优秀简历表达参考", resume_template_chunks)
    interview_question_context = _format_context("面试题参考", interview_question_chunks)

    all_context = "\n\n".join([job_requirement_context, resume_template_context, interview_question_context])
    if len(all_context) > 6000:
        all_context = all_context[:6000]

    return {
        "job_requirement_context": job_requirement_context,
        "resume_template_context": resume_template_context,
        "interview_question_context": interview_question_context,
        "all_context": all_context,
    }
