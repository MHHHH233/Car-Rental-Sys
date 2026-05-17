package com.bouzicars.filter;

import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.security.JwtUtil;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.*;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;

@WebFilter("/api/*")
public class JwtAuthenticationFilter implements Filter {

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
            
        HttpServletRequest request = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;
        String path = request.getRequestURI();

        // 1. Bypass public endpoints
        if (isPublicEndpoint(path)) {
            chain.doFilter(req, res);
            return;
        }

        // 2. Extract Authorization Header
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            logger.warn("Missing or invalid Authorization header for path: {}", path);
            sendUnauthorizedError(response, "Missing or invalid Authorization token");
            return;
        }

        // 3. Validate Token
        String token = authHeader.substring(7);
        if (!JwtUtil.validateToken(token)) {
            logger.warn("Expired or invalid JWT token for path: {}", path);
            sendUnauthorizedError(response, "Expired or invalid token");
            return;
        }

        // 4. Extract role and validate admin endpoints
        String role = JwtUtil.extractRole(token);
        if (path.contains("/api/admin/") && !"ADMIN".equals(role)) {
            logger.warn("Unauthorized access attempt to admin endpoint by role: {}", role);
            sendForbiddenError(response, "Requires Administrator privileges");
            return;
        }

        // 5. Attach user info to request context for downstream controllers
        request.setAttribute("userId", JwtUtil.extractUserId(token));
        request.setAttribute("userEmail", JwtUtil.extractEmail(token));
        request.setAttribute("userRole", role);

        chain.doFilter(req, res);
    }

    private boolean isPublicEndpoint(String path) {
        return path.endsWith("/api/login")
               || path.endsWith("/api/register")
               || path.matches(".*/api/cars(/\\d+)?(/reservations)?$")
               || path.endsWith("/api/agences")
               || path.endsWith("/api/contact")
               || path.endsWith("/api/social-media")
               || path.matches(".*/api/reviews(/\\d+)?$")
               || path.contains("/api/uploads/"); // Serve uploaded files (car images, docs) publicly
    }

    private void sendUnauthorizedError(HttpServletResponse response, String message) throws IOException {
        ApiErrorResponse error = ApiErrorResponse.error("Unauthorized", List.of(message));
        JsonUtil.sendJsonResponse(response, HttpServletResponse.SC_UNAUTHORIZED, error);
    }

    private void sendForbiddenError(HttpServletResponse response, String message) throws IOException {
        ApiErrorResponse error = ApiErrorResponse.error("Forbidden", List.of(message));
        JsonUtil.sendJsonResponse(response, HttpServletResponse.SC_FORBIDDEN, error);
    }
}
