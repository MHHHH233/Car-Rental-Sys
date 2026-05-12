package com.bouzicars.validator;

import com.bouzicars.dto.RegisterRequest;
import com.bouzicars.exception.ValidationException;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Validates incoming user registration and login requests.
 * Centralizes all input validation logic away from controllers and services.
 */
public class UserValidator {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$");

    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^[+]?[0-9]{8,15}$");

    /**
     * Validates a registration request. Throws ValidationException if invalid.
     */
    public static void validateRegistration(RegisterRequest request) {
        List<String> errors = new ArrayList<>();

        if (request.getFullname() == null || request.getFullname().trim().length() < 3) {
            errors.add("Full name must be at least 3 characters.");
        }

        if (request.getEmail() == null || !EMAIL_PATTERN.matcher(request.getEmail()).matches()) {
            errors.add("A valid email address is required.");
        }

        if (request.getPassword() == null || request.getPassword().length() < 8) {
            errors.add("Password must be at least 8 characters.");
        }

        if (request.getPhone() != null && !request.getPhone().isEmpty() &&
                !PHONE_PATTERN.matcher(request.getPhone()).matches()) {
            errors.add("Phone number format is invalid.");
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(String.join(", ", errors));
        }
    }

    /**
     * Sanitizes a string input to prevent XSS by stripping HTML tags.
     */
    public static String sanitize(String input) {
        if (input == null) return null;
        return input.replaceAll("<[^>]*>", "").trim();
    }
}
