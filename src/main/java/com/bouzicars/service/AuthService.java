package com.bouzicars.service;

import com.bouzicars.dto.LoginRequest;
import com.bouzicars.dto.RegisterRequest;
import com.bouzicars.entity.User;

public interface AuthService {
    User register(RegisterRequest request);
    String login(LoginRequest request);
}
