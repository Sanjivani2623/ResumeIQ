import { api, toApiError } from "@/services/api";
import type { AnalysisResponse } from "@/types/resume";

/** POST /api/resumes/analyze  (multipart: `resume` file + `jobDescription` text) */
export async function analyzeResume(resume: File, jobDescription: string): Promise<AnalysisResponse> {
  const form = new FormData();
  form.append("resume", resume);
  form.append("jobDescription", jobDescription);
  try {
    // No Content-Type header: the browser must add the multipart boundary itself.
    const { data } = await api.post<AnalysisResponse>("/api/resumes/analyze", form);
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/** GET /api/resumes/{id} */
export async function getAnalysisById(id: number | string): Promise<AnalysisResponse> {
  try {
    const { data } = await api.get<AnalysisResponse>(`/api/resumes/${encodeURIComponent(String(id))}`);
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/** GET /api/resumes (newest first) */
export async function getAllAnalyses(): Promise<AnalysisResponse[]> {
  try {
    const { data } = await api.get<AnalysisResponse[]>("/api/resumes");
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/** DELETE /api/resumes/{id} -> 204 */
export async function deleteAnalysis(id: number): Promise<void> {
  try {
    await api.delete(`/api/resumes/${id}`);
  } catch (e) {
    throw toApiError(e);
  }
}
