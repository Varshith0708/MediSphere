package com.infosys.HealthTwin_Service.service;

import java.util.Map;
import java.util.Optional;

import com.infosys.HealthTwin_Service.model.HealthTwin;

public interface HealthTwinService {

    HealthTwin createTwin(HealthTwin healthTwin);

    Optional<HealthTwin> getTwin(String patientId);

    HealthTwin updateTwin(String patientId, HealthTwin healthTwin);

    Map<String, Object> calculateHealthScore(String patientId);
}
