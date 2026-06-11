import { Copy, FileText, Lightbulb, MessageSquare, ShieldAlert, Target } from "lucide-react";
import type { ResumeJobMatch, RetrievedContext } from "../types";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { CollapsibleText } from "./CollapsibleText";
import { JsonViewer } from "./JsonViewer";
import { ScoreCard } from "./ScoreCard";

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
}

function normalizeContext(value: ResumeJobMatch["retrieved_context"]): RetrievedContext {
  if (!value) return {};
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as RetrievedContext;
    } catch {
      return { all_context: value };
    }
  }
  return value;
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-950">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

export function MatchResultView({ result }: { result: ResumeJobMatch }) {
  const matchResult = result.match_result || {};
  const retrievedContext = normalizeContext(result.retrieved_context);
  const overallComment = String(matchResult.overall_comment || "");
  const riskPoints = toArray(matchResult.risk_points);
  const missingSkills = toArray(result.missing_skills || matchResult.missing_skills);
  const suggestions = toArray(result.suggestions || matchResult.suggestions);
  const questions = toArray(result.interview_questions);

  const copyResume = async () => {
    if (result.optimized_resume) {
      await navigator.clipboard.writeText(result.optimized_resume);
    }
  };

  return (
    <div className="space-y-5">
      <ScoreCard score={result.match_score} />

      <Section title="总评" icon={<Target className="h-4 w-4 text-cyan-700" />}>
        {overallComment ? <p className="leading-7 text-slate-700">{overallComment}</p> : <JsonViewer data={matchResult} />}
      </Section>

      <div className="grid gap-5 lg:grid-cols-3">
        <Section title="技能匹配" icon={<Target className="h-4 w-4 text-blue-700" />}>
          <JsonViewer data={matchResult.skill_match || "暂无技能匹配分析"} />
        </Section>
        <Section title="项目匹配" icon={<FileText className="h-4 w-4 text-cyan-700" />}>
          <JsonViewer data={matchResult.project_match || "暂无项目匹配分析"} />
        </Section>
        <Section title="学历/背景" icon={<Target className="h-4 w-4 text-emerald-700" />}>
          <JsonViewer data={matchResult.education_match || "暂无学历背景分析"} />
        </Section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="风险点" icon={<ShieldAlert className="h-4 w-4 text-rose-700" />}>
          {riskPoints.length ? (
            <ul className="space-y-2 text-sm text-slate-700">
              {riskPoints.map((item, index) => (
                <li key={index} className="rounded-lg bg-rose-50 p-3 text-rose-800">
                  {typeof item === "string" ? item : JSON.stringify(item)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">暂无明显风险点</p>
          )}
        </Section>

        <Section title="缺失技能" icon={<Target className="h-4 w-4 text-amber-700" />}>
          {missingSkills.length ? (
            <div className="flex flex-wrap gap-2">
              {missingSkills.map((item, index) => (
                <Badge key={index} tone="amber">
                  {typeof item === "string" ? item : JSON.stringify(item)}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">暂无缺失技能</p>
          )}
        </Section>
      </div>

      <Section title="优化建议" icon={<Lightbulb className="h-4 w-4 text-cyan-700" />}>
        {suggestions.length ? (
          <ol className="space-y-3 text-sm text-slate-700">
            {suggestions.map((item, index) => (
              <li key={index} className="rounded-lg bg-cyan-50 p-3">
                <span className="mr-2 font-semibold text-cyan-800">{index + 1}.</span>
                {typeof item === "string" ? item : JSON.stringify(item)}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-slate-500">暂无优化建议</p>
        )}
      </Section>

      <Section
        title="优化后简历"
        icon={<FileText className="h-4 w-4 text-blue-700" />}
      >
        <div className="mb-3 flex justify-end">
          <Button variant="secondary" onClick={copyResume} disabled={!result.optimized_resume}>
            <Copy className="h-4 w-4" />
            复制
          </Button>
        </div>
        <CollapsibleText text={result.optimized_resume || "暂无优化后简历"} maxLength={1200} />
      </Section>

      <Section title="面试问题" icon={<MessageSquare className="h-4 w-4 text-violet-700" />}>
        {questions.length ? (
          <div className="space-y-3">
            {questions.map((item, index) => {
              const question = item as Record<string, unknown>;
              return (
                <div key={index} className="rounded-lg border border-slate-200 p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge tone="violet">{String(question.type || `问题 ${index + 1}`)}</Badge>
                  </div>
                  <p className="font-medium text-slate-900">{String(question.question || JSON.stringify(item))}</p>
                  {question.answer_hint && <p className="mt-2 text-sm leading-6 text-slate-500">答题提示：{String(question.answer_hint)}</p>}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">暂无面试问题</p>
        )}
      </Section>

      <Section title="RAG 检索上下文" icon={<Target className="h-4 w-4 text-slate-700" />}>
        <details className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">展开查看 retrieved_context</summary>
          <div className="mt-4 space-y-4">
            <CollapsibleText text={String(retrievedContext.job_requirement_context || "")} maxLength={500} />
            <CollapsibleText text={String(retrievedContext.resume_template_context || "")} maxLength={500} />
            <CollapsibleText text={String(retrievedContext.interview_question_context || retrievedContext.all_context || "")} maxLength={500} />
          </div>
        </details>
      </Section>
    </div>
  );
}
