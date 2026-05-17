package com.bouzicars.controller;

import com.bouzicars.dao.ReviewDao;
import com.bouzicars.dao.impl.ReviewDaoImpl;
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
import java.util.stream.Collectors;

@WebServlet(name = "AdminReviewController", urlPatterns = {"/api/admin/reviews/*"})
public class AdminReviewController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminReviewController.class);
    private ReviewDao reviewDao;

    @Override
    public void init() {
        this.reviewDao = new ReviewDaoImpl();
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        // URL should be: /api/admin/reviews/{id}/show
        if (pathInfo == null || !pathInfo.endsWith("/show")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.split("/")[1]);
            
            String requestBody = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Map<String, Boolean> bodyMap = JsonUtil.fromJson(requestBody, Map.class);
            Boolean shows = bodyMap.get("shows");

            if (shows == null) {
                throw new IllegalArgumentException("Field 'shows' is required (true/false).");
            }

            boolean success = reviewDao.updateVisibility(id, shows);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Review visibility updated successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                    ApiErrorResponse.error("Not Found", List.of("Review not found.")));
            }
        } catch (Exception e) {
            logger.error("Error updating review visibility", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of(e.getMessage())));
        }
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            List<com.bouzicars.entity.Review> reviews = reviewDao.findAll();
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                ApiResponse.success("All reviews fetched successfully", reviews));
        } catch (Exception e) {
            logger.error("Error fetching all reviews", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of(e.getMessage())));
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
            // ReviewDao needs a delete method, let's assume it exists or I will add it
            boolean success = false; // we will update reviewDao.delete(id)
            if (reviewDao instanceof com.bouzicars.dao.impl.ReviewDaoImpl) {
                 success = ((com.bouzicars.dao.impl.ReviewDaoImpl)reviewDao).delete(id);
            }
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                    ApiResponse.success("Review deleted successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND, 
                    ApiErrorResponse.error("Not Found", List.of("Review not found.")));
            }
        } catch (NumberFormatException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Bad Request", List.of("Invalid Review ID format.")));
        } catch (Exception e) {
            logger.error("Error deleting review", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of(e.getMessage())));
        }
    }
}
