package com.infosys.Vitals_Service.consumer;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.dto.NotificationEvent;
import com.infosys.Vitals_Service.service.AlertRoutingService;
import com.infosys.Vitals_Service.service.NotificationPublisher;

/**
 * Notification Routing Engine Consumer.
 * Consumes AlertEvents from 'alerts-stream' under consumer group 'medisphere-notification-router'.
 * Evaluates clinical recipient roles and publishes routed NotificationEvents to 'notification-stream'.
 */
@Component
public class NotificationRoutingConsumer {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationRoutingConsumer.class);

    private final AlertRoutingService alertRoutingService;
    private final NotificationPublisher notificationPublisher;

    public NotificationRoutingConsumer(AlertRoutingService alertRoutingService,
                                       NotificationPublisher notificationPublisher) {
        this.alertRoutingService = alertRoutingService;
        this.notificationPublisher = notificationPublisher;
    }

    @KafkaListener(
            topics = "${medisphere.kafka.topics.alerts-stream:alerts-stream}",
            groupId = "medisphere-notification-router",
            containerFactory = "alertKafkaListenerContainerFactory")
    public void consumeAlertForRouting(AlertEvent event) {
        if (event == null || event.getPatientId() == null) return;

        LOGGER.info("NotificationRoutingConsumer processing AlertEvent [id={}, condition={}, severity={}]",
                event.getAlertId(), event.getCondition(), event.getSeverity());

        try {
            List<NotificationEvent> notifications = alertRoutingService.routeAlert(event);
            for (NotificationEvent notif : notifications) {
                notificationPublisher.publishNotification(notif);
            }
        } catch (Exception ex) {
            LOGGER.error("Failed to route AlertEvent [id={}]: {}", event.getAlertId(), ex.getMessage(), ex);
        }
    }
}
