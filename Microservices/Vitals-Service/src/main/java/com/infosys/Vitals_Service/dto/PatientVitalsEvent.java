package com.infosys.Vitals_Service.dto;

import java.time.LocalDateTime;

import com.infosys.Vitals_Service.model.Vitals;

public class PatientVitalsEvent {

    private String patientId;
    private int heartRate;
    private String bloodPressure;
    private int oxygenLevel;
    private double temperature;
    private LocalDateTime timestamp;

    // Extended clinical fields
    private Integer cholesterol;
    private Integer glucose;
    private Boolean smokingStatus;
    private Boolean diabetesStatus;
    private Boolean exerciseAngina;
    private String chestPainType;
    private String restingEcg;
    private Integer maxHeartRate;
    private Double oldPeak;
    private String stSlope;
    private Boolean familyHistory;

    // Smartwatch Vital Simulator fields
    private Integer respiration;
    private String simulationMode;
    
    // Smartwatch Device Metadata
    private String deviceId;
    private String deviceName;
    private String deviceType;
    private String manufacturer;
    private String firmwareVersion;
    private Integer batteryLevel;

    public PatientVitalsEvent() {
    }

    public PatientVitalsEvent(String patientId, int heartRate, String bloodPressure, int oxygenLevel,
                              double temperature, LocalDateTime timestamp) {
        this.patientId = patientId;
        this.heartRate = heartRate;
        this.bloodPressure = bloodPressure;
        this.oxygenLevel = oxygenLevel;
        this.temperature = temperature;
        this.timestamp = timestamp;
    }

    public static PatientVitalsEvent from(Vitals vitals) {
        PatientVitalsEvent event = new PatientVitalsEvent(
                vitals.getPatientId(),
                vitals.getHeartRate(),
                vitals.getBloodPressure(),
                vitals.getOxygenLevel(),
                vitals.getTemperature(),
                vitals.getTimestamp());
        
        event.setCholesterol(vitals.getCholesterol());
        event.setGlucose(vitals.getGlucose());
        event.setSmokingStatus(vitals.getSmokingStatus());
        event.setDiabetesStatus(vitals.getDiabetesStatus());
        event.setExerciseAngina(vitals.getExerciseAngina());
        event.setChestPainType(vitals.getChestPainType());
        event.setRestingEcg(vitals.getRestingEcg());
        event.setMaxHeartRate(vitals.getMaxHeartRate());
        event.setOldPeak(vitals.getOldPeak());
        event.setStSlope(vitals.getStSlope());
        event.setFamilyHistory(vitals.getFamilyHistory());
        
        event.setRespiration(vitals.getRespiration());
        event.setSimulationMode(vitals.getSimulationMode());
        event.setDeviceId(vitals.getDeviceId());
        event.setDeviceName(vitals.getDeviceName());
        event.setDeviceType(vitals.getDeviceType());
        event.setManufacturer(vitals.getManufacturer());
        event.setFirmwareVersion(vitals.getFirmwareVersion());
        event.setBatteryLevel(vitals.getBatteryLevel());
        
        return event;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public int getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(int heartRate) {
        this.heartRate = heartRate;
    }

    public String getBloodPressure() {
        return bloodPressure;
    }

    public void setBloodPressure(String bloodPressure) {
        this.bloodPressure = bloodPressure;
    }

    public int getOxygenLevel() {
        return oxygenLevel;
    }

    public void setOxygenLevel(int oxygenLevel) {
        this.oxygenLevel = oxygenLevel;
    }

    public double getTemperature() {
        return temperature;
    }

    public void setTemperature(double temperature) {
        this.temperature = temperature;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public Integer getCholesterol() {
        return cholesterol;
    }

    public void setCholesterol(Integer cholesterol) {
        this.cholesterol = cholesterol;
    }

    public Integer getGlucose() {
        return glucose;
    }

    public void setGlucose(Integer glucose) {
        this.glucose = glucose;
    }

    public Boolean getSmokingStatus() {
        return smokingStatus;
    }

    public void setSmokingStatus(Boolean smokingStatus) {
        this.smokingStatus = smokingStatus;
    }

    public Boolean getDiabetesStatus() {
        return diabetesStatus;
    }

    public void setDiabetesStatus(Boolean diabetesStatus) {
        this.diabetesStatus = diabetesStatus;
    }

    public Boolean getExerciseAngina() {
        return exerciseAngina;
    }

    public void setExerciseAngina(Boolean exerciseAngina) {
        this.exerciseAngina = exerciseAngina;
    }

    public String getChestPainType() {
        return chestPainType;
    }

    public void setChestPainType(String chestPainType) {
        this.chestPainType = chestPainType;
    }

    public String getRestingEcg() {
        return restingEcg;
    }

    public void setRestingEcg(String restingEcg) {
        this.restingEcg = restingEcg;
    }

    public Integer getMaxHeartRate() {
        return maxHeartRate;
    }

    public void setMaxHeartRate(Integer maxHeartRate) {
        this.maxHeartRate = maxHeartRate;
    }

    public Double getOldPeak() {
        return oldPeak;
    }

    public void setOldPeak(Double oldPeak) {
        this.oldPeak = oldPeak;
    }

    public String getStSlope() {
        return stSlope;
    }

    public void setStSlope(String stSlope) {
        this.stSlope = stSlope;
    }

    public Boolean getFamilyHistory() {
        return familyHistory;
    }

    public void setFamilyHistory(Boolean familyHistory) {
        this.familyHistory = familyHistory;
    }

    public Integer getRespiration() {
        return respiration;
    }

    public void setRespiration(Integer respiration) {
        this.respiration = respiration;
    }

    public String getSimulationMode() {
        return simulationMode;
    }

    public void setSimulationMode(String simulationMode) {
        this.simulationMode = simulationMode;
    }

    public String getDeviceId() {
        return deviceId;
    }

    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }

    public String getDeviceName() {
        return deviceName;
    }

    public void setDeviceName(String deviceName) {
        this.deviceName = deviceName;
    }

    public String getDeviceType() {
        return deviceType;
    }

    public void setDeviceType(String deviceType) {
        this.deviceType = deviceType;
    }

    public String getManufacturer() {
        return manufacturer;
    }

    public void setManufacturer(String manufacturer) {
        this.manufacturer = manufacturer;
    }

    public String getFirmwareVersion() {
        return firmwareVersion;
    }

    public void setFirmwareVersion(String firmwareVersion) {
        this.firmwareVersion = firmwareVersion;
    }

    public Integer getBatteryLevel() {
        return batteryLevel;
    }

    public void setBatteryLevel(Integer batteryLevel) {
        this.batteryLevel = batteryLevel;
    }
}