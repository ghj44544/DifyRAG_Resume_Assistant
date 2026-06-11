import { AlertCircle, Briefcase, FileText, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { friendlyApiError, jobApi, matchApi, resumeApi } from "../api";
import { Button } from "../components/Button";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { MatchResultView } from "../components/MatchResultView";
import { PageHeader } from "../components/PageHeader";
import { Select } from "../components/Select";
import { useToast } from "../components/Toast";
import type { JobDescription, MatchAnalyzeResult, Resume } from "../types";

const stages = [
  "正在检索 RAG 知识库...",
  "正在调用 Dify 分析匹配度...",
  "正在生成优化版简历...",
  "正在生成面试问题..."
];

export function MatchesPage() {
  const { showToast } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [jobId, setJobId] = useState("");
  const [topK, setTopK] = useState(5);
  const [result, setResult] = useState<MatchAnalyzeResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [resumeList, jobList] = await Promise.all([resumeApi.list(), jobApi.list()]);
        setResumes(resumeList);
        setJobs(jobList);
        setResumeId(String(resumeList[0]?.id || ""));
        setJobId(String(jobList[0]?.id || ""));
      } catch (err) {
        setError(friendlyApiError(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  useEffect(() => {
    if (!analyzing) return;
    const timer = window.setInterval(() => setStageIndex((value) => (value + 1) % stages.length), 2600);
    return () => window.clearInterval(timer);
  }, [analyzing]);

  const canAnalyze = resumes.length > 0 && jobs.length > 0 && resumeId && jobId;

  const resumeOptions = useMemo(() => resumes.map((resume) => ({ label: `${resume.original_file_name} (#${resume.id})`, value: resume.id })), [resumes]);
  const jobOptions = useMemo(() => jobs.map((job) => ({ label: `${job.title}${job.company ? ` - ${job.company}` : ""} (#${job.id})`, value: job.id })), [jobs]);

  const analyze = async (event: FormEvent) => {
    event.preventDefault();
    if (!canAnalyze) return;
    setAnalyzing(true);
    setStageIndex(0);
    setResult(null);
    try {
      const data = await matchApi.analyze({ resume_id: Number(resumeId), job_id: Number(jobId), top_k: topK });
      setResult(data);
      showToast("匹配分析完成。", "success");
    } catch (err) {
      showToast(friendlyApiError(err), "error");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <LoadingState title="正在准备匹配分析..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <PageHeader title="匹配分析" description="选择已有简历与岗位 JD，执行 RAG 检索并触发 Dify Match、Optimize、Interview Question 多 Workflow。" />

      {!resumes.length || !jobs.length ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">还不能开始分析</p>
              <p className="mt-1 text-sm">匹配分析需要至少一份简历和一个岗位 JD。</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {!resumes.length && <Link to="/resumes"><Button variant="secondary"><FileText className="h-4 w-4" />上传简历</Button></Link>}
                {!jobs.length && <Link to="/jobs"><Button variant="secondary"><Briefcase className="h-4 w-4" />新增岗位 JD</Button></Link>}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form className="card mb-6 p-5" onSubmit={analyze}>
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_120px_auto]">
            <Select value={resumeId} onChange={(e) => setResumeId(e.target.value)} options={resumeOptions} disabled={analyzing} />
            <Select value={jobId} onChange={(e) => setJobId(e.target.value)} options={jobOptions} disabled={analyzing} />
            <input className="field" type="number" min={1} max={20} value={topK} onChange={(e) => setTopK(Number(e.target.value))} disabled={analyzing} />
            <Button loading={analyzing} disabled={!canAnalyze}>
              <Sparkles className="h-4 w-4" />
              执行分析
            </Button>
          </div>
          {analyzing && (
            <div className="mt-5">
              <LoadingState title={stages[stageIndex]} description="匹配分析耗时较长，请勿重复点击。若请求超时，Dify Workflow 可能仍在执行，请稍后重试或查看后端日志。" />
            </div>
          )}
        </form>
      )}

      {result && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-950">分析结果</h2>
            <Link to={`/matches/${result.match_id}`}><Button variant="secondary">查看历史记录 #{result.match_id}</Button></Link>
          </div>
          <MatchResultView result={result} />
        </div>
      )}
    </div>
  );
}
