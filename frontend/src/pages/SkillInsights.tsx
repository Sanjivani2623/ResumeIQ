import { useMemo } from "react";
import { Link } from "react-router-dom";
import { BarChart3, CheckCircle2, Layers, TrendingUp, Wand2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { SkillBarChart } from "@/components/SkillBarChart";
import { StatCard } from "@/components/StatCard";
import { useAnalyses } from "@/hooks/useResume";
import { countSkills, titleCaseSkill } from "@/lib/utils";

export default function SkillInsights() {
  const { data, loading, error, reload } = useAnalyses();
  const rows = useMemo(() => data ?? [], [data]);
  const matched = useMemo(() => countSkills(rows, "matchedSkills"), [rows]);
  const missing = useMemo(() => countSkills(rows, "missingSkills"), [rows]);

  if (loading) return <LoadingSpinner label="Calculating skill insights..." />;
  if (error) return <ErrorMessage error={error} onRetry={reload} className="mx-auto max-w-xl" />;

  if (rows.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={BarChart3}
          title="No skill data yet"
          description="Skill insights are calculated from your saved analyses. Analyze a resume to get started."
          action={
            <Button asChild>
              <Link to="/analyze">
                <Wand2 /> Analyze a resume
              </Link>
            </Button>
          }
        />
      </Card>
    );
  }

  const topMatched = matched[0];
  const topMissing = missing[0];

  return (
    <div className="space-y-6">
      <section aria-label="Skill summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Unique Matched Skills" value={matched.length} icon={CheckCircle2} hint="Distinct skills found in resumes" />
        <StatCard label="Unique Missing Skills" value={missing.length} icon={XCircle} hint="Distinct skills not found" />
        <StatCard
          label="Top Matched Skill"
          value={topMatched ? titleCaseSkill(topMatched.skill) : "-"}
          icon={TrendingUp}
          hint={topMatched ? `In ${topMatched.count} ${topMatched.count === 1 ? "analysis" : "analyses"}` : "None yet"}
        />
        <StatCard
          label="Top Missing Skill"
          value={topMissing ? titleCaseSkill(topMissing.skill) : "-"}
          icon={Layers}
          hint={topMissing ? `In ${topMissing.count} ${topMissing.count === 1 ? "analysis" : "analyses"}` : "None yet"}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Most Frequently Matched Skills</CardTitle>
            <CardDescription>Skills that appear in matchedSkills across {rows.length} saved {rows.length === 1 ? "analysis" : "analyses"}.</CardDescription>
          </CardHeader>
          <CardContent>
            {matched.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No matched skills have been recorded yet.</p>
            ) : (
              <SkillBarChart data={matched} color="#059669" limit={10} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Most Frequently Missing Skills</CardTitle>
            <CardDescription>Skills that appear in missingSkills across the same analyses.</CardDescription>
          </CardHeader>
          <CardContent>
            {missing.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No missing skills have been recorded yet.</p>
            ) : (
              <SkillBarChart data={missing} color="#d97706" limit={10} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
