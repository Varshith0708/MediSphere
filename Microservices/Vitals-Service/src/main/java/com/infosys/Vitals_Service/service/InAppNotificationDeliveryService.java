package com.infosys.Vitals_Service.service;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.infosys.Vitals_Service.dto.NotificationEvent;
import com.infosys.Vitals_Service.model.NotificationChannel;
import com.infosys.Vitals_Service.model.NotificationStatus;

@Service
public class InAppNotificationDeliveryService implements NotificationDeliveryService {

    private static final Logger LOGGER = LoggerFactory.getLogger(InAppNotificationDeliveryService.class);

    @Override
    public NotificationEvent send(NotificationEvent event) {
        if (event == null) return null;

        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());
        event.setSentAt(now);

        if (event.getChannel() == NotificationChannel.IN_APP) {
            event.setStatus(NotificationStatus.DELIVERED);
            event.setDeliveredAt(now);
            LOGGER.info("[IN_APP DELIVERY SUCCESS] Notification [id={}] delivered to role '{}' for patientId={}",
                    event.getNotificationId(), event.getRecipientRole(), event.getPatientId());
        } else if (event.getChannel() == NotificationChannel.EMAIL || event.getChannel() == NotificationChannel.SMS) {
            // External channels not configured in local dev environment
            event.setStatus(NotificationStatus.FAILED);
            event.setFailureReason("External provider (" + event.getChannel() + ") credentials not configured in local environment.");
            LOGGER.warn("[DELIVERY UN-CONFIGURED] Notification [id={}] failed: {}",
                    event.getNotificationId(), event.getFailureReason());
        } else {
            event.setStatus(NotificationStatus.DELIVERED);
            event.setDeliveredAt(now);
        }

        return event;
    }
}
