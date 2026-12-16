import { NavLink } from "react-router-dom";
import { BarChart3, FileSearch, History, LayoutDashboard, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const APP_VERSION = "1.0.0";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/analyze", label: "Analyze Resume", icon: FileSearch, end: false },
  { to: "/history", label: "Analysis History", icon: History, end: false },
  { to: "/skills", label: "Skill Insights", icon: BarChart3, end: false },
];

interface SidebarProps {
  /** Mobile drawer state; on large screens the sidebar is always visible. */
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}
      <aside
        aria-label="Primary"
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-surface transition-[transform,visibility] duration-200 lg:visible lg:translate-x-0",
          open ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Sparkles aria-hidden="true" className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-ink">ResumeIQ</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-muted hover:bg-slate-100 lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-slate-50 hover:text-ink",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-600" />
                  )}
                  <Icon aria-hidden="true" className="size-5" />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border px-5 py-4">
          <p className="text-xs font-medium text-ink">ResumeIQ</p>
          <p className="text-xs text-muted">Version {APP_VERSION}</p>
        </div>
      </aside>
    </>
  );
}
