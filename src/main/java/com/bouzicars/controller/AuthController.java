package com.bouzicars.controller;

import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.dto.LoginRequest;
import com.bouzicars.dto.RegisterRequest;
import com.bouzicars.entity.User;
import com.bouzicars.exception.ConflictException;
import com.bouzicars.mapper.UserMapper;
import com.bouzicars.service.AuthService;
import com.bouzicars.service.impl.AuthServiceImpl;
import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.util.JsonUtil;
import com.bouzicars.validator.UserValidator;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@WebServlet(name = "AuthController", urlPatterns = {"/api/register", "/api/login"})
public class AuthController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    private AuthService authService;
    private UserDao userDao;

    @Override
    public void init() {
        this.authService = new AuthServiceImpl();
        this.userDao = new UserDaoImpl();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getRequestURI();
        
        try {
            String requestBody = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            
            if (path.endsWith("/api/register")) {
                handleRegister(requestBody, resp);
            } else if (path.endsWith("/api/login")) {
                handleLogin(requestBody, resp);
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (IllegalArgumentException e) {
            logger.warn("Validation error during auth: {}", e.getMessage());
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Validation failed", List.of(e.getMessage())));
        } catch (ConflictException e) {
            logger.warn("Conflict during auth: {}", e.getMessage());
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CONFLICT,
                ApiErrorResponse.error("Conflict", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Internal error during auth", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    private void handleRegister(String requestBody, HttpServletResponse resp) throws IOException {
        RegisterRequest request = JsonUtil.fromJson(requestBody, RegisterRequest.class);

        // Run all validation rules (email format, password length, etc.)
        UserValidator.validateRegistration(request);

        User newUser = authService.register(request);

        // Use the mapper to ensure password hash is never serialized
        JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED,
            ApiResponse.success("Registration successful", UserMapper.toDTO(newUser)));
    }

    private void handleLogin(String requestBody, HttpServletResponse resp) throws IOException {
        LoginRequest request = JsonUtil.fromJson(requestBody, LoginRequest.class);
        
        if (request.getEmail() == null || request.getPassword() == null) {
            throw new IllegalArgumentException("Email and password are required.");
        }

        String token = authService.login(request);
        
        java.util.Optional<User> userOpt = userDao.findByEmail(request.getEmail());
        Object userDto = userOpt.map(UserMapper::toDTO).orElse(null);

        JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
            ApiResponse.success("Login successful", Map.of("token", token, "user", userDto)));
    }
}
