package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.ContactDao;
import com.bouzicars.entity.Contact;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;

public class ContactDaoImpl implements ContactDao {

    private static final Logger logger = LoggerFactory.getLogger(ContactDaoImpl.class);

    @Override
    public Contact save(Contact c) {
        String sql = "INSERT INTO contact (name, email, phone, message) VALUES (?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setString(1, c.getName());
            stmt.setString(2, c.getEmail());
            stmt.setString(3, c.getPhone());
            stmt.setString(4, c.getMessage());

            stmt.executeUpdate();
            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) c.setId(keys.getInt(1));
            }
        } catch (SQLException e) {
            logger.error("Error saving contact message", e);
            throw new RuntimeException("Database error saving contact", e);
        }
        return c;
    }

    @Override
    public java.util.List<Contact> findAll() {
        java.util.List<Contact> list = new java.util.ArrayList<>();
        String sql = "SELECT * FROM contact ORDER BY created_at DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                Contact c = new Contact();
                c.setId(rs.getInt("id"));
                c.setName(rs.getString("name"));
                c.setEmail(rs.getString("email"));
                c.setPhone(rs.getString("phone"));
                c.setMessage(rs.getString("message"));
                Timestamp createdAt = rs.getTimestamp("created_at");
                if (createdAt != null) c.setCreatedAt(createdAt.toLocalDateTime());
                list.add(c);
            }
        } catch (SQLException e) {
            logger.error("Error fetching all contacts", e);
        }
        return list;
    }

    @Override
    public boolean delete(int id) {
        String sql = "DELETE FROM contact WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error deleting contact", e);
            return false;
        }
    }
}
