package com.resumeiq.dto;

import java.util.List;

/** Explains a score: every requirement, the resume line that shows it, and the points per part. */
public record ScoreBreakdown(List<Requirement> requirements, List<Part> parts, double overExperiencePenalty) {

    public record Requirement(String label, boolean required, boolean matched, String evidence,
                              double points, double maxPoints) {
    }

    public record Part(String name, double points, double maxPoints) {
    }
}