package com.resumeiq.entity;

import com.resumeiq.dto.ScoreBreakdown;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "resume_analysis")
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String filename;

    @Column(name = "job_description", nullable = false, columnDefinition = "TEXT")
    private String jobDescription;

    @Column(name = "match_score", nullable = false)
    private Double matchScore;

    @Column(name = "cosine_similarity", nullable = false)
    private Double cosineSimilarity;

    @Column(name = "skill_coverage", nullable = false)
    private Double skillCoverage;

    @Column(nullable = false)
    private String recommendation;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "analysis_matched_skills", joinColumns = @JoinColumn(name = "analysis_id"))
    @Column(name = "skill")
    private List<String> matchedSkills = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "analysis_missing_skills", joinColumns = @JoinColumn(name = "analysis_id"))
    @Column(name = "skill")
    private List<String> missingSkills = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Nullable so rows saved before this change still load.
    @Column(name = "candidate_years")
    private Double candidateYears;

    @Column(name = "required_years")
    private Integer requiredYears;

    @Column(name = "resume_text", columnDefinition = "MEDIUMTEXT")
    private String resumeText;

    @Convert(converter = ScoreBreakdownConverter.class)
    @Column(name = "score_breakdown", columnDefinition = "MEDIUMTEXT")
    private ScoreBreakdown scoreBreakdown;

    public ScoreBreakdown getScoreBreakdown() { return scoreBreakdown; }
    public void setScoreBreakdown(ScoreBreakdown scoreBreakdown) { this.scoreBreakdown = scoreBreakdown; }

    public Double getCandidateYears() { return candidateYears; }
    public void setCandidateYears(Double candidateYears) { this.candidateYears = candidateYears; }
    public Integer getRequiredYears() { return requiredYears; }
    public void setRequiredYears(Integer requiredYears) { this.requiredYears = requiredYears; }
    public String getResumeText() { return resumeText; }
    public void setResumeText(String resumeText) { this.resumeText = resumeText; }

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }

    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }

    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String jobDescription) { this.jobDescription = jobDescription; }

    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }

    public Double getCosineSimilarity() { return cosineSimilarity; }
    public void setCosineSimilarity(Double cosineSimilarity) { this.cosineSimilarity = cosineSimilarity; }

    public Double getSkillCoverage() { return skillCoverage; }
    public void setSkillCoverage(Double skillCoverage) { this.skillCoverage = skillCoverage; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public List<String> getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(List<String> matchedSkills) { this.matchedSkills = matchedSkills; }

    public List<String> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<String> missingSkills) { this.missingSkills = missingSkills; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
