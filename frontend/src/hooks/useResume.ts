import { useCallback, useEffect, useState } from "react";
import { getAllAnalyses, getAnalysisById } from "@/services/resumeService";
import { ApiError, toApiError } from "@/services/api";
import type { AnalysisResponse } from "@/types/resume";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  reload: () => void;
}

/** Loads every saved analysis from GET /api/resumes. */
export function useAnalyses(): AsyncState<AnalysisResponse[]> & {
  setData: React.Dispatch<React.SetStateAction<AnalysisResponse[] | null>>;
} {
  const [data, setData] = useState<AnalysisResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAllAnalyses()
      .then((rows) => !cancelled && setData(rows))
      .catch((e) => !cancelled && setError(toApiError(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload, setData };
}

/** Loads one analysis from GET /api/resumes/{id}. */
export function useAnalysis(id: string | undefined): AsyncState<AnalysisResponse> {
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError(null);

    if (!id || !/^\d+$/.test(id)) {
      setLoading(false);
      setError(new ApiError("This analysis ID is not valid.", 404, "not-found"));
      return;
    }

    setLoading(true);
    getAnalysisById(id)
      .then((row) => !cancelled && setData(row))
      .catch((e) => !cancelled && setError(toApiError(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}
