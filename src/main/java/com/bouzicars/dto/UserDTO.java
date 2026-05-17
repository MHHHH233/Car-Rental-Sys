package com.bouzicars.dto;

/**
 * A safe, public-facing view of a user.
 * Never includes the password hash or internal fields.
 */
public class UserDTO {
    private int id;
    private String fullname;
    private String email;
    private String phone;
    private String avatarPath;
    private String role;
    private boolean isVerified;
    private int loyaltyPoints;
    private String cinRectoPath;
    private String cinVersoPath;
    private String passportPath;
    private String permisPath;

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getFullname() { return fullname; }
    public void setFullname(String fullname) { this.fullname = fullname; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getAvatarPath() { return avatarPath; }
    public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public boolean isVerified() { return isVerified; }
    public void setVerified(boolean verified) { isVerified = verified; }

    public int getLoyaltyPoints() { return loyaltyPoints; }
    public void setLoyaltyPoints(int loyaltyPoints) { this.loyaltyPoints = loyaltyPoints; }

    public String getCinRectoPath() { return cinRectoPath; }
    public void setCinRectoPath(String cinRectoPath) { this.cinRectoPath = cinRectoPath; }

    public String getCinVersoPath() { return cinVersoPath; }
    public void setCinVersoPath(String cinVersoPath) { this.cinVersoPath = cinVersoPath; }

    public String getPassportPath() { return passportPath; }
    public void setPassportPath(String passportPath) { this.passportPath = passportPath; }

    public String getPermisPath() { return permisPath; }
    public void setPermisPath(String permisPath) { this.permisPath = permisPath; }
}
