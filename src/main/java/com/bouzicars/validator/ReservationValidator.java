package com.bouzicars.validator;

import com.bouzicars.entity.Reservation;
import com.bouzicars.exception.ValidationException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Validates reservation requests before they reach the service layer.
 */
public class ReservationValidator {

    public static void validate(Reservation r) {
        List<String> errors = new ArrayList<>();

        if (r.getVoitureId() <= 0) {
            errors.add("A valid car ID is required.");
        }
        if (r.getDateDebut() == null) {
            errors.add("Start date (dateDebut) is required.");
        }
        if (r.getDateFin() == null) {
            errors.add("End date (dateFin) is required.");
        }
        if (r.getDateDebut() != null && r.getDateFin() != null) {
            if (!r.getDateFin().isAfter(r.getDateDebut())) {
                errors.add("End date must be strictly after start date.");
            }
            if (r.getDateDebut().isBefore(LocalDateTime.now().minusMinutes(5))) {
                errors.add("Start date cannot be in the past.");
            }
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(String.join(", ", errors));
        }
    }
}
