package com.infosys.Vitals_Service.dto;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonFormat;

public class AlertEvent {

    private String alertId;
    private String patientId;
    private String patientName;
    private String alertType;
    private String condition;
    private String severity;
    private String message;
    private Double confidence;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS")
    private LocalDateTime detectedAt;

    private String source;
    private String deduplicationKey;
    private Map<String, Object> vitalSnapshot;

    public AlertEvent() {
        this.alertId = UUID.randomUUID().toString();
        this.detectedAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
    }

    public AlertEvent(String patientId, String alertType, String condition, String severity,
                      String message, Double confidence, String source, Map<String, Object> vitalSnapshot) {
        this.alertId = UUID.randomUUID().toString();
        this.patientId = patientId;
        this.alertType = alertType;
        this.condition = condition;
        this.severity = severity;
        this.message = message;
        this.confidence = confidence;
        this.detectedAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
        this.source = source;
        this.deduplicationKey = patientId + ":" + condition;
        this.vitalSnapshot = vitalSnapshot;
    }

    // Getters and Setters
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

    public LocalDateTime getDetectedAt() { return detectedAt; }
    public void setDetectedAt(LocalDateTime detectedAt) { this.detectedAt = detectedAt; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getDeduplicationKey() { return deduplicationKey; }
    public void setDeduplicationKey(String deduplicationKey) { this.deduplicationKey = deduplicationKey; }

    public Map<String, Object> getVitalSnapshot() { return vitalSnapshot; }
    public void setVitalSnapshot(Map<String, Object> vitalSnapshot) { this.vitalSnapshot = vitalSnapshot; }
}
