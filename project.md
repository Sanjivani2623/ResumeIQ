# ResumeIQ – AI-Powered Resume & Job Description Matcher

## 1. Project Overview

Build a backend application named **ResumeIQ** using Java and Spring Boot.

ResumeIQ analyzes a candidate's resume against a given job description and calculates how closely the candidate's skills and experience match the job requirements.

The application should accept a PDF resume and a job description, extract resume text, identify technical skills, calculate a matching score using NLP/ML techniques, and identify missing skills.

The project must be achievable as a one-day MVP while following clean coding practices and a maintainable backend architecture.

**Important:** Build a functional application, not just sample code or placeholder APIs.

---

## 2. Project Objectives

The application should:

1. Accept PDF resumes through REST APIs.
2. Extract text from PDF documents.
3. Extract technical skills from resumes and job descriptions.
4. Calculate textual similarity using TF-IDF.
5. Calculate cosine similarity between resume and job description vectors.
6. Calculate an overall resume-job matching score.
7. Identify matched and missing skills.
8. Generate a recommendation based on the matching score.
9. Store analysis results in MySQL.
10. Provide APIs to retrieve and delete previous analyses.

---

## 3. Technology Stack

Use the following technologies:

| Technology | Purpose |
|---|---|
| Java 17 | Programming language |
| Spring Boot 3.4.5 | Backend framework |
| Maven | Dependency management |
| Spring Web | REST API development |
| Spring Data JPA | Database interaction |
| Hibernate | ORM |
| MySQL | Relational database |
| Apache PDFBox 3.0.4 | PDF text extraction |
| Spring Validation | Request validation |
| JUnit 5 | Unit testing |
| Mockito | Service-layer testing |
| Postman | API testing |
| Git/GitHub | Version control |

Do not introduce Python, Flask, FastAPI, or a separate ML microservice.

The ML implementation must be written in Java.

---

## 4. Application Architecture

Follow a layered architecture:

Client (Postman)
       |
       v
REST Controller
       |
       v
Service Layer
       |
       +------------------+
       |                  |
       v                  v
PDF Extraction       ML Engine
Service              (TF-IDF,
                     Cosine Similarity,
                     Skill Extraction)
       |                  |
       +--------+---------+
                |
                v
          Resume Service
                |
                v
          Repository Layer
                |
                v
              MySQL

Responsibilities:

- Controller: Handle HTTP requests and responses.
- Service: Implement business logic.
- PDF Service: Extract text from PDF files.
- ML Service: Perform text processing, skill extraction and similarity calculations.
- Repository: Handle database operations.
- Entity: Represent database tables.
- DTO: Define API request and response structures.
- Exception Handler: Handle errors consistently.

Use constructor-based dependency injection. Avoid field injection.

---
## 5. Required Folder Structure

Follow this package structure:

src/main/java/com/resumeiq/

    ResumeiqApplication.java

    controller/
        ResumeController.java

    service/
        ResumeService.java
        PdfService.java
        MlService.java

    entity/
        ResumeAnalysis.java

    repository/
        ResumeRepository.java

    dto/
        AnalysisResponse.java

    exception/
        GlobalExceptionHandler.java

src/main/resources/

    application.properties

src/test/java/com/resumeiq/

    service/
        MlServiceTest.java
        ResumeServiceTest.java

    controller/
        ResumeControllerTest.java

Do not put all application logic inside the controller.

---
## 6. Functional Requirements

### 6.1 Resume Upload

The application must accept PDF files through a multipart/form-data request.

Requirements:

- Accept PDF files only.
- Maximum upload size: 5 MB.
- Validate that the uploaded file is not empty.
- Reject unsupported file types.
- Extract readable text using Apache PDFBox.
- Reject encrypted or empty-text PDFs with a meaningful error.
- Do not store the original PDF permanently in the MVP.

Scanned PDFs requiring OCR are outside the initial scope.

### 6.2 Job Description Input

The user must provide a job description along with the resume.

Requirements:

- Job description must not be null or blank.
- Reject excessively large input, for example, more than 20,000 characters.
- Validate input before starting ML processing.

### 6.3 Skill Extraction

Implement a dictionary-based skill extraction engine in Java.

Include an initial technical skill dictionary containing:
Programming:
- Java
- Python
- C++
- JavaScript

Backend:
- Spring Boot
- Spring
- Hibernate
- REST API
- Microservices
- FastAPI
- Flask

