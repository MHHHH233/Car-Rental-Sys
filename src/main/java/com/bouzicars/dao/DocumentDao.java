package com.bouzicars.dao;

import com.bouzicars.entity.Document;
import java.util.List;
import java.util.Optional;

public interface DocumentDao {
    Document save(Document document);
    Optional<Document> findById(int id);
    List<Document> findByUserId(int userId);
    List<Document> findByReservationId(int reservationId);
    List<Document> findAll();
    boolean updateVerificationStatus(int id, boolean verified);
    boolean delete(int id);
}
