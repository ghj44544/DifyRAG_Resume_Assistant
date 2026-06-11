import { Briefcase, Database, FileText, LayoutDashboard, Sparkles } from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { label: "工作台", path: "/", icon: LayoutDashboard },
  { label: "简历管理", path: "/resumes", icon: FileText },
  { label: "岗位 JD", path: "/jobs", icon: Briefcase },
  { label: "知识库", path: "/knowledge", icon: Database },
  { label: "匹配分析", path: "/matches", icon: Sparkles }
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      <div className={`fixed inset-0 z-30 bg-slate-950/40 lg:hidden ${open ? "block" : "hidden"}`} onClick={onClose} />
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white px-4 py-5 transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-950">DifyRAG</p>
            <p className="text-xs text-slate-500">Resume Assistant</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? "bg-cyan-50 text-cyan-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 rounded-lg bg-slate-50 p-4 text-xs leading-6 text-slate-500">
          前端不保存 Dify 密钥，所有 Workflow API Key 均由后端 `.env` 管理。
        </div>
      </aside>
    </>
  );
}
