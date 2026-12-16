import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Eye, FileSearch, History as HistoryIcon, Search, SearchX, Trash2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RecommendationBadge } from "@/components/SkillBadge";
import { useAnalyses } from "@/hooks/useResume";
import { deleteAnalysis } from "@/services/resumeService";
import { toApiError } from "@/services/api";
import { formatDate, parseDate } from "@/lib/utils";
import type { AnalysisResponse } from "@/types/resume";

type SortKey = "date-desc" | "date-asc" | "score-desc" | "score-asc";

const sorters: Record<SortKey, (a: AnalysisResponse, b: AnalysisResponse) => number> = {
  "date-desc": (a, b) => parseDate(b.createdAt).getTime() - parseDate(a.createdAt).getTime() || b.id - a.id,
  "date-asc": (a, b) => parseDate(a.createdAt).getTime() - parseDate(b.createdAt).getTime() || a.id - b.id,
  "score-desc": (a, b) => b.matchScore - a.matchScore,
  "score-asc": (a, b) => a.matchScore - b.matchScore,
};

export default function History() {
  const { data, loading, error, reload, setData } = useAnalyses();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("date-desc");
  const [pendingDelete, setPendingDelete] = useState<AnalysisResponse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const rows = useMemo(() => data ?? [], [data]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => (filter === "all" ? true : r.recommendation === filter))
      .filter((r) => (q ? r.filename.toLowerCase().includes(q) : true))
      .sort(sorters[sort]);
  }, [rows, search, filter, sort]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteAnalysis(pendingDelete.id);
      setData((prev) => (prev ? prev.filter((r) => r.id !== pendingDelete.id) : prev));
      toast.success(`Deleted analysis for ${pendingDelete.filename}`);
      setPendingDelete(null);
    } catch (e) {
      const err = toApiError(e);
      if (err.kind === "not-found") {
        // Already gone on the server - keep the UI in sync.
        setData((prev) => (prev ? prev.filter((r) => r.id !== pendingDelete.id) : prev));
        setPendingDelete(null);
      }
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <LoadingSpinner label="Loading analysis history..." />;
  if (error) return <ErrorMessage error={error} onRetry={reload} className="mx-auto max-w-xl" />;

  if (rows.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={HistoryIcon}
          title="No analyses yet"
          description="Resumes you analyze will be saved here so you can revisit the results."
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

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_220px]">
          <div className="relative">
            <label htmlFor="history-search" className="sr-only">
              Search by resume filename
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              id="history-search"
              type="search"
              placeholder="Search by filename"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div>
            <label htmlFor="history-filter" className="sr-only">
              Filter by recommendation
            </label>
            <Select id="history-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All recommendations</option>
              <option value="Strong Match">Strong Match</option>
              <option value="Moderate Match">Moderate Match</option>
              <option value="Low Match">Low Match</option>
            </Select>
          </div>
          <div>
            <label htmlFor="history-sort" className="sr-only">
              Sort analyses
            </label>
            <Select id="history-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="date-desc">Date: newest first</option>
              <option value="date-asc">Date: oldest first</option>
              <option value="score-desc">Score: high to low</option>
              <option value="score-asc">Score: low to high</option>
            </Select>
          </div>
        </div>
      </Card>

      <p className="px-1 text-sm text-muted" role="status">
        Showing {visible.length} of {rows.length} {rows.length === 1 ? "analysis" : "analyses"}
      </p>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={SearchX}
            title="No matching analyses"
            description="Try a different search term or clear the recommendation filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {/* Table for tablet and desktop */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <caption className="sr-only">Saved resume analyses</caption>
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Resume</th>
                    <th scope="col" className="px-3 py-3 font-medium">Score</th>
                    <th scope="col" className="px-3 py-3 font-medium">Recommendation</th>
                    <th scope="col" className="px-3 py-3 font-medium">Matched</th>
                    <th scope="col" className="px-3 py-3 font-medium">Missing</th>
                    <th scope="col" className="px-3 py-3 font-medium">Date</th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visible.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="max-w-[240px] truncate px-5 py-3.5 font-medium text-ink" title={r.filename}>
                        {r.filename}
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">{r.matchScore.toFixed(1)}%</td>
                      <td className="px-3 py-3.5">
                        <RecommendationBadge recommendation={r.recommendation} />
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">{r.matchedSkills.length}</td>
                      <td className="px-3 py-3.5 tabular-nums">{r.missingSkills.length}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-muted">{formatDate(r.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/results/${r.id}`} aria-label={`View details for ${r.filename}`}>
                              <Eye /> View
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                            aria-label={`Delete analysis for ${r.filename}`}
                            onClick={() => setPendingDelete(r)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Cards for mobile */}
          <ul className="space-y-3 md:hidden">
            {visible.map((r) => (
              <li key={r.id}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 truncate font-medium text-ink">
                        <FileSearch aria-hidden="true" className="size-4 shrink-0 text-brand-600" />
                        <span className="truncate">{r.filename}</span>
                      </p>
                      <p className="mt-1 text-xs text-muted">{formatDate(r.createdAt)}</p>
                    </div>
                    <RecommendationBadge recommendation={r.recommendation} />
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-slate-50 py-2">
                      <dt className="text-muted">Score</dt>
                      <dd className="text-sm font-semibold tabular-nums text-ink">{r.matchScore.toFixed(1)}%</dd>
                    </div>
                    <div className="rounded-lg bg-slate-50 py-2">
                      <dt className="text-muted">Matched</dt>
                      <dd className="text-sm font-semibold tabular-nums text-ink">{r.matchedSkills.length}</dd>
                    </div>
                    <div className="rounded-lg bg-slate-50 py-2">
                      <dt className="text-muted">Missing</dt>
                      <dd className="text-sm font-semibold tabular-nums text-ink">{r.missingSkills.length}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex gap-2">
                    <Button variant="subtle" size="sm" className="flex-1" asChild>
                      <Link to={`/results/${r.id}`}>
                        <Eye /> View details
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-danger-600"
                      aria-label={`Delete analysis for ${r.filename}`}
                      onClick={() => setPendingDelete(r)}
                    >
                      <Trash2 /> Delete
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this analysis?"
        description={`The analysis for "${pendingDelete?.filename ?? ""}" will be permanently removed from the database. This cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
