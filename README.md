# ResumeIQ

AI-powered resume and job-description matcher. Upload a PDF resume plus a job description and ResumeIQ returns a match score, the skills the candidate has, the skills they are missing, and a recommendation. The NLP/ML engine (TF-IDF, cosine similarity, dictionary-based skill extraction) is written in plain Java, with no external ML services.

## Tech stack

Java 17, Spring Boot 3.4.5, Spring Web / Data JPA / Validation, Hibernate, MySQL, Apache PDFBox 3.0.4, JUnit 5, Mockito, Maven.

## Architecture

```
Client (Postman) -> ResumeController -> ResumeService -> PdfService (PDFBox)
                                                      -> MlService (TF-IDF, cosine, skills)
                                                      -> ResumeRepository -> MySQL
```

- `controller/` thin REST layer, returns DTOs only
- `service/` `ResumeService` orchestrates, `PdfService` extracts text, `MlService` does the scoring
- `entity/`, `repository/` JPA entity `ResumeAnalysis` and its Spring Data repository
- `dto/` `AnalysisResponse` record
- `exception/` `GlobalExceptionHandler` (`@RestControllerAdvice`) plus custom exceptions

## Setup

1. Install Java 17 and Maven (a Maven copy can be unpacked from `.tools/maven.zip`).
2. Start MySQL and create the database: `CREATE DATABASE resumeiq;`
3. Copy `.env.example` to `.env` and set your password: `DB_PASSWORD=your_mysql_password`. `.env` is git-ignored and is read by `application.properties`.
4. Run: `mvn spring-boot:run` (the app listens on http://localhost:8080). Tables are created by Hibernate (`ddl-auto=update`).
5. Test: `mvn test`

## API

Base URL: `http://localhost:8080/api/resumes`

| Method | Path | Description | Success |
|---|---|---|---|
| POST | `/analyze` | multipart: `resume` (PDF, max 5 MB), `jobDescription` (max 20,000 chars) | 200 |
| GET | `/{id}` | one analysis | 200 |
| GET | `/` | all analyses | 200 |
| DELETE | `/{id}` | delete an analysis | 204 |

Example success response (`POST /analyze`):

```json
{
  "id": 1,
  "filename": "sample-resume.pdf",
  "matchScore": 48.2,
  "cosineSimilarity": 0.4028,
  "skillCoverage": 66.67,
  "skillAssessmentAvailable": true,
  "matchedSkills": ["java", "spring boot", "rest api", "mysql"],
  "missingSkills": ["docker", "aws"],
  "recommendation": "Low Match",
  "createdAt": "2026-12-16T00:11:40.861735"
}
```

## Error responses

All errors are JSON with `timestamp`, `status`, `error`, `message`. Stack traces and internals are never returned.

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
7. Recommendation: `>= 75` Strong Match, `>= 50` Moderate Match, otherwise Low Match. Thresholds are set in `application.properties` (`resumeiq.score.strong-threshold`, `resumeiq.score.moderate-threshold`).

The score is a heuristic, not a probability of being hired.

## Postman

Import `postman/ResumeIQ.postman_collection.json`. It has the four requests with example success and failure responses. For the analyze request, pick `samples/sample-resume.pdf` in the `resume` field.

## Known limitations

- Scanned (image-only) PDFs are not supported; there is no OCR.
- Skill extraction is dictionary-based, so skills outside the dictionary are not detected.
- TF-IDF over two documents has limited statistical power; it measures vocabulary overlap, not meaning.
- No authentication, pagination, or stored copy of the original PDF.

## Future improvements

Sentence-embedding similarity, OCR, a larger skill taxonomy, resume improvement suggestions, Docker Compose, Swagger/OpenAPI, pagination, and user accounts.
