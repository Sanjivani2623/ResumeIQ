package com.resumeiq.service;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MlServiceTest {

    private final MlService ml = new MlService(75, 50);

    @Test
    void extractsSkillsWithoutPartialMatches() {
        assertEquals(Set.of("javascript", "mysql"), ml.extractSkills("JavaScript and MySQL"));
        assertEquals(Set.of("c++", "github"), ml.extractSkills("C++, GitHub."));
    }

    @Test
    void matchesCaseInsensitivelyAndCountsAliasesOnce() {
        assertEquals(Set.of("spring boot", "postgresql"),
                ml.extractSkills("SPRING BOOT, SpringBoot, Postgres and PostgreSQL"));
        assertEquals(Set.of("spring", "spring boot"), ml.extractSkills("Spring and Spring Boot"));
    }

    @Test
    void separatesMatchedAndMissingSkills() {
        MlService.MatchResult result = ml.analyze("Java and MySQL developer", "Need Java, MySQL and Docker");
        assertEquals(List.of("java", "mysql"), result.matchedSkills());
        assertEquals(List.of("docker"), result.missingSkills());
        assertEquals(66.67, result.skillCoverage());
    }

    @Test
    void computesTfIdfCosineSimilarity() {
        // Shared term idf = 1, unique term idf = ln(1.5) + 1.
        double unique = Math.log(1.5) + 1;
        double expected = 1 / (1 + unique * unique);
        assertEquals(expected, ml.calculateCosineSimilarity("java docker", "java linux"), 1e-9);
    }

    @Test
    void identicalDocumentsScoreOneAndUnrelatedScoreZero() {
        String text = "Java developer building microservices";
        double identical = ml.calculateCosineSimilarity(text, text);
        double unrelated = ml.calculateCosineSimilarity(text, "pastry chef baking bread");
        assertEquals(1.0, identical, 1e-9);
        assertTrue(identical <= 1.0 && unrelated >= 0.0 && unrelated < identical);
        assertEquals(0.0, unrelated);
    }

    @Test
    void handlesEmptyInput() {
        assertEquals(0.0, ml.calculateCosineSimilarity("", "java"));
        assertEquals(0.0, ml.calculateCosineSimilarity(null, null));
        assertTrue(ml.extractSkills(null).isEmpty());
    }

    @Test
    void handlesJobWithoutRecognisedSkills() {
        MlService.MatchResult result = ml.analyze("Java developer", "Friendly barista wanted");
        assertFalse(result.skillAssessmentAvailable());
        assertEquals(0.0, result.skillCoverage());
    }

    @Test
    void appliesWeightsAndThresholds() {
        assertEquals(82.5, ml.calculateOverallScore(0.75, 100.0));
        assertEquals("Strong Match", ml.recommend(75));
        assertEquals("Moderate Match", ml.recommend(50));
        assertEquals("Low Match", ml.recommend(49.99));
    }
}
