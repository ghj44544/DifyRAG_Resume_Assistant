import { Eye, FileText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { friendlyApiError, resumeApi } from "../api";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DataCard } from "../components/DataCard";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { FileUpload } from "../components/FileUpload";
import { JsonViewer } from "../components/JsonViewer";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { useToast } from "../components/Toast";
import type { Resume } from "../types";

export function ResumesPage() {
  const { showToast } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [uploaded, setUploaded] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setResumes(await resumeApi.list());
    } catch (err) {
      setError(friendlyApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const upload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const result = await resumeApi.upload(file);
      setUploaded(result);
      showToast("简历上传成功，Dify 解析结果已返回。", "success");
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    } finally {
      setUploading(false);
    }
  };

  const remove = async () => {
    if (!deletingId) return;
    try {
      await resumeApi.remove(deletingId);
      showToast("简历已删除。", "success");
      setDeletingId(null);
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    }
  };

  return (
    <div>
      <PageHeader title="简历管理" description="上传 PDF、DOCX、TXT、MD 简历文件。上传后后端会调用 Dify Resume Extract Workflow 解析简历结构化信息。" />
      <div className="card mb-6 p-5">
        <FileUpload onUpload={upload} loading={uploading} helper="文件上传限制：PDF、DOCX、TXT、MD" />
        {uploading && <div className="mt-4"><LoadingState title="正在上传并调用 Dify 解析简历..." description="解析可能需要一些时间，请保持页面打开。" /></div>}
        {uploaded?.extracted_info && (
          <div className="mt-5">
            <h3 className="mb-3 font-semibold text-slate-950">最新 Dify 简历结构化结果</h3>
            <JsonViewer data={uploaded.extracted_info} />
          </div>
        )}
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : resumes.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {resumes.map((resume) => (
            <DataCard
              key={resume.id}
              title={resume.original_file_name}
              description={`文件类型：${resume.file_type}`}
              icon={<FileText className="h-4 w-4" />}
              meta={<span>{new Date(resume.created_at).toLocaleString()}</span>}
              actions={
                <>
                  <Link to={`/resumes/${resume.id}`}>
                    <Button variant="secondary"><Eye className="h-4 w-4" />查看</Button>
                  </Link>
                  <Button variant="ghost" onClick={() => setDeletingId(resume.id)}><Trash2 className="h-4 w-4" /></Button>
                </>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState title="还没有简历" description="上传第一份简历后即可执行岗位匹配分析。" />
      )}

      <ConfirmDialog open={deletingId != null} title="删除简历？" description="删除后相关文件将不可恢复，请确认是否继续。" onCancel={() => setDeletingId(null)} onConfirm={remove} />
    </div>
  );
}
