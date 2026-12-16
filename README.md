# ResumeIQ

AI-powered resume and job-description matcher, as a full-stack web app. Upload a PDF resume and paste a job description, and ResumeIQ returns a match score, the skills the candidate has, the skills they are missing, and a recommendation. Results are saved to MySQL and explored through a React dashboard. The NLP/ML engine (TF-IDF, cosine similarity, dictionary-based skill extraction) is written in plain Java, with no external ML services.

![Dashboard](docs/screenshots/dashboard.png)

## Key features

- **Analyze Resume**: drag-and-drop PDF upload (PDF only, 5 MB max) plus a job description (20,000 characters max), with client-side validation and a loading state.
- **Results**: overall score ring, recommendation badge, cosine similarity, skill coverage, matched skills, skills to improve, and a matched-vs-missing coverage bar.
- **Dashboard**: total analyses, average score, strong matches, analyses in the last 7 days, score distribution, daily activity, top matched skills and a recent activity table.
- **Analysis History**: search by filename, filter by recommendation, sort by score or date, view details and delete with a confirmation dialog.
- **Skill Insights**: most frequently matched and missing skills across all saved analyses.
- **No mock data**: every number and chart is computed from the Spring Boot API responses. Empty, loading and error states are handled (including backend unavailable).
- Responsive layout (desktop, tablet, mobile) with keyboard and screen-reader support.

## Screenshots

| Analyze | Results |
|---|---|
| ![Analyze](docs/screenshots/analyze.png) | ![Results](docs/screenshots/results.png) |

| History | Skill Insights |
|---|---|
| ![History](docs/screenshots/history.png) | ![Skills](docs/screenshots/skills.png) |

| Mobile | Backend unavailable |
|---|---|
| ![Mobile history](docs/screenshots/mobile-history.png) | ![Backend down](docs/screenshots/backend-down.png) |

## Architecture

```
React (Vite, :5173)  --Axios-->  ResumeController  ->  ResumeService  ->  PdfService (PDFBox)
                                    (Spring Boot, :8080)                ->  MlService (TF-IDF, cosine, skills)
                                                                        ->  ResumeRepository  ->  MySQL
```

React Frontend -> Spring Boot REST APIs -> Java ML Engine -> MySQL -> React Results Dashboard.

## Tech stack

**Backend**: Java 17, Spring Boot 3.4.5, Spring Web / Data JPA / Validation, Hibernate, MySQL, Apache PDFBox 3.0.4, JUnit 5, Mockito, Maven.

**Frontend**: React 19, TypeScript, Vite 7, Tailwind CSS 4, shadcn/ui-style components (Radix primitives, class-variance-authority), Lucide icons, React Router, Axios, Recharts, Sonner toasts.

## Folder structure

```
ResumeIQ/
  src/main/java/com/resumeiq/
    config/       WebConfig (CORS for the frontend origin)
    controller/   ResumeController (thin REST layer, DTOs only)
    service/      ResumeService, PdfService, MlService
    entity/       ResumeAnalysis
    repository/   ResumeRepository
    dto/          AnalysisResponse
    exception/    GlobalExceptionHandler + custom exceptions
  src/test/       JUnit 5 + Mockito tests (25)
  postman/        Postman collection
  samples/        sample-resume.pdf
  docs/screenshots/
  frontend/
    src/
      components/   Sidebar, Navbar, StatCard, ScoreCard, SkillBadge, ResumeUploader,
                    LoadingSpinner, EmptyState, ErrorMessage, ConfirmDialog, SkillBarChart, ui/
      pages/        Dashboard, AnalyzeResume, AnalysisResult, History, SkillInsights, NotFound
      layouts/      DashboardLayout
      services/     api.ts (Axios instance + error mapping), resumeService.ts
      hooks/        useResume.ts
      types/        resume.ts (mirrors AnalysisResponse)
      lib/          utils.ts
```

## Prerequisites

- Java 17 and Maven (a Maven copy can be unpacked from `.tools/maven.zip`)
- MySQL 8
- Node.js 20+ and npm

## Backend setup

