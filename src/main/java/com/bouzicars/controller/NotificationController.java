package com.bouzicars.controller;

import com.bouzicars.dao.NotificationDao;
import com.bouzicars.dao.impl.NotificationDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Handles user notification retrieval and read-status management.
 * GET  /api/notifications         -> fetch all notifications for current user
 * PUT  /api/notifications/read    -> mark ALL as read
 * PUT  /api/notifications/{id}    -> mark single notification as read
 */
@WebServlet(name = "NotificationController", urlPatterns = {"/api/notifications", "/api/notifications/*"})
public class NotificationController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(NotificationController.class);
    private NotificationDao notificationDao;

    @Override
    public void init() {
        this.notificationDao = new NotificationDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) { resp.setStatus(401); return; }

        try {
            var notifications = notificationDao.findByUserId(userId);
            int unread = notificationDao.countUnread(userId);

            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                ApiResponse.success("Notifications fetched", Map.of(
                    "unreadCount", unread,
                    "notifications", notifications
                )));
        } catch (Exception e) {
            logger.error("Error fetching notifications", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) { resp.setStatus(401); return; }

        String pathInfo = req.getPathInfo(); // null, "/" or "/{id}" or "/read"

        try {
            if (pathInfo == null || pathInfo.equals("/") || pathInfo.equals("/read")) {
                // Mark ALL as read
                notificationDao.markAllAsRead(userId);
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("All notifications marked as read", null));
            } else {
                // Mark single as read
                int id = Integer.parseInt(pathInfo.substring(1));
                boolean success = notificationDao.markAsRead(id);
                if (success) {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                        ApiResponse.success("Notification marked as read", null));
                } else {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                        ApiErrorResponse.error("Not Found", List.of("Notification not found.")));
                }
            }
        } catch (NumberFormatException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("Invalid notification ID.")));
        } catch (Exception e) {
            logger.error("Error updating notification", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
