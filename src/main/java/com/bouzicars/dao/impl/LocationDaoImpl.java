package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.LocationDao;
import com.bouzicars.entity.Location;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class LocationDaoImpl implements LocationDao {
    private static final Logger logger = LoggerFactory.getLogger(LocationDaoImpl.class);

    @Override
    public Location save(Location location) {
        String sql = "INSERT INTO locations (reservation_id, lat, lng, notes) VALUES (?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setInt(1, location.getReservationId());
            stmt.setBigDecimal(2, location.getLat());
            stmt.setBigDecimal(3, location.getLng());
            stmt.setString(4, location.getNotes());
            stmt.executeUpdate();
            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) location.setId(keys.getInt(1));
            }
        } catch (SQLException e) {
            logger.error("Error saving location", e);
        }
        return location;
    }

    @Override
    public List<Location> findByReservationId(int reservationId) {
        List<Location> list = new ArrayList<>();
        String sql = "SELECT * FROM locations WHERE reservation_id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, reservationId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) list.add(mapRow(rs));
            }
        } catch (SQLException e) {
            logger.error("Error fetching locations by reservation", e);
        }
        return list;
    }
    
    @Override
    public List<Location> findAll() {
        List<Location> list = new ArrayList<>();
        String sql = "SELECT * FROM locations";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
             while (rs.next()) list.add(mapRow(rs));
        } catch (SQLException e) {
            logger.error("Error fetching all locations", e);
        }
        return list;
    }

    @Override
    public boolean delete(int id) {
        String sql = "DELETE FROM locations WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error deleting location", e);
            return false;
        }
    }

    private Location mapRow(ResultSet rs) throws SQLException {
        Location loc = new Location();
        loc.setId(rs.getInt("id"));
        loc.setReservationId(rs.getInt("reservation_id"));
        loc.setLat(rs.getBigDecimal("lat"));
        loc.setLng(rs.getBigDecimal("lng"));
        loc.setNotes(rs.getString("notes"));
        Timestamp recordedAt = rs.getTimestamp("recorded_at");
        if (recordedAt != null) loc.setRecordedAt(recordedAt.toLocalDateTime());
        return loc;
    }
}
