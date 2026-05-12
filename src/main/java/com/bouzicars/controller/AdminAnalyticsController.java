package com.bouzicars.controller;

import com.bouzicars.config.DatabaseConfig;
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
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet(name = "AdminAnalyticsController", urlPatterns = {"/api/admin/statistics"})
public class AdminAnalyticsController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminAnalyticsController.class);

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            Map<String, Object> stats = new HashMap<>();

            // 1. Total Revenue
            String revenueSql = "SELECT SUM(total_price) as total_revenue FROM reservation WHERE order_status = 'COMPLETED'";
            // 2. Active Reservations
            String activeResSql = "SELECT COUNT(*) as active_count FROM reservation WHERE order_status = 'ACTIVE'";
            // 3. Total Users
            String usersSql = "SELECT COUNT(*) as total_users FROM users WHERE role = 'USER'";
            // 4. Car Availability Rate
            String fleetSql = "SELECT " +
                    "CAST(SUM(CASE WHEN disponible = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100 as availability_rate " +
                    "FROM voiture";

            try (Connection conn = DatabaseConfig.getConnection()) {
                
                try (PreparedStatement stmt = conn.prepareStatement(revenueSql);
                     ResultSet rs = stmt.executeQuery()) {
                    if (rs.next()) stats.put("totalRevenue", rs.getBigDecimal("total_revenue"));
                }

                try (PreparedStatement stmt = conn.prepareStatement(activeResSql);
                     ResultSet rs = stmt.executeQuery()) {
                    if (rs.next()) stats.put("activeReservations", rs.getInt("active_count"));
                }

                try (PreparedStatement stmt = conn.prepareStatement(usersSql);
                     ResultSet rs = stmt.executeQuery()) {
                    if (rs.next()) stats.put("totalUsers", rs.getInt("total_users"));
                }

                try (PreparedStatement stmt = conn.prepareStatement(fleetSql);
                     ResultSet rs = stmt.executeQuery()) {
                    if (rs.next()) stats.put("carAvailabilityRatePercentage", rs.getDouble("availability_rate"));
                }
            }

            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                ApiResponse.success("Statistics fetched successfully", stats));

        } catch (Exception e) {
            logger.error("Error fetching admin statistics", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
