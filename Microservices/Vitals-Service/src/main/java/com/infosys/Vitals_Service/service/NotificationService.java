package com.infosys.Vitals_Service.service;

import java.util.List;
import java.util.Optional;

import com.infosys.Vitals_Service.dto.NotificationEvent;
import com.infosys.Vitals_Service.model.Notification;
import com.infosys.Vitals_Service.model.NotificationStatus;

public interface NotificationService {

    Notification saveAndDeliverNotification(NotificationEvent event);

    List<Notification> getAllNotifications(int limit);

    Optional<Notification> getNotificationById(String notificationId);

    List<Notification> getPatientNotifications(String patientId);

    List<Notification> getRecipientNotifications(String recipientId);

    List<Notification> getUnreadNotifications();

    Notification markAsRead(String notificationId);
}
