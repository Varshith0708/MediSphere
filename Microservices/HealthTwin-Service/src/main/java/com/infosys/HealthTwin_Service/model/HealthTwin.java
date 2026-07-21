package com.infosys.HealthTwin_Service.model;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "health_twins")
public class HealthTwin {

    @Id
    private String id;

    private String patientId;
    private double height;
    private double weight;
    private String bloodGroup;
    private List<String> allergies;
    private List<String> chronicDiseases;
    private List<String> currentMedications;
    private double riskScore;
    private LocalDate lastUpdated;
    private Object latestVitals;

    public HealthTwin() {
    }

    public HealthTwin(String patientId, double height, double weight, String bloodGroup,
                      List<String> allergies, List<String> chronicDiseases,
                      List<String> currentMedications, double riskScore, LocalDate lastUpdated) {
        this.patientId = patientId;
        this.height = height;
        this.weight = weight;
        this.bloodGroup = bloodGroup;
        this.allergies = allergies;
        this.chronicDiseases = chronicDiseases;
        this.currentMedications = currentMedications;
        this.riskScore = riskScore;
        this.lastUpdated = lastUpdated;
    }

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

    public double getHeight() {
        return height;
    }

    public void setHeight(double height) {
        this.height = height;
    }

    public double getWeight() {
        return weight;
    }

    public void setWeight(double weight) {
        this.weight = weight;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public List<String> getAllergies() {
        return allergies;
    }

    public void setAllergies(List<String> allergies) {
        this.allergies = allergies;
    }

    public List<String> getChronicDiseases() {
        return chronicDiseases;
    }

    public void setChronicDiseases(List<String> chronicDiseases) {
        this.chronicDiseases = chronicDiseases;
    }

    public List<String> getCurrentMedications() {
        return currentMedications;
    }

    public void setCurrentMedications(List<String> currentMedications) {
        this.currentMedications = currentMedications;
    }

    public double getRiskScore() {
        return riskScore;
    }

    public void setRiskScore(double riskScore) {
        this.riskScore = riskScore;
    }

    public LocalDate getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDate lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public Object getLatestVitals() {
        return latestVitals;
    }

    public void setLatestVitals(Object latestVitals) {
        this.latestVitals = latestVitals;
    }
}
