package com.resumeiq.exception;

/** Thrown when an analysis with the requested id does not exist. Maps to HTTP 404. */
public class AnalysisNotFoundException extends RuntimeException {

    public AnalysisNotFoundException(Long id) {
        super("Analysis with id " + id + " was not found");
    }
}
