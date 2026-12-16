import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, CheckCircle2, Clock, FileSearch, FileText, Gauge, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { RecommendationBadge } from "@/components/SkillBadge";
import { SkillBarChart } from "@/components/SkillBarChart";
import { Skeleton } from "@/components/LoadingSpinner";
import { StatCard } from "@/components/StatCard";
import { useAnalyses } from "@/hooks/useResume";
import { countSkills, dayKey, formatDate, parseDate } from "@/lib/utils";
import type { AnalysisResponse } from "@/types/resume";

const DISTRIBUTION = [
  { name: "Low Match", color: "#dc2626" },
  { name: "Moderate Match", color: "#d97706" },
  { name: "Strong Match", color: "#059669" },
];
const ACTIVITY_DAYS = 14;

function buildStats(rows: AnalysisResponse[]) {
  const total = rows.length;
  const average = total === 0 ? 0 : rows.reduce((sum, r) => sum + r.matchScore, 0) / total;
  const strong = rows.filter((r) => r.recommendation === "Strong Match").length;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = rows.filter((r) => parseDate(r.createdAt).getTime() >= weekAgo).length;
  return { total, average, strong, recent };
}

function buildActivity(rows: AnalysisResponse[]) {
  const counts = new Map<string, number>();
  for (const r of rows) {
    const key = dayKey(parseDate(r.createdAt));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const today = new Date();
  const out: { day: string; label: string; count: number }[] = [];
  for (let i = ACTIVITY_DAYS - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    out.push({
      day: dayKey(d),
      label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      count: counts.get(dayKey(d)) ?? 0,
    });
  }
  return out;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAnalyses();

  const rows = useMemo(() => data ?? [], [data]);
  const stats = useMemo(() => buildStats(rows), [rows]);
  const activity = useMemo(() => buildActivity(rows), [rows]);
  const distribution = useMemo(
    () => DISTRIBUTION.map((d) => ({ ...d, value: rows.filter((r) => r.recommendation === d.name).length })),
    [rows],
  );
  const topMatched = useMemo(() => countSkills(rows, "matchedSkills"), [rows]);
  const recentRows = useMemo(
    () => [...rows].sort((a, b) => parseDate(b.createdAt).getTime() - parseDate(a.createdAt).getTime()).slice(0, 5),
    [rows],
  );

  if (error) return <ErrorMessage error={error} onRetry={reload} className="mx-auto max-w-xl" />;

  const empty = !loading && rows.length === 0;

  return (
    <div className="space-y-6">
      <section aria-label="Key statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard loading={loading} label="Total Resumes Analyzed" value={stats.total} icon={FileText} hint="All saved analyses" />
        <StatCard
          loading={loading}
          label="Average Match Score"
          value={empty ? "-" : `${stats.average.toFixed(1)}%`}
          icon={Gauge}
          hint="Across all analyses"
        />
        <StatCard loading={loading} label="Strong Matches" value={stats.strong} icon={CheckCircle2} hint="Score of 75 or higher" />
        <StatCard loading={loading} label="Recent Analyses" value={stats.recent} icon={Clock} hint="In the last 7 days" />
      </section>

      {empty ? (
        <Card>
          <EmptyState
            icon={FileSearch}
            title="No analyses yet"
            description="Analyze your first resume and your statistics, charts and skill insights will appear here."
            action={
              <Button asChild>
                <Link to="/analyze">
                  <Wand2 /> Analyze a resume
                </Link>
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Match Score Distribution</CardTitle>
                <CardDescription>Analyses by recommendation.</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="mx-auto size-48 rounded-full" />
                ) : (
                  <>
                    <div
                      role="img"
                      aria-label={`Distribution: ${distribution.map((d) => `${d.name} ${d.value}`).join(", ")}`}
                      className="h-48"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={distribution.filter((d) => d.value > 0)}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={52}
                            outerRadius={80}
                            paddingAngle={2}
                            stroke="none"
                          >
                            {distribution
                              .filter((d) => d.value > 0)
                              .map((d) => (
                                <Cell key={d.name} fill={d.color} />
                              ))}
                          </Pie>
                          <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e6e8f0", fontSize: 12 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {distribution.map((d) => (
                        <li key={d.name} className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-ink">
                            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: d.color }} />
                            {d.name}
                          </span>
                          <span className="font-medium tabular-nums text-ink">{d.value}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Analysis Activity</CardTitle>
                <CardDescription>Analyses per day over the last {ACTIVITY_DAYS} days.</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-60 w-full" />
                ) : (
                  <div
                    role="img"
                    aria-label={`Analyses per day: ${activity.map((a) => `${a.label} ${a.count}`).join(", ")}`}
                    className="h-60"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activity} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                        <defs>
                          <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                            <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="#eef0f6" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={24} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                        <Tooltip
                          formatter={(v) => [v, "Analyses"]}
                          contentStyle={{ borderRadius: 10, border: "1px solid #e6e8f0", fontSize: 12 }}
                        />
                        <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} fill="url(#activityFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Skill Overview</CardTitle>
              <CardDescription>Most frequently matched skills across saved analyses.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 w-full" />
              ) : topMatched.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">No matched skills have been recorded yet.</p>
              ) : (
                <SkillBarChart data={topMatched} color="#4f46e5" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest resume analyses.</CardDescription>
              </div>
              <Button variant="subtle" size="sm" onClick={() => navigate("/history")}>
                View all <ArrowRight />
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {loading ? (
                <div className="space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <caption className="sr-only">Most recent analyses</caption>
                    <thead>
                      <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
                        <th scope="col" className="pb-2 pr-4 font-medium">Resume</th>
                        <th scope="col" className="pb-2 pr-4 font-medium">Score</th>
                        <th scope="col" className="pb-2 pr-4 font-medium">Recommendation</th>
                        <th scope="col" className="pb-2 pr-4 font-medium">Date</th>
                        <th scope="col" className="pb-2 text-right font-medium">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {recentRows.map((r) => (
                        <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                          <td className="max-w-[220px] truncate py-3 pr-4 font-medium text-ink" title={r.filename}>
                            {r.filename}
                          </td>
                          <td className="py-3 pr-4 tabular-nums">{r.matchScore.toFixed(1)}%</td>
                          <td className="py-3 pr-4">
                            <RecommendationBadge recommendation={r.recommendation} />
                          </td>
                          <td className="py-3 pr-4 text-muted">{formatDate(r.createdAt)}</td>
                          <td className="py-3 text-right">
                            <Button variant="ghost" size="sm" asChild>
                              <Link to={`/results/${r.id}`} aria-label={`View details for ${r.filename}`}>
                                View
                              </Link>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
