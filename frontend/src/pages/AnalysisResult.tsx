import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BarChart3, BookOpen, Calendar, FileText, FileSearch, History, Percent, Target, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ErrorMessage";
import { RequirementChecklist } from "@/components/RequirementChecklist";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RecommendationBadge, SkillBadge } from "@/components/SkillBadge";
import { ScoreCard, ScoreRing } from "@/components/ScoreCard";
import { useAnalysis } from "@/hooks/useResume";
import { formatDateTime, recommendationTone, titleCaseSkill } from "@/lib/utils";
import type { AnalysisResponse } from "@/types/resume";

export default function AnalysisResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAnalysis(id);

  if (loading) return <LoadingSpinner label="Loading analysis..." />;

  if (error || !data) {
    const notFound = error?.kind === "not-found";
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <ErrorMessage
          error={
            notFound
              ? { message: "We could not find that analysis. It may have been deleted.", kind: "not-found" }
              : (error ?? { message: "Unable to load this analysis." })
          }
          onRetry={notFound ? undefined : reload}
        />
        <div className="flex justify-center gap-2">
          <Button variant="outline" onClick={() => navigate("/history")}>
            <History /> View history
          </Button>
          <Button onClick={() => navigate("/analyze")}>
            <FileSearch /> Analyze a resume
          </Button>
        </div>
      </div>
    );
  }

  return <ResultView analysis={data} />;
}

