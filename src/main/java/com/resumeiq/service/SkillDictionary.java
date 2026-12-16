package com.resumeiq.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Technical skill dictionary. Soft skills and education are deliberately absent, so they are never scored. */
final class SkillDictionary {

    /** One occurrence of a skill in a piece of normalized text. */
    record Mention(int start, int end, String skill) {
    }

    private static final Map<String, Pattern> PATTERNS = new LinkedHashMap<>();

    /** Skill on the resume -> requirements it also satisfies. */
    private static final Map<String, List<String>> IMPLIES = Map.of(
            "core java", List.of("java"),
            "java", List.of("core java"),
            "spring boot", List.of("spring"),
            "mysql", List.of("sql"),
            "postgresql", List.of("sql"),
            "mongodb", List.of("nosql"),
            "redis", List.of("nosql"));

    static {
        skill("java");
        skill("core java");
        skill("typescript");
        skill("kotlin");
        skill("node.js", "nodejs");
        skill("express", "express.js");
        skill("kafka");
        skill("redis");
        skill("jenkins");
        skill("ci/cd", "cicd");
        skill("junit");
        skill("mockito");
        skill("maven");
        skill("tailwind", "tailwindcss");
        skill("python");
        skill("c++", "cpp");
        skill("javascript");
        skill("spring boot", "springboot");
        skill("spring");
        skill("hibernate");
        skill("jpa", "spring data jpa", "java persistence api");
        skill("oop", "oops", "object-oriented programming", "object oriented programming",
                "object-oriented development", "object-oriented design");
        skill("collections");
        skill("multithreading", "multi-threading", "multi threading");
        skill("rest api", "rest apis", "restful api", "restful apis", "restful web services",
                "restful services", "rest services", "rest endpoints");
        skill("microservices", "microservice", "micro-services");
        skill("django");
        skill("fastapi", "fast api");
        skill("flask");
        skill("mysql");
        skill("postgresql", "postgres");
        skill("oracle");
        skill("mongodb", "mongo db");
        skill("nosql");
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
        skill("gcp", "google cloud");
        skill("linux");
        skill("git");
        skill("github");
        skill("data structures", "data structure", "dsa");
        skill("algorithms", "algorithm", "dsa");
        skill("react", "reactjs", "react.js");
        skill("angular", "angularjs");
        skill("html", "html5");
        skill("css", "css3");
    }

    private static void skill(String canonical, String... aliases) {
        List<String> all = new ArrayList<>(List.of(aliases));
        all.add(canonical);
        all.sort(Comparator.comparingInt(String::length).reversed());
        String alternation = String.join("|",
                all.stream().map(a -> Pattern.quote(a).replace(" ", "\\E\\s+\\Q")).toList());
        // "Oracle Academy" or "Oracle Certified" is a certificate issuer, not the database.
        String guard = canonical.equals("oracle") ? "(?!\\s+(?:academy|certifi))" : "";
        PATTERNS.put(canonical, Pattern.compile("(?<![\\w+#])(?:" + alternation + ")(?![\\w+#])" + guard));
    }

    private SkillDictionary() {
    }

    static String normalize(String text) {
        return text.toLowerCase(Locale.ROOT)
                .replace('\u00A0', ' ')
                .replaceAll("[\\u2010-\\u2015]", "-")
                .replaceAll("\\s+", " ")
                .trim();
    }

    /**
     * Mentions in text order. A match inside a longer one is dropped, so "Spring Boot" is not also "Spring"
     * and "Core Java" is not also "Java".
     */
    static List<Mention> mentions(String normalized) {
        List<Mention> all = new ArrayList<>();
        PATTERNS.forEach((skill, pattern) -> {
            Matcher m = pattern.matcher(normalized);
            while (m.find()) {
                all.add(new Mention(m.start(), m.end(), skill));
            }
        });
        List<Mention> kept = new ArrayList<>(all.stream()
                .filter(a -> all.stream().noneMatch(b -> b.start() <= a.start() && b.end() >= a.end()
                        && b.end() - b.start() > a.end() - a.start()))
                .toList());
        kept.sort(Comparator.comparingInt(Mention::start));
        return kept;
    }

    /** Skills named in the text, without duplicates. */
    static Set<String> extract(String text) {
        Set<String> found = new LinkedHashSet<>();
        if (text != null) {
            mentions(normalize(text)).forEach(m -> found.add(m.skill()));
        }
        return found;
    }

    /** True if the skills found on a resume line satisfy the wanted skill. */
    static boolean satisfies(Set<String> found, String wanted) {
        return found.contains(wanted)
                || found.stream().anyMatch(s -> IMPLIES.getOrDefault(s, List.of()).contains(wanted));
    }
}
