package com.bouzicars.controller;

import com.bouzicars.dao.ReservationDao;
import com.bouzicars.dao.impl.ReservationDaoImpl;
import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Reservation;
import com.bouzicars.service.EmailService;
import com.bouzicars.service.ReservationService;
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

@WebServlet(name = "ReservationController", urlPatterns = {"/api/reservations", "/api/reservations/*"})
public class ReservationController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(ReservationController.class);
    private ReservationService reservationService;
    private ReservationDao reservationDao;
    private EmailService emailService;
    private UserDao userDao;

    @Override
    public void init() {
        this.reservationService = new ReservationService();
        this.reservationDao = new ReservationDaoImpl();
        this.emailService = new EmailService();
        this.userDao = new UserDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        String pathInfo = req.getPathInfo();

        try {
            if (pathInfo == null || pathInfo.equals("/")) {
                // Fetch reservations for the logged-in user
                List<Reservation> userReservations = reservationDao.findByUserId(userId);
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("User reservations fetched successfully", userReservations));
            } else {
                // Fetch specific reservation
                int id = Integer.parseInt(pathInfo.substring(1));
                Optional<Reservation> reservation = reservationDao.findById(id);
                
                if (reservation.isPresent() && reservation.get().getUserId() == userId) {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                        ApiResponse.success("Reservation fetched successfully", reservation.get()));
                } else {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                        ApiErrorResponse.error("Not Found", List.of("Reservation not found or unauthorized.")));
                }
            }
        } catch (NumberFormatException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Bad Request", List.of("Invalid reservation ID format.")));
        } catch (Exception e) {
            logger.error("Error fetching reservations", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        try {
            String requestBody = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Reservation request = JsonUtil.fromJson(requestBody, Reservation.class);
            request.setUserId(userId); // Ensure user can only create for themselves

            Reservation created = reservationService.createReservation(request);

            // Fire confirmation email asynchronously
            userDao.findById(userId).ifPresent(user -> {
                String dates = created.getDateDebut() + " → " + created.getDateFin();
                emailService.sendReservationConfirmation(user.getEmail(), user.getFullname(), 
                    "Car #" + created.getVoitureId(), dates);
            });

            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED, 
                ApiResponse.success("Reservation created successfully", created));
        } catch (IllegalArgumentException e) {
            logger.warn("Validation error creating reservation", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error creating reservation", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) { resp.setStatus(401); return; }

        String pathInfo = req.getPathInfo(); // /{id}/cancel
        if (pathInfo == null || !pathInfo.endsWith("/cancel")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.split("/")[1]);
            Reservation reservation = reservationDao.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Reservation not found."));

            // Security: users can only cancel their own reservations
            if (reservation.getUserId() != userId) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_FORBIDDEN,
                    ApiErrorResponse.error("Forbidden", List.of("You cannot cancel another user's reservation.")));
                return;
            }

            // Business rule: can only cancel PENDING or CONFIRMED reservations
            String status = reservation.getOrderStatus();
            if (!("PENDING".equals(status) || "CONFIRMED".equals(status))) {
                throw new IllegalArgumentException("Only PENDING or CONFIRMED reservations can be cancelled.");
            }

            reservationDao.updateStatus(id, "CANCELLED");
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                ApiResponse.success("Reservation cancelled successfully", null));

        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error cancelling reservation", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
