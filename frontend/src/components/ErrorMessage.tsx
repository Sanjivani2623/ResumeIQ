import { AlertTriangle, RefreshCw, ServerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ApiError } from "@/services/api";
import { cn } from "@/lib/utils";

interface ErrorMessageProps {
  error: ApiError | { message: string; kind?: ApiError["kind"] };
  onRetry?: () => void;
  className?: string;
}

export function ErrorMessage({ error, onRetry, className }: ErrorMessageProps) {
  const isNetwork = error.kind === "network";
  const Icon = isNetwork ? ServerOff : AlertTriangle;
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-danger-600/20 bg-danger-50 px-6 py-10 text-center",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-8 text-danger-600" />
      <div>
        <h3 className="text-base font-semibold text-danger-700">
          {isNetwork ? "Backend unavailable" : "Something went wrong"}
        </h3>
        <p className="mt-1 max-w-md text-sm text-danger-700/90">{error.message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      )}
    </div>
  );
}
