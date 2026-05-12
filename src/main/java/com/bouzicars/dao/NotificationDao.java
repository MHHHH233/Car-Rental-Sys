package com.bouzicars.dao;

import com.bouzicars.entity.Notification;
import java.util.List;

public interface NotificationDao {
    Notification save(Notification notification);
    List<Notification> findByUserId(int userId);
    boolean markAsRead(int notificationId);
    boolean markAllAsRead(int userId);
    int countUnread(int userId);
}
