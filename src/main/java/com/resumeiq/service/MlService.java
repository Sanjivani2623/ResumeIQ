package com.resumeiq.service;

import com.resumeiq.dto.ScoreBreakdown;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Scores a resume against a job description as a requirement checklist: required skills 60, experience 25,
 * nice-to-have skills 15. A part the job description does not ask for shares its weight among the others.
 */
@Service
public class MlService {

    static final double REQUIRED_WEIGHT = 60;
    static final double EXPERIENCE_WEIGHT = 25;
    static final double NICE_WEIGHT = 15;
    /** Years above the stated range that are tolerated, and the points lost for each year beyond that. */
    static final double OVER_TOLERANCE_YEARS = 1;
    static final double OVER_PENALTY_PER_YEAR = 5;

    private static final int MAX_EVIDENCE_LENGTH = 200;

    private final double strongThreshold;
    private final double moderateThreshold;

    public MlService(@Value("${resumeiq.score.strong-threshold:75}") double strongThreshold,
                     @Value("${resumeiq.score.moderate-threshold:50}") double moderateThreshold) {
        this.strongThreshold = strongThreshold;
        this.moderateThreshold = moderateThreshold;
    }

    public MatchResult analyze(String resumeText, String jobDescription) {
        return analyze(resumeText, jobDescription, YearMonth.now());
    }

    MatchResult analyze(String resumeText, String jobDescription, YearMonth now) {
        String resume = resumeText == null ? "" : resumeText;
        List<JobRequirements.Item> items = JobRequirements.parse(jobDescription);
        ExperienceExtractor.Years years = ExperienceExtractor.requiredYears(jobDescription);
        double candidateYears = ExperienceExtractor.candidateYears(resume, now);

        long requiredCount = items.stream().filter(JobRequirements.Item::required).count();
        long niceCount = items.size() - requiredCount;
        double totalWeight = (requiredCount > 0 ? REQUIRED_WEIGHT : 0)
                + (years.min() > 0 ? EXPERIENCE_WEIGHT : 0)
                + (niceCount > 0 ? NICE_WEIGHT : 0);
        double requiredMax = requiredCount > 0 ? REQUIRED_WEIGHT / totalWeight * 100 : 0;
        double experienceMax = years.min() > 0 ? EXPERIENCE_WEIGHT / totalWeight * 100 : 0;
        double niceMax = niceCount > 0 ? NICE_WEIGHT / totalWeight * 100 : 0;

        List<Line> lines = resumeLines(resume);
        Set<String> resumeSkills = SkillDictionary.extract(resume);
        List<ScoreBreakdown.Requirement> checklist = new ArrayList<>();
        Set<String> matched = new LinkedHashSet<>();
        Set<String> missing = new LinkedHashSet<>();
        double requiredPoints = 0;
        double nicePoints = 0;
        int requiredMatched = 0;
        for (JobRequirements.Item item : items) {
            String skill = item.alternatives().stream()
                    .filter(a -> SkillDictionary.satisfies(resumeSkills, a))
                    .findFirst().orElse(null);
            double max = item.required() ? requiredMax / requiredCount : niceMax / niceCount;
            double points = skill == null ? 0 : max;
            if (item.required()) {
                requiredPoints += points;
                requiredMatched += skill == null ? 0 : 1;
                // The skill lists and coverage describe required skills, as before.
                if (skill == null) missing.add(item.label());
                else matched.add(item.alternatives().size() == 1 ? item.label() : skill);
            } else {
                nicePoints += points;
            }
            checklist.add(new ScoreBreakdown.Requirement(item.label(), item.required(), skill != null,
                    skill == null ? null : evidence(lines, skill), round(points), round(max)));
        }

        double experiencePoints = years.min() > 0
                ? experienceMax * Math.min(1, candidateYears / years.min()) : 0;
        double excess = years.upper() > 0 ? candidateYears - years.upper() - OVER_TOLERANCE_YEARS : 0;
        double penalty = Math.min(EXPERIENCE_WEIGHT, Math.max(0, excess) * OVER_PENALTY_PER_YEAR);
        double score = round(Math.max(0, requiredPoints + experiencePoints + nicePoints - penalty));

        List<ScoreBreakdown.Part> parts = List.of(
                new ScoreBreakdown.Part("Required skills", round(requiredPoints), round(requiredMax)),
                new ScoreBreakdown.Part("Experience", round(experiencePoints), round(experienceMax)),
                new ScoreBreakdown.Part("Nice-to-have skills", round(nicePoints), round(niceMax)));
        double coverage = requiredCount == 0 ? 0 : round(100.0 * requiredMatched / requiredCount);

        return new MatchResult(coverage, score, recommend(score), List.copyOf(matched), List.copyOf(missing),
                candidateYears, years.min(), new ScoreBreakdown(checklist, parts, round(penalty)));
    }

    public String recommend(double score) {
        if (score >= strongThreshold) {
            return "Strong Match";
        }
        if (score >= moderateThreshold) {
            return "Moderate Match";
        }
        return "Low Match";
    }

    private record Line(String text, Set<String> skills) {
    }

    /** Resume lines with the skills on each; contact lines are skipped so a profile URL is not evidence. */
    private static List<Line> resumeLines(String resume) {
        List<Line> lines = new ArrayList<>();
        for (String raw : resume.split("\\R")) {
            String text = raw.trim().replaceAll("\\s+", " ");
            if (!text.isEmpty() && !text.contains("@") && !text.contains("linkedin.com")) {
                lines.add(new Line(text, SkillDictionary.extract(text)));
            }
        }
        return lines;
    }

    /** A bullet point showing the skill in use if there is one, otherwise the first line naming it. */
    private static String evidence(List<Line> lines, String skill) {
        List<String> hits = lines.stream()
                .filter(l -> SkillDictionary.satisfies(l.skills(), skill))
                .map(Line::text)
                .toList();
        String line = hits.stream().filter(t -> t.startsWith("-") || t.startsWith("\u2022")).findFirst()
                .orElse(hits.isEmpty() ? null : hits.get(0));
        return line == null || line.length() <= MAX_EVIDENCE_LENGTH ? line : line.substring(0, MAX_EVIDENCE_LENGTH);
    }

    private static double round(double value) {
        return Math.round(value * 100) / 100.0;
    }

    public record MatchResult(
            double skillCoverage,
            double matchScore,
            String recommendation,
            List<String> matchedSkills,
            List<String> missingSkills,
            double candidateYears,
            int requiredYears,
            ScoreBreakdown breakdown) {
    }
}