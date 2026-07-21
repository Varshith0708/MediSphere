package com.infosys.ai_prediction_service.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.infosys.ai_prediction_service.config.PredictionWebSocketHandler;
import com.infosys.ai_prediction_service.dto.PredictionRequest;
import com.infosys.ai_prediction_service.model.Prediction;
import com.infosys.ai_prediction_service.repository.PredictionRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/predictions")
@Tag(name = "Prediction Controller", description = "Endpoints for running Cardiovascular and Diabetes risk calculations")
public class PredictionController {

    private static final Logger LOGGER = LoggerFactory.getLogger(PredictionController.class);

    private final PredictionRepository predictionRepository;
    private final RestTemplate restTemplate;
    private final PredictionWebSocketHandler webSocketHandler;
    private final ObjectMapper objectMapper;

    @Value("${medisphere.flask.url:http://localhost:5000}")
    private String flaskUrl;

    @Value("${medisphere.explainability.url:http://localhost:8087}")
    private String explainabilityServiceUrl;

    public PredictionController(PredictionRepository predictionRepository, 
                                RestTemplate restTemplate,
                                PredictionWebSocketHandler webSocketHandler,
                                ObjectMapper objectMapper) {
        this.predictionRepository = predictionRepository;
        this.restTemplate = restTemplate;
        this.webSocketHandler = webSocketHandler;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/{patientId}")
    @Operation(summary = "Calculate and store CVD & Diabetes prediction risks for a patient")
    public ResponseEntity<?> predictRisks(
            @PathVariable String patientId,
            @RequestBody PredictionRequest request,
            @RequestHeader(value = "X-Request-ID", required = false) String requestId) {

        if (requestId == null || requestId.isBlank()) {
            requestId = UUID.randomUUID().toString();
        }

        long startTime = System.currentTimeMillis();
        LOGGER.info("[Request ID: {}] Starting risk prediction calculation for patient: {}", requestId, patientId);

        // Map request payload to Flask model feature structure
        Map<String, Object> flaskPayload = new HashMap<>();
        flaskPayload.put("Age", request.getAge());
        flaskPayload.put("Gender", request.getGender());
        flaskPayload.put("BMI", request.getBmi());
        flaskPayload.put("systolicBP", request.getSystolicBP());
        flaskPayload.put("diastolicBP", request.getDiastolicBP());
        flaskPayload.put("HeartRate", request.getHeartRate());
        flaskPayload.put("MaxHR", request.getMaxHeartRate());
        flaskPayload.put("Cholesterol", request.getCholesterol());
        flaskPayload.put("Glucose", request.getGlucose());
        flaskPayload.put("FastingBS", (request.getGlucose() != null && request.getGlucose() > 120) ? 1 : 0);
        flaskPayload.put("HbA1c", request.getHba1c());
        flaskPayload.put("Smoking", (request.getSmokingStatus() != null && request.getSmokingStatus()) ? 1 : 0);
        flaskPayload.put("Diabetes", (request.getDiabetesStatus() != null && request.getDiabetesStatus()) ? 1 : 0);
        flaskPayload.put("ExerciseAngina", (request.getExerciseAngina() != null && request.getExerciseAngina()) ? 1 : 0);
        flaskPayload.put("ChestPain", request.getChestPainType() != null ? request.getChestPainType() : "ASY");
        flaskPayload.put("RestingECG", request.getRestingEcg() != null ? request.getRestingEcg() : "Normal");
        flaskPayload.put("Oldpeak", request.getOldPeak());
        flaskPayload.put("STSlope", request.getStSlope() != null ? request.getStSlope() : "Flat");
        flaskPayload.put("FamilyHistory", (request.getFamilyHistory() != null && request.getFamilyHistory()) ? 1 : 0);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Request-ID", requestId);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(flaskPayload, headers);

        String flaskEndpoint = flaskUrl + "/predict/both";
        Map<String, Object> flaskResponse;

        // Call Flask AI server with retry fallback
        try {
            LOGGER.info("[Request ID: {}] Calling Flask AI server at: {}", requestId, flaskEndpoint);
            ResponseEntity<Map> response = restTemplate.postForEntity(flaskEndpoint, entity, Map.class);
            flaskResponse = response.getBody();
        } catch (ResourceAccessException | org.springframework.web.client.HttpClientErrorException | org.springframework.web.client.HttpServerErrorException ex) {
            LOGGER.error("[Request ID: {}] Flask server unavailable or failed. Details: {}", requestId, ex.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "The AI Risk Prediction service is temporarily unavailable. Please try again later.");
            errorResponse.put("details", ex.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(errorResponse);
        } catch (Exception ex) {
            LOGGER.error("[Request ID: {}] Unexpected error during Flask invocation: {}", requestId, ex.getMessage(), ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "An unexpected prediction error occurred.", "details", ex.getMessage()));
        }

        if (flaskResponse == null) {
            LOGGER.error("[Request ID: {}] Flask response is empty.", requestId);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Invalid empty prediction response from AI server."));
        }

        // Parse result
        Map<String, Object> cvdMap = (Map<String, Object>) flaskResponse.get("cvd");
        Map<String, Object> diabMap = (Map<String, Object>) flaskResponse.get("diabetes");
        String version = (String) flaskResponse.get("modelVersion");

        Prediction prediction = new Prediction();
        prediction.setPatientId(patientId);
        prediction.setTimestamp(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        prediction.setModelVersion(version);

        if (cvdMap != null) {
            prediction.setCvdPrediction((Integer) cvdMap.get("prediction"));
            prediction.setCvdProbability((Double) cvdMap.get("probability"));
            prediction.setCvdRiskLevel((String) cvdMap.get("riskLevel"));
            prediction.setCvdConfidence((String) cvdMap.get("confidence"));
        }

        if (diabMap != null) {
            prediction.setDiabetesPrediction((Integer) diabMap.get("prediction"));
            prediction.setDiabetesProbability((Double) diabMap.get("probability"));
            prediction.setDiabetesRiskLevel((String) diabMap.get("riskLevel"));
            prediction.setDiabetesConfidence((String) diabMap.get("confidence"));
        }

        // Save prediction record to DB
        Prediction saved = predictionRepository.save(prediction);
        LOGGER.info("[Request ID: {}] Successfully stored prediction results in MongoDB. ID: {}", requestId, saved.getId());

        // Forward SHAP output to explainability-service via Gateway
        try {
            Map<String, Object> explanationPayload = new HashMap<>();
            explanationPayload.put("patientId", patientId);
            explanationPayload.put("predictionId", saved.getId());
            explanationPayload.put("modelVersion", version);
            
            if (cvdMap != null && cvdMap.get("shapExplanation") != null) {
                Map<String, Object> cvdShap = (Map<String, Object>) cvdMap.get("shapExplanation");
                explanationPayload.put("cvdShap", cvdShap.get("contributionValues"));
                explanationPayload.put("cvdTopFeatures", cvdShap.get("topContributingFeatures"));
                explanationPayload.put("cvdPositiveContributors", cvdShap.get("positiveContributors"));
                explanationPayload.put("cvdNegativeContributors", cvdShap.get("negativeContributors"));
            }
            
            if (diabMap != null && diabMap.get("shapExplanation") != null) {
                Map<String, Object> diabShap = (Map<String, Object>) diabMap.get("shapExplanation");
                explanationPayload.put("diabetesShap", diabShap.get("contributionValues"));
                explanationPayload.put("diabetesTopFeatures", diabShap.get("topContributingFeatures"));
                explanationPayload.put("diabetesPositiveContributors", diabShap.get("positiveContributors"));
                explanationPayload.put("diabetesNegativeContributors", diabShap.get("negativeContributors"));
            }

            HttpEntity<Map<String, Object>> explanationEntity = new HttpEntity<>(explanationPayload, headers);
            String explainabilityUrl = explainabilityServiceUrl + "/api/explanations";
            LOGGER.info("[Request ID: {}] Forwarding SHAP explanation to explainability-service at: {}", requestId, explainabilityUrl);
            
            restTemplate.postForEntity(explainabilityUrl, explanationEntity, Map.class);
        } catch (Exception ex) {
            LOGGER.warn("[Request ID: {}] Failed to forward SHAP explanation details to Explainability Service: {}", requestId, ex.getMessage());
        }

        long latency = System.currentTimeMillis() - startTime;
        LOGGER.info("[Request ID: {}] Finished risk prediction. Latency: {} ms", requestId, latency);

        // Construct response DTO
        Map<String, Object> resultBody = new HashMap<>();
        resultBody.put("predictionId", saved.getId());
        resultBody.put("patientId", patientId);
        resultBody.put("timestamp", saved.getTimestamp());
        resultBody.put("cvd", cvdMap);
        resultBody.put("diabetes", diabMap);
        resultBody.put("latencyMs", latency);
        resultBody.put("modelVersion", version);
        
        // Add current vitals context to broadcast if needed
        resultBody.put("heartRate", request.getHeartRate());
        resultBody.put("bloodPressure", request.getSystolicBP() + "/" + request.getDiastolicBP());
        resultBody.put("temperature", request.getBmi() > 0 ? 98.6 : 0); // placeholder or similar
        
        // Push Live WebSocket Broadcast update
        try {
            String jsonMessage = objectMapper.writeValueAsString(resultBody);
            webSocketHandler.broadcastPrediction(jsonMessage);
        } catch (Exception ex) {
            LOGGER.error("Failed to broadcast WebSocket prediction result: {}", ex.getMessage());
        }

        return ResponseEntity.ok(resultBody);
    }

    @GetMapping("/{patientId}/history")
    @Operation(summary = "Retrieve prediction history for a patient")
    public ResponseEntity<List<Prediction>> getPredictionHistory(@PathVariable String patientId) {
        LOGGER.info("Retrieving prediction history for patient: {}", patientId);
        List<Prediction> history = predictionRepository.findByPatientIdOrderByTimestampDesc(patientId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/{patientId}/latest")
    @Operation(summary = "Retrieve the latest prediction for a patient")
    public ResponseEntity<Prediction> getLatestPrediction(@PathVariable String patientId) {
        LOGGER.info("Retrieving latest prediction for patient: {}", patientId);
        return predictionRepository.findTopByPatientIdOrderByTimestampDesc(patientId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/health")
    @Operation(summary = "Health check endpoint")
    public ResponseEntity<Map<String, Object>> getHealth() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "ai-prediction-service");
        health.put("timestamp", LocalDateTime.now());
        return ResponseEntity.ok(health);
    }
}
