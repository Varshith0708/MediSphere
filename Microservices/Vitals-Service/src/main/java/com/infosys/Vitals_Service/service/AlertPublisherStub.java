package com.infosys.Vitals_Service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.AlertEvent;

@Component
@ConditionalOnMissingBean(name = "alertKafkaTemplate")
public class AlertPublisherStub implements AlertPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(AlertPublisherStub.class);

    private final AlertService alertService;

    public AlertPublisherStub(AlertService alertService) {
        this.alertService = alertService;
    }

    @Override
    public void publishAlert(AlertEvent alertEvent) {
        if (alertEvent != null) {
            LOGGER.info("[STUB] AlertEvent detected [id={}, condition={}, severity={}] for patientId={}.",
                    alertEvent.getAlertId(), alertEvent.getCondition(), alertEvent.getSeverity(), alertEvent.getPatientId());
            try {
                alertService.processIncomingAlertEvent(alertEvent);
            } catch (Exception ex) {
                LOGGER.error("Error processing alert event in AlertPublisherStub for patientId={}: {}", alertEvent.getPatientId(), ex.getMessage());
            }
        }
    }
}