Database:
- MySQL
- PostgreSQL
- MongoDB
- SQL

AI/ML:
- Machine Learning
- Deep Learning
- Artificial Intelligence
- TensorFlow
- PyTorch
- Scikit-learn
- NLP

Cloud and DevOps:
- Docker
- Kubernetes
- AWS
- Azure
- Linux
- Git
- GitHub

Other:
- Data Structures
- Algorithms
- React
- Angular
- HTML
- CSS

Requirements:

- Normalize text before matching.
- Make extraction case-insensitive.
- Use word boundaries to prevent partial matches.
- Support multi-word skills such as Spring Boot and Machine Learning.
- Avoid duplicate skills.
- Return matched and missing skills as separate lists.

Do not use simple substring matching that identifies incorrect skills.

Consider aliases for common variations, such as:
- Spring Boot / SpringBoot
- PostgreSQL / Postgres
- Scikit-learn / Sklearn

Do not count an alias as multiple separate skills.

---

## 7. Machine Learning Implementation

Implement a lightweight NLP matching engine directly in Java.

Do not use external Python APIs.

### 7.1 Text Preprocessing

Before calculating similarity:

1. Convert text to lowercase.
2. Remove unnecessary punctuation.
3. Tokenize text.
4. Remove common stop words.
5. Normalize whitespace.
6. Calculate term frequencies.

Preserve useful technical terms such as C++, C#, and Node.js where applicable.

### 7.2 TF-IDF

Implement Term Frequency–Inverse Document Frequency.

Term Frequency:

TF(t,d) = frequency of term t in document d / total valid terms in document d

Inverse Document Frequency:

IDF(t) = ln((N + 1) / (DF(t) + 1)) + 1

TF-IDF:

TFIDF(t,d) = TF(t,d) × IDF(t)

Where:

- N = number of documents.
- DF(t) = number of documents containing term t.

For the MVP, compare two documents:
- Resume text.
- Job description.

Use the same vocabulary and IDF weights for both documents.

### 7.3 Cosine Similarity

Calculate cosine similarity between the two TF-IDF vectors.

Cosine Similarity:

similarity = (A · B) / (||A|| × ||B||)

Return a value between 0 and 1.

If either vector has zero magnitude, return 0.

### 7.4 Skill Coverage

Calculate skill coverage based on extracted skills.

Skill Coverage (%) = (Number of matched required skills / Number of required skills) × 100

If no required skills are identified, return zero and indicate that the skill-based assessment is unavailable.

### 7.5 Overall Matching Score

Use this weighted scoring formula:

Overall Score = (0.70 × Cosine Similarity × 100) + (0.30 × Skill Coverage)

Round the final score to two decimal places.

This is a heuristic matching score, not a probability of selection or hiring.

### 7.6 Recommendation

Generate a recommendation using these thresholds:

- Score >= 75: Strong Match
- Score >= 50 and < 75: Moderate Match
- Score < 50: Low Match

Keep the thresholds configurable so they can be changed later.

---

## 8. Database Design

Create a MySQL database named:

resumeiq

Create an entity named ResumeAnalysis.

Required fields:

| Field | Type |
|---|---|
| id | Long, Primary Key |
| filename | String |
| jobDescription | Text |
| matchScore | Double |
| cosineSimilarity | Double |
| skillCoverage | Double |
| recommendation | String |
| matchedSkills | Element Collection |
| missingSkills | Element Collection |
| createdAt | LocalDateTime |

Use:

- @Entity
- @Id
- @GeneratedValue
- @ElementCollection
- @PrePersist

Use Spring Data JPA for database operations.

The application should automatically create/update tables during local development using Hibernate.

---

## 9. REST API Specifications

Base URL:

http://localhost:8080/api/resumes

### API 1: Analyze Resume

Method: POST

Endpoint:

/analyze

Content-Type:

multipart/form-data

Parameters:

| Parameter | Type | Required |
|---|---|---|
| resume | PDF File | Yes |
| jobDescription | String | Yes |

Expected workflow:

1. Validate request.
2. Extract resume text.
3. Extract skills from resume.
4. Extract skills from job description.
5. Calculate TF-IDF vectors.
6. Calculate cosine similarity.
7. Calculate skill coverage.
8. Generate overall matching score.
9. Identify matched and missing skills.
10. Save the analysis in MySQL.
11. Return the analysis response.

Expected response:

