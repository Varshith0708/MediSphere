package com.infosys.ai_prediction_service.dto;

public class PredictionRequest {
    private Integer age;
    private Integer gender; // 1 = Male, 0 = Female
    private Double bmi;
    private Integer systolicBP;
    private Integer diastolicBP;
    private Integer heartRate;
    private Integer maxHeartRate;
    private Integer cholesterol;
    private Integer glucose;
    private Double hba1c;
    private Boolean smokingStatus;
    private Boolean diabetesStatus;
    private Boolean exerciseAngina;
    private String chestPainType;
    private String restingEcg;
    private Double oldPeak;
    private String stSlope;
    private Boolean familyHistory;

    public PredictionRequest() {
    }

    // Getters and Setters
    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public Integer getGender() {
        return gender;
    }

    public void setGender(Integer gender) {
        this.gender = gender;
    }

    public Double getBmi() {
        return bmi;
    }

    public void setBmi(Double bmi) {
        this.bmi = bmi;
    }

    public Integer getSystolicBP() {
        return systolicBP;
    }

    public void setSystolicBP(Integer systolicBP) {
        this.systolicBP = systolicBP;
    }

    public Integer getDiastolicBP() {
        return diastolicBP;
    }

    public void setDiastolicBP(Integer diastolicBP) {
        this.diastolicBP = diastolicBP;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Integer getMaxHeartRate() {
        return maxHeartRate;
    }

    public void setMaxHeartRate(Integer maxHeartRate) {
        this.maxHeartRate = maxHeartRate;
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

    public Double getHba1c() {
        return hba1c;
    }

    public void setHba1c(Double hba1c) {
        this.hba1c = hba1c;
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
}
