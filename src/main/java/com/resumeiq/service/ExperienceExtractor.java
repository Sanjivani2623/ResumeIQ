package com.resumeiq.service;

import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Rule-based extraction of years of experience.
 * <ul>
 *   <li>Resume: sums the dated work ranges ("Jan 2020 - Present", "2019 - 2022", "03/2018 - 06/2020") found in the
 *       experience section, merging overlaps so parallel jobs are not double counted. Falls back to an explicit
 *       "5+ years of experience" claim when no usable dates exist.</li>
 *   <li>Job description: the highest "N+ years ... experience" requirement.</li>
 * </ul>
 */
final class ExperienceExtractor {

    private static final int MAX_YEARS = 40;
    private static final int MIN_YEAR = 1970;

    private static final String MONTH =
            "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?"
                    + "|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
    private static final String DATE = "(?:\\b" + MONTH + "\\.?,?\\s*\\d{4}|\\d{1,2}/\\d{4}|\\d{4})";
    private static final Pattern DATE_RANGE = Pattern.compile(
            "(?<![\\d/])(" + DATE + ")\\s*(?:-|to|until|till)\\s*(" + DATE
                    + "|present|current|now|ongoing|till date|today)(?![\\d/])");

    private static final Pattern NUMERIC_DATE = Pattern.compile("^(\\d{1,2})/(\\d{4})$");
    private static final Pattern MONTH_YEAR = Pattern.compile("^([a-z]{3})[a-z]*\\.?,?\\s*(\\d{4})$");
    private static final Pattern YEAR_ONLY = Pattern.compile("^\\d{4}$");
    private static final String MONTH_ABBREVIATIONS = "janfebmaraprmayjunjulaugsepoctnovdec";

    private static final Pattern EXPERIENCE_HEADING = Pattern.compile(
            "^(?:(?:work|professional|relevant|industry|employment|career|internship)\\s+)?(?:experience|history)s?$"
                    + "|^internships?$");
    private static final Pattern OTHER_HEADING = Pattern.compile(
            "^(?:education(?:al)?(?:\\s+(?:background|qualifications?))?|academics?(?:\\s+background)?"
                    + "|(?:personal|academic|key|major)?\\s*projects?"
                    + "|(?:technical\\s+|key\\s+|core\\s+)?skills?|certifications?|certificates?"
                    + "|achievements?|awards?|publications?|(?:professional\\s+)?summary"
                    + "|(?:career\\s+)?objective|profile|languages?|interests?|hobbies|references?"
                    + "|courses?|training|extracurriculars?(?:\\s+activities)?"
                    + "|volunteer(?:ing)?(?:\\s+experience)?)$");
    private static final Pattern EDUCATION_CUE = Pattern.compile(
            "\\b(?:bachelors?|masters?|b\\.?tech|m\\.?tech|b\\.?sc|m\\.?sc|mba|mca|bca|ph\\.?d|diploma"
                    + "|university|college|school|institute|cgpa|gpa|degree)\\b");

    private static final Pattern EXPLICIT_CLAIM = Pattern.compile(
            "(?<![\\d.])(\\d{1,2}(?:\\.\\d)?)\\s*\\+?\\s*(?:years?|yrs?)\\s+(?:of\\s+)?(?:[\\w+#./-]+\\s+){0,4}?experience");
    private static final Pattern REQUIRED_YEARS = Pattern.compile(
            "(?<![\\d.])(\\d{1,2})(?:\\s*(?:-|to)\\s*\\d{1,2})?\\s*\\+?\\s*(?:years?|yrs?)\\b");

    private ExperienceExtractor() {
    }

    // ---------------------------------------------------------------- resume

    /** Estimated years of professional experience in the resume, rounded to one decimal; 0 when none is found. */
    static double candidateYears(String resumeText, YearMonth now) {
        if (resumeText == null || resumeText.isBlank()) {
            return 0.0;
        }
        String text = normalize(resumeText);
        double fromDates = datedMonths(experienceScope(text), now) / 12.0;
        // Dates are verifiable, so they win; a stated claim only fills in when dates are missing or negligible.
        double years = fromDates >= 0.25 ? fromDates : Math.max(fromDates, explicitClaim(text));
        return Math.round(years * 10.0) / 10.0;
    }

    private static String experienceScope(String text) {
        StringBuilder section = new StringBuilder();
        boolean found = false;
        boolean inside = false;
        for (String raw : text.split("\\R")) {
            String line = raw.trim().replaceAll("\\s+", " ");
            String heading = line.replaceAll("[:.]+$", "").trim();
            if (heading.length() <= 40) {
                if (EXPERIENCE_HEADING.matcher(heading).matches()) {
                    inside = true;
                    found = true;
                    continue;
                }
                if (OTHER_HEADING.matcher(heading).matches()) {
                    inside = false;
                    continue;
                }
            }
            if (inside) {
                section.append(line).append('\n');
            }
        }
        if (found) {
            return section.toString();
        }
        // No recognisable experience heading: use everything except education lines.
        StringBuilder all = new StringBuilder();
        for (String line : text.split("\\R")) {
            if (!EDUCATION_CUE.matcher(line).find()) {
                all.append(line).append('\n');
            }
        }
        return all.toString();
    }

    private static int datedMonths(String scope, YearMonth now) {
        List<int[]> ranges = new ArrayList<>();
        Matcher matcher = DATE_RANGE.matcher(scope);
        while (matcher.find()) {
            int[] range = interval(parse(matcher.group(1), now), parse(matcher.group(2), now), now);
            if (range != null) {
                ranges.add(range);
            }
        }
        return mergedMonths(ranges);
    }

    private static double explicitClaim(String text) {
        double best = 0.0;
        Matcher matcher = EXPLICIT_CLAIM.matcher(text);
        while (matcher.find()) {
            double years = Double.parseDouble(matcher.group(1));
            if (years <= MAX_YEARS) {
                best = Math.max(best, years);
            }
        }
        return best;
    }
