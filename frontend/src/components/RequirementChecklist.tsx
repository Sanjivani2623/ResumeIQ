import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { titleCaseSkill } from "@/lib/utils";
import type { ScoreBreakdown } from "@/types/resume";

const label = (text: string) => text.split(" or ").map(titleCaseSkill).join(" or ");
const round = (n: number) => Math.round(n * 100) / 100;
const FILTERS = ["All", "Missing", "Matched"] as const;

export function RequirementChecklist({ breakdown, score }: { breakdown: ScoreBreakdown; score: number }) {
  const { requirements, parts, overExperiencePenalty } = breakdown;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [added, setAdded] = useState<string[]>([]);

  const key = (r: ScoreBreakdown["requirements"][number]) => `${r.required}-${r.label}`;
  const gaps = requirements.filter((r) => !r.matched).sort((a, b) => b.maxPoints - a.maxPoints);
  const projected = round(
    Math.min(100, score + gaps.filter((r) => added.includes(key(r))).reduce((sum, r) => sum + r.maxPoints, 0)),
  );
  const shown = requirements.filter((r) => filter === "All" || r.matched === (filter === "Matched"));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Where the score comes from</CardTitle>
          <CardDescription>
            {requirements.length - gaps.length} of {requirements.length} skill requirements matched.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {parts
            .filter((p) => p.maxPoints > 0)
            .map((p) => (
              <div key={p.name}>
                <div className="mb-1 flex justify-between text-sm text-ink">
                  <span>{p.name}</span>
                  <span className="tabular-nums">
                    {p.points} / {p.maxPoints}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-500"
                    style={{ width: `${(p.points / p.maxPoints) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          {overExperiencePenalty > 0 && (
            <p className="text-sm text-ink">
              {overExperiencePenalty} points deducted: experience is more than a year above the range asked for.
            </p>
          )}
        </CardContent>
      </Card>

      {gaps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>What would raise the score</CardTitle>
            <CardDescription>
              Pick skills to preview their effect. Add one to the resume only if you really have it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p aria-live="polite" className="text-2xl font-semibold tabular-nums text-ink">
              {score} → {projected}
            </p>
            <ul className="flex flex-wrap gap-2">
              {gaps.map((r) => {
                const on = added.includes(key(r));
                return (
                  <li key={key(r)}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setAdded(on ? added.filter((k) => k !== key(r)) : [...added, key(r)])}
                      className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-border text-ink"}`}
                    >
                      {label(r.label)} +{r.maxPoints}
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Requirement Checklist</CardTitle>
          <CardDescription>Select a requirement to see the resume line behind it.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-2 flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-sm ${filter === f ? "bg-brand-600 text-white" : "bg-slate-100 text-ink"}`}
              >
                {f}
              </button>
            ))}
          </div>
          {shown.length === 0 && <p className="py-3 text-sm text-muted">Nothing to show here.</p>}
          <ul className="divide-y divide-border">
            {shown.map((r) => (
              <li key={key(r)}>
                <button
                  type="button"
                  aria-expanded={open === key(r)}
                  onClick={() => setOpen(open === key(r) ? null : key(r))}
                  className="flex w-full items-center gap-3 py-3 text-left"
                >
                  {r.matched ? (
                    <Check aria-label="Matched" className="size-4 shrink-0 text-success-600" />
                  ) : (
                    <X aria-label="Missing" className="size-4 shrink-0 text-warning-600" />
                  )}
                  <span className="min-w-0 flex-1 text-sm font-medium text-ink">
                    {label(r.label)}
                    <span className="ml-2 font-normal text-muted">{r.required ? "Required" : "Nice to have"}</span>
                  </span>
                  <span className="text-sm tabular-nums text-muted">
                    {r.points} / {r.maxPoints}
                  </span>
                  <ChevronDown aria-hidden="true" className={`size-4 text-muted ${open === key(r) ? "rotate-180" : ""}`} />
                </button>
                {open === key(r) && (
                  <p className="mb-3 ml-7 break-words rounded-lg bg-slate-100 px-3 py-2 text-sm text-ink">
                    {r.evidence ?? (r.matched ? "Found in the resume." : "Not found in the resume.")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}