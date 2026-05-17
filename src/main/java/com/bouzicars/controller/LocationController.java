package com.bouzicars.controller;

import com.bouzicars.dao.LocationDao;
import com.bouzicars.dao.impl.LocationDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Location;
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

@WebServlet(name = "LocationController", urlPatterns = {"/api/locations", "/api/locations/*", "/api/admin/locations", "/api/admin/locations/*"})
public class LocationController extends HttpServlet {
    private static final Logger logger = LoggerFactory.getLogger(LocationController.class);
    private LocationDao locationDao;

    @Override
    public void init() {
        this.locationDao = new LocationDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String pathInfo = req.getPathInfo();
            if (pathInfo != null && pathInfo.length() > 1) {
                int resId = Integer.parseInt(pathInfo.substring(1));
                List<Location> locs = locationDao.findByReservationId(resId);
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Locations fetched", locs));
            } else {
                List<Location> locs = locationDao.findAll();
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("All Locations fetched", locs));
            }
        } catch (Exception e) {
            logger.error("Error fetching locations", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Location loc = JsonUtil.fromJson(body, Location.class);
            Location saved = locationDao.save(loc);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED, 
                ApiResponse.success("Location saved", saved));
        } catch (Exception e) {
            logger.error("Error saving location", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
    
    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String pathInfo = req.getPathInfo();
            if (pathInfo != null && pathInfo.length() > 1) {
                int id = Integer.parseInt(pathInfo.substring(1));
                boolean success = locationDao.delete(id);
                if (success) {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                        ApiResponse.success("Location deleted", null));
                } else {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                        ApiErrorResponse.error("Not Found", List.of("Location not found.")));
                }
            } else {
                resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            }
        } catch (Exception e) {
            logger.error("Error deleting location", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
