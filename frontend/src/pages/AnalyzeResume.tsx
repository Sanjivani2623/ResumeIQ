import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AlertCircle, Eraser, FileText, Info, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/field";
import { ResumeUploader, validatePdf } from "@/components/ResumeUploader";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { analyzeResume } from "@/services/resumeService";
import { toApiError } from "@/services/api";
import { cn, MAX_JD_CHARS } from "@/lib/utils";

export default function AnalyzeResume() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [jdError, setJdError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  const length = jobDescription.length;
  const overLimit = length > MAX_JD_CHARS;

  function validate(): boolean {
    let ok = true;
    if (!file) {
      setFileError("Please upload your resume as a PDF.");
      ok = false;
    } else {
      const problem = validatePdf(file);
      if (problem) {
        setFileError(problem);
        ok = false;
      }
    }
    if (jobDescription.trim().length === 0) {
      setJdError("Please paste the job description.");
      ok = false;
    } else if (overLimit) {
      setJdError(`The job description must be ${MAX_JD_CHARS.toLocaleString()} characters or fewer.`);
      ok = false;
    }
    return ok;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (inFlight.current) return; // block duplicate submissions
    setSubmitError(null);
    if (!validate() || !file) return;

    inFlight.current = true;
    setSubmitting(true);
    try {
      const result = await analyzeResume(file, jobDescription);
      toast.success("Analysis complete");
      navigate(`/results/${result.id}`);
    } catch (err) {
      const apiError = toApiError(err);
      setSubmitError(apiError.message);
      toast.error(apiError.message);
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Analyze a resume</h2>
        <p className="mt-1 text-sm text-muted">
          Upload a PDF resume and paste a job description. ResumeIQ compares them with TF-IDF, cosine similarity and
          skill extraction.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
              1
            </span>
            Resume
          </CardTitle>
          <CardDescription>Text-based PDF, up to 5 MB. Scanned images are not supported.</CardDescription>
        </CardHeader>
        <CardContent>
          <ResumeUploader file={file} onChange={setFile} error={fileError} onError={setFileError} disabled={submitting} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
              2
            </span>
            <label htmlFor="job-description">Job description</label>
          </CardTitle>
          <CardDescription>
            Paste the full posting, including the requirements and technologies. Skills are matched against this text.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            id="job-description"
            value={jobDescription}
            disabled={submitting}
            rows={12}
            placeholder="e.g. We are looking for a Java developer with Spring Boot, MySQL and Docker experience to build REST APIs..."
            aria-invalid={jdError ? true : undefined}
            aria-describedby="jd-meta"
            onChange={(e) => {
              setJobDescription(e.target.value);
              if (jdError) setJdError(null);
            }}
            className={cn(jdError && "border-danger-600/60")}
          />
          <div id="jd-meta" className="mt-2 flex items-center justify-between gap-3">
            <p role={jdError ? "alert" : undefined} className="text-sm text-danger-600">
              {jdError}
            </p>
            <div className="flex shrink-0 items-center gap-3">
              <span className={cn("text-xs tabular-nums", overLimit ? "font-medium text-danger-600" : "text-muted")}>
                {length.toLocaleString()} / {MAX_JD_CHARS.toLocaleString()}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={submitting || length === 0}
                onClick={() => {
                  setJobDescription("");
                  setJdError(null);
                }}
              >
                <Eraser /> Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-danger-600/20 bg-danger-50 p-4 text-sm text-danger-700"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <div className="flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-xs text-muted">
          <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          Your PDF is processed on the server to extract text and is not stored.
        </p>
        <Button type="submit" size="lg" disabled={submitting} aria-busy={submitting}>
          {submitting ? <LoadingSpinner inline /> : <Sparkles />}
          {submitting ? "Analyzing..." : "Analyze Resume"}
        </Button>
      </div>

      {submitting && (
        <p role="status" className="flex items-center justify-center gap-2 text-sm text-muted">
          <FileText aria-hidden="true" className="size-4" />
          Extracting text and scoring your resume. This usually takes a few seconds.
        </p>
      )}
    </form>
  );
}
