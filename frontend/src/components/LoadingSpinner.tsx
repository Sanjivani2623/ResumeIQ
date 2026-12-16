import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  label?: string;
  className?: string;
  /** Renders just the icon (for use inside buttons). */
  inline?: boolean;
}

export function LoadingSpinner({ label = "Loading...", className, inline = false }: LoadingSpinnerProps) {
  if (inline) {
    return <Loader2 aria-hidden="true" className={cn("size-4 animate-spin", className)} />;
  }
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col items-center justify-center gap-3 py-16", className)}>
      <Loader2 aria-hidden="true" className="size-8 animate-spin text-brand-600" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

/** Pulsing placeholder block used while real data loads (never shows fake values). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-slate-200/70", className)} />;
}
