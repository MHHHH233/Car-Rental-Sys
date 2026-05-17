package com.bouzicars.controller;

import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.User;
import com.bouzicars.mapper.UserMapper;
import com.bouzicars.service.FileStorageService;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Part;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * Handles profile picture uploads for the authenticated user.
 * POST /api/profile/avatar  -> upload / replace avatar image
 */
@WebServlet("/api/profile/avatar")
@MultipartConfig(
    fileSizeThreshold = 1024 * 1024,      // 1 MB
    maxFileSize      = 1024 * 1024 * 5,  // 5 MB
    maxRequestSize   = 1024 * 1024 * 10  // 10 MB
)
public class ProfileAvatarController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(ProfileAvatarController.class);
    private UserDao userDao;
    private FileStorageService fileStorageService;

    @Override
    public void init() {
        this.userDao            = new UserDaoImpl();
        this.fileStorageService = new FileStorageService();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        try {
            Part avatarPart = req.getPart("avatar");
            if (avatarPart == null || avatarPart.getSize() == 0) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                    ApiErrorResponse.error("Bad Request", List.of("No avatar file provided.")));
                return;
            }

            String storedFileName = fileStorageService.storeFile(avatarPart);

            boolean updated = userDao.updateAvatarPath(userId, storedFileName);
            if (!updated) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("User not found.")));
                return;
            }

            Optional<User> user = userDao.findById(userId);
            if (user.isPresent()) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Avatar updated successfully", UserMapper.toDTO(user.get())));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Avatar updated successfully",
                        java.util.Map.of("avatarPath", storedFileName)));
            }

        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error uploading avatar", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    /** CORS pre-flight */
    @Override
    protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
        resp.setStatus(HttpServletResponse.SC_OK);
    }
}
