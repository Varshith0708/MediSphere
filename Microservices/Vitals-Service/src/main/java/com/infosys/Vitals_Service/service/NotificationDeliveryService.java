package com.infosys.Vitals_Service.service;

import com.infosys.Vitals_Service.dto.NotificationEvent;

public interface NotificationDeliveryService {
    NotificationEvent send(NotificationEvent event);
}
