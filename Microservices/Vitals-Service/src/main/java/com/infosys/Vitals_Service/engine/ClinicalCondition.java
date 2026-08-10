package com.infosys.Vitals_Service.engine;

public class ClinicalCondition {

    private final String condition;
    private final String severity; // CRITICAL, HIGH, MEDIUM, LOW
    private final String message;
    private final double confidence;

    public ClinicalCondition(String condition, String severity, String message, double confidence) {
        this.condition = condition;
        this.severity = severity;
        this.message = message;
        this.confidence = confidence;
    }

    public String getCondition() { return condition; }
    public String getSeverity() { return severity; }
    public String getMessage() { return message; }
    public double getConfidence() { return confidence; }
}
