package com.infosys.Vitals_Service.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.Vitals_Service.model.Alert;
import com.infosys.Vitals_Service.model.AlertSeverity;
import com.infosys.Vitals_Service.model.AlertStatus;
import com.infosys.Vitals_Service.service.AlertService;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private static final Logger LOGGER = LoggerFactory.getLogger(AlertController.class);

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping
    public ResponseEntity<List<Alert>> getAllAlerts(@RequestParam(defaultValue = "50") int limit) {
        LOGGER.info("REST GET /api/alerts (limit={})", limit);
        return ResponseEntity.ok(alertService.getAllAlerts(limit));
    }

    @GetMapping("/{alertId}")
    public ResponseEntity<Alert> getAlertById(@PathVariable String alertId) {
        LOGGER.info("REST GET /api/alerts/{}", alertId);
        return alertService.getAlertById(alertId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Alert>> getPatientAlertHistory(@PathVariable String patientId) {
        LOGGER.info("REST GET /api/alerts/patient/{}", patientId);
        return ResponseEntity.ok(alertService.getPatientAlertHistory(patientId));
    }

    @GetMapping("/active")
    public ResponseEntity<List<Alert>> getActiveAlerts() {
        LOGGER.info("REST GET /api/alerts/active");
        return ResponseEntity.ok(alertService.getActiveAlerts());
    }

    @GetMapping("/critical")
    public ResponseEntity<List<Alert>> getCriticalAlerts() {
        LOGGER.info("REST GET /api/alerts/critical");
        return ResponseEntity.ok(alertService.getCriticalAlerts());
    }

    @GetMapping("/status/{statusStr}")
    public ResponseEntity<List<Alert>> getAlertsByStatus(@PathVariable String statusStr) {
        LOGGER.info("REST GET /api/alerts/status/{}", statusStr);
        try {
            AlertStatus status = AlertStatus.valueOf(statusStr.toUpperCase());
            return ResponseEntity.ok(alertService.getAlertsByStatus(status));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/severity/{severityStr}")
    public ResponseEntity<List<Alert>> getAlertsBySeverity(@PathVariable String severityStr) {
        LOGGER.info("REST GET /api/alerts/severity/{}", severityStr);
        try {
            AlertSeverity severity = AlertSeverity.valueOf(severityStr.toUpperCase());
            return ResponseEntity.ok(alertService.getAlertsBySeverity(severity));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<Map<String, Object>> getDashboardSummary() {
        LOGGER.info("REST GET /api/alerts/dashboard/summary");
        return ResponseEntity.ok(alertService.getDashboardSummary());
    }

    @PatchMapping("/{alertId}/acknowledge")
    public ResponseEntity<Alert> acknowledgeAlert(@PathVariable String alertId,
                                                  @RequestParam(required = false) String user) {
        String currentUser = resolveUser(user);
        LOGGER.info("REST PATCH /api/alerts/{}/acknowledge by user={}", alertId, currentUser);
        return ResponseEntity.ok(alertService.acknowledgeAlert(alertId, currentUser));
    }

    @PatchMapping("/{alertId}/resolve")
    public ResponseEntity<Alert> resolveAlert(@PathVariable String alertId,
                                               @RequestParam(required = false) String user) {
        String currentUser = resolveUser(user);
        LOGGER.info("REST PATCH /api/alerts/{}/resolve by user={}", alertId, currentUser);
        return ResponseEntity.ok(alertService.resolveAlert(alertId, currentUser));
    }

    @PatchMapping("/{alertId}/escalate")
    public ResponseEntity<Alert> escalateAlert(@PathVariable String alertId,
                                                @RequestParam(required = false) String user) {
        String currentUser = resolveUser(user);
        LOGGER.info("REST PATCH /api/alerts/{}/escalate by user={}", alertId, currentUser);
        return ResponseEntity.ok(alertService.escalateAlert(alertId, currentUser));
    }

    private String resolveUser(String user) {
        return (user != null && !user.isBlank()) ? user : "Dr. Clinical User";
    }
}
