import { Briefcase, CheckCircle2, Database, FileText, Search, Sparkles, Wand2, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { difyApi, friendlyApiError, jobApi, knowledgeApi, resumeApi } from "../api";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { DataCard } from "../components/DataCard";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import type { DifyStatus, JobDescription, KnowledgeDocument, Resume } from "../types";

const workflowLabels: Record<string, string> = {
  resume_extract: "Resume Extract Workflow",
  jd_extract: "JD Extract Workflow",
  resume_match: "Resume Match Workflow",
  resume_optimize: "Resume Optimize Workflow",
  interview_question: "Interview Question Workflow"
};

const flowSteps: { title: string; description: string; icon: LucideIcon }[] = [
  { title: "构建知识库", description: "维护岗位要求、简历模板、面试题与技能标准。", icon: Database },
  { title: "上传简历", description: "触发 Dify Resume Extract Workflow。", icon: FileText },
  { title: "新增岗位 JD", description: "触发 Dify JD Extract Workflow。", icon: Briefcase },
  { title: "执行匹配分析", description: "触发 RAG + Dify 多 Workflow。", icon: Sparkles },
  { title: "查看结果", description: "查看优化建议、优化版简历和面试题。", icon: Search }
];

export function DashboardPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [knowledge, setKnowledge] = useState<KnowledgeDocument[]>([]);
  const [difyStatus, setDifyStatus] = useState<DifyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [resumeList, jobList, knowledgeList, status] = await Promise.all([
        resumeApi.list(),
        jobApi.list(),
        knowledgeApi.list(),
        difyApi.status().catch(() => null)
      ]);
      setResumes(resumeList);
      setJobs(jobList);
      setKnowledge(knowledgeList);
      setDifyStatus(status);
    } catch (err) {
      setError(friendlyApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) return <LoadingState title="正在加载工作台..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <section className="mb-6 overflow-hidden rounded-lg border border-cyan-100 bg-gradient-to-br from-white via-cyan-50 to-blue-50 p-6 shadow-soft">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <Badge tone="cyan">AI Resume Optimization</Badge>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">DifyRAG Resume Assistant</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">基于 RAG 知识库与 Dify Workflow 的智能简历优化系统。</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/matches">
                <Button>
                  <Sparkles className="h-4 w-4" />
                  开始匹配分析
                </Button>
              </Link>
              <Link to="/knowledge">
                <Button variant="secondary">
                  <Database className="h-4 w-4" />
                  构建知识库
                </Button>
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-white/70 bg-white/80 p-5 shadow-soft">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-cyan-600 p-3 text-white">
                <Wand2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-950">AI 简历分析流程</p>
                <p className="text-sm text-slate-500">RAG 检索 + 多 Dify Workflow</p>
              </div>
            </div>
            {["解析简历", "解析岗位 JD", "检索知识库", "匹配分析", "优化简历与面试题"].map((item) => (
              <div key={item} className="flex items-center gap-3 border-t border-slate-100 py-3 text-sm text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-cyan-600" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="简历数量" value={resumes.length} icon={<FileText className="h-5 w-5" />} hint="上传后自动触发 Dify 简历解析" />
        <StatCard title="岗位 JD 数量" value={jobs.length} icon={<Briefcase className="h-5 w-5" />} hint="新增后自动触发 Dify JD 解析" />
        <StatCard title="知识库文档数量" value={knowledge.length} icon={<Database className="h-5 w-5" />} hint="用于本地 RAG 检索与上下文增强" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <PageHeader title="完整业务流程" description="按顺序完成知识库、简历、岗位与匹配分析配置。" />
          <div className="grid gap-3">
            {flowSteps.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <div key={step.title} className="card flex items-center gap-4 p-4">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-cyan-50 text-cyan-700">
                    <StepIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{index + 1}. {step.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <PageHeader title="Dify Workflow 状态" description="Dify API Key 在后端 .env 中配置，前端不保存任何密钥。" />
          <div className="card p-5">
            <p className="mb-4 text-sm text-slate-500">服务地址：{difyStatus?.base_url || "未读取到状态接口"}</p>
            <div className="space-y-3">
              {(difyStatus?.workflows || Object.keys(workflowLabels).map((workflow_type) => ({ workflow_type, configured: false }))).map((item) => (
                <div key={item.workflow_type} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{workflowLabels[item.workflow_type] || item.workflow_type}</p>
                    <p className="text-xs text-slate-500">{item.workflow_type}</p>
                  </div>
                  <Badge tone={item.configured ? "green" : "amber"}>{item.configured ? "已配置" : "待配置"}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <PageHeader title="最近上传简历" />
          <div className="space-y-3">
            {resumes.slice(0, 3).map((resume) => (
              <Link key={resume.id} to={`/resumes/${resume.id}`}>
                <DataCard title={resume.original_file_name} meta={<span>{new Date(resume.created_at).toLocaleString()}</span>} icon={<FileText className="h-4 w-4" />} />
              </Link>
            ))}
            {!resumes.length && <DataCard title="暂无简历" description="前往简历管理上传第一份简历。" />}
          </div>
        </div>
        <div>
          <PageHeader title="最近岗位 JD" />
          <div className="space-y-3">
            {jobs.slice(0, 3).map((job) => (
              <Link key={job.id} to={`/jobs/${job.id}`}>
                <DataCard title={job.title} description={job.company || "未填写公司"} meta={<span>{new Date(job.created_at).toLocaleString()}</span>} icon={<Briefcase className="h-4 w-4" />} />
              </Link>
            ))}
            {!jobs.length && <DataCard title="暂无岗位 JD" description="前往岗位 JD 新增目标岗位。" />}
          </div>
        </div>
      </div>
    </div>
  );
}
