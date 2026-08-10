package com.infosys.Vitals_Service.dto;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.infosys.Vitals_Service.model.NotificationChannel;
import com.infosys.Vitals_Service.model.NotificationStatus;

public class NotificationEvent {

    private String notificationId;
    private String alertId;
    private String patientId;
    private String patientName;
    private String alertType;
    private String condition;
    private String severity;
    private String message;
    private Double confidence;

    private String recipientRole; // CARDIOLOGIST, ENDOCRINOLOGIST, DOCTOR, NURSE, PATIENT
    private String recipientId;

    private NotificationChannel channel;
    private NotificationStatus status;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS")
    private LocalDateTime createdAt;

    private LocalDateTime sentAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime readAt;

    private String failureReason;
    private Map<String, Object> metadata;

    public NotificationEvent() {
        this.notificationId = UUID.randomUUID().toString();
        this.status = NotificationStatus.PENDING;
        this.createdAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
    }

    public NotificationEvent(String alertId, String patientId, String patientName, String alertType,
                             String condition, String severity, String message, Double confidence,
                             String recipientRole, String recipientId, NotificationChannel channel) {
        this.notificationId = UUID.randomUUID().toString();
        this.alertId = alertId;
        this.patientId = patientId;
        this.patientName = patientName;
        this.alertType = alertType;
        this.condition = condition;
        this.severity = severity;
        this.message = message;
        this.confidence = confidence;
        this.recipientRole = recipientRole;
        this.recipientId = recipientId;
        this.channel = channel;
        this.status = NotificationStatus.PENDING;
        this.createdAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
    }

    // Getters and Setters
    public String getNotificationId() { return notificationId; }
    public void setNotificationId(String notificationId) { this.notificationId = notificationId; }

    public String getAlertId() { return alertId; }
    public void setAlertId(String alertId) { this.alertId = alertId; }

    public String getPatientId() { return patientId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getAlertType() { return alertType; }
    public void setAlertType(String alertType) { this.alertType = alertType; }

    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Double getConfidence() { return confidence; }
    public void setConfidence(Double confidence) { this.confidence = confidence; }

    public String getRecipientRole() { return recipientRole; }
    public void setRecipientRole(String recipientRole) { this.recipientRole = recipientRole; }

    public String getRecipientId() { return recipientId; }
    public void setRecipientId(String recipientId) { this.recipientId = recipientId; }

    public NotificationChannel getChannel() { return channel; }
    public void setChannel(NotificationChannel channel) { this.channel = channel; }

    public NotificationStatus getStatus() { return status; }
    public void setStatus(NotificationStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public LocalDateTime getDeliveredAt() { return deliveredAt; }
    public void setDeliveredAt(LocalDateTime deliveredAt) { this.deliveredAt = deliveredAt; }

    public LocalDateTime getReadAt() { return readAt; }
    public void setReadAt(LocalDateTime readAt) { this.readAt = readAt; }

    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }

    public Map<String, Object> getMetadata() { return metadata; }
    public void setMetadata(Map<String, Object> metadata) { this.metadata = metadata; }
}
