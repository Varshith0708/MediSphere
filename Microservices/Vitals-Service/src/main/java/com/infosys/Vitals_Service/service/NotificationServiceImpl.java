package com.infosys.Vitals_Service.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.infosys.Vitals_Service.dto.NotificationEvent;
import com.infosys.Vitals_Service.model.Alert;
import com.infosys.Vitals_Service.model.AlertStatus;
import com.infosys.Vitals_Service.model.Notification;
import com.infosys.Vitals_Service.model.NotificationStatus;
import com.infosys.Vitals_Service.repository.AlertRepository;
import com.infosys.Vitals_Service.repository.NotificationRepository;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationServiceImpl.class);

    private final NotificationRepository notificationRepository;
    private final AlertRepository alertRepository;
    private final NotificationDeliveryService deliveryService;

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                   AlertRepository alertRepository,
                                   NotificationDeliveryService deliveryService) {
        this.notificationRepository = notificationRepository;
        this.alertRepository = alertRepository;
        this.deliveryService = deliveryService;
    }

    @Override
    public Notification saveAndDeliverNotification(NotificationEvent event) {
        if (event == null) return null;

        // 1. Process delivery via delivery service abstraction
        NotificationEvent processedEvent = deliveryService.send(event);

        // 2. Map into Notification MongoDB document
        Notification notification = new Notification();
        notification.setNotificationId(processedEvent.getNotificationId());
        notification.setAlertId(processedEvent.getAlertId());
        notification.setPatientId(processedEvent.getPatientId());
        notification.setPatientName(processedEvent.getPatientName());
        notification.setAlertType(processedEvent.getAlertType());
        notification.setCondition(processedEvent.getCondition());
        notification.setSeverity(processedEvent.getSeverity());
        notification.setMessage(processedEvent.getMessage());
        notification.setConfidence(processedEvent.getConfidence());
        notification.setRecipientRole(processedEvent.getRecipientRole());
        notification.setRecipientId(processedEvent.getRecipientId());
        notification.setChannel(processedEvent.getChannel());
        notification.setStatus(processedEvent.getStatus());
        notification.setCreatedAt(processedEvent.getCreatedAt());
        notification.setSentAt(processedEvent.getSentAt());
        notification.setDeliveredAt(processedEvent.getDeliveredAt());
        notification.setFailureReason(processedEvent.getFailureReason());

        Notification saved = notificationRepository.save(notification);
        LOGGER.info("Persisted Notification [id={}, role={}, status={}]",
                saved.getNotificationId(), saved.getRecipientRole(), saved.getStatus());

        // 3. Section 12: Update corresponding AlertStatus ONLY if notification processing succeeded
        if (processedEvent.getStatus() == NotificationStatus.DELIVERED && processedEvent.getAlertId() != null) {
            Optional<Alert> alertOpt = alertRepository.findByAlertId(processedEvent.getAlertId());
            if (alertOpt.isPresent()) {
                Alert alert = alertOpt.get();
                if (alert.getStatus() == AlertStatus.NEW || alert.getStatus() == AlertStatus.SENT) {
                    alert.setStatus(AlertStatus.DELIVERED);
                    alert.setUpdatedAt(LocalDateTime.now(java.time.ZoneId.systemDefault()));
                    alertRepository.save(alert);
                    LOGGER.info("Updated Alert [id={}] status to DELIVERED", alert.getAlertId());
                }
            }
        }

        return saved;
    }

    @Override
    public List<Notification> getAllNotifications(int limit) {
        return notificationRepository.findTop50ByOrderByCreatedAtDesc();
    }

    @Override
    public Optional<Notification> getNotificationById(String notificationId) {
        return notificationRepository.findByNotificationId(notificationId);
    }

    @Override
    public List<Notification> getPatientNotifications(String patientId) {
        return notificationRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }

    @Override
    public List<Notification> getRecipientNotifications(String recipientId) {
        // Try recipientId first (e.g. ROLE_CARDIOLOGIST), fallback to recipientRole
        List<Notification> byId = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(recipientId);
        if (byId.isEmpty()) {
            return notificationRepository.findByRecipientRoleOrderByCreatedAtDesc(recipientId.toUpperCase());
        }
        return byId;
    }

    @Override
    public List<Notification> getUnreadNotifications() {
        return notificationRepository.findByStatusNotOrderByCreatedAtDesc(NotificationStatus.READ);
    }

    @Override
    public Notification markAsRead(String notificationId) {
        Notification notification = notificationRepository.findByNotificationId(notificationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found: " + notificationId));

        notification.setStatus(NotificationStatus.READ);
        notification.setReadAt(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        return notificationRepository.save(notification);
    }
}
