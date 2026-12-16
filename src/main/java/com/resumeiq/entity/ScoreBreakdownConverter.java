package com.resumeiq.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeiq.dto.ScoreBreakdown;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Stores the checklist as JSON. Null on analyses saved before checklist scoring. */
@Converter
public class ScoreBreakdownConverter implements AttributeConverter<ScoreBreakdown, String> {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Override
    public String convertToDatabaseColumn(ScoreBreakdown breakdown) {
        try {
            return breakdown == null ? null : MAPPER.writeValueAsString(breakdown);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not serialise the score breakdown", e);
        }
    }

    @Override
    public ScoreBreakdown convertToEntityAttribute(String json) {
        try {
            return json == null ? null : MAPPER.readValue(json, ScoreBreakdown.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not read the stored score breakdown", e);
        }
    }
}