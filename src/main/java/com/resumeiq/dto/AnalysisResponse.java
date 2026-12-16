package com.resumeiq.dto;

import com.resumeiq.entity.ResumeAnalysis;

import java.time.LocalDateTime;
import java.util.List;

public record AnalysisResponse(
        Long id,
        String filename,
        double matchScore,
        double cosineSimilarity,
        double skillCoverage,
        boolean skillAssessmentAvailable,
        List<String> matchedSkills,
        List<String> missingSkills,
        String recommendation,
        LocalDateTime createdAt,
        Double candidateYears,
        Integer requiredYears,
        String resumeText,
        ScoreBreakdown breakdown) {

    public AnalysisResponse withoutResumeText() {
        return new AnalysisResponse(id, filename, matchScore, cosineSimilarity, skillCoverage,
                skillAssessmentAvailable, matchedSkills, missingSkills, recommendation, createdAt,
                candidateYears, requiredYears, null, null);
    }

    public static AnalysisResponse from(ResumeAnalysis entity) {
        return new AnalysisResponse(
                entity.getId(),
                entity.getFilename(),
                entity.getMatchScore(),
                entity.getCosineSimilarity(),
                entity.getSkillCoverage(),
                !entity.getMatchedSkills().isEmpty() || !entity.getMissingSkills().isEmpty(),
                List.copyOf(entity.getMatchedSkills()),
                List.copyOf(entity.getMissingSkills()),
                entity.getRecommendation(),
                entity.getCreatedAt(),
                entity.getCandidateYears(),
                entity.getRequiredYears(),
                entity.getResumeText(),
                entity.getScoreBreakdown());
    }
}
