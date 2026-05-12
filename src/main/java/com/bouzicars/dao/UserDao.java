package com.bouzicars.dao;

import com.bouzicars.entity.User;
import java.util.Optional;
import java.util.List;

public interface UserDao {
    User save(User user);
    Optional<User> findById(int id);
    Optional<User> findByEmail(String email);
    List<User> findAll();
    boolean update(User user);
    boolean delete(int id);
    boolean updateVerificationStatus(int id, boolean status);
    boolean updateLoyaltyPoints(int id, int points);
}
