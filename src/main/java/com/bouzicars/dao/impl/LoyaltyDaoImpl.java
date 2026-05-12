package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.LoyaltyDao;
import com.bouzicars.entity.LoyaltyTransaction;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class LoyaltyDaoImpl implements LoyaltyDao {

    private static final Logger logger = LoggerFactory.getLogger(LoyaltyDaoImpl.class);

    @Override
    public LoyaltyTransaction save(LoyaltyTransaction t) {
        String sql = "INSERT INTO loyalty_transactions (user_id, points, reason) VALUES (?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setInt(1, t.getUserId());
            stmt.setInt(2, t.getPoints());
            stmt.setString(3, t.getReason());

            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) throw new SQLException("Creating loyalty transaction failed.");

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    t.setId(generatedKeys.getInt(1));
                    return t;
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving loyalty transaction", e);
            throw new RuntimeException("Database error saving loyalty transaction", e);
        }
        return null;
    }

    @Override
    public List<LoyaltyTransaction> findByUserId(int userId) {
        List<LoyaltyTransaction> list = new ArrayList<>();
        String sql = "SELECT * FROM loyalty_transactions WHERE user_id = ? ORDER BY created_at DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, userId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    LoyaltyTransaction t = new LoyaltyTransaction();
                    t.setId(rs.getInt("id"));
                    t.setUserId(rs.getInt("user_id"));
                    t.setPoints(rs.getInt("points"));
                    t.setReason(rs.getString("reason"));
                    
                    Timestamp createdAt = rs.getTimestamp("created_at");
                    if (createdAt != null) t.setCreatedAt(createdAt.toLocalDateTime());
                    list.add(t);
                }
            }
        } catch (SQLException e) {
            logger.error("Error fetching loyalty transactions", e);
        }
        return list;
    }

    @Override
    public int getTotalPoints(int userId) {
        String sql = "SELECT SUM(points) FROM loyalty_transactions WHERE user_id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, userId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        } catch (SQLException e) {
            logger.error("Error getting total points", e);
        }
        return 0;
    }
}
