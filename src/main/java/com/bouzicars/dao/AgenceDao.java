package com.bouzicars.dao;

import com.bouzicars.entity.Agence;
import java.util.List;
import java.util.Optional;

public interface AgenceDao {
    Agence save(Agence agence);
    Optional<Agence> findById(int id);
    List<Agence> findAll();
    boolean update(Agence agence);
    boolean delete(int id);
}
