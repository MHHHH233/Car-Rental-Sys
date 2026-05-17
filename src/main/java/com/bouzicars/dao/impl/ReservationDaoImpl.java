package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.ReservationDao;
import com.bouzicars.entity.Reservation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class ReservationDaoImpl implements ReservationDao {

    private static final Logger logger = LoggerFactory.getLogger(ReservationDaoImpl.class);

    @Override
    public Reservation save(Reservation r) {
        String sql = "INSERT INTO reservation (user_id, voiture_id, fullname, email, phone, date_debut, date_fin, " +
                     "ville, total_price, order_status, special_requests) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setInt(1, r.getUserId());
            stmt.setInt(2, r.getVoitureId());
            stmt.setString(3, r.getFullname());
            stmt.setString(4, r.getEmail());
            stmt.setString(5, r.getPhone());
            stmt.setTimestamp(6, Timestamp.valueOf(r.getDateDebut()));
            stmt.setTimestamp(7, Timestamp.valueOf(r.getDateFin()));
            stmt.setString(8, r.getVille());
            stmt.setBigDecimal(9, r.getTotalPrice());
            stmt.setString(10, r.getOrderStatus() != null ? r.getOrderStatus() : "PENDING");
            stmt.setString(11, r.getSpecialRequests());

            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) throw new SQLException("Creating reservation failed.");

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    r.setId(generatedKeys.getInt(1));
                    return r;
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving reservation", e);
            throw new RuntimeException("Database error saving reservation", e);
        }
        return null;
    }

    @Override
    public Optional<Reservation> findById(int id) {
        String sql = "SELECT * FROM reservation WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) return Optional.of(mapRow(rs));
            }
        } catch (SQLException e) {
            logger.error("Error finding reservation by id", e);
        }
        return Optional.empty();
    }

    @Override
    public List<Reservation> findByUserId(int userId) {
        return fetchReservations("SELECT * FROM reservation WHERE user_id = ? ORDER BY date_debut DESC", userId);
    }

    @Override
    public List<Reservation> findByVoitureId(int voitureId) {
        return fetchReservations("SELECT * FROM reservation WHERE voiture_id = ? AND order_status NOT IN ('CANCELLED', 'REJECTED') ORDER BY date_debut ASC", voitureId);
    }

    @Override
    public List<Reservation> findAll() {
        return fetchReservations("SELECT * FROM reservation ORDER BY created_at DESC", null);
    }

    @Override
    public boolean updateStatus(int id, String status) {
        String sql = "UPDATE reservation SET order_status = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, status);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating reservation status", e);
            return false;
        }
    }

    @Override
    public boolean hasOverlappingReservations(int voitureId, LocalDateTime start, LocalDateTime end) {
        String sql = "SELECT COUNT(*) FROM reservation WHERE voiture_id = ? AND order_status NOT IN ('CANCELLED', 'REJECTED') " +
                     "AND ((date_debut <= ? AND date_fin >= ?) OR (date_debut <= ? AND date_fin >= ?) OR (date_debut >= ? AND date_fin <= ?))";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            Timestamp tsStart = Timestamp.valueOf(start);
            Timestamp tsEnd = Timestamp.valueOf(end);
            
            stmt.setInt(1, voitureId);
            stmt.setTimestamp(2, tsEnd);
            stmt.setTimestamp(3, tsStart);
            stmt.setTimestamp(4, tsStart);
            stmt.setTimestamp(5, tsEnd);
            stmt.setTimestamp(6, tsStart);
            stmt.setTimestamp(7, tsEnd);
            
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt(1) > 0;
                }
            }
        } catch (SQLException e) {
            logger.error("Error checking overlap", e);
        }
        return false;
    }

    private List<Reservation> fetchReservations(String sql, Integer param) {
        List<Reservation> res = new ArrayList<>();
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            if (param != null) stmt.setInt(1, param);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) res.add(mapRow(rs));
            }
        } catch (SQLException e) {
            logger.error("Error fetching reservations", e);
        }
        return res;
    }

    private Reservation mapRow(ResultSet rs) throws SQLException {
        Reservation r = new Reservation();
        r.setId(rs.getInt("id"));
        r.setUserId(rs.getInt("user_id"));
        r.setVoitureId(rs.getInt("voiture_id"));
        r.setFullname(rs.getString("fullname"));
        r.setEmail(rs.getString("email"));
        r.setPhone(rs.getString("phone"));
        r.setDateDebut(rs.getTimestamp("date_debut").toLocalDateTime());
        r.setDateFin(rs.getTimestamp("date_fin").toLocalDateTime());
        r.setVille(rs.getString("ville"));
        r.setTotalPrice(rs.getBigDecimal("total_price"));
        r.setOrderStatus(rs.getString("order_status"));
        r.setSpecialRequests(rs.getString("special_requests"));
        r.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        r.setUpdatedAt(rs.getTimestamp("updated_at").toLocalDateTime());
        return r;
    }
}
