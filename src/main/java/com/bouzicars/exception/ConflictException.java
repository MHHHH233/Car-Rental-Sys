package com.bouzicars.exception;

/**
 * Thrown when an attempt is made to create a resource that conflicts with an existing one.
 * Example: duplicate email on registration, double-booking a car.
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
