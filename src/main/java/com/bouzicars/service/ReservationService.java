package com.bouzicars.service;

import com.bouzicars.dao.ReservationDao;
import com.bouzicars.dao.VoitureDao;
import com.bouzicars.dao.impl.ReservationDaoImpl;
import com.bouzicars.dao.impl.VoitureDaoImpl;
import com.bouzicars.entity.Reservation;
import com.bouzicars.entity.Voiture;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;

public class ReservationService {

    private final ReservationDao reservationDao;
    private final VoitureDao voitureDao;

    public ReservationService() {
        this.reservationDao = new ReservationDaoImpl();
        this.voitureDao = new VoitureDaoImpl();
    }

    public Reservation createReservation(Reservation request) {
        // Business Rule: Validate dates
        if (request.getDateDebut().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Start date cannot be in the past.");
        }
        if (request.getDateFin().isBefore(request.getDateDebut())) {
            throw new IllegalArgumentException("End date must be after start date.");
        }

        long daysBetween = Duration.between(request.getDateDebut(), request.getDateFin()).toDays();
        
        // Business Rule: Minimum 1 day, Maximum 30 days
        if (daysBetween < 1) {
            throw new IllegalArgumentException("Reservation must be at least 1 day.");
        }
        if (daysBetween > 30) {
            throw new IllegalArgumentException("Reservation cannot exceed 30 days.");
        }

        // Business Rule: Check Car Availability & Overlaps
        Voiture voiture = voitureDao.findById(request.getVoitureId())
                .orElseThrow(() -> new IllegalArgumentException("Voiture not found."));
                
        if (!voiture.isDisponible()) {
            throw new IllegalArgumentException("This car is currently marked as unavailable.");
        }

        boolean hasOverlap = reservationDao.hasOverlappingReservations(request.getVoitureId(), request.getDateDebut(), request.getDateFin());
        if (hasOverlap) {
            throw new IllegalArgumentException("This car is already reserved during the selected dates.");
        }

        // Price Calculation
        BigDecimal pricePerDay = voiture.getPrixReduit() != null ? voiture.getPrixReduit() : voiture.getPrixActuel();
        BigDecimal totalPrice = pricePerDay.multiply(BigDecimal.valueOf(daysBetween));
        request.setTotalPrice(totalPrice);

        request.setOrderStatus("PENDING"); // Initial status

        return reservationDao.save(request);
    }
}
