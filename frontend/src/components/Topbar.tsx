import { Menu, Server } from "lucide-react";
import { Button } from "./Button";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Button className="lg:hidden" variant="ghost" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="hidden lg:block">
          <p className="text-sm font-medium text-slate-900">基于 Dify Workflow 与 RAG 的智能简历优化系统</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
          <Server className="h-3.5 w-3.5" />
          API http://127.0.0.1:8000
        </div>
      </div>
    </header>
  );
}
