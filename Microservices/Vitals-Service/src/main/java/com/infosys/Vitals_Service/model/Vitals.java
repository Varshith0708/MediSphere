package com.infosys.Vitals_Service.model;

import java.io.IOException;
import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Document(collection = "vitals")
@CompoundIndexes({
    @CompoundIndex(name = "patient_timestamp_idx", def = "{'patientId': 1, 'timestamp': -1}")
})
public class Vitals {

    @Id
    private String id;

    @NotBlank(message = "Patient ID is required")
    @Indexed
    private String patientId;

    @Min(value = 1, message = "Heart rate must be positive")
    private int heartRate;

    @NotBlank(message = "Blood pressure is required")
    private String bloodPressure;

    @JsonProperty("oxygenSaturation")
    @Min(value = 1, message = "Oxygen saturation must be positive")
    private int oxygenLevel;

    @Positive(message = "Temperature must be positive")
    private double temperature;

    @NotNull(message = "Timestamp is required")
    @JsonDeserialize(using = VitalsTimestampDeserializer.class)
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS")
    @Indexed
    private LocalDateTime timestamp;

    // Extended AI prediction features (optional for backward compatibility)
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

    public Vitals() {
    }

    public Vitals(String id, String patientId, int heartRate, String bloodPressure, int oxygenLevel,
                  double temperature, LocalDateTime timestamp) {
        this.id = id;
        this.patientId = patientId;
        this.heartRate = heartRate;
        this.bloodPressure = bloodPressure;
        this.oxygenLevel = oxygenLevel;
        this.temperature = temperature;
        this.timestamp = timestamp;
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

    @JsonProperty("oxygenSaturation")
    public int getOxygenLevel() {
        return oxygenLevel;
    }

    @JsonProperty("oxygenSaturation")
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

    // Getters and Setters for extended features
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

    public static class VitalsTimestampDeserializer extends JsonDeserializer<LocalDateTime> {
        @Override
        public LocalDateTime deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
            String value = p.getText();
            if (value == null || value.isBlank()) {
                return null;
            }
            try {
                return LocalDateTime.ofInstant(java.time.Instant.parse(value), java.time.ZoneId.systemDefault());
            } catch (Exception e) {
                try {
                    return LocalDateTime.parse(value);
                } catch (Exception ex) {
                    throw new IOException("Failed to parse ISO-8601 timestamp: " + value, ex);
                }
            }
        }
    }
}
