import { ArrowLeft, Database } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { friendlyApiError, knowledgeApi } from "../api";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { CollapsibleText } from "../components/CollapsibleText";
import { DataCard } from "../components/DataCard";
import { ErrorState } from "../components/ErrorState";
import { JsonViewer } from "../components/JsonViewer";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import type { KnowledgeDocument } from "../types";

export function KnowledgeDetailPage() {
  const { id } = useParams();
  const [document, setDocument] = useState<KnowledgeDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setDocument(await knowledgeApi.detail(Number(id)));
      } catch (err) {
        setError(friendlyApiError(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  if (loading) return <LoadingState title="正在加载知识库详情..." />;
  if (error) return <ErrorState message={error} />;
  if (!document) return <ErrorState message="知识库文档不存在" />;

  return (
    <div>
      <PageHeader
        title={document.title}
        description="知识库原文、文档类型、切分 chunks 与向量元数据。"
        action={<Link to="/knowledge"><Button variant="secondary"><ArrowLeft className="h-4 w-4" />返回</Button></Link>}
      />
      <div className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr]">
        <section className="card p-5">
          <h3 className="mb-4 font-semibold text-slate-950">文档信息</h3>
          <div className="space-y-3 text-sm text-slate-700">
            <p><span className="text-slate-500">类型：</span><Badge tone="blue">{document.doc_type}</Badge></p>
            <p><span className="text-slate-500">chunks：</span>{document.chunk_count}</p>
            <p><span className="text-slate-500">向量状态：</span>{document.vector_status}</p>
            <p><span className="text-slate-500">创建时间：</span>{new Date(document.created_at).toLocaleString()}</p>
          </div>
        </section>
        <section className="card p-5">
          <h3 className="mb-4 font-semibold text-slate-950">原始文本</h3>
          <CollapsibleText text={document.raw_text} maxLength={900} />
        </section>
      </div>

      <section className="mt-5">
        <PageHeader title="Chunks" />
        <div className="space-y-3">
          {(document.chunks || []).map((chunk) => (
            <DataCard key={chunk.id} title={`Chunk #${chunk.chunk_index}`} icon={<Database className="h-4 w-4" />} meta={<span>{chunk.vector_id}</span>}>
              <CollapsibleText text={chunk.chunk_text} maxLength={420} />
              {chunk.metadata_json && <div className="mt-3"><JsonViewer data={chunk.metadata_json} /></div>}
            </DataCard>
          ))}
        </div>
      </section>
    </div>
  );
}
