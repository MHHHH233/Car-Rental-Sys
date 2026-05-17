package com.bouzicars.controller;

import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.dto.UserDTO;
import com.bouzicars.entity.User;
import com.bouzicars.mapper.UserMapper;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Handles the authenticated user's own profile.
 * GET /api/profile  -> view own profile
 * PUT /api/profile  -> update own profile (name, phone)
 */
@WebServlet("/api/profile")
public class UserProfileController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(UserProfileController.class);
    private UserDao userDao;

    @Override
    public void init() {
        this.userDao = new UserDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) { resp.setStatus(401); return; }

        try {
            Optional<User> user = userDao.findById(userId);
            if (user.isPresent()) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Profile fetched", UserMapper.toDTO(user.get())));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("User not found.")));
            }
        } catch (Exception e) {
            logger.error("Error fetching profile", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) { resp.setStatus(401); return; }

        try {
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            UserDTO incoming = JsonUtil.fromJson(body, UserDTO.class);

            String fullname = (incoming.getFullname() != null && !incoming.getFullname().trim().isEmpty())
                    ? incoming.getFullname().trim() : null;
            String phone = incoming.getPhone() != null ? incoming.getPhone().trim() : null;

            if (fullname == null) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                    ApiErrorResponse.error("Validation Failed", List.of("fullname is required.")));
                return;
            }

            // Use the targeted update (name + phone only) — independent of avatar_path column
            boolean updated = userDao.updateProfile(userId, fullname, phone);
            if (updated) {
                // Return the refreshed user so the frontend can sync from the DB
                Optional<User> refreshed = userDao.findById(userId);
                Object dto = refreshed.map(UserMapper::toDTO).orElse(null);
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Profile updated successfully", dto));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    ApiErrorResponse.error("Update Failed", List.of("Could not update profile.")));
            }
        } catch (Exception e) {
            logger.error("Error updating profile", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) { resp.setStatus(401); return; }

        try {
            boolean success = userDao.delete(userId);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Account deleted successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("User not found.")));
            }
        } catch (Exception e) {
            logger.error("Error deleting profile", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
