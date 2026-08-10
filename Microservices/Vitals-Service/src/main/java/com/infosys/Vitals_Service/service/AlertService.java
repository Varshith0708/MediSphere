package com.infosys.Vitals_Service.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.model.Alert;
import com.infosys.Vitals_Service.model.AlertSeverity;
import com.infosys.Vitals_Service.model.AlertStatus;

public interface AlertService {

    Alert processIncomingAlertEvent(AlertEvent event);

    List<Alert> getAllAlerts(int limit);

    Optional<Alert> getAlertById(String alertId);

    List<Alert> getPatientAlertHistory(String patientId);

    List<Alert> getActiveAlerts();

    List<Alert> getCriticalAlerts();

    List<Alert> getAlertsByStatus(AlertStatus status);

    List<Alert> getAlertsBySeverity(AlertSeverity severity);

    Map<String, Object> getDashboardSummary();

    Alert acknowledgeAlert(String alertId, String user);

    Alert resolveAlert(String alertId, String user);

    Alert escalateAlert(String alertId, String user);
}
