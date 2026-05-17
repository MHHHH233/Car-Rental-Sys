package com.bouzicars.dao;

import com.bouzicars.entity.Reservation;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ReservationDao {
    Reservation save(Reservation reservation);
    Optional<Reservation> findById(int id);
    List<Reservation> findByUserId(int userId);
    List<Reservation> findAll();
    boolean updateStatus(int id, String status);
    boolean hasOverlappingReservations(int voitureId, LocalDateTime start, LocalDateTime end);
    List<Reservation> findByVoitureId(int voitureId);
}
