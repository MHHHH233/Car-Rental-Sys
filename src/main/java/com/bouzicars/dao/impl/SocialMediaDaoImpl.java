package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.SocialMediaDao;
import com.bouzicars.entity.SocialMedia;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.Optional;

public class SocialMediaDaoImpl implements SocialMediaDao {

    private static final Logger logger = LoggerFactory.getLogger(SocialMediaDaoImpl.class);

    @Override
    public Optional<SocialMedia> findFirst() {
        String sql = "SELECT TOP 1 * FROM social_media ORDER BY id ASC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            if (rs.next()) return Optional.of(mapRow(rs));
        } catch (SQLException e) {
            logger.error("Error fetching social media", e);
        }
        return Optional.empty();
    }

    @Override
    public SocialMedia save(SocialMedia sm) {
        String sql = "INSERT INTO social_media (instagram, facebook, email, phone_number, tiktok) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            setParams(stmt, sm);
            stmt.executeUpdate();
            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) sm.setId(keys.getInt(1));
            }
        } catch (SQLException e) {
            logger.error("Error saving social media", e);
            throw new RuntimeException("Database error saving social media", e);
        }
        return sm;
    }

    @Override
    public boolean update(SocialMedia sm) {
        String sql = "UPDATE social_media SET instagram = ?, facebook = ?, email = ?, " +
                     "phone_number = ?, tiktok = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            setParams(stmt, sm);
            stmt.setInt(6, sm.getId());
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating social media", e);
            return false;
        }
    }

    private void setParams(PreparedStatement stmt, SocialMedia sm) throws SQLException {
        stmt.setString(1, sm.getInstagram());
        stmt.setString(2, sm.getFacebook());
        stmt.setString(3, sm.getEmail());
        stmt.setString(4, sm.getPhoneNumber());
        stmt.setString(5, sm.getTiktok());
    }

    private SocialMedia mapRow(ResultSet rs) throws SQLException {
        SocialMedia sm = new SocialMedia();
        sm.setId(rs.getInt("id"));
        sm.setInstagram(rs.getString("instagram"));
        sm.setFacebook(rs.getString("facebook"));
        sm.setEmail(rs.getString("email"));
        sm.setPhoneNumber(rs.getString("phone_number"));
        sm.setTiktok(rs.getString("tiktok"));
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) sm.setCreatedAt(createdAt.toLocalDateTime());
        Timestamp updatedAt = rs.getTimestamp("updated_at");
        if (updatedAt != null) sm.setUpdatedAt(updatedAt.toLocalDateTime());
        return sm;
    }
}
