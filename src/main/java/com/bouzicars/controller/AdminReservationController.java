package com.bouzicars.controller;

import com.bouzicars.dao.ReservationDao;
import com.bouzicars.dao.impl.ReservationDaoImpl;
import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.dao.DocumentDao;
import com.bouzicars.dao.impl.DocumentDaoImpl;
import com.bouzicars.entity.Reservation;
import com.bouzicars.entity.User;
import com.bouzicars.entity.Document;
import com.bouzicars.service.EmailService;
import com.bouzicars.service.LoyaltyService;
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
import java.util.stream.Collectors;

@WebServlet(name = "AdminReservationController", urlPatterns = {"/api/admin/reservations", "/api/admin/reservations/*"})
public class AdminReservationController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminReservationController.class);
    private ReservationDao reservationDao;
    private LoyaltyService loyaltyService;
    private EmailService emailService;
    private UserDao userDao;
    private DocumentDao documentDao;

    @Override
    public void init() {
        this.reservationDao = new ReservationDaoImpl();
        this.loyaltyService = new LoyaltyService();
        this.emailService = new EmailService();
        this.userDao = new UserDaoImpl();
        this.documentDao = new DocumentDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        try {
            if (pathInfo == null || pathInfo.equals("/")) {
                // Admin fetches all reservations
                List<Reservation> allReservations = reservationDao.findAll();
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("All reservations fetched successfully", allReservations));
            } else if (pathInfo.matches("^/\\d+/documents$")) {
                int id = Integer.parseInt(pathInfo.split("/")[1]);
                List<Document> docs = documentDao.findByReservationId(id);
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Documents fetched successfully", docs));
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (Exception e) {
            logger.error("Error fetching all reservations", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        // Expecting URL: /api/admin/reservations/{id}/status
        if (pathInfo == null || !pathInfo.endsWith("/status")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.split("/")[1]);
            
            String requestBody = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Map<String, String> bodyMap = JsonUtil.fromJson(requestBody, Map.class);
            String newStatus = bodyMap.get("status");

            if (newStatus == null || newStatus.trim().isEmpty()) {
                throw new IllegalArgumentException("Status is required");
            }

            boolean success = reservationDao.updateStatus(id, newStatus);
            if (success) {
                // Fire loyalty points + email when admin marks a reservation COMPLETED
                if ("COMPLETED".equalsIgnoreCase(newStatus)) {
                    reservationDao.findById(id).ifPresent(reservation -> {
                        loyaltyService.awardPointsForReservation(reservation.getUserId(), reservation.getTotalPrice());
                        userDao.findById(reservation.getUserId()).ifPresent(user -> {
                            emailService.sendReservationStatusUpdate(user.getEmail(), user.getFullname(), "COMPLETED");
                        });
                    });
                }
                // Send status update email for other changes (CONFIRMED, CANCELLED)
                if ("CONFIRMED".equalsIgnoreCase(newStatus) || "CANCELLED".equalsIgnoreCase(newStatus)) {
                    reservationDao.findById(id).ifPresent(reservation -> {
                        userDao.findById(reservation.getUserId()).ifPresent(user -> {
                            emailService.sendReservationStatusUpdate(user.getEmail(), user.getFullname(), newStatus);
                        });
                    });
                }

                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Reservation status updated to: " + newStatus, null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                    ApiErrorResponse.error("Not Found", List.of("Reservation not found.")));
            }
        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error updating reservation status", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
