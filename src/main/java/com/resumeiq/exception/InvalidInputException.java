package com.resumeiq.exception;

/** Thrown when user-supplied input (file, job description, parameters) is invalid. Maps to HTTP 400. */
public class InvalidInputException extends RuntimeException {

    public InvalidInputException(String message) {
        super(message);
    }
}
