> Current scoring: a requirement checklist (project.md section 7). TF-IDF and cosine similarity apply only to analyses saved before it.

# ResumeIQ – Full-Stack Frontend Expansion

## 1. Objective

The existing ResumeIQ backend has already been implemented using Java 17, Spring Boot, MySQL, Apache PDFBox, and a custom Java-based NLP/ML engine.

Now extend the existing application into a complete, polished, full-stack web application.

**Important: The backend is already implemented. Do not recreate it from scratch.**

First inspect the existing backend source code, APIs, response DTOs, entities, and configuration.

Build a React frontend that integrates with the existing backend.

The final application must work end to end:

React Frontend → Spring Boot REST APIs → Java ML Engine → MySQL Database → React Results Dashboard.

Do not use mock data or hardcoded analysis results.

Every dashboard statistic, analysis result, history record, and skill insight must come from actual backend API responses.

---

## 2. Technology Stack

### Frontend

- React 18+
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React icons
- React Router DOM
- Axios
- Recharts
- React Hot Toast or Sonner

Use npm as the package manager.

### Backend

Reuse the existing:

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- MySQL
- Apache PDFBox
- Java requirement checklist
- Evidence and points per requirement

Do not introduce Python or another backend service.

---

## 3. UI/UX Design Requirements

Build a professional AI SaaS dashboard.

The interface should look like a real commercial software product.

### Design direction

Use a modern, minimal, premium SaaS design.

Preferred visual style:

- Clean light background.
- White cards.
- Dark navy text.
- Purple/indigo accent colors.
- Subtle shadows.
- Rounded cards.
- Consistent spacing.
- Clean typography.
- Smooth hover transitions.
- Professional charts and data visualizations.

Use a consistent design system throughout the application.

Avoid:
- Excessive gradients.
- Excessive animations.
- Too many colors.
- Cluttered layouts.
- Oversized headings.
- Generic unstyled HTML elements.

The application must be responsive on desktop, tablet, and mobile.

Use Lucide icons consistently.

---

## 4. Application Layout

Create a dashboard layout with:

### Sidebar

Application name: ResumeIQ

Navigation:

1. Dashboard
2. Analyze Resume
3. Analysis History
4. Skill Insights

Include:
- Application logo/icon.
- Active navigation indicator.
- Responsive mobile sidebar.
- Footer showing application version.

### Top Navbar

Include:
- Current page title.
- Breadcrumb where appropriate.
- Notifications icon if useful.
- Theme toggle if implemented.
- User avatar placeholder only if needed.

Do not implement fake authentication or fake user profile functionality.

---

## 5. Dashboard Page

Route:

/

Create a professional analytics dashboard.

### Statistics Cards

Display:

1. Total Resumes Analyzed
2. Average Match Score
3. Strong Matches
4. Recent Analyses

All statistics must be calculated from actual backend analysis records.

Suggested calculations:

Total Resumes:
Number of analysis records returned by the backend.

Average Match Score:
Average of matchScore across all analysis records.

Strong Matches:
Number of analyses whose recommendation is "Strong Match".

Recent Analyses:
Number of records created within the last seven days.

### Charts

Use Recharts.

Add:

1. Match Score Distribution
   - Low Match
   - Moderate Match
   - Strong Match

2. Recent Analysis Activity
   - Number of analyses per day.
   - Use createdAt values from the backend.

3. Skill Overview
   - Most frequently matched skills across saved analyses.

If there are no records, display a proper empty state instead of fake data.

### Recent Activity Table

Display:

- Resume filename
- Match score
- Recommendation
- Analysis date
- View details action

Add a button to navigate to the complete history page.

---

## 6. Analyze Resume Page

Route:

/analyze

This is the main application feature.

Create a professional form with two sections.

### Section A: Resume Upload

Create a drag-and-drop file upload component.

Requirements:

- Accept PDF only.
- Maximum file size: 5 MB.
- Support click-to-browse.
- Show selected filename.
- Show file size.
- Provide a remove/replace option.
- Show upload validation errors.
- Display a clear upload icon.

Do not upload the file until the user clicks Analyze Resume.

