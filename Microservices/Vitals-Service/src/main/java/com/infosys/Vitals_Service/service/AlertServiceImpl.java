package com.infosys.Vitals_Service.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.model.Alert;
import com.infosys.Vitals_Service.model.AlertSeverity;
import com.infosys.Vitals_Service.model.AlertStatus;
import com.infosys.Vitals_Service.repository.AlertRepository;

@Service
public class AlertServiceImpl implements AlertService {

    private static final Logger LOGGER = LoggerFactory.getLogger(AlertServiceImpl.class);
    private static final List<AlertStatus> ACTIVE_STATUSES = List.of(
            AlertStatus.NEW, AlertStatus.SENT, AlertStatus.DELIVERED, AlertStatus.ACKNOWLEDGED, AlertStatus.ESCALATED
    );

    private final AlertRepository alertRepository;

    public AlertServiceImpl(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    @Override
    public Alert processIncomingAlertEvent(AlertEvent event) {
        if (event == null || event.getPatientId() == null) {
            LOGGER.warn("Cannot process null or invalid AlertEvent");
            return null;
        }

        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());
        LocalDateTime windowStart = now.minusSeconds(120);

        // Persistence-level duplicate protection
        Optional<Alert> existingActive = alertRepository
                .findFirstByPatientIdAndConditionAndStatusInAndUpdatedAtAfter(
                        event.getPatientId(),
                        event.getCondition(),
                        ACTIVE_STATUSES,
                        windowStart
                );

        if (existingActive.isPresent()) {
            Alert existing = existingActive.get();
            LOGGER.info("Persistence Deduplication: Active alert [id={}] found for patientId={} and condition='{}'. Updating snapshot and timestamp.",
                    existing.getAlertId(), event.getPatientId(), event.getCondition());

            existing.setUpdatedAt(now);
            if (event.getVitalSnapshot() != null) {
                existing.setVitalSnapshot(event.getVitalSnapshot());
            }
            if (event.getConfidence() != null) {
                existing.setConfidence(event.getConfidence());
            }
            return alertRepository.save(existing);
        }

        // Create new Alert document
        Alert alert = new Alert();
        alert.setAlertId(event.getAlertId() != null ? event.getAlertId() : java.util.UUID.randomUUID().toString());
        alert.setPatientId(event.getPatientId());
        alert.setPatientName(event.getPatientName() != null ? event.getPatientName() : "Patient " + event.getPatientId());
        alert.setAlertType(event.getAlertType() != null ? event.getAlertType() : "CRITICAL_VITAL_ALERT");
        alert.setCondition(event.getCondition() != null ? event.getCondition() : "ABNORMAL_VITAL");

        // Parse severity
        AlertSeverity severity = AlertSeverity.HIGH;
        if (event.getSeverity() != null) {
            try {
                severity = AlertSeverity.valueOf(event.getSeverity().toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }
        alert.setSeverity(severity);

        alert.setMessage(event.getMessage() != null ? event.getMessage() : "Abnormal vital sign detected");
        alert.setConfidence(event.getConfidence() != null ? event.getConfidence() : 90.0);
        alert.setDetectedAt(event.getDetectedAt() != null ? event.getDetectedAt() : now);
        alert.setSource(event.getSource() != null ? event.getSource() : "CLINICAL_RULE_ENGINE");
        alert.setDeduplicationKey(event.getDeduplicationKey() != null ? event.getDeduplicationKey() : event.getPatientId() + ":" + event.getCondition());
        alert.setVitalSnapshot(event.getVitalSnapshot());
        alert.setStatus(AlertStatus.NEW);

        Alert saved = alertRepository.save(alert);
        LOGGER.info("Successfully persisted new Alert [alertId={}, patientId={}, condition={}, severity={}, status=NEW]",
                saved.getAlertId(), saved.getPatientId(), saved.getCondition(), saved.getSeverity());
        return saved;
    }

    @Override
    public List<Alert> getAllAlerts(int limit) {
        return alertRepository.findTop50ByOrderByDetectedAtDesc();
    }

    @Override
    public Optional<Alert> getAlertById(String alertId) {
        return alertRepository.findByAlertId(alertId);
    }

    @Override
    public List<Alert> getPatientAlertHistory(String patientId) {
        return alertRepository.findByPatientIdOrderByDetectedAtDesc(patientId);
    }

    @Override
    public List<Alert> getActiveAlerts() {
        return alertRepository.findByStatusInOrderByDetectedAtDesc(ACTIVE_STATUSES);
    }

    @Override
    public List<Alert> getCriticalAlerts() {
        return alertRepository.findBySeverityAndStatusInOrderByDetectedAtDesc(AlertSeverity.CRITICAL, ACTIVE_STATUSES);
    }

    @Override
    public List<Alert> getAlertsByStatus(AlertStatus status) {
        return alertRepository.findByStatusOrderByDetectedAtDesc(status);
    }

    @Override
    public List<Alert> getAlertsBySeverity(AlertSeverity severity) {
        return alertRepository.findBySeverityOrderByDetectedAtDesc(severity);
    }

    @Override
    public Map<String, Object> getDashboardSummary() {
        Map<String, Object> summary = new HashMap<>();
        long totalAlerts = alertRepository.count();
        long activeAlerts = alertRepository.countByStatusIn(ACTIVE_STATUSES);
        long criticalAlerts = alertRepository.countBySeverityAndStatusIn(AlertSeverity.CRITICAL, ACTIVE_STATUSES);
        long highAlerts = alertRepository.countBySeverityAndStatusIn(AlertSeverity.HIGH, ACTIVE_STATUSES);
        long mediumAlerts = alertRepository.countBySeverityAndStatusIn(AlertSeverity.MEDIUM, ACTIVE_STATUSES);
        long lowAlerts = alertRepository.countBySeverityAndStatusIn(AlertSeverity.LOW, ACTIVE_STATUSES);

        long newAlerts = alertRepository.findByStatusOrderByDetectedAtDesc(AlertStatus.NEW).size();
        long acknowledgedAlerts = alertRepository.findByStatusOrderByDetectedAtDesc(AlertStatus.ACKNOWLEDGED).size();
        long resolvedAlerts = alertRepository.findByStatusOrderByDetectedAtDesc(AlertStatus.CLOSED).size();
        long escalatedAlerts = alertRepository.findByStatusOrderByDetectedAtDesc(AlertStatus.ESCALATED).size();

        LocalDateTime startOfDay = LocalDateTime.now(java.time.ZoneId.systemDefault()).withHour(0).withMinute(0).withSecond(0);
        long alertsToday = alertRepository.countByCreatedAtAfter(startOfDay);

        summary.put("totalAlerts", totalAlerts);
        summary.put("activeAlerts", activeAlerts);
        summary.put("criticalAlerts", criticalAlerts);
        summary.put("highAlerts", highAlerts);
        summary.put("mediumAlerts", mediumAlerts);
        summary.put("lowAlerts", lowAlerts);
        summary.put("newAlerts", newAlerts);
        summary.put("acknowledgedAlerts", acknowledgedAlerts);
        summary.put("resolvedAlerts", resolvedAlerts);
        summary.put("escalatedAlerts", escalatedAlerts);
        summary.put("alertsToday", alertsToday);

        return summary;
    }

    @Override
    public Alert acknowledgeAlert(String alertId, String user) {
        Alert alert = getAlertByIdOrThrow(alertId);
        if (!alert.getStatus().canTransitionTo(AlertStatus.ACKNOWLEDGED)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Alert [id=" + alertId + "] is in status " + alert.getStatus() + " and cannot be acknowledged.");
        }

        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());
        alert.setStatus(AlertStatus.ACKNOWLEDGED);
        alert.setAcknowledgedBy(user != null ? user : "system_user");
        alert.setAcknowledgedAt(now);
        alert.setUpdatedAt(now);

        LOGGER.info("Alert [id={}] ACKNOWLEDGED by user={}", alertId, alert.getAcknowledgedBy());
        return alertRepository.save(alert);
    }

    @Override
    public Alert resolveAlert(String alertId, String user) {
        Alert alert = getAlertByIdOrThrow(alertId);
        if (!alert.getStatus().canTransitionTo(AlertStatus.CLOSED)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Alert [id=" + alertId + "] is already CLOSED.");
        }

        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());
        alert.setStatus(AlertStatus.CLOSED);
        alert.setResolvedBy(user != null ? user : "system_user");
        alert.setResolvedAt(now);
        alert.setUpdatedAt(now);

        LOGGER.info("Alert [id={}] CLOSED/RESOLVED by user={}", alertId, alert.getResolvedBy());
        return alertRepository.save(alert);
    }

    @Override
    public Alert escalateAlert(String alertId, String user) {
        Alert alert = getAlertByIdOrThrow(alertId);
        if (!alert.getStatus().canTransitionTo(AlertStatus.ESCALATED)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Alert [id=" + alertId + "] is CLOSED and cannot be escalated.");
        }

        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());
        alert.setStatus(AlertStatus.ESCALATED);
        alert.setEscalatedBy(user != null ? user : "system_user");
        alert.setEscalatedAt(now);
        alert.setUpdatedAt(now);

        LOGGER.info("Alert [id={}] ESCALATED by user={}", alertId, alert.getEscalatedBy());
        return alertRepository.save(alert);
    }

    private Alert getAlertByIdOrThrow(String alertId) {
        return alertRepository.findByAlertId(alertId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alert not found with alertId: " + alertId));
    }
}
