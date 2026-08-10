package com.infosys.Vitals_Service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.NotificationEvent;

@Component
@ConditionalOnMissingBean(name = "notificationKafkaTemplate")
public class NotificationPublisherStub implements NotificationPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationPublisherStub.class);

    @Override
    public void publishNotification(NotificationEvent event) {
        if (event != null) {
            LOGGER.info("[STUB] NotificationEvent generated [id={}, role={}] for patientId={}. Kafka offline.",
                    event.getNotificationId(), event.getRecipientRole(), event.getPatientId());
        }
    }
}
