# CLAUDE.md

This file guides Claude (and Claude Code) when working in this repository.

## Project

ResumeIQ — a Java 17 / Spring Boot 3.4.5 backend that scores a candidate's
resume (PDF) against a job description using a Java-native NLP/ML engine
(requirement checklist + dictionary-based skill extraction), and
persists results to MySQL.

**Full specification: see `project.md` in this repo root.** Treat it as the
source of truth for architecture, package layout, API contracts, DB schema,
scoring formulas, and the Definition of Done. Read it before writing any code.

## Non-negotiable constraints

- Java and Spring Boot only. No Python, Flask, FastAPI, or a separate ML
  microservice — the ML/NLP engine must be implemented in plain Java.
- No external LLM API calls, no paid third-party APIs, no authentication/JWT,
  no frontend, no OCR, no cloud deployment — these are explicitly out of
  scope for v1 (see project.md §17).
- Follow the exact package structure in project.md §5. Do not put business
  logic in controllers; use constructor injection, not field injection.
- Don't fake output. Scores must come from the checklist rules in project.md §7,
  applied to the actual resume text and job description.
- Analyses saved before checklist scoring keep their scores and must still load.

## Working process

1. Inspect the existing project structure before creating/modifying files
   (this repo currently has a leftover non-Spring scaffold under `src/` and
   `bin/` — a plain `App.java`/`App.class` — that is not part of ResumeIQ and
   should be replaced once the Maven/Spring Boot project is initialized).
2. Build phase by phase, in the exact order from project.md §15
   (Setup → Database → PDF → ML Engine → Business Logic → REST APIs →
   Testing → Documentation).
3. After each phase: list files changed, briefly explain what was built,
   run `mvn test` / `mvn compile` if terminal access is available, report
   and fix any errors before moving to the next phase.
4. Write complete, compilable code — no TODOs or pseudocode for required
   functionality. Verify Apache PDFBox 3.x API usage (it differs from 2.x).
5. Keep database credentials out of source control (use `${DB_PASSWORD}`
   as in project.md §12); never hardcode secrets.
6. Add unit tests (JUnit 5 + Mockito) alongside the ML engine, service, and
   controller layers per project.md §13.

## Definition of done

Use the checklist in project.md §19 as the acceptance criteria before
declaring the MVP complete. Final deliverables expected: working source
code, MySQL setup instructions, Maven build instructions, a Postman
collection, unit tests, README.md, final folder structure, and a short
explanation of the ML scoring algorithm and its known limitations.

## Evaluating the scorer

Before changing scoring, read `evaluation/` (two JDs and the owner's expected ranking). Sample resumes are in `resumes/`.
