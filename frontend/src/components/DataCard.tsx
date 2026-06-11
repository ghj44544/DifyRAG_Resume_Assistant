interface DataCardProps {
  title: string;
  description?: string;
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function DataCard({ title, description, meta, icon, actions, children }: DataCardProps) {
  return (
    <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          {icon && <div className="rounded-lg bg-slate-100 p-2 text-slate-600">{icon}</div>}
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-950">{title}</h3>
            {description && <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">{description}</p>}
            {meta && <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">{meta}</div>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
