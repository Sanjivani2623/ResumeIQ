package com.resumeiq.service;

import com.resumeiq.dto.AnalysisResponse;
import com.resumeiq.entity.ResumeAnalysis;
import com.resumeiq.exception.AnalysisNotFoundException;
import com.resumeiq.exception.InvalidInputException;
import com.resumeiq.repository.ResumeRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

/** Orchestrates validation, PDF extraction, ML scoring and persistence. */
@Service
public class ResumeService {

    static final int MAX_JOB_DESCRIPTION_LENGTH = 20_000;
    private static final int MAX_FILENAME_LENGTH = 255;

    private final PdfService pdfService;
    private final MlService mlService;
    private final ResumeRepository repository;

    public ResumeService(PdfService pdfService, MlService mlService, ResumeRepository repository) {
        this.pdfService = pdfService;
        this.mlService = mlService;
        this.repository = repository;
    }

    public AnalysisResponse analyze(MultipartFile resume, String jobDescription) {
        validateJobDescription(jobDescription);
        String resumeText = pdfService.extractText(resume);
        MlService.MatchResult result = mlService.analyze(resumeText, jobDescription);

        ResumeAnalysis analysis = new ResumeAnalysis();
        analysis.setFilename(shorten(resume.getOriginalFilename()));
        analysis.setJobDescription(jobDescription);
        analysis.setMatchScore(result.matchScore());
        // Legacy NOT NULL column from the TF-IDF scorer; new analyses do not use it.
        analysis.setCosineSimilarity(0.0);
        analysis.setScoreBreakdown(result.breakdown());
        analysis.setSkillCoverage(result.skillCoverage());
        analysis.setRecommendation(result.recommendation());
        analysis.setMatchedSkills(new ArrayList<>(result.matchedSkills()));
        analysis.setMissingSkills(new ArrayList<>(result.missingSkills()));

        analysis.setCandidateYears(result.candidateYears());
        analysis.setRequiredYears(result.requiredYears());
        analysis.setResumeText(resumeText);

        return AnalysisResponse.from(repository.save(analysis));
    }

    @Transactional(readOnly = true)
    public AnalysisResponse getById(Long id) {
        return AnalysisResponse.from(find(id));
    }

    @Transactional(readOnly = true)
    public List<AnalysisResponse> getAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
                .map(a -> AnalysisResponse.from(a).withoutResumeText())
                .toList();
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(find(id));
    }

    private ResumeAnalysis find(Long id) {
        return repository.findById(id).orElseThrow(() -> new AnalysisNotFoundException(id));
    }

    private void validateJobDescription(String jobDescription) {
        if (jobDescription == null || jobDescription.isBlank()) {
            throw new InvalidInputException("Job description must not be blank");
        }
        if (jobDescription.length() > MAX_JOB_DESCRIPTION_LENGTH) {
            throw new InvalidInputException(
                    "Job description must not exceed " + MAX_JOB_DESCRIPTION_LENGTH + " characters");
        }
    }

    /** Keeps the end of very long names so the extension survives. */
    private String shorten(String filename) {
        return filename.length() <= MAX_FILENAME_LENGTH
                ? filename
                : filename.substring(filename.length() - MAX_FILENAME_LENGTH);
    }
}