### Section B: Job Description

Create a large text area.

Requirements:

- Placeholder explaining what to paste.
- Character count.
- Required field validation.
- Maximum 20,000 characters.
- Clear button.
- Preserve text when validation fails.

### Analyze Button

Button text:

"Analyze Resume"

On click:

1. Validate the PDF.
2. Validate the job description.
3. Show loading state.
4. Create FormData.
5. Append the PDF under the exact backend parameter name.
6. Append the job description using the existing backend parameter name.
7. Send a POST request to the backend.
8. Display errors if the request fails.
9. Navigate to the result page when successful.

Use the existing backend API contract. Do not change parameter names without checking the controller.

Use multipart/form-data correctly. Do not manually set an incorrect Content-Type boundary.

Prevent duplicate submissions while a request is processing.

---

## 7. Analysis Results Page

Route:

/results/:id

Display the analysis generated by the backend.

Fetch the actual record using:

GET /api/resumes/{id}

### Overall Score Section

Display:

- Overall match score.
- Recommendation badge.
- Resume filename.
- Analysis date.

Use a circular progress visualization or attractive score indicator.

Recommendation colors:

- Strong Match: Green
- Moderate Match: Amber
- Low Match: Red

### Score Breakdown

Create three metric cards:

1. Overall Match Score
2. Requirement checklist
3. Skill Coverage

Display values in percentage format.

Remember that the backend may return cosineSimilarity as a decimal between 0 and 1. Convert it to percentage only for display.

Do not change the stored backend value.

### Matched Skills

Display matched skills using green badges.

Heading:

"Matched Skills"

Include a count.

### Missing Skills

Display missing skills using red or amber badges.

Heading:

"Skills to Improve"

Include a count.

### Skill Coverage Visualization

Use a horizontal progress bar or donut chart showing matched versus missing required skills.

### Recommendations

Display recommendations based on actual missing skills.

For the MVP:
- Show missing skills as learning priorities.
- Explain that these are suggestions based on the job description.
- Do not claim the system has generated personalized learning plans using AI.

### Actions

Include:

- Analyze Another Resume
- Back to Dashboard
- View Analysis History

Handle missing or invalid analysis IDs gracefully.

Do not generate fabricated results.

---

## 8. Analysis History Page

Route:

/history

Fetch records using:

GET /api/resumes

Display a table with:

- Resume filename
- Match score
- Recommendation
- Number of matched skills
- Number of missing skills
- Analysis date
- Actions

### Features

1. Search by resume filename.
2. Filter by recommendation.
3. Sort by score.
4. Sort by analysis date.
5. View analysis details.
6. Delete an analysis.

When deleting:
- Show a confirmation dialog.
- Call the backend DELETE endpoint.
- Remove the deleted record from the UI after success.
- Show a success notification.
- Handle failures gracefully.

Display a useful empty state if no records exist.

---

## 9. Skill Insights Page

Route:

/skills

Create a data-driven skill analytics page.

Use all available analysis records returned by the backend.

Display:

### Most Frequently Matched Skills

Calculate the frequency of each skill in matchedSkills across analysis records.

Display a bar chart.

### Most Frequently Missing Skills

Calculate the frequency of each skill in missingSkills.

Display a separate bar chart.

### Skill Summary

Display:
- Total unique matched skills.
- Total unique missing skills.
- Most frequently matched skill.
- Most frequently missing skill.

Do not hardcode example skills or counts.

When there are no analysis records, show an empty state.

---

## 10. Frontend Folder Structure

Create the following structure:

frontend/

src/

  components/

    Sidebar.tsx
    Navbar.tsx
    StatCard.tsx
    ScoreCard.tsx
    SkillBadge.tsx
    ResumeUploader.tsx
    LoadingSpinner.tsx
    EmptyState.tsx
    ErrorMessage.tsx
    ConfirmDialog.tsx

  pages/

    Dashboard.tsx
    AnalyzeResume.tsx
    AnalysisResult.tsx
    History.tsx
    SkillInsights.tsx

  layouts/

    DashboardLayout.tsx

  services/

    api.ts
    resumeService.ts

  types/

    resume.ts

  hooks/

    useResume.ts

  lib/

    utils.ts

  App.tsx
  main.tsx
  index.css

