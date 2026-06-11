import { Brain } from "lucide-react";

export function LoadingState({ title = "正在加载...", description }: { title?: string; description?: string }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className="relative rounded-lg bg-cyan-50 p-3 text-cyan-700">
        <Brain className="h-6 w-6" />
        <span className="absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full bg-cyan-500" />
      </div>
      <div>
        <p className="font-medium text-slate-900">{title}</p>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
    </div>
  );
}
