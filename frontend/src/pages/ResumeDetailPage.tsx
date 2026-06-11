import { ArrowLeft, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { friendlyApiError, resumeApi } from "../api";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { CollapsibleText } from "../components/CollapsibleText";
import { DataCard } from "../components/DataCard";
import { ErrorState } from "../components/ErrorState";
import { JsonViewer } from "../components/JsonViewer";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import type { Resume, ResumeJobMatch } from "../types";

function field(info: Record<string, unknown> | null | undefined, key: string) {
  const value = info?.[key];
  if (!value) return null;
  return Array.isArray(value) ? value.join("、") : String(value);
}

export function ResumeDetailPage() {
  const { id } = useParams();
  const [resume, setResume] = useState<Resume | null>(null);
  const [matches, setMatches] = useState<ResumeJobMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const [detail, matchList] = await Promise.all([resumeApi.detail(Number(id)), resumeApi.matches(Number(id))]);
        setResume(detail);
        setMatches(matchList);
      } catch (err) {
        setError(friendlyApiError(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  if (loading) return <LoadingState title="正在加载简历详情..." />;
  if (error) return <ErrorState message={error} />;
  if (!resume) return <ErrorState message="简历不存在" />;

  const info = resume.extracted_info;
  const knownKeys = ["name", "education", "skills", "projects", "internships", "awards", "summary"];
  const hasKnown = knownKeys.some((key) => info?.[key]);

  return (
    <div>
      <PageHeader
        title={resume.original_file_name}
        description="简历详情与 Dify Resume Extract Workflow 结构化解析结果。"
        action={<Link to="/resumes"><Button variant="secondary"><ArrowLeft className="h-4 w-4" />返回</Button></Link>}
      />
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="card p-5">
          <h3 className="mb-4 font-semibold text-slate-950">基础信息</h3>
          <div className="space-y-3 text-sm">
            <p><span className="text-slate-500">文件名：</span>{resume.file_name}</p>
            <p><span className="text-slate-500">原始文件名：</span>{resume.original_file_name}</p>
            <p><span className="text-slate-500">文件类型：</span><Badge tone="blue">{resume.file_type}</Badge></p>
            <p><span className="text-slate-500">上传时间：</span>{new Date(resume.created_at).toLocaleString()}</p>
          </div>
        </section>
        <section className="card p-5">
          <h3 className="mb-4 font-semibold text-slate-950">Dify 简历结构化结果</h3>
          {hasKnown ? (
            <div className="space-y-3 text-sm text-slate-700">
              {knownKeys.map((key) => field(info, key) && <p key={key}><span className="font-medium text-slate-950">{key}：</span>{field(info, key)}</p>)}
            </div>
          ) : (
            <JsonViewer data={info} />
          )}
        </section>
      </div>

      <section className="card mt-5 p-5">
        <h3 className="mb-4 font-semibold text-slate-950">原始文本 raw_text</h3>
        <CollapsibleText text={resume.raw_text} maxLength={900} />
      </section>

      <section className="mt-5">
        <PageHeader title="该简历相关匹配记录" />
        <div className="grid gap-3">
          {matches.length ? matches.map((match) => (
            <Link key={match.id} to={`/matches/${match.id}`}>
              <DataCard title={`匹配记录 #${match.id}`} description={`岗位 ID：${match.job_id}`} icon={<FileText className="h-4 w-4" />} meta={<span>评分：{match.match_score ?? "暂无"}</span>} />
            </Link>
          )) : <DataCard title="暂无匹配记录" description="前往匹配分析页面创建一条新的匹配分析。" />}
        </div>
      </section>
    </div>
  );
}