{
  "id": 1,
  "filename": "resume.pdf",
  "matchScore": 82.45,
  "cosineSimilarity": 0.7635,
  "skillCoverage": 100.0,
  "matchedSkills": [
    "java",
    "spring boot",
    "mysql"
  ],
  "missingSkills": [
    "docker"
  ],
  "recommendation": "Strong Match",
  "createdAt": "2026-12-15T22:00:00"
}

The above values are illustrative. Actual results must be calculated from the uploaded resume and job description.

### API 2: Get Analysis By ID

Method: GET

Endpoint:

/{id}

Example:

GET /api/resumes/1

Return the analysis for the specified ID.

If the ID does not exist, return HTTP 404.

### API 3: Get All Analyses

Method: GET

Endpoint:

/

Example:

GET /api/resumes

Return all previously saved analyses.

### API 4: Delete Analysis

Method: DELETE

Endpoint:

/{id}

Example:

DELETE /api/resumes/1

Return HTTP 204 on successful deletion.

Return HTTP 404 if the record does not exist.

---

## 10. DTO Requirements

Create an AnalysisResponse DTO.

It should contain:

- id
- filename
- matchScore
- cosineSimilarity
- skillCoverage
- matchedSkills
- missingSkills
- recommendation
- createdAt

Do not expose JPA entities directly from REST controllers.

Use Java records where appropriate.

---

## 11. Exception Handling

Implement a global exception handler using @RestControllerAdvice.

Handle:

- Invalid or empty PDF files.
- Unsupported file formats.
- Encrypted PDFs.
- Empty extracted text.
- Missing job descriptions.
- Oversized file uploads.
- Invalid request parameters.
- Analysis ID not found.
- Unexpected server errors.

Use appropriate HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 204 | Successful deletion |
| 400 | Invalid input |
| 404 | Resource not found |
| 413 | File too large |
| 500 | Internal server error |

Return meaningful JSON error responses.

Never expose stack traces, database credentials, or internal exception details to API clients.

---

## 12. Configuration

Use application.properties.

Required configuration:

spring.application.name=ResumeIQ

server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/resumeiq
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=6MB

Keep database credentials outside source control.

---

## 13. Testing Requirements

Use JUnit 5 and Mockito.

### ML Service Tests

Test:

1. Correct skill extraction.
2. Case-insensitive skill matching.
3. Matched skills identification.
4. Missing skills identification.
5. TF-IDF similarity calculation.
6. Similarity remains between 0 and 1.
7. Identical non-empty documents have similarity close to 1.
8. Completely unrelated documents have lower similarity.
9. Empty input handling.
10. No required skills handling.

### Resume Service Tests

Test:

1. Successful resume analysis.
2. Empty job description rejection.
3. PDF extraction failure.
4. Database persistence.
5. Analysis not found.
6. Successful deletion.

### Controller Tests

Test:

1. Successful multipart upload.
2. Invalid file upload.
3. Missing job description.
4. Get analysis endpoint.
5. Get all analyses endpoint.
6. Delete endpoint.

---

## 14. Postman Testing

The project must be testable without a frontend.

Create a Postman collection containing:

### Request 1: Analyze Resume

POST http://localhost:8080/api/resumes/analyze

Body -> form-data

resume: Select PDF file

jobDescription: Paste job description

### Request 2: Get Analysis

GET http://localhost:8080/api/resumes/1

### Request 3: Get All Analyses

GET http://localhost:8080/api/resumes

### Request 4: Delete Analysis

DELETE http://localhost:8080/api/resumes/1

Include example success and failure responses in the documentation.

---

## 15. Implementation Order

Build the application in this exact order:

Phase 1: Project Setup
- Generate Spring Boot project.
- Configure Maven dependencies.
- Configure MySQL.
- Verify application startup.

Phase 2: Database Layer
- Create ResumeAnalysis entity.
- Create ResumeRepository.
- Create AnalysisResponse DTO.
- Verify table generation.

Phase 3: PDF Processing
- Implement PdfService.
- Test PDF text extraction.
- Validate invalid PDF handling.

Phase 4: ML Engine
- Implement text preprocessing.
- Implement skill extraction.
- Implement TF-IDF.
- Implement cosine similarity.
- Implement skill coverage.
- Implement overall scoring.
- Write unit tests.

Phase 5: Business Logic
- Implement ResumeService.
- Integrate PDF and ML services.
- Save analysis results.

