package com.bouzicars.controller;

import com.bouzicars.dao.AgenceDao;
import com.bouzicars.dao.impl.AgenceDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Agence;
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

/**
 * Admin CRUD endpoints for managing rental agencies.
 * POST   /api/admin/agences       -> create agency
 * PUT    /api/admin/agences/{id}  -> update agency
 * DELETE /api/admin/agences/{id}  -> delete agency
 */
@WebServlet(name = "AdminAgenceController", urlPatterns = {"/api/admin/agences", "/api/admin/agences/*"})
public class AdminAgenceController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminAgenceController.class);
    private AgenceDao agenceDao;

    @Override
    public void init() {
        this.agenceDao = new AgenceDaoImpl();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Agence agence = JsonUtil.fromJson(body, Agence.class);

            if (agence.getCity() == null || agence.getAddress() == null) {
                throw new IllegalArgumentException("City and address are required.");
            }

            Agence saved = agenceDao.save(agence);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED,
                ApiResponse.success("Agency created successfully", saved));
        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error creating agence", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) { resp.setStatus(400); return; }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Agence agence = JsonUtil.fromJson(body, Agence.class);
            agence.setId(id);

            boolean success = agenceDao.update(agence);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Agency updated successfully", agence));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("Agency not found.")));
            }
        } catch (Exception e) {
            logger.error("Error updating agence", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of(e.getMessage())));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) { resp.setStatus(400); return; }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            boolean success = agenceDao.delete(id);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Agency deleted successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("Agency not found.")));
            }
        } catch (Exception e) {
            logger.error("Error deleting agence", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
