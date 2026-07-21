package com.infosys.ai_prediction_service.model;

import java.time.LocalDateTime;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "predictions")
public class Prediction {

    @Id
    private String id;

    @Indexed
    private String patientId;

    private Double cvdProbability;
    private Integer cvdPrediction;
    private String cvdRiskLevel;
    private String cvdConfidence;

    private Double diabetesProbability;
    private Integer diabetesPrediction;
    private String diabetesRiskLevel;
    private String diabetesConfidence;

    @Indexed
    private LocalDateTime timestamp;

    @Indexed
    private String modelVersion;

    private Integer actualCvdOutcome;
    private Integer actualDiabetesOutcome;

    public Prediction() {
    }

    public Prediction(String id, String patientId, Double cvdProbability, Integer cvdPrediction,
                      String cvdRiskLevel, String cvdConfidence, Double diabetesProbability,
                      Integer diabetesPrediction, String diabetesRiskLevel, String diabetesConfidence,
                      LocalDateTime timestamp, String modelVersion) {
        this.id = id;
        this.patientId = patientId;
        this.cvdProbability = cvdProbability;
        this.cvdPrediction = cvdPrediction;
        this.cvdRiskLevel = cvdRiskLevel;
        this.cvdConfidence = cvdConfidence;
        this.diabetesProbability = diabetesProbability;
        this.diabetesPrediction = diabetesPrediction;
        this.diabetesRiskLevel = diabetesRiskLevel;
        this.diabetesConfidence = diabetesConfidence;
        this.timestamp = timestamp;
        this.modelVersion = modelVersion;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public Double getCvdProbability() {
        return cvdProbability;
    }

    public void setCvdProbability(Double cvdProbability) {
        this.cvdProbability = cvdProbability;
    }

    public Integer getCvdPrediction() {
        return cvdPrediction;
    }

    public void setCvdPrediction(Integer cvdPrediction) {
        this.cvdPrediction = cvdPrediction;
    }

    public String getCvdRiskLevel() {
        return cvdRiskLevel;
    }

    public void setCvdRiskLevel(String cvdRiskLevel) {
        this.cvdRiskLevel = cvdRiskLevel;
    }

    public String getCvdConfidence() {
        return cvdConfidence;
    }

    public void setCvdConfidence(String cvdConfidence) {
        this.cvdConfidence = cvdConfidence;
    }

    public Double getDiabetesProbability() {
        return diabetesProbability;
    }

    public void setDiabetesProbability(Double diabetesProbability) {
        this.diabetesProbability = diabetesProbability;
    }

    public Integer getDiabetesPrediction() {
        return diabetesPrediction;
    }

    public void setDiabetesPrediction(Integer diabetesPrediction) {
        this.diabetesPrediction = diabetesPrediction;
    }

    public String getDiabetesRiskLevel() {
        return diabetesRiskLevel;
    }

    public void setDiabetesRiskLevel(String diabetesRiskLevel) {
        this.diabetesRiskLevel = diabetesRiskLevel;
    }

    public String getDiabetesConfidence() {
        return diabetesConfidence;
    }

    public void setDiabetesConfidence(String diabetesConfidence) {
        this.diabetesConfidence = diabetesConfidence;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public Integer getActualCvdOutcome() {
        return actualCvdOutcome;
    }

    public void setActualCvdOutcome(Integer actualCvdOutcome) {
        this.actualCvdOutcome = actualCvdOutcome;
    }

    public Integer getActualDiabetesOutcome() {
        return actualDiabetesOutcome;
    }

    public void setActualDiabetesOutcome(Integer actualDiabetesOutcome) {
        this.actualDiabetesOutcome = actualDiabetesOutcome;
    }
}
