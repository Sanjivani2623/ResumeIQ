import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AnalysisResponse } from "@/types/resume";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_JD_CHARS = 20_000;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function parseDate(value: string): Date {
  // Server sends LocalDateTime without a zone; the browser parses it as local time.
  return new Date(value);
}

export function formatDate(value: string): string {
  const d = parseDate(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value: string): string {
  const d = parseDate(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** yyyy-mm-dd in local time, used to bucket analyses by day. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function titleCaseSkill(skill: string): string {
  const special: Record<string, string> = {
    aws: "AWS", sql: "SQL", nlp: "NLP", html: "HTML", css: "CSS", mysql: "MySQL",
    postgresql: "PostgreSQL", mongodb: "MongoDB", javascript: "JavaScript",
    tensorflow: "TensorFlow", pytorch: "PyTorch", "rest api": "REST API",
    github: "GitHub", fastapi: "FastAPI", "scikit-learn": "Scikit-learn",
    oop: "OOP", jpa: "JPA", nosql: "NoSQL", gcp: "GCP", "ci/cd": "CI/CD", junit: "JUnit",
  };
  const lower = skill.toLowerCase();
  if (special[lower]) return special[lower];
  return lower.replace(/\b\w/g, (c) => c.toUpperCase());
}

export type Tone = "success" | "warning" | "danger";

export function recommendationTone(recommendation: string): Tone {
  switch (recommendation) {
    case "Strong Match":
      return "success";
    case "Moderate Match":
      return "warning";
    default:
      return "danger";
  }
}

export interface SkillCount {
  skill: string;
  count: number;
}

export function countSkills(analyses: AnalysisResponse[], key: "matchedSkills" | "missingSkills"): SkillCount[] {
  const counts = new Map<string, number>();
  for (const a of analyses) {
    for (const s of a[key]) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
}
