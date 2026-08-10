package com.infosys.Vitals_Service.service;

import com.infosys.Vitals_Service.dto.NotificationEvent;

public interface NotificationPublisher {
    void publishNotification(NotificationEvent event);
}
