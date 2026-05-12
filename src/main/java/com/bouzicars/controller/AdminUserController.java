package com.bouzicars.controller;

import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.mapper.UserMapper;
import com.bouzicars.util.JsonUtil;
import com.bouzicars.util.PaginationUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Admin-only user management endpoints.
 * GET    /api/admin/users              -> list all users (paginated)
 * PUT    /api/admin/users/{id}/verify  -> verify or unverify a user
 * DELETE /api/admin/users/{id}         -> delete a user
 */
@WebServlet(name = "AdminUserController", urlPatterns = {"/api/admin/users", "/api/admin/users/*"})
public class AdminUserController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminUserController.class);
    private UserDao userDao;

    @Override
    public void init() {
        this.userDao = new UserDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            // Paginate the user list to avoid large payloads
            PaginationUtil pagination = PaginationUtil.fromParams(
                req.getParameter("page"),
                req.getParameter("size")
            );

            // Map all users to safe DTOs (no passwords exposed)
            var users = userDao.findAll().stream()
                .skip(pagination.getOffset())
                .limit(pagination.getLimit())
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());

            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                ApiResponse.success("Users fetched successfully", users));
        } catch (Exception e) {
            logger.error("Error fetching users", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo(); // /{id}/verify
        if (pathInfo == null || !pathInfo.endsWith("/verify")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.split("/")[1]);

            // Read the desired status from the request body
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            var bodyMap = JsonUtil.fromJson(body, java.util.Map.class);
            Boolean verified = (Boolean) bodyMap.get("verified");

            if (verified == null) {
                throw new IllegalArgumentException("Field 'verified' (true/false) is required.");
            }

            boolean success = userDao.updateVerificationStatus(id, verified);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("User verification status updated to: " + verified, null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("User with ID " + id + " not found.")));
            }
        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error updating user verification", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo(); // /{id}
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            boolean success = userDao.delete(id);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("User deleted successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("User with ID " + id + " not found.")));
            }
        } catch (NumberFormatException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("Invalid user ID.")));
        } catch (Exception e) {
            logger.error("Error deleting user", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
