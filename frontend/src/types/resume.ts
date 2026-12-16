/** Mirrors com.resumeiq.dto.AnalysisResponse exactly. */
export interface AnalysisResponse {
  id: number;
  filename: string;
  /** Overall score, 0-100. */
  matchScore: number;
  /** Raw cosine similarity, 0-1 (converted to a percentage only for display). */
  cosineSimilarity: number;
  /** Skill coverage, 0-100. */
  skillCoverage: number;
  /** False when no skills from the dictionary were found in the job description. */
  skillAssessmentAvailable: boolean;
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: Recommendation | string;
  /** ISO local date-time from the server (no timezone), e.g. 2026-12-15T22:00:00. */
  createdAt: string;
  /** Null on analyses saved before experience scoring. */
  candidateYears: number | null;
  /** 0 when the job description states no requirement. */
  requiredYears: number | null;
  /** Null in the history list and on older analyses. */
  resumeText: string | null;
  /** Null in the history list and on analyses saved before checklist scoring. */
  breakdown: ScoreBreakdown | null;
}

export interface ScoreBreakdown {
  requirements: {
    label: string;
    required: boolean;
    matched: boolean;
    /** Resume line showing the skill. */
    evidence: string | null;
    points: number;
    maxPoints: number;
  }[];
  parts: { name: string; points: number; maxPoints: number }[];
  overExperiencePenalty: number;
}

export type Recommendation = "Strong Match" | "Moderate Match" | "Low Match";

/** Shape of com.resumeiq.exception.GlobalExceptionHandler.ErrorResponse. */
export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}
