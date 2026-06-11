# DifyRAG Resume Assistant

基于 Dify Workflow 与 RAG 的智能简历优化系统后端。系统支持上传简历、录入岗位 JD、构建本地知识库，通过 ChromaDB 检索岗位能力要求、优秀简历表达模板和面试题资料，再调用 Dify Workflow 生成匹配分析、缺失技能、简历优化建议、优化版简历和面试问题。

## 技术栈

- Python 3.10+
- FastAPI + Uvicorn
- SQLAlchemy 2.x + MySQL
- Pydantic v2 + pydantic-settings
- httpx、python-multipart、aiofiles
- pypdf、python-docx
- LangChain、ChromaDB、sentence-transformers
- Dify Workflow API

## 目录结构

```text
app/
  main.py
  core/
  db/
  models/
  schemas/
  routers/
  services/
  utils/
uploads/
  resumes/
  knowledge/
vector_store/
  chroma/
.env.example
requirements.txt
README.md
```

## 环境配置

创建 MySQL 数据库：

```sql
CREATE DATABASE difyrag_resume_assistant DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

安装依赖：

```bash
pip install -r requirements.txt
```

复制环境变量：

```bash
cp .env.example .env
```

修改 `.env` 中的 `DATABASE_URL`、`DIFY_BASE_URL` 和各个 Workflow API Key。

初始化数据库：

```bash
python -m app.db.init_db
```

启动项目：

```bash
uvicorn app.main:app --reload
```

接口文档默认访问：

```text
http://127.0.0.1:8000/docs
```

## 统一响应格式

成功：

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

失败：

```json
{
  "code": 500,
  "message": "具体错误原因",
  "data": null
}
```

## Dify Workflow 约定

所有 Workflow 调用地址为：

```text
{DIFY_BASE_URL}/workflows/run
```

请求使用：

- `Authorization: Bearer <API_KEY>`
- `response_mode=blocking`
- 返回读取 `data.outputs`

### Resume Extract Workflow

inputs:

```json
{
  "resume_text": "..."
}
```

期望 outputs:

```json
{
  "extracted_info": {
    "name": "",
    "education": [],
    "skills": [],
    "projects": [],
    "internships": [],
    "awards": [],
    "summary": ""
  }
}
```

### JD Extract Workflow

inputs:

```json
{
  "jd_text": "..."
}
```

期望 outputs:

```json
{
  "extracted_info": {
    "job_title": "",
    "required_skills": [],
    "preferred_skills": [],
    "responsibilities": [],
    "education_requirement": "",
    "experience_requirement": "",
    "keywords": []
  }
}
```

### Resume Match Workflow

inputs:

```json
{
  "resume_text": "...",
  "resume_info": {},
  "jd_text": "...",
  "jd_info": {},
  "rag_context": "..."
}
```

期望 outputs:

```json
{
  "match_score": 85,
  "match_result": {
    "overall_comment": "",
    "skill_match": "",
    "project_match": "",
    "education_match": "",
    "risk_points": []
  },
  "missing_skills": [],
  "suggestions": []
}
```

### Resume Optimize Workflow

inputs:

```json
{
  "resume_text": "...",
  "jd_text": "...",
  "rag_context": "...",
  "match_result": {}
}
```

期望 outputs:

```json
{
  "optimized_resume": "..."
}
```

### Interview Question Workflow

inputs:

```json
{
  "resume_text": "...",
  "jd_text": "...",
  "rag_context": "..."
}
```

期望 outputs:

```json
{
  "interview_questions": [
    {
      "type": "技术问题",
      "question": "",
      "answer_hint": ""
    }
  ]
}
```

## curl 示例

手动新增知识库文本：

```bash
curl -X POST "http://127.0.0.1:8000/api/knowledge/text" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Python 后端岗位能力要求\",\"doc_type\":\"job_requirement\",\"text\":\"Python 后端工程师需要掌握 FastAPI、MySQL、Redis、消息队列、Docker 等能力。\"}"
```

上传知识库文件：

```bash
curl -X POST "http://127.0.0.1:8000/api/knowledge/upload" \
  -F "file=@knowledge.md" \
  -F "doc_type=resume_template" \
  -F "title=优秀简历表达模板"
```

测试知识库检索：

```bash
curl -X POST "http://127.0.0.1:8000/api/knowledge/search" \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"Python 后端开发需要哪些技能？\",\"doc_type\":\"job_requirement\",\"top_k\":5}"
```

上传简历：

```bash
curl -X POST "http://127.0.0.1:8000/api/resumes/upload" \
  -F "file=@resume.pdf"
```

新增岗位 JD：

```bash
curl -X POST "http://127.0.0.1:8000/api/jobs" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Python 后端开发工程师\",\"company\":\"某公司\",\"jd_text\":\"负责 FastAPI 后端开发、MySQL 数据建模、RAG 应用开发。\"}"
```

执行简历岗位匹配分析：

```bash
curl -X POST "http://127.0.0.1:8000/api/matches/analyze" \
  -H "Content-Type: application/json" \
  -d "{\"resume_id\":1,\"job_id\":1,\"top_k\":5}"
```

查看匹配结果：

```bash
curl "http://127.0.0.1:8000/api/matches/1"
```

查看 Dify Workflow 配置状态：

```bash
curl "http://127.0.0.1:8000/api/dify/status"
```

直接测试某个 Dify Workflow：

```bash
curl -X POST "http://127.0.0.1:8000/api/dify/test" \
  -H "Content-Type: application/json" \
  -d "{\"workflow_type\":\"resume_extract\",\"inputs\":{\"resume_text\":\"张三，Python 后端工程师，熟悉 FastAPI、MySQL、RAG。\"}}"
```
