package com.infosys.Vitals_Service.consumer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.service.AlertService;

/**
 * Alert Management Engine Consumer.
 * Subscribes to 'alerts-stream' under consumer group 'medisphere-alert-management'.
 * Persists incoming AlertEvents to MongoDB 'alerts' collection with status NEW and lifecycle metadata.
 */
@Component
public class AlertConsumer {

    private static final Logger LOGGER = LoggerFactory.getLogger(AlertConsumer.class);

    private final AlertService alertService;

    public AlertConsumer(AlertService alertService) {
        this.alertService = alertService;
    }

    @KafkaListener(
            topics = "${medisphere.kafka.topics.alerts-stream:alerts-stream}",
            groupId = "medisphere-alert-management",
            containerFactory = "alertKafkaListenerContainerFactory")
    public void consumeAlert(AlertEvent event) {
        if (event == null || event.getPatientId() == null) {
            LOGGER.warn("Received invalid or null AlertEvent on alerts-stream. Skipping.");
            return;
        }

        LOGGER.info("AlertConsumer received AlertEvent [id={}, patientId={}, condition={}, severity={}] on alerts-stream",
                event.getAlertId(), event.getPatientId(), event.getCondition(), event.getSeverity());

        try {
            alertService.processIncomingAlertEvent(event);
        } catch (Exception ex) {
            LOGGER.error("Failed to process and persist AlertEvent [id={}] for patientId={}: {}",
                    event.getAlertId(), event.getPatientId(), ex.getMessage(), ex);
        }
    }
}
