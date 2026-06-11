# DifyRAG Resume Assistant

基于 Dify Workflow 与 RAG 的智能简历优化系统。项目包含 FastAPI 后端和 Vue 3 前端，支持简历上传、岗位 JD 解析、知识库构建、RAG 检索、Dify 多 Workflow 推理、匹配分析、简历优化和面试题生成。

## 功能特性

- 简历管理：上传 PDF、DOCX、TXT、MD 简历，自动解析文本并调用 Dify 抽取结构化信息。
- 岗位 JD 管理：新增岗位描述，调用 Dify 抽取技能要求、职责、关键词等信息。
- RAG 知识库：支持上传/手动新增知识库文本，使用 sentence-transformers 生成向量，ChromaDB 本地持久化检索。
- 匹配分析：结合简历、JD、RAG 上下文，调用 Dify 完成匹配评分、缺失技能、优化建议、优化版简历和面试问题。
- Dify 调试：后端提供 `/api/dify/status` 和 `/api/dify/test`，便于直接测试各 Workflow。
- 前端界面：Vue 3 + TypeScript + Vite + Element Plus + Tailwind CSS，包含工作台、简历、岗位、知识库、匹配分析等页面。

## 技术方案

```mermaid
flowchart LR
  U["用户"] --> F["Vue 3 前端"]
  F --> B["FastAPI 后端"]
  B --> DB["MySQL"]
  B --> VS["ChromaDB 向量库"]
  B --> EM["sentence-transformers Embedding"]
  B --> D["Dify Workflow API"]
  D --> B
  VS --> B
  DB --> B
  B --> F
```

后端采用分层结构：

- `routers`：API 路由，仅处理请求和响应。
- `services`：业务逻辑，包括文件解析、RAG、Dify 调用、匹配分析。
- `models`：SQLAlchemy 2.x ORM 模型。
- `schemas`：Pydantic v2 请求和响应模型。
- `core`：配置、统一响应、异常处理。

核心流程：

```text
上传简历 -> Dify 简历抽取
新增 JD -> Dify JD 抽取
构建知识库 -> 文本切分 -> Embedding -> ChromaDB
匹配分析 -> RAG 检索 -> Dify 匹配分析 -> Dify 简历优化 -> Dify 面试题生成
```

## 项目结构

```text
DifyRAG_Resume_Assistant/
  backend/
    app/
      core/
      db/
      models/
      routers/
      schemas/
      services/
      utils/
    uploads/              # 本地上传目录，不建议提交
    vector_store/         # ChromaDB 本地向量库，不建议提交
    .env.example
    requirements.txt
    README.md
  frontend/
    src/
      api/
      components/
      pages/
      types/
    package.json
    vite.config.ts
  .gitignore
  README.md
```

## 环境版本

当前开发和验证环境：

| 类型 | 版本 |
| --- | --- |
| Python | 3.10.11 |
| Node.js | v20.18.0 |
| npm | 11.12.1 |
| MySQL | 8.x 推荐 |

## 后端依赖版本

后端依赖安装文件位于 `backend/requirements.txt`。当前虚拟环境中的关键依赖版本：

| 依赖 | 版本 |
| --- | --- |
| fastapi | 0.136.3 |
| uvicorn | 0.49.0 |
| SQLAlchemy | 2.0.50 |
| PyMySQL | 1.2.0 |
| pydantic | 2.13.4 |
| pydantic-settings | 2.14.1 |
| httpx | 0.28.1 |
| aiofiles | 25.1.0 |
| pypdf | 6.13.2 |
| python-docx | 1.2.0 |
| python-multipart | 0.0.32 |
| langchain | 1.3.7 |
| langchain-community | 0.4.2 |
| langchain-text-splitters | 1.1.2 |
| chromadb | 1.5.9 |
| sentence-transformers | 5.5.1 |
| torch | 2.12.0 |
| transformers | 5.11.0 |

## 前端依赖版本

前端依赖位于 `frontend/package.json`。

| 依赖 | 版本 |
| --- | --- |
| vue | ^3.5.13 |
| vue-router | ^4.5.0 |
| pinia | ^2.3.0 |
| element-plus | ^2.9.3 |
| @element-plus/icons-vue | ^2.3.1 |
| axios | ^1.7.9 |
| vite | ^5.4.11 |
| typescript | ^5.6.3 |
| vue-tsc | ^2.2.0 |
| tailwindcss | ^3.4.17 |
| postcss | ^8.4.49 |
| autoprefixer | ^10.4.20 |

## 后端环境配置

进入后端目录：

```powershell
cd E:\个人项目\DifyRAG_Resume_Assistant\backend
```

复制环境变量文件：

```powershell
copy .env.example .env
```

配置 `backend/.env`：

