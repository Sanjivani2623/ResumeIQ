import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { recommendationTone, titleCaseSkill } from "@/lib/utils";

interface SkillBadgeProps {
  skill: string;
  variant: "matched" | "missing";
}

export function SkillBadge({ skill, variant }: SkillBadgeProps) {
  const matched = variant === "matched";
  const Icon = matched ? Check : X;
  return (
    <Badge tone={matched ? "success" : "warning"} className="px-3 py-1 text-sm">
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="sr-only">{matched ? "Matched skill: " : "Missing skill: "}</span>
      {titleCaseSkill(skill)}
    </Badge>
  );
}

export function RecommendationBadge({ recommendation }: { recommendation: string }) {
  return <Badge tone={recommendationTone(recommendation)}>{recommendation}</Badge>;
}
