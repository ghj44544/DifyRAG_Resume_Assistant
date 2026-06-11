export function ScoreCard({ score }: { score?: number | null }) {
  const safeScore = Math.max(0, Math.min(100, Number(score ?? 0)));
  const tone = safeScore >= 80 ? "text-emerald-600" : safeScore >= 60 ? "text-cyan-700" : safeScore >= 40 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="card overflow-hidden p-6">
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div
          className="grid h-32 w-32 place-items-center rounded-full"
          style={{ background: `conic-gradient(#0891b2 ${safeScore * 3.6}deg, #e2e8f0 0deg)` }}
        >
          <div className="grid h-24 w-24 place-items-center rounded-full bg-white">
            <div className="text-center">
              <div className={`text-3xl font-bold ${tone}`}>{safeScore}</div>
              <div className="text-xs text-slate-500">match score</div>
            </div>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500">匹配度评分</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-950">{safeScore >= 75 ? "高度匹配" : safeScore >= 55 ? "具备潜力" : "需要重点优化"}</h3>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500" style={{ width: `${safeScore}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
