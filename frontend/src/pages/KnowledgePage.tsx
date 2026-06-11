import { Database, Eye, Search, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { friendlyApiError, knowledgeApi } from "../api";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DataCard } from "../components/DataCard";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { FileUpload } from "../components/FileUpload";
import { JsonViewer } from "../components/JsonViewer";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { Select } from "../components/Select";
import { Textarea } from "../components/Textarea";
import { useToast } from "../components/Toast";
import type { DocType, KnowledgeDocument, KnowledgeSearchResult } from "../types";

const docTypeOptions = [
  { label: "岗位能力要求", value: "job_requirement" },
  { label: "优秀简历模板", value: "resume_template" },
  { label: "面试题资料", value: "interview_question" },
  { label: "技能标准", value: "skill_standard" },
  { label: "其他", value: "other" }
];

const filterOptions = [{ label: "全部类型", value: "" }, ...docTypeOptions];

export function KnowledgePage() {
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [filter, setFilter] = useState<DocType | "">("");
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState<DocType>("other");
  const [text, setText] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDocType, setUploadDocType] = useState<DocType>("other");
  const [query, setQuery] = useState("");
  const [topK, setTopK] = useState(5);
  const [searchDocType, setSearchDocType] = useState<DocType | "">("");
  const [searchResults, setSearchResults] = useState<KnowledgeSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setDocuments(await knowledgeApi.list(filter));
    } catch (err) {
      setError(friendlyApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [filter]);

  const createText = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await knowledgeApi.createText({ title, doc_type: docType, text });
      setTitle("");
      setText("");
      showToast("知识库文本已新增。", "success");
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const upload = async (file: File) => {
    setUploading(true);
    try {
      await knowledgeApi.upload(file, uploadDocType, uploadTitle);
      setUploadTitle("");
      showToast("知识库文件已上传并切分入库。", "success");
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    } finally {
      setUploading(false);
    }
  };

  const search = async (event: FormEvent) => {
    event.preventDefault();
    setSearching(true);
    try {
      setSearchResults(await knowledgeApi.search({ query, doc_type: searchDocType, top_k: topK }));
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    } finally {
      setSearching(false);
    }
  };

  const remove = async () => {
    if (!deletingId) return;
    try {
      await knowledgeApi.remove(deletingId);
      showToast("知识库文档已删除。", "success");
      setDeletingId(null);
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    }
  };

  return (
    <div>
      <PageHeader title="知识库管理" description="维护岗位能力要求、优秀简历模板、面试题资料与技能标准；知识库接口不依赖 Dify，用于测试本地 RAG 检索。" />

      <div className="grid gap-5 lg:grid-cols-2">
        <form className="card space-y-4 p-5" onSubmit={createText}>
          <h3 className="font-semibold text-slate-950">手动新增知识库文本</h3>
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="文档标题" required disabled={submitting} />
          <Select value={docType} onChange={(e) => setDocType(e.target.value as DocType)} options={docTypeOptions} disabled={submitting} />
          <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="输入知识库文本..." required disabled={submitting} />
          <div className="flex justify-end">
            <Button loading={submitting} disabled={!title || !text}>新增文本</Button>
          </div>
        </form>

        <div className="card space-y-4 p-5">
          <h3 className="font-semibold text-slate-950">上传知识库文件</h3>
          <input className="field" value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)} placeholder="文件标题，可选" disabled={uploading} />
          <Select value={uploadDocType} onChange={(e) => setUploadDocType(e.target.value as DocType)} options={docTypeOptions} disabled={uploading} />
          <FileUpload onUpload={upload} loading={uploading} helper="支持 PDF、DOCX、TXT、MD；上传后切分为 chunks 并写入向量库。" />
        </div>
      </div>

      <form className="card mt-5 space-y-4 p-5" onSubmit={search}>
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-cyan-700" />
          <h3 className="font-semibold text-slate-950">测试知识库检索</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_180px_120px_auto]">
          <input className="field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="输入检索问题，例如 React 项目经验如何表达？" required disabled={searching} />
          <Select value={searchDocType} onChange={(e) => setSearchDocType(e.target.value as DocType | "")} options={filterOptions} disabled={searching} />
          <input className="field" type="number" min={1} max={20} value={topK} onChange={(e) => setTopK(Number(e.target.value))} disabled={searching} />
          <Button loading={searching} disabled={!query}>检索</Button>
        </div>
        {searchResults.length > 0 && (
          <div className="space-y-3">
            {searchResults.map((result, index) => (
              <div key={index} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <Badge tone="cyan">score {result.score.toFixed(4)}</Badge>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{result.chunk_text}</p>
                <div className="mt-3">
                  <JsonViewer data={result.metadata} />
                </div>
              </div>
            ))}
          </div>
        )}
      </form>

      <section className="mt-6">
        <PageHeader
          title="知识库文档"
          action={<Select className="w-48" value={filter} onChange={(e) => setFilter(e.target.value as DocType | "")} options={filterOptions} />}
        />
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : documents.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {documents.map((doc) => (
              <DataCard
                key={doc.id}
                title={doc.title}
                description={`chunks：${doc.chunk_count}，向量状态：${doc.vector_status}`}
                icon={<Database className="h-4 w-4" />}
                meta={<><Badge tone="blue">{doc.doc_type}</Badge><span>{new Date(doc.created_at).toLocaleString()}</span></>}
                actions={
                  <>
                    <Link to={`/knowledge/${doc.id}`}><Button variant="secondary"><Eye className="h-4 w-4" />查看</Button></Link>
                    <Button variant="ghost" onClick={() => setDeletingId(doc.id)}><Trash2 className="h-4 w-4" /></Button>
                  </>
                }
              />
            ))}
          </div>
        ) : <EmptyState title="暂无知识库文档" description="请先新增文本或上传文件，之后可测试本地 RAG 检索。" />}
      </section>

      <ConfirmDialog open={deletingId != null} title="删除知识库文档？" description="删除后该文档与相关 chunks 将不可恢复。" onCancel={() => setDeletingId(null)} onConfirm={remove} />
    </div>
  );
}
