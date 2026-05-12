package com.bouzicars.exception;

/**
 * Thrown when an unauthenticated or unauthorized user tries to access a protected resource.
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