function ResultView({ analysis }: { analysis: AnalysisResponse }) {
  const tone = recommendationTone(analysis.recommendation);
  const cosinePercent = analysis.cosineSimilarity * 100; // stored as 0-1; percent is display-only
  const matched = analysis.matchedSkills;
  const missing = analysis.missingSkills;
  const totalSkills = matched.length + missing.length;
  const matchedShare = totalSkills === 0 ? 0 : (matched.length / totalSkills) * 100;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
          <ScoreRing percent={analysis.matchScore} tone={tone} />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <RecommendationBadge recommendation={analysis.recommendation} />
            <h2 className="mt-3 flex items-center justify-center gap-2 text-xl font-semibold tracking-tight text-ink sm:justify-start">
              <FileText aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
              <span className="truncate" title={analysis.filename}>
                {analysis.filename}
              </span>
            </h2>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted sm:justify-start">
              <Calendar aria-hidden="true" className="size-4" />
              Analyzed {formatDateTime(analysis.createdAt)}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              {analysis.breakdown
                ? "The score adds up required skills (60), experience (25) and nice-to-have skills (15). A part the job does not ask for shares its weight with the others."
                : analysis.requiredYears
                  ? "The overall score blends text similarity (50%), skill coverage (30%) and experience (20%)."
                  : "The overall score blends text similarity (70%) with required-skill coverage (30%)."}{" "}
              It is a heuristic comparison, not a prediction of hiring outcomes.
            </p>
          </div>
        </CardContent>
      </Card>

      {analysis.breakdown && <RequirementChecklist key={analysis.id} breakdown={analysis.breakdown} score={analysis.matchScore} />}

      {!analysis.breakdown && (
        <>
      <section
        aria-label="Score breakdown"
        className={`grid gap-4 ${analysis.breakdown ? "md:grid-cols-2" : "md:grid-cols-3"}`}
      >
        <ScoreCard
          label="Overall Match Score"
          percent={analysis.matchScore}
          tone={tone}
          icon={Target}
          description="Weighted blend of the factors described above."
        />
        {!analysis.breakdown && (
          <ScoreCard
            label="Cosine Similarity"
            percent={cosinePercent}
            icon={Percent}
            description="How closely the TF-IDF vectors of the resume and job description point in the same direction."
          />
        )}
        <ScoreCard
          label="Skill Coverage"
          percent={analysis.skillCoverage}
          icon={BarChart3}
          unavailable={!analysis.skillAssessmentAvailable}
          description={
            analysis.skillAssessmentAvailable
              ? "Share of skills required by the job description that appear in the resume."
              : "No recognised skills were found in the job description, so a skill-based assessment is unavailable."
          }
        />
      </section>
        </>
      )}

      {analysis.candidateYears != null && (
        <Card>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
            <CardDescription>Estimated from dates and statements in the resume.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink">
              Found: <strong>{analysis.candidateYears} years</strong>. Required:{" "}
              <strong>{analysis.requiredYears ? `${analysis.requiredYears}+ years` : analysis.breakdown ? "none" : "not stated"}</strong>.
            </p>
          </CardContent>
        </Card>
      )}

      {!analysis.breakdown && (
        <>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Matched Skills ({matched.length})</CardTitle>
            <CardDescription>Required skills found in the resume.</CardDescription>
          </CardHeader>
          <CardContent>
            {matched.length === 0 ? (
              <p className="text-sm text-muted">No required skills were matched.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {matched.map((s) => (
                  <li key={s}>
                    <SkillBadge skill={s} variant="matched" />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skills to Improve ({missing.length})</CardTitle>
            <CardDescription>Required skills not found in the resume.</CardDescription>
          </CardHeader>
          <CardContent>
            {missing.length === 0 ? (
              <p className="text-sm text-muted">
                {analysis.skillAssessmentAvailable
                  ? "Nothing missing - the resume covers every required skill."
                  : "No required skills were identified."}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {missing.map((s) => (
                  <li key={s}>
                    <SkillBadge skill={s} variant="missing" />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Skill Coverage</CardTitle>
          <CardDescription>Matched versus missing required skills.</CardDescription>
        </CardHeader>
        <CardContent>
          {totalSkills === 0 ? (
            <p className="text-sm text-muted">No required skills were identified in the job description.</p>
          ) : (
            <>
              <div
                role="img"
                aria-label={`${matched.length} of ${totalSkills} required skills matched`}
                className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100"
              >
                <div className="bg-success-600 transition-all duration-500" style={{ width: `${matchedShare}%` }} />
                <div className="bg-warning-600/80 transition-all duration-500" style={{ width: `${100 - matchedShare}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <span className="flex items-center gap-2 text-ink">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-success-600" />
                  {matched.length} matched
                </span>
                <span className="flex items-center gap-2 text-ink">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-warning-600/80" />
                  {missing.length} missing
                </span>
                <span className="text-muted">of {totalSkills} required</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen aria-hidden="true" className="size-4 text-brand-600" /> Recommendations
          </CardTitle>
          <CardDescription>
            Suggestions based on the skills this job description asks for that were not found in the resume. They are not
            a personalised learning plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {missing.length === 0 ? (
            <p className="text-sm text-muted">
              {analysis.skillAssessmentAvailable
                ? "No skill gaps were detected against the skills ResumeIQ recognises."
                : "There are no skill-based suggestions because no recognised skills were found in the job description."}
            </p>
          ) : (
            <ol className="space-y-2">
              {missing.map((s, i) => (
                <li key={s} className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                    {i + 1}
                  </span>
                  <span className="text-sm text-ink">
                    Learn or highlight <strong className="font-semibold">{titleCaseSkill(s)}</strong> if you have
                    experience with it.
                  </span>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
        </>
      )}

      {analysis.resumeText && (
        <Card>
          <CardHeader>
            <CardTitle>Extracted Resume Text</CardTitle>
            <CardDescription>What the scoring engine read from your PDF.</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words font-sans text-sm text-ink">
              {analysis.resumeText}
            </pre>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" asChild>
          <Link to="/">
            <ArrowLeft /> Back to Dashboard
          </Link>
        </Button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" asChild>
            <Link to="/history">
              <History /> View Analysis History
            </Link>
          </Button>
          <Button asChild>
            <Link to="/analyze">
              <Wand2 /> Analyze Another Resume
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
