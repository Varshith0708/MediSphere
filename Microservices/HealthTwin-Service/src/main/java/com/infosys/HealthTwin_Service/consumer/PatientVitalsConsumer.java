package com.infosys.HealthTwin_Service.consumer;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import com.infosys.HealthTwin_Service.dto.PatientVitalsEvent;
import com.infosys.HealthTwin_Service.model.HealthTwin;

@Component
public class PatientVitalsConsumer {

    private static final Logger LOGGER = LoggerFactory.getLogger(PatientVitalsConsumer.class);

    private final MongoTemplate mongoTemplate;
    private final RestTemplate restTemplate;

    @Value("${medisphere.prediction.url:http://localhost:8086}")
    private String predictionServiceUrl;

    @Value("${medisphere.prediction.auto:true}")
    private boolean autoPredictEnabled;

    public PatientVitalsConsumer(MongoTemplate mongoTemplate, RestTemplate restTemplate) {
        this.mongoTemplate = mongoTemplate;
        this.restTemplate = restTemplate;
    }

    @KafkaListener(
            topics = "${medisphere.kafka.topics.vitals-stream:vitals-stream}",
            groupId = "${spring.kafka.consumer.group-id}")
    public void consume(PatientVitalsEvent event) {
        if (event.getPatientId() == null || event.getPatientId().isBlank()) {
            LOGGER.warn("Received vitals event without patientId");
            return;
        }

        LOGGER.info("Consuming Kafka vital sign event for patientId={}", event.getPatientId());

        // Update latestVitals in HealthTwin document
        Map<String, Object> latestVitals = new LinkedHashMap<>();
        latestVitals.put("heartRate", event.getHeartRate());
        latestVitals.put("bloodPressure", event.getBloodPressure());
        latestVitals.put("oxygenSaturation", event.getOxygenLevel());
        latestVitals.put("temperature", event.getTemperature());
        latestVitals.put("timestamp", event.getTimestamp());
        latestVitals.put("respiration", event.getRespiration());
        latestVitals.put("glucose", event.getGlucose());
        latestVitals.put("simulationMode", event.getSimulationMode());
        
        // Smartwatch device details
        latestVitals.put("deviceId", event.getDeviceId());
        latestVitals.put("deviceName", event.getDeviceName());
        latestVitals.put("deviceType", event.getDeviceType());
        latestVitals.put("manufacturer", event.getManufacturer());
        latestVitals.put("firmwareVersion", event.getFirmwareVersion());
        latestVitals.put("batteryLevel", event.getBatteryLevel());

        Query query = Query.query(Criteria.where("patientId").is(event.getPatientId()));
        Update update = new Update()
                .set("latestVitals", latestVitals)
                .set("lastUpdated", LocalDate.now(java.time.ZoneId.systemDefault()))
                .setOnInsert("height", 175.0)
                .setOnInsert("weight", 80.0)
                .setOnInsert("bloodGroup", "O+")
                .setOnInsert("allergies", java.util.List.of("Dust"))
                .setOnInsert("chronicDiseases", java.util.List.of("None"))
                .setOnInsert("currentMedications", java.util.List.of("None"))
                .setOnInsert("riskScore", 95.0);

        mongoTemplate.upsert(query, update, HealthTwin.class);

        // Fetch health twin height/weight to calculate BMI
        HealthTwin twin = mongoTemplate.findOne(query, HealthTwin.class);
        double height = twin != null ? twin.getHeight() : 170.0;
        double weight = twin != null ? twin.getWeight() : 70.0;
        double heightM = height / 100.0;
        double bmi = weight / (heightM * heightM);

        // Auto trigger AI prediction in the background
        if (autoPredictEnabled) {
            triggerBackgroundPrediction(event, bmi, twin);
        }
    }

