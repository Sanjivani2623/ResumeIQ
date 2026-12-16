package com.resumeiq.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Java-native NLP engine: text preprocessing, dictionary-based skill extraction,
 * TF-IDF vectorisation, cosine similarity and the weighted matching score.
 */
@Service
public class MlService {

    static final double SIMILARITY_WEIGHT = 0.70;
    static final double SKILL_WEIGHT = 0.30;

    private static final Pattern TOKEN =
            Pattern.compile("[a-z0-9]+(?:\\+\\+|#)?(?:\\.[a-z0-9]+)*");

    private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(
            "a", "about", "above", "after", "again", "all", "also", "am", "an", "and", "any", "are", "as", "at",
            "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can", "could",
            "did", "do", "does", "doing", "down", "during", "each", "etc", "few", "for", "from", "further", "had",
            "has", "have", "having", "he", "her", "here", "hers", "him", "his", "how", "i", "if", "in", "into", "is",
            "it", "its", "just", "me", "more", "most", "my", "no", "nor", "not", "of", "off", "on", "once", "only",
            "or", "other", "our", "ours", "out", "over", "own", "same", "she", "should", "so", "some", "such",
            "than", "that", "the", "their", "theirs", "them", "then", "there", "these", "they", "this", "those",
            "through", "to", "too", "under", "until", "up", "very", "was", "we", "were", "what", "when", "where",
            "which", "while", "who", "whom", "why", "will", "with", "would", "you", "your", "yours"));

    /** canonical skill name -> aliases (all lowercase). Insertion order keeps output deterministic. */
    private static final Map<String, List<String>> SKILL_ALIASES = new LinkedHashMap<>();

    static {
        skill("java");
        skill("typescript");
        skill("node.js", "nodejs");
        skill("express", "express.js");
        skill("kafka");
        skill("redis");
        skill("jenkins");
        skill("ci/cd", "cicd");
        skill("junit");
        skill("maven");
        skill("tailwind", "tailwindcss");
        skill("python");
        skill("c++", "cpp");
        skill("javascript");
        skill("spring boot", "springboot");
        skill("spring");
        skill("hibernate");
        skill("rest api", "rest apis", "restful api", "restful apis");
        skill("microservices", "microservice", "micro-services");
        skill("fastapi", "fast api");
        skill("flask");
        skill("mysql");
        skill("postgresql", "postgres");
        skill("mongodb", "mongo db");
        skill("sql");
        skill("machine learning");
        skill("deep learning");
        skill("artificial intelligence");
        skill("tensorflow");
        skill("pytorch");
        skill("scikit-learn", "sklearn", "scikit learn");
        skill("nlp", "natural language processing");
        skill("docker");
        skill("kubernetes", "k8s");
        skill("aws", "amazon web services");
        skill("azure");
        skill("linux");
        skill("git");
        skill("github");
        skill("data structures", "data structure");
        skill("algorithms", "algorithm");
        skill("react", "reactjs", "react.js");
        skill("angular", "angularjs");
        skill("html", "html5");
        skill("css", "css3");
    }

    private static void skill(String canonical, String... aliases) {
        List<String> all = new ArrayList<>();
        all.add(canonical);
        all.addAll(Arrays.asList(aliases));
        SKILL_ALIASES.put(canonical, all);
    }

    private static final Map<String, Pattern> SKILL_PATTERNS = new LinkedHashMap<>();

    static {
        SKILL_ALIASES.forEach((canonical, aliases) -> {
            String alternation = String.join("|",
                    aliases.stream().map(a -> Pattern.quote(a).replace(" ", "\\E\\s+\\Q")).toList());
            // Custom boundaries so "c++" works and "java" never matches inside "javascript" or "mysql" inside "sql".
            SKILL_PATTERNS.put(canonical,
                    Pattern.compile("(?<![\\w+#])(?:" + alternation + ")(?![\\w+#])"));
        });
    }

    private final double strongThreshold;
    private final double moderateThreshold;

    public MlService(@Value("${resumeiq.score.strong-threshold:75}") double strongThreshold,
                     @Value("${resumeiq.score.moderate-threshold:50}") double moderateThreshold) {
        this.strongThreshold = strongThreshold;
        this.moderateThreshold = moderateThreshold;
    }

    // ---------------------------------------------------------------- public API

    public MatchResult analyze(String resumeText, String jobDescription) {
        double cosine = calculateCosineSimilarity(resumeText, jobDescription);

        Set<String> resumeSkills = extractSkills(resumeText);
        Set<String> requiredSkills = extractSkills(jobDescription);

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (String skill : requiredSkills) {
            (resumeSkills.contains(skill) ? matched : missing).add(skill);
        }

        boolean skillAssessmentAvailable = !requiredSkills.isEmpty();
        double coverage = calculateSkillCoverage(matched.size(), requiredSkills.size());
        int requiredYears = ExperienceExtractor.requiredYears(jobDescription);
        double candidateYears = ExperienceExtractor.candidateYears(resumeText, YearMonth.now());
        // Experience only counts when the job description asks for it: 50% text, 30% skills, 20% experience.
        double score = requiredYears == 0
                ? calculateOverallScore(cosine, coverage)
                : round(50 * cosine + 0.30 * coverage + 20 * Math.min(1.0, candidateYears / requiredYears), 2);

        return new MatchResult(round(cosine, 4), round(coverage, 2), skillAssessmentAvailable,
                score, recommend(score), List.copyOf(matched), List.copyOf(missing), candidateYears, requiredYears);
    }

    /** Returns canonical skill names found in the text, without duplicates, in dictionary order. */
    public Set<String> extractSkills(String text) {
        Set<String> found = new LinkedHashSet<>();
        if (text == null || text.isBlank()) {
            return found;
        }
        String normalized = normalize(text);
        SKILL_PATTERNS.forEach((canonical, pattern) -> {
            // "Spring Boot" must not also count as the separate "spring" skill.
            String haystack = canonical.equals("spring")
                    ? SKILL_PATTERNS.get("spring boot").matcher(normalized).replaceAll(" ")
                    : normalized;
            if (pattern.matcher(haystack).find()) {
                found.add(canonical);
            }
        });
        return found;
    }

    /** Cosine similarity of the TF-IDF vectors of two documents, in [0, 1]. */
    public double calculateCosineSimilarity(String documentA, String documentB) {
        List<String> tokensA = preprocess(documentA);
        List<String> tokensB = preprocess(documentB);
        if (tokensA.isEmpty() || tokensB.isEmpty()) {
            return 0.0;
        }
        Map<String, Double> idf = inverseDocumentFrequency(List.of(tokensA, tokensB));
        Map<String, Double> vectorA = tfidf(tokensA, idf);
        Map<String, Double> vectorB = tfidf(tokensB, idf);
        return cosine(vectorA, vectorB);
    }

    /** Skill coverage as a percentage; zero when no required skills were identified. */
    public double calculateSkillCoverage(int matchedCount, int requiredCount) {
        if (requiredCount <= 0) {
            return 0.0;
        }
        return (double) matchedCount / requiredCount * 100.0;
    }

    /** 0.70 x cosine x 100 + 0.30 x skill coverage, rounded to two decimals. */
    public double calculateOverallScore(double cosineSimilarity, double skillCoveragePercent) {
        double score = SIMILARITY_WEIGHT * cosineSimilarity * 100.0 + SKILL_WEIGHT * skillCoveragePercent;
        return round(score, 2);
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

    // ---------------------------------------------------------------- preprocessing

    String normalize(String text) {
        return text.toLowerCase(Locale.ROOT)
                .replace('\u00A0', ' ')
                .replaceAll("[\\u2010-\\u2015]", "-")
                .replaceAll("\\s+", " ")
                .trim();
    }

    /** Lowercase, tokenize (keeping C++, C#, Node.js), drop stop words and 1-char noise. */
    List<String> preprocess(String text) {
        List<String> tokens = new ArrayList<>();
        if (text == null || text.isBlank()) {
            return tokens;
        }
        Matcher matcher = TOKEN.matcher(normalize(text));
        while (matcher.find()) {
            String token = matcher.group();
            boolean tooShort = token.length() < 2 && !token.equals("c") && !token.equals("r");
            if (!tooShort && !STOP_WORDS.contains(token)) {
                tokens.add(token);
            }
        }
        return tokens;
    }

    // ---------------------------------------------------------------- TF-IDF maths

    /** IDF(t) = ln((N + 1) / (DF(t) + 1)) + 1 over the given documents. */
    Map<String, Double> inverseDocumentFrequency(List<List<String>> documents) {
        int n = documents.size();
        Map<String, Integer> documentFrequency = new HashMap<>();
        for (List<String> document : documents) {
            for (String term : new HashSet<>(document)) {
                documentFrequency.merge(term, 1, Integer::sum);
            }
        }
        Map<String, Double> idf = new HashMap<>();
        documentFrequency.forEach((term, df) -> idf.put(term, Math.log((n + 1.0) / (df + 1.0)) + 1.0));
        return idf;
    }

    /** TFIDF(t, d) = (count(t, d) / total terms in d) x IDF(t). */
    Map<String, Double> tfidf(List<String> tokens, Map<String, Double> idf) {
        Map<String, Integer> counts = new HashMap<>();
        for (String token : tokens) {
            counts.merge(token, 1, Integer::sum);
        }
        Map<String, Double> vector = new HashMap<>();
        double total = tokens.size();
        counts.forEach((term, count) -> vector.put(term, (count / total) * idf.getOrDefault(term, 1.0)));
        return vector;
    }

    double cosine(Map<String, Double> a, Map<String, Double> b) {
        double dot = 0.0;
        for (Map.Entry<String, Double> entry : a.entrySet()) {
            Double other = b.get(entry.getKey());
            if (other != null) {
                dot += entry.getValue() * other;
            }
        }
        double magnitudeA = magnitude(a);
        double magnitudeB = magnitude(b);
        if (magnitudeA == 0.0 || magnitudeB == 0.0) {
            return 0.0;
        }
        return Math.max(0.0, Math.min(1.0, dot / (magnitudeA * magnitudeB)));
    }

    private double magnitude(Map<String, Double> vector) {
        double sum = 0.0;
        for (double value : vector.values()) {
            sum += value * value;
        }
        return Math.sqrt(sum);
    }

    private static double round(double value, int places) {
        double factor = Math.pow(10, places);
        return Math.round(value * factor) / factor;
    }

    // ---------------------------------------------------------------- result type

    public record MatchResult(
            double cosineSimilarity,
            double skillCoverage,
            boolean skillAssessmentAvailable,
            double matchScore,
            String recommendation,
            List<String> matchedSkills,
            List<String> missingSkills,
            double candidateYears,
            int requiredYears) {
    }
}
