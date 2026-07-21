package com.infosys.Vitals_Service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "simulation_states")
public class SimulationState {

    @Id
    private String patientId;
    private String mode; // NORMAL, EXERCISE, SLEEPING, HYPERTENSION, DIABETES, EMERGENCY

    public SimulationState() {
        this.mode = "NORMAL";
    }

    public SimulationState(String patientId, String mode) {
        this.patientId = patientId;
        this.mode = mode;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }
}
