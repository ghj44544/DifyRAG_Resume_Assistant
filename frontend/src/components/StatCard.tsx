interface StatCardProps {
  title: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  hint?: string;
}

export function StatCard({ title, value, icon, hint }: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <div className="mt-2 text-3xl font-semibold text-slate-950">{value}</div>
        </div>
        <div className="rounded-lg bg-cyan-50 p-3 text-cyan-700">{icon}</div>
      </div>
      {hint && <p className="mt-4 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