    private void triggerBackgroundPrediction(PatientVitalsEvent event, double bmi, HealthTwin twin) {
        String patientId = event.getPatientId();
        try {
            LOGGER.info("Triggering background dual AI predictions for patientId={}", patientId);
            
            // Retrieve demographic details directly from MongoDB 'patients' collection
            Map patientDoc = mongoTemplate.findOne(
                    Query.query(Criteria.where("patientId").is(patientId)),
                    Map.class,
                    "patients"
            );
            
            int age = 40;
            int gender = 1; // Male default
            if (patientDoc != null) {
                Object dob = patientDoc.get("dob");
                age = calculateAge(dob);
                Object gen = patientDoc.get("gender");
                if (gen != null && ("female".equalsIgnoreCase(gen.toString()) || "f".equalsIgnoreCase(gen.toString()) || "0".equals(gen.toString()))) {
                    gender = 0;
                }
            }

            // Split blood pressure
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

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.putAll(Map.of(
                "age", age,
                "gender", gender,
                "bmi", bmi,
                "systolicBP", systolic,
                "diastolicBP", diastolic,
                "heartRate", event.getHeartRate()
            ));
            
            requestBody.put("maxHeartRate", event.getMaxHeartRate() != null ? event.getMaxHeartRate() : 150);
            requestBody.put("cholesterol", event.getCholesterol() != null ? event.getCholesterol() : 200);
            requestBody.put("glucose", event.getGlucose() != null ? event.getGlucose() : 90);
            requestBody.put("hba1c", event.getGlucose() != null && event.getGlucose() > 140 ? 6.5 : 5.4);
            requestBody.put("smokingStatus", event.getSmokingStatus() != null ? event.getSmokingStatus() : false);
            requestBody.put("diabetesStatus", event.getDiabetesStatus() != null ? event.getDiabetesStatus() : false);
            requestBody.put("exerciseAngina", event.getExerciseAngina() != null ? event.getExerciseAngina() : false);
            requestBody.put("chestPainType", event.getChestPainType() != null ? event.getChestPainType() : "ASY");
            requestBody.put("restingEcg", event.getRestingEcg() != null ? event.getRestingEcg() : "Normal");
            requestBody.put("oldPeak", event.getOldPeak() != null ? event.getOldPeak() : 0.0);
            requestBody.put("stSlope", event.getStSlope() != null ? event.getStSlope() : "Up");
            requestBody.put("familyHistory", event.getFamilyHistory() != null ? event.getFamilyHistory() : false);

            String url = predictionServiceUrl + "/api/predictions/" + patientId;
            LOGGER.info("Sending HTTP POST to prediction-service at: {}", url);
            
            // Dispatch request
            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestBody, Map.class);
            Map responseBody = response.getBody();
            
            if (responseBody != null) {
                Map cvd = (Map) responseBody.get("cvd");
                Map diabetes = (Map) responseBody.get("diabetes");
                
                double cvdProb = cvd != null && cvd.get("probability") != null ? ((Number) cvd.get("probability")).doubleValue() : 0.0;
                double diabProb = diabetes != null && diabetes.get("probability") != null ? ((Number) diabetes.get("probability")).doubleValue() : 0.0;
                
                // Recalculate twin risk score: max of both risk assessments * 100
                double updatedRiskScore = Math.max(cvdProb, diabProb) * 100;
                
                LOGGER.info("Calculated updated HealthTwin RiskScore={} for patientId={}", updatedRiskScore, patientId);
                mongoTemplate.updateFirst(
                        Query.query(Criteria.where("patientId").is(patientId)),
                        Update.update("riskScore", Math.round(updatedRiskScore * 10.0) / 10.0),
                        HealthTwin.class
                );
            }
        } catch (Exception ex) {
            LOGGER.error("Prediction inference trigger failed or AI-service was unavailable for patientId={}: {}", patientId, ex.getMessage());
        }
    }

    private int calculateAge(Object dobVal) {
        if (dobVal == null) return 40;
        try {
            if (dobVal instanceof LocalDate) {
                return java.time.Period.between((LocalDate) dobVal, LocalDate.now()).getYears();
            }
            if (dobVal instanceof java.time.Instant) {
                LocalDate dob = ((java.time.Instant) dobVal).atZone(java.time.ZoneId.systemDefault()).toLocalDate();
                return java.time.Period.between(dob, LocalDate.now()).getYears();
            }
            if (dobVal instanceof java.util.Date) {
                LocalDate dob = ((java.util.Date) dobVal).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
                return java.time.Period.between(dob, LocalDate.now()).getYears();
            }
            String str = dobVal.toString();
            LocalDate dob = LocalDate.parse(str.substring(0, 10));
            return java.time.Period.between(dob, LocalDate.now()).getYears();
        } catch (Exception ex) {
            return 40;
        }
    }
}