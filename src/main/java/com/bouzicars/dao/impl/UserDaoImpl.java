package com.bouzicars.dao.impl;

import com.bouzicars.config.DatabaseConfig;
import com.bouzicars.dao.UserDao;
import com.bouzicars.entity.Role;
import com.bouzicars.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class UserDaoImpl implements UserDao {

    private static final Logger logger = LoggerFactory.getLogger(UserDaoImpl.class);

    @Override
    public User save(User user) {
        String sql = "INSERT INTO users (fullname, email, password, phone, role) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setString(1, user.getFullname());
            stmt.setString(2, user.getEmail());
            stmt.setString(3, user.getPassword());
            stmt.setString(4, user.getPhone());
            stmt.setString(5, user.getRole().name());

            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Creating user failed, no rows affected.");
            }

            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    user.setId(generatedKeys.getInt(1));
                    return user;
                } else {
                    throw new SQLException("Creating user failed, no ID obtained.");
                }
            }
        } catch (SQLException e) {
            logger.error("Error saving user: {}", e.getMessage());
            throw new RuntimeException("Database error saving user", e);
        }
    }

    @Override
    public Optional<User> findById(int id) {
        String sql = "SELECT * FROM users WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToUser(rs));
                }
            }
        } catch (SQLException e) {
            logger.error("Error finding user by id: {}", e.getMessage());
        }
        return Optional.empty();
    }

    @Override
    public Optional<User> findByEmail(String email) {
        String sql = "SELECT * FROM users WHERE email = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setString(1, email);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToUser(rs));
                }
            }
        } catch (SQLException e) {
            logger.error("Error finding user by email: {}", e.getMessage());
        }
        return Optional.empty();
    }

    @Override
    public List<User> findAll() {
        List<User> users = new ArrayList<>();
        String sql = "SELECT * FROM users";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            
            while (rs.next()) {
                users.add(mapResultSetToUser(rs));
            }
        } catch (SQLException e) {
            logger.error("Error finding all users: {}", e.getMessage());
        }
        return users;
    }

    @Override
    public boolean update(User user) {
        String sql = "UPDATE users SET fullname = ?, phone = ?, cin_recto_path = ?, cin_verso_path = ?, " +
                     "passport_path = ?, permis_path = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, user.getFullname());
            stmt.setString(2, user.getPhone());
            stmt.setString(3, user.getCinRectoPath());
            stmt.setString(4, user.getCinVersoPath());
            stmt.setString(5, user.getPassportPath());
            stmt.setString(6, user.getPermisPath());
            stmt.setInt(7, user.getId());

            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating user: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateProfile(int id, String fullname, String phone) {
        String sql = "UPDATE users SET fullname = ?, phone = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, fullname);
            stmt.setString(2, phone);
            stmt.setInt(3, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating profile: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateAvatarPath(int id, String avatarPath) {
        String sql = "UPDATE users SET avatar_path = ?, updated_at = GETDATE() WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, avatarPath);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating avatar path: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean delete(int id) {
        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                // 1. Delete locations tied to this user's reservations
                try (PreparedStatement stmt = conn.prepareStatement(
                        "DELETE FROM locations WHERE reservation_id IN (SELECT id FROM reservation WHERE user_id = ?)")) {
                    stmt.setInt(1, id);
                    stmt.executeUpdate();
                }

                // 2. Delete documents
                try (PreparedStatement stmt = conn.prepareStatement("DELETE FROM documents WHERE user_id = ?")) {
                    stmt.setInt(1, id);
                    stmt.executeUpdate();
                }

                // 3. Delete reviews
                try (PreparedStatement stmt = conn.prepareStatement("DELETE FROM reviews WHERE user_id = ?")) {
                    stmt.setInt(1, id);
                    stmt.executeUpdate();
                }

                // 4. Delete loyalty transactions
                try (PreparedStatement stmt = conn.prepareStatement("DELETE FROM loyalty_transactions WHERE user_id = ?")) {
                    stmt.setInt(1, id);
                    stmt.executeUpdate();
                }

                // 5. Delete notifications
                try (PreparedStatement stmt = conn.prepareStatement("DELETE FROM notifications WHERE user_id = ?")) {
                    stmt.setInt(1, id);
                    stmt.executeUpdate();
                }

                // 6. Delete reservations
                try (PreparedStatement stmt = conn.prepareStatement("DELETE FROM reservation WHERE user_id = ?")) {
                    stmt.setInt(1, id);
                    stmt.executeUpdate();
                }

                // 7. Finally delete the user
                boolean success;
                try (PreparedStatement stmt = conn.prepareStatement("DELETE FROM users WHERE id = ?")) {
                    stmt.setInt(1, id);
                    success = stmt.executeUpdate() > 0;
                }

                conn.commit();
                return success;
            } catch (SQLException e) {
                conn.rollback();
                logger.error("Transaction rolled back for user deletion: {}", e.getMessage());
                return false;
            }
        } catch (SQLException e) {
            logger.error("Error setting up connection for user deletion: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateVerificationStatus(int id, boolean status) {
        String sql = "UPDATE users SET is_verified = ? WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setBoolean(1, status);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating verification status: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean updateLoyaltyPoints(int id, int points) {
        String sql = "UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, points);
            stmt.setInt(2, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating loyalty points: {}", e.getMessage());
            return false;
        }
    }

    private User mapResultSetToUser(ResultSet rs) throws SQLException {
        User user = new User();
        user.setId(rs.getInt("id"));
        user.setFullname(rs.getString("fullname"));
        user.setEmail(rs.getString("email"));
        user.setPassword(rs.getString("password"));
        user.setPhone(rs.getString("phone"));
        try { user.setAvatarPath(rs.getString("avatar_path")); } catch (SQLException ignored) {}
        user.setCinRectoPath(rs.getString("cin_recto_path"));
        user.setCinVersoPath(rs.getString("cin_verso_path"));
        user.setPassportPath(rs.getString("passport_path"));
        user.setPermisPath(rs.getString("permis_path"));
        user.setRole(Role.valueOf(rs.getString("role")));
        user.setVerified(rs.getBoolean("is_verified"));
        user.setLoyaltyPoints(rs.getInt("loyalty_points"));
        
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) {
            user.setCreatedAt(createdAt.toLocalDateTime());
        }
        
        Timestamp updatedAt = rs.getTimestamp("updated_at");
        if (updatedAt != null) {
            user.setUpdatedAt(updatedAt.toLocalDateTime());
        }
        return user;
    }
}
