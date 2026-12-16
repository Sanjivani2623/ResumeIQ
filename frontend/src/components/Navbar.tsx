import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Menu } from "lucide-react";

interface Crumb {
  label: string;
  to?: string;
}

function resolve(pathname: string): { title: string; crumbs: Crumb[] } {
  if (pathname === "/") return { title: "Dashboard", crumbs: [{ label: "Dashboard" }] };
  if (pathname.startsWith("/analyze")) {
    return { title: "Analyze Resume", crumbs: [{ label: "Dashboard", to: "/" }, { label: "Analyze Resume" }] };
  }
  if (pathname.startsWith("/results/")) {
    return {
      title: "Analysis Result",
      crumbs: [
        { label: "Dashboard", to: "/" },
        { label: "Analysis History", to: "/history" },
        { label: "Result" },
      ],
    };
  }
  if (pathname.startsWith("/history")) {
    return { title: "Analysis History", crumbs: [{ label: "Dashboard", to: "/" }, { label: "Analysis History" }] };
  }
  if (pathname.startsWith("/skills")) {
    return { title: "Skill Insights", crumbs: [{ label: "Dashboard", to: "/" }, { label: "Skill Insights" }] };
  }
  return { title: "Page not found", crumbs: [{ label: "Dashboard", to: "/" }, { label: "Not found" }] };
}

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { pathname } = useLocation();
  const { title, crumbs } = resolve(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="rounded-md p-2 text-muted hover:bg-slate-100 lg:hidden"
      >
        <Menu className="size-5" />
      </button>
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="hidden sm:block">
          <ol className="flex items-center gap-1 text-xs text-muted">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1">
                {i > 0 && <ChevronRight aria-hidden="true" className="size-3" />}
                {c.to ? (
                  <Link to={c.to} className="transition-colors hover:text-brand-600">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="truncate text-lg font-semibold tracking-tight text-ink">{title}</h1>
      </div>
    </header>
  );
}
