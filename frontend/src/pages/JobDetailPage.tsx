import { ArrowLeft, Briefcase } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { friendlyApiError, jobApi } from "../api";
import { Button } from "../components/Button";
import { CollapsibleText } from "../components/CollapsibleText";
import { DataCard } from "../components/DataCard";
import { ErrorState } from "../components/ErrorState";
import { JsonViewer } from "../components/JsonViewer";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import type { JobDescription, ResumeJobMatch } from "../types";

function renderValue(value: unknown) {
  if (!value) return "";
  return Array.isArray(value) ? value.join("、") : String(value);
}

export function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState<JobDescription | null>(null);
  const [matches, setMatches] = useState<ResumeJobMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const [detail, matchList] = await Promise.all([jobApi.detail(Number(id)), jobApi.matches(Number(id))]);
        setJob(detail);
        setMatches(matchList);
      } catch (err) {
        setError(friendlyApiError(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  if (loading) return <LoadingState title="正在加载岗位详情..." />;
  if (error) return <ErrorState message={error} />;
  if (!job) return <ErrorState message="岗位不存在" />;

  const keys = ["job_title", "required_skills", "preferred_skills", "responsibilities", "education_requirement", "experience_requirement", "keywords"];
  const hasKnown = keys.some((key) => job.extracted_info?.[key]);

  return (
    <div>
      <PageHeader
        title={job.title}
        description={job.company || "岗位详情与 Dify JD Extract Workflow 结构化解析结果。"}
        action={<Link to="/jobs"><Button variant="secondary"><ArrowLeft className="h-4 w-4" />返回</Button></Link>}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <h3 className="mb-4 font-semibold text-slate-950">JD 原文</h3>
          <CollapsibleText text={job.jd_text} maxLength={900} />
        </section>
        <section className="card p-5">
          <h3 className="mb-4 font-semibold text-slate-950">Dify 岗位结构化结果</h3>
          {hasKnown ? (
            <div className="space-y-3 text-sm text-slate-700">
              {keys.map((key) => renderValue(job.extracted_info?.[key]) && <p key={key}><span className="font-medium text-slate-950">{key}：</span>{renderValue(job.extracted_info?.[key])}</p>)}
            </div>
          ) : (
            <JsonViewer data={job.extracted_info} />
          )}
        </section>
      </div>

      <section className="mt-5">
        <PageHeader title="该岗位相关匹配记录" />
        <div className="grid gap-3">
          {matches.length ? matches.map((match) => (
            <Link key={match.id} to={`/matches/${match.id}`}>
              <DataCard title={`匹配记录 #${match.id}`} description={`简历 ID：${match.resume_id}`} icon={<Briefcase className="h-4 w-4" />} meta={<span>评分：{match.match_score ?? "暂无"}</span>} />
            </Link>
          )) : <DataCard title="暂无匹配记录" description="前往匹配分析页面创建一条新的匹配分析。" />}
        </div>
      </section>
    </div>
  );
}
