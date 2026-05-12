package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.AgenceDao;
import com.bouzicars.entity.Agence;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class AgenceDaoImpl implements AgenceDao {

    private static final Logger logger = LoggerFactory.getLogger(AgenceDaoImpl.class);

    @Override
    public Agence save(Agence a) {
        String sql = "INSERT INTO agence (city, description, address, google_map_link, telephone, latitude, longitude) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            setPreparedStatement(stmt, a);
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) throw new SQLException("Creating agence failed.");

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    a.setId(generatedKeys.getInt(1));
                    return a;
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving agence", e);
            throw new RuntimeException("Database error saving agence", e);
        }
        return null;
    }

    @Override
    public Optional<Agence> findById(int id) {
        String sql = "SELECT * FROM agence WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) return Optional.of(mapRow(rs));
            }
        } catch (SQLException e) {
            logger.error("Error finding agence", e);
        }
        return Optional.empty();
    }

    @Override
    public List<Agence> findAll() {
        List<Agence> list = new ArrayList<>();
        String sql = "SELECT * FROM agence";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) list.add(mapRow(rs));
        } catch (SQLException e) {
            logger.error("Error fetching agences", e);
        }
        return list;
    }

    @Override
    public boolean update(Agence a) {
        String sql = "UPDATE agence SET city = ?, description = ?, address = ?, google_map_link = ?, " +
                     "telephone = ?, latitude = ?, longitude = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            setPreparedStatement(stmt, a);
            stmt.setInt(8, a.getId());
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating agence", e);
            return false;
        }
    }

    @Override
    public boolean delete(int id) {
        String sql = "DELETE FROM agence WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error deleting agence", e);
            return false;
        }
    }

    private void setPreparedStatement(PreparedStatement stmt, Agence a) throws SQLException {
        stmt.setString(1, a.getCity());
        stmt.setString(2, a.getDescription());
        stmt.setString(3, a.getAddress());
        stmt.setString(4, a.getGoogleMapLink());
        stmt.setString(5, a.getTelephone());
        stmt.setBigDecimal(6, a.getLatitude());
        stmt.setBigDecimal(7, a.getLongitude());
    }

    private Agence mapRow(ResultSet rs) throws SQLException {
        Agence a = new Agence();
        a.setId(rs.getInt("id"));
        a.setCity(rs.getString("city"));
        a.setDescription(rs.getString("description"));
        a.setAddress(rs.getString("address"));
        a.setGoogleMapLink(rs.getString("google_map_link"));
        a.setTelephone(rs.getString("telephone"));
        a.setLatitude(rs.getBigDecimal("latitude"));
        a.setLongitude(rs.getBigDecimal("longitude"));
        
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) a.setCreatedAt(createdAt.toLocalDateTime());
        
        Timestamp updatedAt = rs.getTimestamp("updated_at");
        if (updatedAt != null) a.setUpdatedAt(updatedAt.toLocalDateTime());
        return a;
    }
}
