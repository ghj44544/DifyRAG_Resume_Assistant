import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { friendlyApiError, matchApi } from "../api";
import { Button } from "../components/Button";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { MatchResultView } from "../components/MatchResultView";
import { PageHeader } from "../components/PageHeader";
import type { ResumeJobMatch } from "../types";

export function MatchDetailPage() {
  const { id } = useParams();
  const [match, setMatch] = useState<ResumeJobMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setMatch(await matchApi.detail(Number(id)));
      } catch (err) {
        setError(friendlyApiError(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  if (loading) return <LoadingState title="正在加载匹配分析结果..." />;
  if (error) return <ErrorState message={error} />;
  if (!match) return <ErrorState message="匹配分析记录不存在" />;

  return (
    <div>
      <PageHeader
        title={`匹配分析 #${match.id}`}
        description={`简历 ID：${match.resume_id}，岗位 ID：${match.job_id}`}
        action={<Link to="/matches"><Button variant="secondary"><ArrowLeft className="h-4 w-4" />返回</Button></Link>}
      />
      <MatchResultView result={match} />
    </div>
  );
}
