package com.infosys.Vitals_Service.consumer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.NotificationEvent;
import com.infosys.Vitals_Service.service.NotificationService;

/**
 * Notification Delivery Consumer.
 * Consumes NotificationEvents from 'notification-stream' under group 'medisphere-notification-delivery'.
 * Executes delivery via channel abstraction, updates Alert status to DELIVERED on success, and persists Notification history to MongoDB.
 */
@Component
public class NotificationDeliveryConsumer {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationDeliveryConsumer.class);

    private final NotificationService notificationService;

    public NotificationDeliveryConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @KafkaListener(
            topics = "${medisphere.kafka.topics.notification-stream:notification-stream}",
            groupId = "medisphere-notification-delivery",
            containerFactory = "notificationKafkaListenerContainerFactory")
    public void consumeNotificationForDelivery(NotificationEvent event) {
        if (event == null || event.getNotificationId() == null) return;

        LOGGER.info("NotificationDeliveryConsumer processing NotificationEvent [id={}, role={}, patientId={}]",
                event.getNotificationId(), event.getRecipientRole(), event.getPatientId());

        try {
            notificationService.saveAndDeliverNotification(event);
        } catch (Exception ex) {
            LOGGER.error("Failed to process delivery for NotificationEvent [id={}]: {}",
                    event.getNotificationId(), ex.getMessage(), ex);
        }
    }
}
