package com.resumeiq.service;

import org.junit.jupiter.api.Test;

import java.time.YearMonth;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MlServiceTest {

    private static final YearMonth NOW = YearMonth.of(2026, 12);
    private final MlService ml = new MlService(75, 50);

    private MlService.MatchResult score(String resume, String jd) {
        return ml.analyze(resume, jd, NOW);
    }

    private static List<String> labels(String jd, boolean required) {
        return JobRequirements.parse(jd).stream()
                .filter(i -> i.required() == required).map(JobRequirements.Item::label).toList();
    }

    @Test
    void extractsSkillsWithoutPartialMatches() {
        assertEquals(Set.of("javascript", "mysql"), SkillDictionary.extract("JavaScript and MySQL"));
        assertEquals(Set.of("core java", "spring boot"), SkillDictionary.extract("Core Java, SpringBoot"));
        assertTrue(SkillDictionary.extract("Oracle Certified Professional").isEmpty());
    }

    @Test
    void splitsRequiredAndNiceToHaveSections() {
        String jd = "## Required\n- Java\n## Good to Have\n- Docker\n## Responsibilities\n- Git\n"
                + "## Added advantage\n- AWS";
        assertEquals(List.of("java", "git"), labels(jd, true));
        assertEquals(List.of("docker", "aws"), labels(jd, false));
    }

    @Test
    void treatsEverythingAsRequiredWithoutHeadings() {
        assertEquals(List.of("java", "docker"), labels("We use Java and Docker.", true));
    }

    @Test
    void sharesTheWeightOfMissingSections() {
        MlService.MatchResult onlyRequired = score("Java developer", "Need Java");
        assertEquals(100.0, onlyRequired.matchScore());
        MlService.MatchResult noExperience = score("Java developer", "Must have:\nJava\nPreferred:\nDocker");
        assertEquals(80.0, noExperience.matchScore());
        assertEquals(20.0, noExperience.breakdown().parts().get(2).maxPoints());
        MlService.MatchResult noNice = score("Java developer", "Java\nMinimum 2 years of experience");
        assertEquals(70.59, noNice.matchScore());
        assertEquals(0.0, score("Java developer", "Friendly barista wanted").matchScore());
    }

    @Test
    void countsAlternativesAsOneRequirement() {
        assertEquals(List.of("mysql or oracle or postgresql"), labels("MySQL, Oracle or PostgreSQL", true));
        assertEquals(List.of("hibernate or jpa"),
                labels("Hibernate/JPA\nUnderstanding of Hibernate or JPA\nSpring Data JPA", true));
        assertEquals(List.of("java or python"), labels("Java, Python, or similar programming languages", true));
        assertEquals(List.of("sql", "java"), labels("SQL, Java", true));
        assertEquals(List.of("java", "sql", "hibernate or jpa", "git"),
                labels("Required Skills: Java, SQL, Hibernate/JPA, Git.", true));
        assertEquals(List.of("aws or azure or gcp"), labels("AWS or other cloud platforms", true));
        assertEquals(100.0, score("PostgreSQL", "MySQL, Oracle or PostgreSQL").matchScore());
    }

    @Test
    void treatsRangesFromZeroAsNoExperienceRequirement() {
        String jd = "Java\nExperience: 0-1 years\nFreshers with up to 1 year of experience are welcome";
        MlService.MatchResult fresher = score("Java student", jd);
        assertEquals(0, fresher.requiredYears());
        assertEquals(100.0, fresher.matchScore());
        assertEquals(0.0, fresher.breakdown().overExperiencePenalty());
    }

    @Test
    void penalisesExperienceMoreThanAYearAboveTheRange() {
        String jd = "Java\nExperience: 0-1 years";
        String within = "Java\nExperience\nJan 2025 - Dec 2026";
        String over = "Java\nExperience\nJan 2024 - Dec 2026";
        assertEquals(100.0, score(within, jd).matchScore());
        assertEquals(95.0, score(over, jd).matchScore());
    }

    @Test
    void scoresExperienceFromDateRanges() {
        String resume = "Java\nExperience\nJan 2025 - Dec 2025\nJul 2025 - Dec 2025";
        MlService.MatchResult result = score(resume, "Java\nExperience: 2-4 years");
        assertEquals(1.0, result.candidateYears());
        assertEquals(2, result.requiredYears());
        assertEquals(14.71, result.breakdown().parts().get(1).points());
        assertEquals(3.0, score("Experience\nJan 2024 - Present", "Java").candidateYears());
    }

    @Test
    void reportsEvidenceAndSkillLists() {
        MlService.MatchResult result = score("Skills: Java, MySQL\n- Built services in Java",
                "Need Core Java, SQL and Docker");
        assertEquals("- Built services in Java", result.breakdown().requirements().get(0).evidence());
        assertNull(result.breakdown().requirements().get(2).evidence());
        assertEquals(List.of("core java", "sql"), result.matchedSkills());
        assertEquals(List.of("docker"), result.missingSkills());
        assertEquals(66.67, result.skillCoverage());
    }

    @Test
    void appliesThresholds() {
        assertEquals("Strong Match", ml.recommend(75));
        assertEquals("Moderate Match", ml.recommend(50));
        assertEquals("Low Match", ml.recommend(49.99));
    }
}