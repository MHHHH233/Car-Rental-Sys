package com.bouzicars.controller;

import com.bouzicars.dao.VoitureDao;
import com.bouzicars.dao.impl.VoitureDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Voiture;
import com.bouzicars.entity.Reservation;
import com.bouzicars.dao.ReservationDao;
import com.bouzicars.dao.impl.ReservationDaoImpl;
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

@WebServlet(name = "CarController", urlPatterns = {"/api/cars", "/api/cars/*"})
public class CarController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(CarController.class);
    private VoitureDao voitureDao;
    private ReservationDao reservationDao;

    @Override
    public void init() {
        this.voitureDao = new VoitureDaoImpl();
        this.reservationDao = new ReservationDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();

        try {
            if (pathInfo == null || pathInfo.equals("/")) {
                // Fetch all available cars
                List<Voiture> availableCars = voitureDao.findAvailable();
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Available cars fetched successfully", availableCars));
            } else {
                // Check if it's requesting reservations
                if (pathInfo.endsWith("/reservations")) {
                    try {
                        int id = Integer.parseInt(pathInfo.split("/")[1]);
                        List<Reservation> reservations = reservationDao.findByVoitureId(id);
                        JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                            ApiResponse.success("Reservations fetched successfully", reservations));
                    } catch (NumberFormatException e) {
                        JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                            ApiErrorResponse.error("Bad Request", List.of("Invalid car ID format.")));
                    }
                } else {
                    // Fetch car by ID
                    try {
                        int id = Integer.parseInt(pathInfo.substring(1));
                        Optional<Voiture> voiture = voitureDao.findById(id);
                        
                        if (voiture.isPresent()) {
                            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                                ApiResponse.success("Car fetched successfully", voiture.get()));
                        } else {
                            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                                ApiErrorResponse.error("Not Found", List.of("Car with ID " + id + " not found.")));
                        }
                    } catch (NumberFormatException e) {
                        JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                            ApiErrorResponse.error("Bad Request", List.of("Invalid car ID format.")));
                    }
                }
            }
        } catch (Exception e) {
            logger.error("Internal error fetching cars", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