Follow this structure, but additional components can be created when necessary.

Avoid creating unnecessary files or overcomplicating the architecture.

---

## 11. API Integration

Create a centralized Axios instance.

File:

src/services/api.ts

Configure:

Base URL:
http://localhost:8080

Use an environment variable:

VITE_API_BASE_URL=http://localhost:8080

Create a resumeService.ts file containing:

- analyzeResume()
- getAnalysisById()
- getAllAnalyses()
- deleteAnalysis()

Use TypeScript interfaces matching the actual backend DTO.

Example response type:

interface AnalysisResponse {
    id: number;
    filename: string;
    matchScore: number;
    cosineSimilarity: number;
    skillCoverage: number;
    matchedSkills: string[];
    missingSkills: string[];
    recommendation: string;
    createdAt: string;
}

Inspect the existing Java DTO and adjust the TypeScript interface if the backend response differs.

Do not create a separate hardcoded frontend data model that conflicts with the backend.

---

## 12. Backend Integration Requirements

Inspect the existing Spring Boot backend.

Verify:

- Correct API endpoint paths.
- Correct HTTP methods.
- Correct multipart request parameters.
- Correct JSON response fields.
- Correct HTTP status codes.

Configure CORS to allow the frontend development origin:

http://localhost:5173

Do not use wildcard CORS in production configuration.

Keep backend business logic unchanged unless a frontend integration issue requires a modification.

If a modification is necessary, preserve existing functionality.

---

## 13. Error Handling

Handle these scenarios:

- Backend is unavailable.
- MySQL connection fails.
- Invalid PDF.
- PDF exceeds file size limit.
- Missing job description.
- Empty analysis history.
- Invalid analysis ID.
- Network failure.
- Server returns HTTP 400.
- Server returns HTTP 404.
- Server returns HTTP 500.

Use toast notifications for appropriate actions.

Use inline validation for form errors.

Provide loading indicators during API requests.

Avoid displaying raw Java exception messages to users.

---

## 14. Loading and Empty States

Create polished states for:

- Initial dashboard loading.
- Analysis submission.
- Result fetching.
- History loading.
- Chart loading.
- No analysis records.
- No search results.
- Backend connection failure.

Never show fake data while the application is waiting for the backend.

---

## 15. Routing

Use React Router DOM.

Routes:

/                Dashboard
/analyze         Resume Analysis
/results/:id     Analysis Results
/history         Analysis History
/skills          Skill Insights

Use a common DashboardLayout for all pages.

Add a fallback Not Found page.

Ensure page navigation works without refreshing the browser.

---

## 16. Frontend Validation

Implement client-side validation for usability.

The backend must still perform authoritative validation.

Validate:

- File is present.
- File extension is PDF.
- File MIME type is PDF where available.
- File size is within 5 MB.
- Job description is not empty.
- Job description is within 20,000 characters.

Do not rely only on frontend validation for security.

---

## 17. Accessibility and Responsiveness

Ensure:

- Forms have accessible labels.
- Buttons have clear names.
- Text has sufficient contrast.
- Keyboard navigation works.
- Tables remain usable on smaller screens.
- Sidebar adapts to mobile screens.
- Dialogs can be closed using keyboard controls.
- Loading and error states are accessible.

---

## 18. Environment Configuration

Create:

frontend/.env.example

VITE_API_BASE_URL=http://localhost:8080

Do not commit actual secrets.

Ensure the frontend can be configured for different backend URLs.

---

## 19. End-to-End Testing

Verify the complete application flow:

1. Start MySQL.
2. Start the existing Spring Boot backend.
3. Start the React frontend.
4. Open the dashboard.
5. Upload an actual PDF resume.
6. Paste a job description.
7. Submit the analysis.
8. Verify the backend receives the multipart request.
9. Verify the Java ML engine calculates the results.
10. Verify the results are saved in MySQL.
11. Verify the result page displays actual backend values.
12. Refresh the result page and verify the result loads again.
13. Open analysis history.
14. Verify the newly created analysis appears.
15. Delete an analysis.
16. Verify it disappears from the history.
17. Verify dashboard statistics update.
18. Verify skill insights update.

