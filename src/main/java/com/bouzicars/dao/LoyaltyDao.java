package com.bouzicars.dao;

import com.bouzicars.entity.LoyaltyTransaction;
import java.util.List;

public interface LoyaltyDao {
    LoyaltyTransaction save(LoyaltyTransaction transaction);
    List<LoyaltyTransaction> findByUserId(int userId);
    int getTotalPoints(int userId);
}
