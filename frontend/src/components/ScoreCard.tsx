import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, type Tone } from "@/lib/utils";

const toneText: Record<Tone, string> = {
  success: "text-success-600",
  warning: "text-warning-600",
  danger: "text-danger-600",
};
const toneStroke: Record<Tone, string> = {
  success: "stroke-success-600",
  warning: "stroke-warning-600",
  danger: "stroke-danger-600",
};
const toneBar: Record<Tone, string> = {
  success: "bg-success-600",
  warning: "bg-warning-600",
  danger: "bg-danger-600",
};

interface ScoreCardProps {
  label: string;
  /** 0-100 value shown as a percentage. */
  percent: number;
  description: string;
  icon: LucideIcon;
  tone?: Tone;
  unavailable?: boolean;
}

/** Metric card used for the three score breakdown tiles. */
export function ScoreCard({ label, percent, description, icon: Icon, tone, unavailable }: ScoreCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <div className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon aria-hidden="true" className="size-4.5" />
        </div>
      </div>
      <p className={cn("mt-3 text-3xl font-semibold tracking-tight", tone ? toneText[tone] : "text-ink")}>
        {unavailable ? "N/A" : `${percent.toFixed(1)}%`}
      </p>
      <Progress
        className="mt-3"
        value={unavailable ? 0 : percent}
        aria-label={`${label}: ${unavailable ? "not available" : `${percent.toFixed(1)} percent`}`}
        indicatorClassName={tone ? toneBar[tone] : undefined}
      />
      <p className="mt-3 text-xs leading-relaxed text-muted">{description}</p>
    </Card>
  );
}

interface ScoreRingProps {
  percent: number;
  tone: Tone;
  size?: number;
}

/** Circular progress indicator for the overall match score. */
export function ScoreRing({ percent, tone, size = 168 }: ScoreRingProps) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Overall match score ${clamped.toFixed(1)} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-slate-100" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("transition-all duration-700", toneStroke[tone])}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-4xl font-semibold tracking-tight", toneText[tone])}>{clamped.toFixed(1)}</span>
        <span className="text-xs font-medium text-muted">out of 100</span>
      </div>
    </div>
  );
}
