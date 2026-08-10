package com.infosys.Vitals_Service.service;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.dto.NotificationEvent;
import com.infosys.Vitals_Service.model.NotificationChannel;

@Service
public class AlertRoutingServiceImpl implements AlertRoutingService {

    private static final Logger LOGGER = LoggerFactory.getLogger(AlertRoutingServiceImpl.class);

    @Override
    public List<NotificationEvent> routeAlert(AlertEvent event) {
        List<NotificationEvent> notifications = new ArrayList<>();
        if (event == null || event.getPatientId() == null) return notifications;

        String condition = event.getCondition() != null ? event.getCondition().toUpperCase() : "";
        String severity = event.getSeverity() != null ? event.getSeverity().toUpperCase() : "HIGH";

        List<String> targetRoles = new ArrayList<>();

        // Role routing rules based on clinical condition
        if ("POSSIBLE_AFIB".equals(condition) || "TACHYCARDIA".equals(condition)) {
            targetRoles.add("CARDIOLOGIST");
        } else if ("HYPERTENSION_CRISIS".equals(condition)) {
            targetRoles.add("CARDIOLOGIST");
            targetRoles.add("DOCTOR");
        } else if ("HYPOXEMIA".equals(condition) || "HIGH_FEVER".equals(condition)) {
            targetRoles.add("DOCTOR");
            targetRoles.add("NURSE");
        } else if ("DIABETES_ABNORMALITY".equals(condition)) {
            targetRoles.add("ENDOCRINOLOGIST");
        } else {
            targetRoles.add("DOCTOR");
        }

        // Section 5: CRITICAL severity expands target recipients to DOCTOR, NURSE, PATIENT
        if ("CRITICAL".equals(severity)) {
            if (!targetRoles.contains("DOCTOR")) targetRoles.add("DOCTOR");
            if (!targetRoles.contains("NURSE")) targetRoles.add("NURSE");
            if (!targetRoles.contains("PATIENT")) targetRoles.add("PATIENT");
        }

        for (String role : targetRoles) {
            String recipientId = "ROLE_" + role;
            NotificationChannel channel = NotificationChannel.IN_APP; // Local dev default

            NotificationEvent notif = new NotificationEvent(
                    event.getAlertId(),
                    event.getPatientId(),
                    event.getPatientName() != null ? event.getPatientName() : "Patient " + event.getPatientId(),
                    event.getAlertType(),
                    event.getCondition(),
                    event.getSeverity(),
                    event.getMessage(),
                    event.getConfidence(),
                    role,
                    recipientId,
                    channel
            );
            notifications.add(notif);
        }

        LOGGER.info("AlertRoutingService routed AlertEvent [id={}, condition={}, severity={}] to {} recipient role(s): {}",
                event.getAlertId(), event.getCondition(), event.getSeverity(), notifications.size(), targetRoles);
        return notifications;
    }
}
