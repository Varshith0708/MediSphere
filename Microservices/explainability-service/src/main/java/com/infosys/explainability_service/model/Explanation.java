package com.infosys.explainability_service.model;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "explanations")
public class Explanation {

    @Id
    private String id;

    @Indexed(unique = true)
    private String predictionId;

    @Indexed
    private String patientId;

    private Map<String, Double> cvdShap;
    private List<String> cvdTopFeatures;
    private List<String> cvdPositiveContributors;
    private List<String> cvdNegativeContributors;

    private Map<String, Double> diabetesShap;
    private List<String> diabetesTopFeatures;
    private List<String> diabetesPositiveContributors;
    private List<String> diabetesNegativeContributors;

    @Indexed
    private LocalDateTime timestamp;

    private String modelVersion;

    public Explanation() {
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getPredictionId() {
        return predictionId;
    }

    public void setPredictionId(String predictionId) {
        this.predictionId = predictionId;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public Map<String, Double> getCvdShap() {
        return cvdShap;
    }

    public void setCvdShap(Map<String, Double> cvdShap) {
        this.cvdShap = cvdShap;
    }

    public List<String> getCvdTopFeatures() {
        return cvdTopFeatures;
    }

    public void setCvdTopFeatures(List<String> cvdTopFeatures) {
        this.cvdTopFeatures = cvdTopFeatures;
    }

    public List<String> getCvdPositiveContributors() {
        return cvdPositiveContributors;
    }

    public void setCvdPositiveContributors(List<String> cvdPositiveContributors) {
        this.cvdPositiveContributors = cvdPositiveContributors;
    }

    public List<String> getCvdNegativeContributors() {
        return cvdNegativeContributors;
    }

    public void setCvdNegativeContributors(List<String> cvdNegativeContributors) {
        this.cvdNegativeContributors = cvdNegativeContributors;
    }

    public Map<String, Double> getDiabetesShap() {
        return diabetesShap;
    }

    public void setDiabetesShap(Map<String, Double> diabetesShap) {
        this.diabetesShap = diabetesShap;
    }

    public List<String> getDiabetesTopFeatures() {
        return diabetesTopFeatures;
    }

    public void setDiabetesTopFeatures(List<String> diabetesTopFeatures) {
        this.diabetesTopFeatures = diabetesTopFeatures;
    }

    public List<String> getDiabetesPositiveContributors() {
        return diabetesPositiveContributors;
    }

    public void setDiabetesPositiveContributors(List<String> diabetesPositiveContributors) {
        this.diabetesPositiveContributors = diabetesPositiveContributors;
    }

    public List<String> getDiabetesNegativeContributors() {
        return diabetesNegativeContributors;
    }

    public void setDiabetesNegativeContributors(List<String> diabetesNegativeContributors) {
        this.diabetesNegativeContributors = diabetesNegativeContributors;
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
}
