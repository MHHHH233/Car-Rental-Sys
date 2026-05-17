package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.DocumentDao;
import com.bouzicars.entity.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class DocumentDaoImpl implements DocumentDao {

    private static final Logger logger = LoggerFactory.getLogger(DocumentDaoImpl.class);

    @Override
    public Document save(Document doc) {
        String sql = "INSERT INTO documents (user_id, reservation_id, document_type, file_path, " +
                     "original_filename, file_size) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            if (doc.getUserId() != null) {
                stmt.setInt(1, doc.getUserId());
            } else {
                stmt.setNull(1, Types.INTEGER);
            }
            
            if (doc.getReservationId() != null) {
                stmt.setInt(2, doc.getReservationId());
            } else {
                stmt.setNull(2, Types.INTEGER);
            }
            
            stmt.setString(3, doc.getDocumentType());
            stmt.setString(4, doc.getFilePath());
            stmt.setString(5, doc.getOriginalFilename());
            stmt.setLong(6, doc.getFileSize());

            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) throw new SQLException("Creating document failed.");

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    doc.setId(generatedKeys.getInt(1));
                    return doc;
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving document", e);
            throw new RuntimeException("Database error saving document", e);
        }
        return null;
    }

    @Override
    public Optional<Document> findById(int id) {
        return fetchSingle("SELECT * FROM documents WHERE id = ?", id);
    }

    @Override
    public List<Document> findByUserId(int userId) {
        return fetchList("SELECT * FROM documents WHERE user_id = ? ORDER BY uploaded_at DESC", userId);
    }

    @Override
    public List<Document> findByReservationId(int reservationId) {
        return fetchList("SELECT * FROM documents WHERE reservation_id = ? ORDER BY uploaded_at DESC", reservationId);
    }

    @Override
    public List<Document> findAll() {
        List<Document> list = new ArrayList<>();
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement("SELECT * FROM documents ORDER BY uploaded_at DESC");
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) list.add(mapRow(rs));
        } catch (SQLException e) {
            logger.error("Error fetching all documents", e);
        }
        return list;
    }

    @Override
    public boolean updateVerificationStatus(int id, boolean verified) {
        String sql = "UPDATE documents SET verified = ? WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setBoolean(1, verified);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating document status", e);
            return false;
        }
    }

    @Override
    public boolean delete(int id) {
        String sql = "DELETE FROM documents WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error deleting document", e);
            return false;
        }
    }

    private Optional<Document> fetchSingle(String sql, int param) {
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, param);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) return Optional.of(mapRow(rs));
            }
        } catch (SQLException e) {
            logger.error("Error fetching single document", e);
        }
        return Optional.empty();
    }

    private List<Document> fetchList(String sql, int param) {
        List<Document> list = new ArrayList<>();
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, param);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) list.add(mapRow(rs));
            }
        } catch (SQLException e) {
            logger.error("Error fetching document list", e);
        }
        return list;
    }

    private Document mapRow(ResultSet rs) throws SQLException {
        Document d = new Document();
        d.setId(rs.getInt("id"));
        
        int userId = rs.getInt("user_id");
        if (!rs.wasNull()) d.setUserId(userId);
        
        int resId = rs.getInt("reservation_id");
        if (!rs.wasNull()) d.setReservationId(resId);
        
        d.setDocumentType(rs.getString("document_type"));
        d.setFilePath(rs.getString("file_path"));
        d.setOriginalFilename(rs.getString("original_filename"));
        d.setFileSize(rs.getLong("file_size"));
        d.setVerified(rs.getBoolean("verified"));
        
        Timestamp uploadedAt = rs.getTimestamp("uploaded_at");
        if (uploadedAt != null) d.setUploadedAt(uploadedAt.toLocalDateTime());
        
        return d;
    }
}
