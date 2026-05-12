package com.bouzicars.service.impl;

import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.dto.LoginRequest;
import com.bouzicars.dto.RegisterRequest;
import com.bouzicars.entity.Role;
import com.bouzicars.entity.User;
import com.bouzicars.security.JwtUtil;
import com.bouzicars.security.PasswordUtil;
import com.bouzicars.service.AuthService;

import java.util.Optional;

public class AuthServiceImpl implements AuthService {

    private final UserDao userDao;

    public AuthServiceImpl() {
        this.userDao = new UserDaoImpl(); // Simple instantiation for now
    }

    @Override
    public User register(RegisterRequest request) {
        // Validation
        if (userDao.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email is already taken.");
        }

        User user = new User();
        user.setFullname(request.getFullname());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPassword(PasswordUtil.hashPassword(request.getPassword()));
        user.setRole(Role.USER); // Default role
        user.setVerified(false);

        return userDao.save(user);
    }

    @Override
    public String login(LoginRequest request) {
        Optional<User> optionalUser = userDao.findByEmail(request.getEmail());
        
        if (optionalUser.isEmpty()) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        User user = optionalUser.get();
        
        if (!PasswordUtil.checkPassword(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        return JwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());
    }
}
