package com.infosys.Vitals_Service.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.Vitals_Service.model.Notification;
import com.infosys.Vitals_Service.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationController.class);

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<Notification>> getAllNotifications(@RequestParam(defaultValue = "50") int limit) {
        LOGGER.info("REST GET /api/notifications (limit={})", limit);
        return ResponseEntity.ok(notificationService.getAllNotifications(limit));
    }

    @GetMapping("/{notificationId}")
    public ResponseEntity<Notification> getNotificationById(@PathVariable String notificationId) {
        LOGGER.info("REST GET /api/notifications/{}", notificationId);
        return notificationService.getNotificationById(notificationId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Notification>> getPatientNotifications(@PathVariable String patientId) {
        LOGGER.info("REST GET /api/notifications/patient/{}", patientId);
        return ResponseEntity.ok(notificationService.getPatientNotifications(patientId));
    }

    @GetMapping("/recipient/{recipientId}")
    public ResponseEntity<List<Notification>> getRecipientNotifications(@PathVariable String recipientId) {
        LOGGER.info("REST GET /api/notifications/recipient/{}", recipientId);
        return ResponseEntity.ok(notificationService.getRecipientNotifications(recipientId));
    }

    @GetMapping("/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications() {
        LOGGER.info("REST GET /api/notifications/unread");
        return ResponseEntity.ok(notificationService.getUnreadNotifications());
    }

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<Notification> markAsRead(@PathVariable String notificationId) {
        LOGGER.info("REST PATCH /api/notifications/{}/read", notificationId);
        return ResponseEntity.ok(notificationService.markAsRead(notificationId));
    }
}
