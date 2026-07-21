package com.infosys.explainability_service.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.explainability_service.model.Explanation;
import com.infosys.explainability_service.repository.ExplanationRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/explanations")
@Tag(name = "Explainability Controller", description = "Endpoints for saving and retrieving SHAP explanations")
public class ExplanationController {

    private static final Logger LOGGER = LoggerFactory.getLogger(ExplanationController.class);

    private final ExplanationRepository explanationRepository;

    public ExplanationController(ExplanationRepository explanationRepository) {
        this.explanationRepository = explanationRepository;
    }

    @PostMapping
    @Operation(summary = "Save a new SHAP explanation for a prediction")
    public ResponseEntity<?> createExplanation(@RequestBody Explanation explanation) {
        LOGGER.info("Saving SHAP explanation for prediction ID: {}", explanation.getPredictionId());
        try {
            if (explanation.getTimestamp() == null) {
                explanation.setTimestamp(LocalDateTime.now());
            }
            Explanation saved = explanationRepository.save(explanation);
            return new ResponseEntity<>(saved, HttpStatus.CREATED);
        } catch (Exception ex) {
            LOGGER.error("Failed to save explanation: {}", ex.getMessage(), ex);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @GetMapping("/{patientId}/history")
    @Operation(summary = "Get explanation history for a patient")
    public ResponseEntity<List<Explanation>> getExplanationHistory(@PathVariable String patientId) {
        LOGGER.info("Retrieving SHAP explanation history for patient: {}", patientId);
        List<Explanation> history = explanationRepository.findByPatientIdOrderByTimestampDesc(patientId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/prediction/{predictionId}")
    @Operation(summary = "Get explanation details for a specific prediction ID")
    public ResponseEntity<Explanation> getExplanationByPredictionId(@PathVariable String predictionId) {
        LOGGER.info("Retrieving SHAP explanation for prediction ID: {}", predictionId);
        return explanationRepository.findByPredictionId(predictionId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/health")
    @Operation(summary = "Health check endpoint")
    public ResponseEntity<Map<String, Object>> getHealth() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "explainability-service");
        health.put("timestamp", LocalDateTime.now());
        return ResponseEntity.ok(health);
    }
}
