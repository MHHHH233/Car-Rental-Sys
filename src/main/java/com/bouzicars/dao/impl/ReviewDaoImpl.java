package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.ReviewDao;
import com.bouzicars.entity.Review;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ReviewDaoImpl implements ReviewDao {

    private static final Logger logger = LoggerFactory.getLogger(ReviewDaoImpl.class);

    @Override
    public Review save(Review r) {
        String sql = "INSERT INTO reviews (user_id, reservation_id, customer_name, rating, comment) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setInt(1, r.getUserId());
            stmt.setInt(2, r.getReservationId());
            stmt.setString(3, r.getCustomerName());
            stmt.setInt(4, r.getRating());
            stmt.setString(5, r.getComment());

            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) throw new SQLException("Creating review failed.");

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    r.setId(generatedKeys.getInt(1));
                    return r;
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving review", e);
            throw new RuntimeException("Database error saving review", e);
        }
        return null;
    }

    @Override
    public List<Review> findVisibleReviews() {
        return fetchList("SELECT * FROM reviews WHERE shows = 1 ORDER BY created_at DESC");
    }

    @Override
    public List<Review> findAll() {
        return fetchList("SELECT * FROM reviews ORDER BY created_at DESC");
    }

    @Override
    public boolean updateVisibility(int id, boolean shows) {
        String sql = "UPDATE reviews SET shows = ? WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setBoolean(1, shows);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating review visibility", e);
            return false;
        }
    }

    @Override
    public boolean delete(int id) {
        String sql = "DELETE FROM reviews WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error deleting review", e);
            return false;
        }
    }

    private List<Review> fetchList(String sql) {
        List<Review> list = new ArrayList<>();
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                Review r = new Review();
                r.setId(rs.getInt("id"));
                r.setUserId(rs.getInt("user_id"));
                r.setReservationId(rs.getInt("reservation_id"));
                r.setCustomerName(rs.getString("customer_name"));
                r.setRating(rs.getInt("rating"));
                r.setComment(rs.getString("comment"));
                r.setShows(rs.getBoolean("shows"));
                
                Timestamp createdAt = rs.getTimestamp("created_at");
                if (createdAt != null) r.setCreatedAt(createdAt.toLocalDateTime());
                
                list.add(r);
            }
        } catch (SQLException e) {
            logger.error("Error fetching reviews", e);
        }
        return list;
    }
}
