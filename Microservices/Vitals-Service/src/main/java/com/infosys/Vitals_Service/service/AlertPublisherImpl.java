package com.infosys.Vitals_Service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.AlertEvent;

@Component
@ConditionalOnBean(name = "alertKafkaTemplate")
public class AlertPublisherImpl implements AlertPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(AlertPublisherImpl.class);

    private final KafkaTemplate<String, AlertEvent> kafkaTemplate;
    private final String alertsTopicName;
    private final AlertService alertService;

    public AlertPublisherImpl(
            @Qualifier("alertKafkaTemplate") KafkaTemplate<String, AlertEvent> kafkaTemplate,
            @Value("${medisphere.kafka.topics.alerts-stream:alerts-stream}") String alertsTopicName,
            AlertService alertService) {
        this.kafkaTemplate = kafkaTemplate;
        this.alertsTopicName = alertsTopicName;
        this.alertService = alertService;
    }

    @Override
    public void publishAlert(AlertEvent alertEvent) {
        if (alertEvent == null) return;
        LOGGER.info("Publishing AlertEvent [id={}, condition={}, severity={}] for patientId={} to Kafka topic='{}'",
                alertEvent.getAlertId(), alertEvent.getCondition(), alertEvent.getSeverity(),
                alertEvent.getPatientId(), alertsTopicName);
        try {
            kafkaTemplate.send(alertsTopicName, alertEvent.getPatientId(), alertEvent);
        } catch (Exception ex) {
            LOGGER.warn("Failed to send alert to Kafka topic='{}': {}", alertsTopicName, ex.getMessage());
        }
        try {
            alertService.processIncomingAlertEvent(alertEvent);
        } catch (Exception ex) {
            LOGGER.error("Error processing alert event in AlertService for patientId={}: {}", alertEvent.getPatientId(), ex.getMessage());
        }
    }
}
