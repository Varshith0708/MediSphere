package com.infosys.Vitals_Service.engine;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.infosys.Vitals_Service.dto.PatientVitalsEvent;

@Service
public class AnomalyDetectorService {

    private static final Logger LOGGER = LoggerFactory.getLogger(AnomalyDetectorService.class);

    private final RestTemplate restTemplate;

    @Value("${medisphere.ai.anomaly.url:http://localhost:5000/anomaly/detect}")
    private String anomalyEndpointUrl;

    public AnomalyDetectorService() {
        this.restTemplate = new RestTemplate();
    }

    public Map<String, Object> detectAnomaly(PatientVitalsEvent event) {
        Map<String, Object> payload = new HashMap<>();
        if (event == null) return payload;

        payload.put("heartRate", event.getHeartRate());
        payload.put("spo2", event.getOxygenLevel());
        payload.put("temperature", event.getTemperature());
        payload.put("glucose", event.getGlucose());

        int systolic = 120;
        int diastolic = 80;
        if (event.getBloodPressure() != null) {
            String[] parts = event.getBloodPressure().split("/");
            if (parts.length == 2) {
                try {
                    systolic = Integer.parseInt(parts[0].trim());
                    diastolic = Integer.parseInt(parts[1].trim());
                } catch (NumberFormatException ignored) {}
            }
        }
        payload.put("systolicBP", systolic);
        payload.put("diastolicBP", diastolic);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(anomalyEndpointUrl, payload, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                LOGGER.info("AI Anomaly service returned detection for patientId={}: risk={}",
                        event.getPatientId(), response.getBody().get("risk"));
                return response.getBody();
            }
        } catch (Exception ex) {
            LOGGER.warn("AI Anomaly detection service unavailable or timed out for patientId={}: {}. Using engine fallback.",
                    event.getPatientId(), ex.getMessage());
        }

        // Rule/Statistical fallback
        Map<String, Object> fallback = new HashMap<>();
        int hr = event.getHeartRate();
        int spo2 = event.getOxygenLevel();

        boolean isAnomalous = hr > 120 || spo2 < 90 || systolic > 180;
        fallback.put("anomaly_detected", isAnomalous);
        fallback.put("risk", isAnomalous ? (hr > 140 || spo2 < 90 || systolic > 180 ? "Critical" : "High") : "Low");
        fallback.put("confidence", isAnomalous ? 90.0 : 98.0);
        fallback.put("source", "STATISTICAL_FALLBACK");
        return fallback;
    }
}
