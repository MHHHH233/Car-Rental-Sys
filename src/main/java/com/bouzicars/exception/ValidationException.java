package com.bouzicars.exception;

/**
 * Thrown when a user submits a request that fails business validation rules.
 */
public class ValidationException extends RuntimeException {
    public ValidationException(String message) {
        super(message);
    }
}