Do not consider the project complete until the entire flow works.

---

## 20. Documentation

Update the root README.md to document the complete full-stack application.

Include:

- Project overview.
- Key features.
- Screenshots.
- Architecture diagram.
- Technology stack.
- Folder structure.
- Prerequisites.
- Backend setup.
- MySQL setup.
- Frontend setup.
- Environment variables.
- API documentation.
- ML algorithm explanation.
- Running instructions.
- Testing instructions.
- Future enhancements.

Provide a Postman collection for backend API testing.

Add frontend screenshots only after the actual UI has been implemented.

---

## 21. Final Acceptance Criteria

The final application must satisfy all of the following:

- [ ] Existing backend remains functional.
- [ ] React frontend starts successfully.
- [ ] Dashboard displays real backend statistics.
- [ ] PDF upload works.
- [ ] Job description submission works.
- [ ] Frontend communicates with Spring Boot.
- [ ] Java ML engine processes actual resume content.
- [ ] Results page displays actual ML scores.
- [ ] Matched skills are displayed.
- [ ] Missing skills are displayed.
- [ ] Analysis history works.
- [ ] Search and filtering work.
- [ ] Delete functionality works.
- [ ] Dashboard charts use real data.
- [ ] Skill insights use real data.
- [ ] Loading states work.
- [ ] Error handling works.
- [ ] Mobile responsiveness works.
- [ ] Frontend builds successfully.
- [ ] Backend compiles and tests pass.
- [ ] README is updated.

---

## 22. Instructions to Claude

Act as a senior full-stack developer with expertise in React, TypeScript, Java, Spring Boot, MySQL, and applied ML.

The backend implementation is already complete.

**Your first responsibility is to inspect the existing project.**

Do not overwrite working backend code.

### Implementation sequence

Phase 1:
Inspect the existing backend and verify its API contracts.

Phase 2:
Initialize the React + TypeScript + Vite frontend.

Phase 3:
Implement the design system, sidebar, navbar and routing.

Phase 4:
Implement the Resume Analysis page and PDF upload functionality.

Phase 5:
Integrate the frontend with the existing Spring Boot APIs.

Phase 6:
Implement the Analysis Results page.

Phase 7:
Implement Dashboard and real analytics.

Phase 8:
Implement Analysis History and delete functionality.

Phase 9:
Implement Skill Insights.

Phase 10:
Add loading states, error handling, responsive styling and accessibility.

Phase 11:
Test the entire frontend-backend-database flow.

Phase 12:
Update README.md with full-stack setup instructions.

### Strict Development Rules

1. Do not recreate the existing backend.
2. Do not delete existing backend files.
3. Do not hardcode dashboard statistics.
4. Do not use mock analysis results in the final implementation.
5. Do not use fake API responses.
6. Reuse the existing API endpoints wherever possible.
7. Inspect backend DTOs before defining TypeScript interfaces.
8. Use reusable React components.
9. Use TypeScript properly; avoid unnecessary any types.
10. Use Axios for backend integration.
11. Use environment variables for API configuration.
12. Keep UI components separate from API logic.
13. Ensure all buttons and navigation links perform actual actions.
14. Test the application after every major phase.
15. Fix build errors before proceeding.
16. Do not stop after creating static UI pages.
17. Verify actual database persistence and API integration.

If the backend does not provide sufficient data for a dashboard feature, implement the required aggregation using the existing analysis history API. Only add a backend endpoint if the existing API genuinely cannot support the feature.

### Final Deliverable

A complete, polished, responsive, full-stack ResumeIQ application.

The application should be runnable locally with:

Backend:
mvn spring-boot:run

Frontend:
npm run dev

The finished result must be a genuinely working application, not just a frontend prototype.

**Priority: Preserve the working backend, build an excellent React frontend, integrate every page with real backend data, and verify the complete end-to-end workflow.**