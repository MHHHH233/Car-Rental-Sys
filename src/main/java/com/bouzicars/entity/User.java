package com.bouzicars.entity;

import java.time.LocalDateTime;

public class User {
    private int id;
    private String fullname;
    private String email;
    private String password;
    private String phone;
    private String avatarPath;
    private String cinRectoPath;
    private String cinVersoPath;
    private String passportPath;
    private String permisPath;
    private Role role;
    private boolean isVerified;
    private int loyaltyPoints;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getFullname() { return fullname; }
    public void setFullname(String fullname) { this.fullname = fullname; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getAvatarPath() { return avatarPath; }
    public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }

    public String getCinRectoPath() { return cinRectoPath; }
    public void setCinRectoPath(String cinRectoPath) { this.cinRectoPath = cinRectoPath; }

    public String getCinVersoPath() { return cinVersoPath; }
    public void setCinVersoPath(String cinVersoPath) { this.cinVersoPath = cinVersoPath; }

    public String getPassportPath() { return passportPath; }
    public void setPassportPath(String passportPath) { this.passportPath = passportPath; }

    public String getPermisPath() { return permisPath; }
    public void setPermisPath(String permisPath) { this.permisPath = permisPath; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public boolean isVerified() { return isVerified; }
    public void setVerified(boolean verified) { isVerified = verified; }

    public int getLoyaltyPoints() { return loyaltyPoints; }
    public void setLoyaltyPoints(int loyaltyPoints) { this.loyaltyPoints = loyaltyPoints; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
