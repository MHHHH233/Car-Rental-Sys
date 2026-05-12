package com.bouzicars.service;

import com.bouzicars.dao.LoyaltyDao;
import com.bouzicars.dao.UserDao;
import com.bouzicars.dao.impl.LoyaltyDaoImpl;
import com.bouzicars.dao.impl.UserDaoImpl;
import com.bouzicars.entity.LoyaltyTransaction;

import java.math.BigDecimal;

public class LoyaltyService {

    private final LoyaltyDao loyaltyDao;
    private final UserDao userDao;

    public LoyaltyService() {
        this.loyaltyDao = new LoyaltyDaoImpl();
        this.userDao = new UserDaoImpl();
    }

    public void awardPointsForReservation(int userId, BigDecimal totalPrice) {
        // Business Rule: 10 DH = 1 point
        int pointsEarned = totalPrice.divideToIntegralValue(BigDecimal.TEN).intValue();

        if (pointsEarned > 0) {
            LoyaltyTransaction t = new LoyaltyTransaction();
            t.setUserId(userId);
            t.setPoints(pointsEarned);
            t.setReason("Reservation completed");

            loyaltyDao.save(t);
            userDao.updateLoyaltyPoints(userId, pointsEarned);
        }
    }
    
    public void redeemPoints(int userId, int pointsToRedeem, String rewardReason) {
        int currentPoints = loyaltyDao.getTotalPoints(userId);
        
        if (currentPoints < pointsToRedeem) {
            throw new IllegalArgumentException("Insufficient loyalty points.");
        }
        
        LoyaltyTransaction t = new LoyaltyTransaction();
        t.setUserId(userId);
        t.setPoints(-pointsToRedeem); // Negative points for redemption
        t.setReason("Redeemed: " + rewardReason);

        loyaltyDao.save(t);
        userDao.updateLoyaltyPoints(userId, -pointsToRedeem);
    }
}
