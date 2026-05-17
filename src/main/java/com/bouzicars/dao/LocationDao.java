package com.bouzicars.dao;

import com.bouzicars.entity.Location;
import java.util.List;

public interface LocationDao {
    Location save(Location location);
    List<Location> findByReservationId(int reservationId);
    List<Location> findAll();
    boolean delete(int id);
}
