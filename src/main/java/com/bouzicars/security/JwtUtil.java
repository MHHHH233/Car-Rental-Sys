package com.bouzicars.security;

import com.bouzicars.config.PropertiesLoader;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

public class JwtUtil {
    private static final String SECRET_KEY_STRING = PropertiesLoader.getProperty("jwt.secret");
    private static final long EXPIRATION_TIME = PropertiesLoader.getIntProperty("jwt.expiration", 86400000); // Default 24h

    private static SecretKey getSigningKey() {
        byte[] keyBytes = Base64.getDecoder().decode(SECRET_KEY_STRING);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public static String generateToken(int userId, String email, String role) {
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("role", role)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(getSigningKey())
                .compact();
    }

    public static Claims extractClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public static boolean validateToken(String token) {
        try {
            extractClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    public static int extractUserId(String token) {
        return extractClaims(token).get("userId", Integer.class);
    }

    public static String extractRole(String token) {
        return extractClaims(token).get("role", String.class);
    }
}
