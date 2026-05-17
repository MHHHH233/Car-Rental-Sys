package com.bouzicars.controller;

import com.bouzicars.dao.VoitureDao;
import com.bouzicars.dao.impl.VoitureDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Voiture;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@WebServlet(name = "AdminCarController", urlPatterns = {"/api/admin/cars", "/api/admin/cars/*"})
public class AdminCarController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminCarController.class);
    private VoitureDao voitureDao;

    @Override
    public void init() {
        this.voitureDao = new VoitureDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            // Admin can see ALL cars, not just available ones
            List<Voiture> allCars = voitureDao.findAll();
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                ApiResponse.success("All cars fetched successfully", allCars));
        } catch (Exception e) {
            logger.error("Internal error fetching all cars for admin", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String requestBody = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Voiture newVoiture = JsonUtil.fromJson(requestBody, Voiture.class);
            
            Voiture savedVoiture = voitureDao.save(newVoiture);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED, 
                ApiResponse.success("Car created successfully", savedVoiture));
        } catch (Exception e) {
            logger.error("Error creating car", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Bad Request", List.of(e.getMessage())));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            String requestBody = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Voiture updatedVoiture = JsonUtil.fromJson(requestBody, Voiture.class);
            
            // Fetch existing to preserve fields like image_path
            var existingOptional = voitureDao.findById(id);
            if (existingOptional.isEmpty()) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                    ApiErrorResponse.error("Not Found", List.of("Car not found to update.")));
                return;
            }
            
            Voiture existing = existingOptional.get();
            // Update only the fields that come from the frontend edit form
            if (updatedVoiture.getNom() != null) existing.setNom(updatedVoiture.getNom());
            if (updatedVoiture.getBrand() != null) existing.setBrand(updatedVoiture.getBrand());
            if (updatedVoiture.getMatricule() != null) existing.setMatricule(updatedVoiture.getMatricule());
            if (updatedVoiture.getCapacite() > 0) existing.setCapacite(updatedVoiture.getCapacite());
            if (updatedVoiture.getPrixActuel() != null) existing.setPrixActuel(updatedVoiture.getPrixActuel());
            if (updatedVoiture.getGearbox() != null) existing.setGearbox(updatedVoiture.getGearbox());
            if (updatedVoiture.getFuelType() != null) existing.setFuelType(updatedVoiture.getFuelType());
            existing.setAirbag(updatedVoiture.isAirbag());
            existing.setBluetooth(updatedVoiture.isBluetooth());
            existing.setClimatisation(updatedVoiture.isClimatisation());
            if (updatedVoiture.getDescription() != null) existing.setDescription(updatedVoiture.getDescription());
            
            // Ensure ID remains the same
            existing.setId(id);

            boolean success = voitureDao.update(existing);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Car updated successfully", existing));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                    ApiErrorResponse.error("Internal Error", List.of("Failed to update car.")));
            }
        } catch (Exception e) {
            logger.error("Error updating car", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Bad Request", List.of(e.getMessage())));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            boolean success = voitureDao.delete(id);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Car deleted successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                    ApiErrorResponse.error("Not Found", List.of("Car not found to delete.")));
            }
        } catch (Exception e) {
            logger.error("Error deleting car", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Bad Request", List.of(e.getMessage())));
        }
    }
}