```env
APP_NAME=DifyRAG Resume Assistant
APP_ENV=development
APP_HOST=0.0.0.0
APP_PORT=8000

DATABASE_URL=mysql+pymysql://root:password@localhost:3306/difyrag_resume_assistant

UPLOAD_DIR=uploads
RESUME_UPLOAD_DIR=uploads/resumes
KNOWLEDGE_UPLOAD_DIR=uploads/knowledge
MAX_UPLOAD_SIZE_MB=20

VECTOR_STORE_TYPE=chroma
CHROMA_PERSIST_DIR=vector_store/chroma

EMBEDDING_MODEL_NAME=BAAI/bge-small-zh-v1.5

DIFY_BASE_URL=http://localhost/v1
DIFY_RESUME_EXTRACT_API_KEY=your_resume_extract_workflow_api_key
DIFY_JD_EXTRACT_API_KEY=your_jd_extract_workflow_api_key
DIFY_RESUME_MATCH_API_KEY=your_resume_match_workflow_api_key
DIFY_RESUME_OPTIMIZE_API_KEY=your_resume_optimize_workflow_api_key
DIFY_INTERVIEW_QUESTION_API_KEY=your_interview_question_workflow_api_key
```

注意：不要提交 `backend/.env`。仓库只保留 `backend/.env.example`。

创建 MySQL 数据库：

```sql
CREATE DATABASE difyrag_resume_assistant DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

安装后端依赖：

```powershell
cd E:\个人项目\DifyRAG_Resume_Assistant
py -3.10 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

初始化数据库：

```powershell
cd E:\个人项目\DifyRAG_Resume_Assistant\backend
..\.venv\Scripts\python.exe -m app.db.init_db
```

启动后端：

```powershell
cd E:\个人项目\DifyRAG_Resume_Assistant\backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

后端文档：

```text
http://127.0.0.1:8000/docs
```

## 前端环境配置

进入前端目录：

```powershell
cd E:\个人项目\DifyRAG_Resume_Assistant\frontend
```

安装依赖：

```powershell
npm install
```

启动前端：

```powershell
npm run dev
```

默认访问地址：

```text
http://127.0.0.1:5173
```

前端默认请求后端：

```text
http://127.0.0.1:8000
```

## Dify Workflow 约定

后端通过 `{DIFY_BASE_URL}/workflows/run` 调用 Dify，使用 `response_mode=blocking`，并读取 Dify 返回中的 `data.outputs`。

需要配置 5 个 Workflow App API Key：

| Workflow | 环境变量 | 用途 |
| --- | --- | --- |
| Resume Extract | `DIFY_RESUME_EXTRACT_API_KEY` | 简历结构化抽取 |
| JD Extract | `DIFY_JD_EXTRACT_API_KEY` | 岗位 JD 结构化抽取 |
| Resume Match | `DIFY_RESUME_MATCH_API_KEY` | 匹配度和建议分析 |
| Resume Optimize | `DIFY_RESUME_OPTIMIZE_API_KEY` | 优化版简历生成 |
| Interview Question | `DIFY_INTERVIEW_QUESTION_API_KEY` | 面试问题生成 |

关键输出字段需与后端一致：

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

```json
{
  "optimized_resume": "..."
}
```

```json
{
  "interview_questions": []
}
```

如果 Dify 输出变量类型配置为 `Array[String]`，代码节点必须返回字符串数组，不能返回对象数组。

## 常用接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/resumes/upload` | 上传简历并调用 Dify 抽取 |
| `GET` | `/api/resumes` | 简历列表 |
| `POST` | `/api/jobs` | 新增 JD 并调用 Dify 抽取 |
| `GET` | `/api/jobs` | 岗位列表 |
| `POST` | `/api/knowledge/text` | 手动新增知识库文本 |
| `POST` | `/api/knowledge/upload` | 上传知识库文档 |
| `POST` | `/api/knowledge/search` | 测试 RAG 检索 |
| `POST` | `/api/matches/analyze` | 执行匹配分析 |
| `GET` | `/api/matches/{match_id}` | 查看匹配详情 |
| `GET` | `/api/dify/status` | 查看 Dify Key 配置状态 |
| `POST` | `/api/dify/test` | 直接测试 Dify Workflow |

## 推荐测试顺序

1. 启动 MySQL、后端和前端。
2. 在后端 `/docs` 调用 `/api/dify/status`，确认 Workflow Key 已配置。
3. 调用 `/api/dify/test`，分别测试 `resume_match`、`resume_optimize`、`interview_question`。
4. 在前端新增知识库文本，并测试知识库检索。
5. 上传简历，检查 Dify 简历抽取结果。
6. 新增岗位 JD，检查 Dify JD 抽取结果。
7. 执行匹配分析，查看评分、缺失技能、优化建议、优化版简历和面试问题。

## Git 提交注意事项

建议提交：

```text
backend/app/
backend/.env.example
backend/requirements.txt
backend/README.md
frontend/src/
frontend/package.json
frontend/*.config.*
.gitignore
README.md
```

不要提交：

```text
.venv/
backend/.env
backend/uploads/
backend/vector_store/
frontend/node_modules/
frontend/dist/
__pycache__/
```

上传到 GitHub：

```powershell
cd E:\个人项目\DifyRAG_Resume_Assistant
git status
git add .
git commit -m "Initial commit: DifyRAG resume assistant"
git branch -M main
git remote add origin https://github.com/ghj44544/DifyRAG_Resume_Assistant.git
git push -u origin main
```

如果远程已存在：

```powershell
git remote set-url origin https://github.com/ghj44544/DifyRAG_Resume_Assistant.git
git push -u origin main
```
