package com.bouzicars.controller;

import com.bouzicars.dao.LoyaltyDao;
import com.bouzicars.dao.impl.LoyaltyDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.LoyaltyTransaction;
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

@WebServlet(name = "LoyaltyController", urlPatterns = {"/api/loyalty/points"})
public class LoyaltyController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(LoyaltyController.class);
    private LoyaltyDao loyaltyDao;

    @Override
    public void init() {
        this.loyaltyDao = new LoyaltyDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer userId = (Integer) req.getAttribute("userId");
        if (userId == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        try {
            int totalPoints = loyaltyDao.getTotalPoints(userId);
            List<LoyaltyTransaction> history = loyaltyDao.findByUserId(userId);
            
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                ApiResponse.success("Loyalty points fetched successfully", 
                    Map.of("totalPoints", totalPoints, "history", history)));
        } catch (Exception e) {
            logger.error("Error fetching loyalty points", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
