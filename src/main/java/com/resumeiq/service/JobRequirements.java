package com.resumeiq.service;

import com.resumeiq.service.SkillDictionary.Mention;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

/** Turns a job description into a list of skill requirements, each required or nice-to-have. */
final class JobRequirements {

    /** Any one of the alternatives satisfies the requirement. */
    record Item(Set<String> alternatives, boolean required, String label) {
    }

    private enum Section { REQUIRED, NICE, IGNORED }

    private static final String NICE_WORDS =
            "good[- ]to[- ]have|nice[- ]to[- ]have|preferred|added advantages?|bonus";
    private static final Pattern NICE_HEADING = Pattern.compile(
            "^(?:" + NICE_WORDS + ")(?:\\s+(?:skills?|qualifications?|requirements?))?$");
    private static final Pattern REQUIRED_HEADING = Pattern.compile(
            "^(?:(?:required|must[- ]have|key|core|technical|minimum)(?:\\s+(?:skills?|qualifications?|requirements?"
                    + "|responsibilities))?|(?:roles?\\s+(?:and|&)\\s+)?responsibilities|requirements|qualifications"
                    + "|skills|job description|what you(?:'|\u2019)?ll do)$");
    private static final Pattern IGNORED_HEADING = Pattern.compile(
            "^(?:about(?:\\s+(?:us|the company))?|benefits|perks|what we offer|why join us)$");
    private static final Pattern NICE_INLINE = Pattern.compile(
            "\\b(?:good[- ]to[- ]have|nice[- ]to[- ]have|preferred|added advantage|is a plus|a plus)\\b");

    // Separators between two skill mentions, or after one.
    private static final Pattern SLASH = Pattern.compile("^\\s*/\\s*$");
    private static final Pattern OR = Pattern.compile(
            "^\\s*,?\\s*(?:or|and/or)\\s+(?:similar\\s+|other\\s+|equivalent\\s+)?$");
    private static final Pattern COMMA = Pattern.compile("^\\s*,\\s*$");
    private static final Pattern OR_SIMILAR = Pattern.compile("^\\s*,?\\s*or\\s+(?:similar|other|equivalent)\\b.*");
    private static final Pattern OTHER_CLOUD = Pattern.compile("^\\s*,?\\s*or\\s+(?:other|similar)\\s+cloud\\b.*");

    private JobRequirements() {
    }

    static List<Item> parse(String jobDescription) {
        List<Item> items = new ArrayList<>();
        Section section = Section.REQUIRED;
        for (String raw : (jobDescription == null ? "" : jobDescription).split("\\R")) {
            String line = SkillDictionary.normalize(raw).replaceFirst("^(?:[#>*\u2022-]+|\\d+[.)])\\s*", "")
                    .replace("**", "");
            Section heading = heading(line.replaceAll("\\s*:$", ""));
            if (heading != null) {
                section = heading;
                continue;
            }
            Section lineSection = section;
            int colon = line.indexOf(':');
            Section inline = colon > 0 ? heading(line.substring(0, colon).trim()) : null;
            if (inline != null) {
                lineSection = inline; // "Preferred: Docker" applies to this line only
                line = line.substring(colon + 1).trim();
            }
            if (lineSection == Section.IGNORED) {
                continue;
            }
            for (String sentence : line.split("(?<=[.;])\\s+")) {
                boolean required = lineSection == Section.REQUIRED && !NICE_INLINE.matcher(sentence).find();
                addItems(sentence, required, items);
            }
        }
        return merge(items);
    }

    private static Section heading(String text) {
        if (NICE_HEADING.matcher(text).matches()) return Section.NICE;
        if (REQUIRED_HEADING.matcher(text).matches()) return Section.REQUIRED;
        if (IGNORED_HEADING.matcher(text).matches()) return Section.IGNORED;
        return null;
    }

    private static void addItems(String sentence, boolean required, List<Item> items) {
        List<Mention> mentions = SkillDictionary.mentions(sentence);
        int n = mentions.size();
        boolean[] joinsNext = new boolean[n];
        // Backwards, so that in "A, B or C" the comma joins because an "or" follows it. A slash joins only its pair.
        boolean[] orFollows = new boolean[n];
        for (int i = n - 1; i >= 0; i--) {
            Mention current = mentions.get(i);
            if (i == n - 1 || mentions.get(i + 1).start() < current.end()) {
                continue;
            }
            String between = sentence.substring(current.end(), mentions.get(i + 1).start());
            boolean listContinues = orFollows[i + 1]
                    || OR_SIMILAR.matcher(sentence.substring(mentions.get(i + 1).end())).matches();
            orFollows[i] = OR.matcher(between).matches() || (COMMA.matcher(between).matches() && listContinues);
            joinsNext[i] = orFollows[i] || SLASH.matcher(between).matches();
        }
        Set<String> group = new LinkedHashSet<>();
        for (int i = 0; i < n; i++) {
            group.add(mentions.get(i).skill());
            if (!joinsNext[i]) {
                if (OTHER_CLOUD.matcher(sentence.substring(mentions.get(i).end())).matches()) {
                    group.addAll(List.of("aws", "azure", "gcp"));
                }
                items.add(item(group, required));
                group = new LinkedHashSet<>();
            }
        }
    }

    private static Item item(Set<String> skills, boolean required) {
        Set<String> alternatives = new LinkedHashSet<>(skills);
        // "Core Java" and "Java" are one requirement.
        boolean core = alternatives.remove("core java");
        if (core) alternatives.add("java");
        String label = String.join(" or ", alternatives);
        return new Item(alternatives, required, core && alternatives.size() == 1 ? "core java" : label);
    }

    /** One entry per requirement; an alternative group absorbs separate mentions of its members. */
    private static List<Item> merge(List<Item> items) {
        List<Item> unique = new ArrayList<>();
        for (Item next : items) {
            int same = -1;
            for (int i = 0; i < unique.size(); i++) {
                if (unique.get(i).alternatives().equals(next.alternatives())) same = i;
            }
            if (same < 0) {
                unique.add(next);
                continue;
            }
            Item old = unique.get(same);
            String label = next.label().equals("core java") ? next.label() : old.label();
            unique.set(same, new Item(old.alternatives(), old.required() || next.required(), label));
        }
        return unique.stream().filter(single -> single.alternatives().size() > 1
                || unique.stream().noneMatch(group -> group.alternatives().size() > 1
                        && group.alternatives().containsAll(single.alternatives())
                        && (group.required() || !single.required())))
                .toList();
    }
}
