package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.VoitureDao;
import com.bouzicars.entity.Voiture;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class VoitureDaoImpl implements VoitureDao {

    private static final Logger logger = LoggerFactory.getLogger(VoitureDaoImpl.class);

    @Override
    public Voiture save(Voiture voiture) {
        String sql = "INSERT INTO voiture (nom, brand, matricule, kilometrage, capacite, prix_actuel, prix_reduit, " +
                     "gearbox, fuel_type, airbag, bluetooth, climatisation, disponible, image_path, inside_image_path, " +
                     "insurance_image_path, rc_book_image_path, description, latitude, longitude) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            setVoiturePreparedStatement(stmt, voiture);
            
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Creating voiture failed, no rows affected.");
            }

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    voiture.setId(generatedKeys.getInt(1));
                    return voiture;
                } else {
                    throw new SQLException("Creating voiture failed, no ID obtained.");
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving voiture: {}", e.getMessage());
            if (e.getErrorCode() == 2627 || e.getErrorCode() == 2601) {
                throw new RuntimeException("A car with this registration number already exists.");
            }
            throw new RuntimeException("Database error saving voiture", e);
        }
    }

    @Override
    public Optional<Voiture> findById(int id) {
        String sql = "SELECT * FROM voiture WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToVoiture(rs));
                }
            }
        } catch (SQLException e) {
            logger.error("Error finding voiture by id: {}", e.getMessage());
        }
        return Optional.empty();
    }

    @Override
    public List<Voiture> findAll() {
        return fetchVoitures("SELECT * FROM voiture ORDER BY created_at DESC");
    }

    @Override
    public List<Voiture> findAvailable() {
        return fetchVoitures("SELECT * FROM voiture WHERE disponible = 1 ORDER BY created_at DESC");
    }

    @Override
    public boolean update(Voiture voiture) {
        String sql = "UPDATE voiture SET nom = ?, brand = ?, matricule = ?, kilometrage = ?, capacite = ?, " +
                     "prix_actuel = ?, prix_reduit = ?, gearbox = ?, fuel_type = ?, airbag = ?, bluetooth = ?, climatisation = ?, " +
                     "disponible = ?, image_path = ?, inside_image_path = ?, insurance_image_path = ?, " +
                     "rc_book_image_path = ?, description = ?, latitude = ?, longitude = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            setVoiturePreparedStatement(stmt, voiture);
            stmt.setInt(21, voiture.getId());

            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating voiture: {}", e.getMessage());
            if (e.getErrorCode() == 2627 || e.getErrorCode() == 2601) {
                throw new RuntimeException("A car with this registration number already exists.");
            }
            return false;
        }
    }

    @Override
    public boolean delete(int id) {
        String sql = "DELETE FROM voiture WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error deleting voiture: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateAvailability(int id, boolean isAvailable) {
        String sql = "UPDATE voiture SET disponible = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setBoolean(1, isAvailable);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating voiture availability: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateImagePath(int id, String imagePath) {
        String sql = "UPDATE voiture SET image_path = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, imagePath);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating voiture image path: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateInsideImagePath(int id, String insideImagePath) {
        String sql = "UPDATE voiture SET inside_image_path = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, insideImagePath);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating voiture inside image path: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateInsuranceImagePath(int id, String insuranceImagePath) {
        String sql = "UPDATE voiture SET insurance_image_path = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, insuranceImagePath);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating voiture insurance image path: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateRcBookImagePath(int id, String rcBookImagePath) {
        String sql = "UPDATE voiture SET rc_book_image_path = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, rcBookImagePath);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating voiture rc_book image path: {}", e.getMessage());
            return false;
        }
    }

    private List<Voiture> fetchVoitures(String sql) {
        List<Voiture> voitures = new ArrayList<>();
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            
            while (rs.next()) {
                voitures.add(mapResultSetToVoiture(rs));
            }
        } catch (SQLException e) {
            logger.error("Error fetching voitures: {}", e.getMessage());
        }
        return voitures;
    }

    private void setVoiturePreparedStatement(PreparedStatement stmt, Voiture voiture) throws SQLException {
        stmt.setString(1, voiture.getNom());
        stmt.setString(2, voiture.getBrand());
        stmt.setString(3, voiture.getMatricule());
        stmt.setInt(4, voiture.getKilometrage());
        stmt.setInt(5, voiture.getCapacite());
        stmt.setBigDecimal(6, voiture.getPrixActuel());
        stmt.setBigDecimal(7, voiture.getPrixReduit());
        stmt.setString(8, voiture.getGearbox());
        stmt.setString(9, voiture.getFuelType());
        stmt.setBoolean(10, voiture.isAirbag());
        stmt.setBoolean(11, voiture.isBluetooth());
        stmt.setBoolean(12, voiture.isClimatisation());
        stmt.setBoolean(13, voiture.isDisponible());
        stmt.setString(14, voiture.getImagePath());
        stmt.setString(15, voiture.getInsideImagePath());
        stmt.setString(16, voiture.getInsuranceImagePath());
        stmt.setString(17, voiture.getRcBookImagePath());
        stmt.setString(18, voiture.getDescription());
        stmt.setBigDecimal(19, voiture.getLatitude());
        stmt.setBigDecimal(20, voiture.getLongitude());
    }

    private Voiture mapResultSetToVoiture(ResultSet rs) throws SQLException {
        Voiture v = new Voiture();
        v.setId(rs.getInt("id"));
        v.setNom(rs.getString("nom"));
        v.setBrand(rs.getString("brand"));
        v.setMatricule(rs.getString("matricule"));
        v.setKilometrage(rs.getInt("kilometrage"));
        v.setCapacite(rs.getInt("capacite"));
        v.setPrixActuel(rs.getBigDecimal("prix_actuel"));
        v.setPrixReduit(rs.getBigDecimal("prix_reduit"));
        v.setGearbox(rs.getString("gearbox"));
        v.setFuelType(rs.getString("fuel_type"));
        v.setAirbag(rs.getBoolean("airbag"));
        v.setBluetooth(rs.getBoolean("bluetooth"));
        v.setClimatisation(rs.getBoolean("climatisation"));
        v.setDisponible(rs.getBoolean("disponible"));
        v.setImagePath(rs.getString("image_path"));
        v.setInsideImagePath(rs.getString("inside_image_path"));
        v.setInsuranceImagePath(rs.getString("insurance_image_path"));
        v.setRcBookImagePath(rs.getString("rc_book_image_path"));
        v.setDescription(rs.getString("description"));
        v.setLatitude(rs.getBigDecimal("latitude"));
        v.setLongitude(rs.getBigDecimal("longitude"));
        
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) v.setCreatedAt(createdAt.toLocalDateTime());
        
        Timestamp updatedAt = rs.getTimestamp("updated_at");
        if (updatedAt != null) v.setUpdatedAt(updatedAt.toLocalDateTime());
        
        return v;
    }
}
