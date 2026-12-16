import axios, { AxiosError } from "axios";
import type { ApiErrorBody } from "@/types/resume";

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

/** Error with a message that is safe to show directly to users. */
export class ApiError extends Error {
  readonly status: number | null;
  readonly kind: "network" | "client" | "not-found" | "too-large" | "server" | "unknown";

  constructor(message: string, status: number | null, kind: ApiError["kind"]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.kind = kind;
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000,
  headers: { Accept: "application/json" },
});

/** Turn any axios failure into an ApiError; raw server/Java details are never surfaced. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof AxiosError) {
    if (!error.response) {
      return new ApiError(
        "Cannot reach the ResumeIQ server. Make sure the backend is running and try again.",
        null,
        "network",
      );
    }
    const status = error.response.status;
    const body = error.response.data as Partial<ApiErrorBody> | undefined;
    const serverMessage = typeof body?.message === "string" ? body.message : undefined;

    switch (status) {
      case 400:
        return new ApiError(serverMessage ?? "The request was invalid. Please check your input.", status, "client");
      case 404:
        return new ApiError(serverMessage ?? "The requested analysis could not be found.", status, "not-found");
      case 413:
        return new ApiError(serverMessage ?? "The uploaded file is too large (5 MB maximum).", status, "too-large");
      default:
        if (status >= 500) {
          return new ApiError(
            "The server hit an unexpected problem. Please try again in a moment.",
            status,
            "server",
          );
        }
        return new ApiError(serverMessage ?? "Something went wrong. Please try again.", status, "unknown");
    }
  }

  return new ApiError("Something went wrong. Please try again.", null, "unknown");
}
