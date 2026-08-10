package com.infosys.Vitals_Service.service;

import java.util.List;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.dto.NotificationEvent;

public interface AlertRoutingService {
    List<NotificationEvent> routeAlert(AlertEvent alertEvent);
}
