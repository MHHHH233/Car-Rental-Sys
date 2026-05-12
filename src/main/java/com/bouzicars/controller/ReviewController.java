package com.bouzicars.controller;

import com.bouzicars.dao.ReviewDao;
import com.bouzicars.dao.impl.ReviewDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Review;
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

@WebServlet(name = "ReviewController", urlPatterns = {"/api/reviews"})
public class ReviewController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(ReviewController.class);
    private ReviewDao reviewDao;

    @Override
    public void init() {
        this.reviewDao = new ReviewDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            // Public endpoint: only fetch visible reviews
            List<Review> reviews = reviewDao.findVisibleReviews();
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                ApiResponse.success("Reviews fetched successfully", reviews));
        } catch (Exception e) {
            logger.error("Error fetching reviews", e);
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
            Review review = JsonUtil.fromJson(requestBody, Review.class);
            
            review.setUserId(userId);
            review.setShows(false); // Requires admin approval by default

            if (review.getRating() < 1 || review.getRating() > 5) {
                throw new IllegalArgumentException("Rating must be between 1 and 5");
            }

            Review savedReview = reviewDao.save(review);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED, 
                ApiResponse.success("Review submitted and pending approval", savedReview));
        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error saving review", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
