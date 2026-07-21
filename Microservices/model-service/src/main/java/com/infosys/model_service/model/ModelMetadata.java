package com.infosys.model_service.model;

import java.time.LocalDateTime;
import java.util.Map;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "model_metadata")
public class ModelMetadata {

    @Id
    private String id;

    private String modelId;
    private String modelName;
    private String status; // Active, Archived, Validated, Failed
    private String dataset;
    private String framework;
    private LocalDateTime validationDate;
    private String tensorflowVersion;
    private String modelFilePath;
    private Double calibrationScore;
    private Integer numFeatures;
    private Integer numSamples;
    private Integer federatedRound;
    private String modelDescription;
    private String author;
    private String createdBy;
    private LocalDateTime createdDate;
    private LocalDateTime lastUpdated;
    private String deploymentEnv;
    private java.util.List<String> inputFeatures;
    private String outputLabel;
    private Double predictionThreshold;
    private Double avgPredictionTimeMs;

    @Indexed(unique = true)
    private String version;

    @Indexed
    private boolean isActive;

    private Double accuracy;
    private Double precision;
    private Double recall;
    private Double f1Score;
    private Double auc;

    private Map<String, Object> metrics;
    private Map<String, Object> metadata;

    private LocalDateTime trainedAt;

    public ModelMetadata() {
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(boolean isActive) {
        this.isActive = isActive;
    }

    public Double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(Double accuracy) {
        this.accuracy = accuracy;
    }

    public Double getPrecision() {
        return precision;
    }

    public void setPrecision(Double precision) {
        this.precision = precision;
    }

    public Double getRecall() {
        return recall;
    }

    public void setRecall(Double recall) {
        this.recall = recall;
    }

    public Double getF1Score() {
        return f1Score;
    }

    public void setF1Score(Double f1Score) {
        this.f1Score = f1Score;
    }

    public Double getAuc() {
        return auc;
    }

    public void setAuc(Double auc) {
        this.auc = auc;
    }

    public Map<String, Object> getMetrics() {
        return metrics;
    }

    public void setMetrics(Map<String, Object> metrics) {
        this.metrics = metrics;
    }

    public Map<String, Object> getMetadata() {
        return metadata;
    }

    public void setMetadata(Map<String, Object> metadata) {
        this.metadata = metadata;
    }

    public LocalDateTime getTrainedAt() {
        return trainedAt;
    }

    public void setTrainedAt(LocalDateTime trainedAt) {
        this.trainedAt = trainedAt;
    }

    public String getModelId() { return modelId; }
    public void setModelId(String modelId) { this.modelId = modelId; }

    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getDataset() { return dataset; }
    public void setDataset(String dataset) { this.dataset = dataset; }

    public String getFramework() { return framework; }
    public void setFramework(String framework) { this.framework = framework; }

    public LocalDateTime getValidationDate() { return validationDate; }
    public void setValidationDate(LocalDateTime validationDate) { this.validationDate = validationDate; }

    public String getTensorflowVersion() { return tensorflowVersion; }
    public void setTensorflowVersion(String tensorflowVersion) { this.tensorflowVersion = tensorflowVersion; }

    public String getModelFilePath() { return modelFilePath; }
    public void setModelFilePath(String modelFilePath) { this.modelFilePath = modelFilePath; }

    public Double getCalibrationScore() { return calibrationScore; }
    public void setCalibrationScore(Double calibrationScore) { this.calibrationScore = calibrationScore; }

    public Integer getNumFeatures() { return numFeatures; }
    public void setNumFeatures(Integer numFeatures) { this.numFeatures = numFeatures; }

    public Integer getNumSamples() { return numSamples; }
    public void setNumSamples(Integer numSamples) { this.numSamples = numSamples; }

    public Integer getFederatedRound() { return federatedRound; }
    public void setFederatedRound(Integer federatedRound) { this.federatedRound = federatedRound; }

    public String getModelDescription() { return modelDescription; }
    public void setModelDescription(String modelDescription) { this.modelDescription = modelDescription; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }

    public LocalDateTime getCreatedDate() { return createdDate; }
    public void setCreatedDate(LocalDateTime createdDate) { this.createdDate = createdDate; }

    public LocalDateTime getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDateTime lastUpdated) { this.lastUpdated = lastUpdated; }

    public String getDeploymentEnv() { return deploymentEnv; }
    public void setDeploymentEnv(String deploymentEnv) { this.deploymentEnv = deploymentEnv; }

    public java.util.List<String> getInputFeatures() { return inputFeatures; }
    public void setInputFeatures(java.util.List<String> inputFeatures) { this.inputFeatures = inputFeatures; }

    public String getOutputLabel() { return outputLabel; }
    public void setOutputLabel(String outputLabel) { this.outputLabel = outputLabel; }

    public Double getPredictionThreshold() { return predictionThreshold; }
    public void setPredictionThreshold(Double predictionThreshold) { this.predictionThreshold = predictionThreshold; }

    public Double getAvgPredictionTimeMs() { return avgPredictionTimeMs; }
    public void setAvgPredictionTimeMs(Double avgPredictionTimeMs) { this.avgPredictionTimeMs = avgPredictionTimeMs; }
}
