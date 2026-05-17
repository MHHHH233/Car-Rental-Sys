package com.bouzicars.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Voiture {
    private int id;
    private String nom;
    private String brand;
    private String matricule;
    private int kilometrage;
    private int capacite;
    private BigDecimal prixActuel;
    private BigDecimal prixReduit;
    private String gearbox;
    private String fuelType;
    private boolean airbag;
    private boolean bluetooth;
    private boolean climatisation;
    private boolean disponible;
    private String imagePath;
    private String insideImagePath;
    private String insuranceImagePath;
    private String rcBookImagePath;
    private String description;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getMatricule() { return matricule; }
    public void setMatricule(String matricule) { this.matricule = matricule; }

    public int getKilometrage() { return kilometrage; }
    public void setKilometrage(int kilometrage) { this.kilometrage = kilometrage; }

    public int getCapacite() { return capacite; }
    public void setCapacite(int capacite) { this.capacite = capacite; }

    public BigDecimal getPrixActuel() { return prixActuel; }
    public void setPrixActuel(BigDecimal prixActuel) { this.prixActuel = prixActuel; }

    public BigDecimal getPrixReduit() { return prixReduit; }
    public void setPrixReduit(BigDecimal prixReduit) { this.prixReduit = prixReduit; }

    public String getGearbox() { return gearbox; }
    public void setGearbox(String gearbox) { this.gearbox = gearbox; }

    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }

    public boolean isAirbag() { return airbag; }
    public void setAirbag(boolean airbag) { this.airbag = airbag; }

    public boolean isBluetooth() { return bluetooth; }
    public void setBluetooth(boolean bluetooth) { this.bluetooth = bluetooth; }

    public boolean isClimatisation() { return climatisation; }
    public void setClimatisation(boolean climatisation) { this.climatisation = climatisation; }

    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public String getInsideImagePath() { return insideImagePath; }
    public void setInsideImagePath(String insideImagePath) { this.insideImagePath = insideImagePath; }

    public String getInsuranceImagePath() { return insuranceImagePath; }
    public void setInsuranceImagePath(String insuranceImagePath) { this.insuranceImagePath = insuranceImagePath; }

    public String getRcBookImagePath() { return rcBookImagePath; }
    public void setRcBookImagePath(String rcBookImagePath) { this.rcBookImagePath = rcBookImagePath; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getLatitude() { return latitude; }
    public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }

    public BigDecimal getLongitude() { return longitude; }
    public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
