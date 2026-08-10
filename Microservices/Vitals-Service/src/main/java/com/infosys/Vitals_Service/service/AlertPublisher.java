package com.infosys.Vitals_Service.service;

import com.infosys.Vitals_Service.dto.AlertEvent;

public interface AlertPublisher {
    void publishAlert(AlertEvent alertEvent);
}
