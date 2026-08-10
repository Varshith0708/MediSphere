package com.infosys.Vitals_Service.consumer;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.AlertEvent;
import com.infosys.Vitals_Service.dto.PatientVitalsEvent;
import com.infosys.Vitals_Service.engine.AnomalyDetectorService;
import com.infosys.Vitals_Service.engine.ClinicalCondition;
import com.infosys.Vitals_Service.engine.ClinicalRuleEngine;
import com.infosys.Vitals_Service.service.AlertPublisher;

/**
 * Real-time Vitals Consumer for Anomaly Detection & Clinical Rule Evaluation.
 * Subscribes to 'vitals-stream' under consumer group 'medisphere-alert-engine'.
 * Runs independently from HealthTwin-Service consumer.
 */
@Component
public class VitalsAnomalyConsumer {

    private static final Logger LOGGER = LoggerFactory.getLogger(VitalsAnomalyConsumer.class);
    private static final long DEDUPLICATION_WINDOW_MS = 120_000L; // 2 minute sliding window for repeat alerts

    private final ClinicalRuleEngine clinicalRuleEngine;
    private final AnomalyDetectorService anomalyDetectorService;
    private final AlertPublisher alertPublisher;

    // Deduplication tracking map: deduplicationKey -> lastAlertTimestamp
    private final Map<String, Long> lastAlertTimeMap = new ConcurrentHashMap<>();

    public VitalsAnomalyConsumer(ClinicalRuleEngine clinicalRuleEngine,
                                 AnomalyDetectorService anomalyDetectorService,
                                 AlertPublisher alertPublisher) {
        this.clinicalRuleEngine = clinicalRuleEngine;
        this.anomalyDetectorService = anomalyDetectorService;
        this.alertPublisher = alertPublisher;
    }

    @KafkaListener(
            topics = "${medisphere.kafka.topics.vitals-stream:vitals-stream}",
            groupId = "medisphere-alert-engine")
    public void consumeVitalsForAnomaly(PatientVitalsEvent event) {
        if (event == null || event.getPatientId() == null || event.getPatientId().isBlank()) {
            return;
        }

        LOGGER.info("VitalsAnomalyConsumer processing vitals-stream event for patientId={}", event.getPatientId());

        // 1. Evaluate Rule Engine conditions
        List<ClinicalCondition> conditions = clinicalRuleEngine.evaluate(event);

        // 2. Query AI / Statistical Anomaly Detector
        Map<String, Object> aiAnomalyResult = anomalyDetectorService.detectAnomaly(event);

        // If no rule conditions or AI anomaly detected, event is normal
        boolean aiDetected = Boolean.TRUE.equals(aiAnomalyResult.get("anomaly_detected"));
        if (conditions.isEmpty() && !aiDetected) {
            LOGGER.info("Vitals evaluation for patientId={}: NORMAL. No alert generated.", event.getPatientId());
            return;
        }

        // 3. Build vital snapshot
        Map<String, Object> vitalSnapshot = new HashMap<>();
        vitalSnapshot.put("heartRate", event.getHeartRate());
        vitalSnapshot.put("bloodPressure", event.getBloodPressure());
        vitalSnapshot.put("spo2", event.getOxygenLevel());
        vitalSnapshot.put("temperature", event.getTemperature());
        vitalSnapshot.put("glucose", event.getGlucose());
        vitalSnapshot.put("respiration", event.getRespiration());
        vitalSnapshot.put("simulationMode", event.getSimulationMode());

        // 4. Process each detected condition
        for (ClinicalCondition cond : conditions) {
            String deduplicationKey = event.getPatientId() + ":" + cond.getCondition();
            long now = System.currentTimeMillis();
            Long lastTime = lastAlertTimeMap.get(deduplicationKey);

            if (lastTime != null && (now - lastTime) < DEDUPLICATION_WINDOW_MS) {
                LOGGER.info("Duplicate alert suppressed by window deduplication key='{}' (elapsed {}s < 120s)",
                        deduplicationKey, (now - lastTime) / 1000);
                continue;
            }

            // Record timestamp for deduplication
            lastAlertTimeMap.put(deduplicationKey, now);

            AlertEvent alertEvent = new AlertEvent(
                    event.getPatientId(),
                    "CRITICAL_VITAL_ALERT",
                    cond.getCondition(),
                    cond.getSeverity(),
                    cond.getMessage(),
                    cond.getConfidence(),
                    "CLINICAL_RULE_ENGINE",
                    vitalSnapshot
            );

            // Publish AlertEvent to alerts-stream
            alertPublisher.publishAlert(alertEvent);
        }

        // 5. If AI Anomaly service flagged anomaly not covered by basic rules
        if (aiDetected && conditions.isEmpty()) {
            String condName = "STATISTICAL_VITAL_ANOMALY";
            String deduplicationKey = event.getPatientId() + ":" + condName;
            long now = System.currentTimeMillis();
            Long lastTime = lastAlertTimeMap.get(deduplicationKey);

            if (lastTime == null || (now - lastTime) >= DEDUPLICATION_WINDOW_MS) {
                lastAlertTimeMap.put(deduplicationKey, now);
                
                Double conf = aiAnomalyResult.get("confidence") instanceof Number
                        ? ((Number) aiAnomalyResult.get("confidence")).doubleValue() : 88.0;
                String risk = aiAnomalyResult.get("risk") != null ? aiAnomalyResult.get("risk").toString() : "HIGH";
                
                AlertEvent aiAlert = new AlertEvent(
                        event.getPatientId(),
                        "AI_ANOMALY_ALERT",
                        condName,
                        "Critical".equalsIgnoreCase(risk) ? "CRITICAL" : "HIGH",
                        "AI Anomaly Detector flagged abnormal vital pattern",
                        conf,
                        "AI_ANOMALY_DETECTOR",
                        vitalSnapshot
                );
                alertPublisher.publishAlert(aiAlert);
            }
        }
    }
}
