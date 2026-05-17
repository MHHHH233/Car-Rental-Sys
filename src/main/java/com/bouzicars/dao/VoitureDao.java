package com.bouzicars.dao;

import com.bouzicars.entity.Voiture;
import java.util.List;
import java.util.Optional;

public interface VoitureDao {
    Voiture save(Voiture voiture);
    Optional<Voiture> findById(int id);
    List<Voiture> findAll();
    List<Voiture> findAvailable();
    boolean update(Voiture voiture);
    boolean delete(int id);
    boolean updateAvailability(int id, boolean isAvailable);
    boolean updateImagePath(int id, String imagePath);
    boolean updateInsideImagePath(int id, String insideImagePath);
    boolean updateInsuranceImagePath(int id, String insuranceImagePath);
    boolean updateRcBookImagePath(int id, String rcBookImagePath);
}