Phase 6: REST APIs
- Implement ResumeController.
- Implement all four endpoints.
- Implement GlobalExceptionHandler.

Phase 7: Testing
- Run Maven tests.
- Start MySQL.
- Start Spring Boot.
- Test all endpoints using Postman.
- Fix bugs and edge cases.

Phase 8: Documentation
- Create README.md.
- Document architecture.
- Document API endpoints.
- Add Postman collection.
- Add sample API responses.

---

## 16. Non-Functional Requirements

Follow these engineering practices:

- Use meaningful class and method names.
- Follow SOLID principles where practical.
- Keep controllers thin.
- Avoid duplicated logic.
- Use constructor dependency injection.
- Use DTOs for API responses.
- Avoid unnecessary dependencies.
- Validate user input.
- Handle exceptions centrally.
- Keep the code readable and maintainable.
- Never hardcode database passwords.
- Do not add unnecessary frontend code.

Do not over-engineer the one-day MVP.

---

## 17. Out of Scope for Version 1

Do not implement these features in the initial version:

- User authentication.
- JWT security.
- Frontend development.
- OCR for scanned documents.
- External LLM API integration.
- Python-based ML services.
- Cloud deployment.
- Advanced semantic embeddings.
- Paid third-party APIs.

These can be added in future versions.

---

## 18. Future Enhancements

Keep the architecture extensible for:

1. Semantic similarity using sentence embeddings.
2. OCR for scanned PDF resumes.
3. Expanded skill taxonomy and skill aliases.
4. Personalized resume improvement recommendations.
5. Docker and Docker Compose deployment.
6. Swagger/OpenAPI documentation.
7. Pagination and sorting for analysis history.
8. Authentication and user-specific resume history.

---

## 19. Definition of Done

The project is considered complete only when:

- [ ] Spring Boot application starts successfully.
- [ ] MySQL connection works.
- [ ] PDF upload works.
- [ ] Resume text extraction works.
- [ ] Technical skills are extracted.
- [ ] TF-IDF is implemented in Java.
- [ ] Cosine similarity is calculated.
- [ ] Skill coverage is calculated.
- [ ] Overall matching score is generated.
- [ ] Matched and missing skills are returned.
- [ ] Analysis is saved in MySQL.
- [ ] Get-by-ID API works.
- [ ] Get-all API works.
- [ ] Delete API works.
- [ ] Invalid input is handled properly.
- [ ] Unit tests pass.
- [ ] Postman collection is available.
- [ ] README.md is complete.

---

## 20. Instructions for Claude

Act as a senior Java Spring Boot backend developer with knowledge of applied machine learning.

Your task is to implement this project according to the specification.

Follow these rules:

1. First inspect the existing project structure before creating or modifying files.
2. If the project is empty, initialize the required structure.
3. Implement the application phase by phase in the specified order.
4. Write complete, compilable Java code.
5. Do not use pseudocode or leave TODO placeholders for core functionality.
6. Ensure all package declarations and imports are correct.
7. Use compatible dependency versions.
8. Use Java 17 features only.
9. Ensure Apache PDFBox 3.x APIs are used correctly.
10. Make sure all ML calculations are mathematically consistent.
11. Handle edge cases, especially empty documents and zero-magnitude vectors.
12. Do not generate fake ML scores or hardcoded API responses.
13. Run Maven compilation and tests whenever terminal access is available.
14. Fix compilation errors and failing tests before proceeding.
15. Do not silently skip any required feature.
16. Avoid unnecessary architecture complexity.
17. Explain important implementation decisions briefly.

### Working Strategy

Start with project inspection and dependency verification.

Then implement Phase 1 and Phase 2.

After completing each phase:
- List files created or modified.
- Explain what was implemented.
- Run relevant build or tests.
- Report any errors.
- Continue to the next phase after resolving issues.

If you have terminal and file access, implement the files directly in the project rather than just printing code in chat.

If an external dependency or database is unavailable, explain what needs to be configured and continue implementing the parts that can be completed.

### Final Deliverables

At the end, provide:

1. Complete working Java Spring Boot source code.
2. MySQL configuration instructions.
3. Maven build instructions.
4. Postman collection JSON.
5. Unit tests.
6. README.md.
7. Final project folder structure.
8. Explanation of the ML algorithm and scoring formula.
9. Known limitations and future improvements.

**Priority: A working, tested backend application with a genuine Java-based NLP/ML component. Quality and correctness are more important than adding extra features.**
