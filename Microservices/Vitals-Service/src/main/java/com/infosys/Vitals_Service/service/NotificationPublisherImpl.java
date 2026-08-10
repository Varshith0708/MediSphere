package com.infosys.Vitals_Service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.NotificationEvent;

@Component
@ConditionalOnBean(name = "notificationKafkaTemplate")
public class NotificationPublisherImpl implements NotificationPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationPublisherImpl.class);

    private final KafkaTemplate<String, NotificationEvent> kafkaTemplate;
    private final String notificationTopicName;

    public NotificationPublisherImpl(
            @Qualifier("notificationKafkaTemplate") KafkaTemplate<String, NotificationEvent> kafkaTemplate,
            @Value("${medisphere.kafka.topics.notification-stream:notification-stream}") String notificationTopicName) {
        this.kafkaTemplate = kafkaTemplate;
        this.notificationTopicName = notificationTopicName;
    }

    @Override
    public void publishNotification(NotificationEvent event) {
        if (event == null) return;
        LOGGER.info("Publishing NotificationEvent [id={}, role={}, patientId={}] to Kafka topic='{}'",
                event.getNotificationId(), event.getRecipientRole(), event.getPatientId(), notificationTopicName);
        kafkaTemplate.send(notificationTopicName, event.getPatientId(), event);
    }
}
