package com.bouzicars.dto;

import java.time.LocalDateTime;
import java.util.List;

public class ApiErrorResponse {
    private boolean success;
    private String message;
    private List<String> errors;
    private String timestamp;

    public ApiErrorResponse(String message, List<String> errors) {
        this.success = false;
        this.message = message;
        this.errors = errors;
        this.timestamp = LocalDateTime.now().toString();
    }

    public static ApiErrorResponse error(String message, List<String> errors) {
        return new ApiErrorResponse(message, errors);
    }

    // Getters and Setters
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public List<String> getErrors() { return errors; }
    public void setErrors(List<String> errors) { this.errors = errors; }
    
    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}
