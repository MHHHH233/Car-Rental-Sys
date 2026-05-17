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
            String revenueSql = "SELECT SUM(total_price) as total_revenue FROM reservation WHERE order_status IN ('COMPLETED', 'CONFIRMED')";
            // 2. Active Reservations
            String activeResSql = "SELECT COUNT(*) as active_count FROM reservation WHERE order_status = 'CONFIRMED'";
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

                // 5. Monthly Chart Data
                String monthlySql = "SELECT DATENAME(month, date_debut) AS month_name, MONTH(date_debut) AS month_number, " +
                        "SUM(total_price) AS revenue, COUNT(*) AS reservations " +
                        "FROM reservation " +
                        "WHERE order_status IN ('COMPLETED', 'CONFIRMED') AND YEAR(date_debut) = YEAR(GETDATE()) " +
                        "GROUP BY DATENAME(month, date_debut), MONTH(date_debut) " +
                        "ORDER BY month_number";
                List<Map<String, Object>> chartData = new java.util.ArrayList<>();
                try (PreparedStatement stmt = conn.prepareStatement(monthlySql);
                     ResultSet rs = stmt.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> monthData = new HashMap<>();
                        monthData.put("name", rs.getString("month_name").substring(0, 3));
                        monthData.put("revenue", rs.getBigDecimal("revenue"));
                        monthData.put("reservations", rs.getInt("reservations"));
                        chartData.add(monthData);
                    }
                }
                stats.put("chartData", chartData);

                // 6. Category Data
                String categorySql = "SELECT v.brand AS name, SUM(r.total_price) AS value " +
                        "FROM reservation r " +
                        "JOIN voiture v ON r.voiture_id = v.id " +
                        "WHERE r.order_status IN ('COMPLETED', 'CONFIRMED') " +
                        "GROUP BY v.brand";
                List<Map<String, Object>> categoryData = new java.util.ArrayList<>();
                try (PreparedStatement stmt = conn.prepareStatement(categorySql);
                     ResultSet rs = stmt.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> catData = new HashMap<>();
                        catData.put("name", rs.getString("name"));
                        catData.put("value", rs.getBigDecimal("value"));
                        categoryData.add(catData);
                    }
                }
                stats.put("categoryData", categoryData);

                // 7. Top Cars Data
                String topCarsSql = "SELECT TOP 5 v.id, v.nom, v.brand, " +
                        "SUM(r.total_price) AS revenue, COUNT(r.id) AS reservations " +
                        "FROM reservation r " +
                        "JOIN voiture v ON r.voiture_id = v.id " +
                        "WHERE r.order_status IN ('COMPLETED', 'CONFIRMED') " +
                        "GROUP BY v.id, v.nom, v.brand " +
                        "ORDER BY revenue DESC";
                List<Map<String, Object>> topCars = new java.util.ArrayList<>();
                try (PreparedStatement stmt = conn.prepareStatement(topCarsSql);
                     ResultSet rs = stmt.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> carData = new HashMap<>();
                        carData.put("id", rs.getInt("id"));
                        carData.put("name", rs.getString("nom"));
                        carData.put("category", rs.getString("brand"));
                        carData.put("revenue", rs.getBigDecimal("revenue"));
                        carData.put("reservations", rs.getInt("reservations"));
                        carData.put("occupancy", Math.min(100, rs.getInt("reservations") * 5)); // simulated logic based on frequency
                        carData.put("trend", "+5%"); // default trend indicator
                        topCars.add(carData);
                    }
                }
                stats.put("topCars", topCars);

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