1. Start MySQL and create the database: `CREATE DATABASE resumeiq;`
2. Copy `.env.example` to `.env` and set your password: `DB_PASSWORD=your_mysql_password`. `.env` is git-ignored and is read by `application.properties`.
3. Run `.\run-backend.ps1` (the API listens on http://localhost:8080). It finds Java 17, uses the Maven copy in `.tools` (or a global `mvn`), and checks `DB_PASSWORD`. Tables are created by Hibernate (`ddl-auto=update`). Plain `mvn spring-boot:run` also works if Maven is on your PATH.

## Frontend setup

```
cd frontend
copy .env.example .env      # VITE_API_BASE_URL=http://localhost:8080
npm install
npm run dev                 # http://localhost:5173
```

Production build: `npm run build` (type-checks, then bundles to `frontend/dist`).

## Environment variables

| Where | Variable | Purpose |
|---|---|---|
| root `.env` | `DB_PASSWORD` | MySQL password for the backend |
| `frontend/.env` | `VITE_API_BASE_URL` | Backend base URL (default `http://localhost:8080`) |
| `application.properties` | `resumeiq.cors.allowed-origins` | Comma-separated browser origins allowed to call the API (default `http://localhost:5173,http://127.0.0.1:5173`). Do not use `*` in production. |
| `application.properties` | `resumeiq.score.strong-threshold` / `moderate-threshold` | Recommendation thresholds (75 / 50) |

## API

Base URL: `http://localhost:8080/api/resumes`

| Method | Path | Description | Success |
|---|---|---|---|
| POST | `/analyze` | multipart: `resume` (PDF, max 5 MB), `jobDescription` (max 20,000 chars) | 200 |
| GET | `/{id}` | one analysis | 200 |
| GET | `/` | all analyses (newest first) | 200 |
| DELETE | `/{id}` | delete an analysis | 204 |

Example success response (`POST /analyze`):

```json
{
  "id": 1,
  "filename": "sample-resume.pdf",
  "matchScore": 45.43,
  "cosineSimilarity": 0.3812,
  "skillCoverage": 62.5,
  "skillAssessmentAvailable": true,
  "matchedSkills": ["java", "spring boot", "rest api", "microservices", "mysql"],
  "missingSkills": ["docker", "kubernetes", "aws"],
  "recommendation": "Low Match",
  "createdAt": "2026-12-16T11:58:48.352993"
}
```

`cosineSimilarity` is stored as 0-1; the frontend multiplies by 100 for display only.

## Error responses

All errors are JSON with `timestamp`, `status`, `error`, `message`. Stack traces and internals are never returned. The frontend shows the server message for 400/404/413 and a generic message for 5xx.

| Status | When | Example message |
|---|---|---|
| 400 | blank job description, missing `resume` part, non-PDF, empty/encrypted/unreadable PDF, bad id | `Job description must not be blank` |
| 404 | unknown analysis id | `Analysis with id 1 was not found` |
| 413 | file over 5 MB | `The uploaded file exceeds the 5 MB limit` |
| 500 | unexpected error | generic message |

## How scoring works

1. Text is lowercased, punctuation stripped (C++, C#, Node.js preserved), tokenized and stop words removed.
2. TF-IDF over the two documents (resume, job description) with a shared vocabulary:
   `TF = count / total terms`, `IDF = ln((N + 1) / (DF + 1)) + 1`, `TFIDF = TF x IDF`.
3. Cosine similarity of the two vectors, between 0 and 1 (0 if either vector has zero magnitude).
4. Skills are matched from a built-in dictionary using case-insensitive word-boundary regexes, with aliases (SpringBoot, Postgres, Sklearn) counted once.
5. Skill coverage = matched required skills / required skills x 100. If the job description names no known skills, coverage is 0 and `skillAssessmentAvailable` is `false`.
6. Overall score = `0.70 x cosine x 100 + 0.30 x coverage`, rounded to 2 decimals.
7. Recommendation: `>= 75` Strong Match, `>= 50` Moderate Match, otherwise Low Match.

The score is a heuristic, not a probability of being hired.

## Running everything

Terminal 1 (repo root): `.\run-backend.ps1`
Terminal 2: `cd frontend && npm run dev`, then open http://localhost:5173.

## Testing

- Backend: `.\run-backend.ps1 test` (25 tests: ML engine, PDF extraction, service and controller layers).
- Frontend: `cd frontend && npm run typecheck && npm run build`.
- API: import `postman/ResumeIQ.postman_collection.json` (four requests with example success and failure responses). For the analyze request, pick `samples/sample-resume.pdf` in the `resume` field.
- End-to-end checklist (verified in a real browser against the running backend and MySQL): validation errors, PDF upload, analysis, result values matching the API, result page reload, unknown id handling, history search/filter/sort, delete with confirmation (row removed from MySQL), dashboard and skill insights updating, mobile layout, and the backend-unavailable state.

## Troubleshooting

- **`npm install` skips dev dependencies / `vite` or `tsc` not found**: your environment has `NODE_ENV=production`, which makes npm omit devDependencies. Run `npm install --include=dev`, or set `NODE_ENV=development` in that terminal.
- **Windows "Application Control policy has blocked this file" during build**: some Windows policies block unsigned native modules. Vite 8's rolldown bundler needs one, so this project uses Vite 7 and an npm override that swaps rollup's native binary for its official WebAssembly build (`@rollup/wasm-node`, see `frontend/package.json`). If your machine has no such policy you can remove the `overrides` block.
- **Browser shows "Backend unavailable"**: start the Spring Boot app and check `VITE_API_BASE_URL`. A CORS failure appears the same way, so confirm the frontend origin is listed in `resumeiq.cors.allowed-origins`.

## Known limitations

- Scanned (image-only) PDFs are not supported; there is no OCR.
- Skill extraction is dictionary-based, so skills outside the dictionary are not detected.
- TF-IDF over two documents has limited statistical power; it measures vocabulary overlap, not meaning.
- No authentication, pagination, or stored copy of the original PDF. The dashboard aggregates the full history client-side, which is fine for an MVP but should move server-side if the history grows large.
- Recommendations are the skills missing from the job description, not an AI-generated learning plan.

## Future improvements

Sentence-embedding similarity, OCR, a larger skill taxonomy, personalised resume improvement suggestions, Docker Compose, Swagger/OpenAPI, server-side pagination and aggregation, and user accounts.
