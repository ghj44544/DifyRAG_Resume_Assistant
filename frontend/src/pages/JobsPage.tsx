import { Briefcase, Eye, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { friendlyApiError, jobApi } from "../api";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DataCard } from "../components/DataCard";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { JsonViewer } from "../components/JsonViewer";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { Textarea } from "../components/Textarea";
import { useToast } from "../components/Toast";
import type { JobDescription } from "../types";

export function JobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [created, setCreated] = useState<JobDescription | null>(null);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setJobs(await jobApi.list());
    } catch (err) {
      setError(friendlyApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await jobApi.create({ title, company, jd_text: jdText });
      setCreated(result);
      setTitle("");
      setCompany("");
      setJdText("");
      showToast("岗位 JD 已创建，Dify 解析结果已返回。", "success");
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async () => {
    if (!deletingId) return;
    try {
      await jobApi.remove(deletingId);
      showToast("岗位 JD 已删除。", "success");
      setDeletingId(null);
      await load();
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    }
  };

  return (
    <div>
      <PageHeader title="岗位 JD 管理" description="新增目标岗位 JD 后，后端会调用 Dify JD Extract Workflow 生成结构化岗位画像。" />
      <form className="card mb-6 space-y-4 p-5" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="岗位名称，例如 前端工程师" required disabled={submitting} />
          <input className="field" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="公司名称，可选" disabled={submitting} />
        </div>
        <Textarea value={jdText} onChange={(e) => setJdText(e.target.value)} placeholder="粘贴岗位 JD 原文..." required disabled={submitting} />
        <div className="flex justify-end">
          <Button loading={submitting} disabled={!title || !jdText}>
            {submitting ? "正在调用 Dify 解析岗位 JD..." : "新增岗位 JD"}
          </Button>
        </div>
        {submitting && <LoadingState title="正在调用 Dify 解析岗位 JD..." description="请稍等，结构化能力要求即将返回。" />}
        {created?.extracted_info && (
          <div>
            <h3 className="mb-3 font-semibold text-slate-950">最新 Dify 岗位结构化结果</h3>
            <JsonViewer data={created.extracted_info} />
          </div>
        )}
      </form>

      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : jobs.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {jobs.map((job) => (
            <DataCard
              key={job.id}
              title={job.title}
              description={job.company || "未填写公司"}
              icon={<Briefcase className="h-4 w-4" />}
              meta={<span>{new Date(job.created_at).toLocaleString()}</span>}
              actions={
                <>
                  <Link to={`/jobs/${job.id}`}><Button variant="secondary"><Eye className="h-4 w-4" />查看</Button></Link>
                  <Button variant="ghost" onClick={() => setDeletingId(job.id)}><Trash2 className="h-4 w-4" /></Button>
                </>
              }
            />
          ))}
        </div>
      ) : <EmptyState title="还没有岗位 JD" description="新增目标岗位后即可与简历执行匹配分析。" />}

      <ConfirmDialog open={deletingId != null} title="删除岗位 JD？" description="删除后该岗位记录不可恢复，请确认是否继续。" onCancel={() => setDeletingId(null)} onConfirm={remove} />
    </div>
  );
}
