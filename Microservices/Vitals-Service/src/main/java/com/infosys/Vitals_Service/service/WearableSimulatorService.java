package com.infosys.Vitals_Service.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.infosys.Vitals_Service.model.PatientInfo;
import com.infosys.Vitals_Service.model.SimulationState;
import com.infosys.Vitals_Service.model.Vitals;
import com.infosys.Vitals_Service.repository.PatientInfoRepository;
import com.infosys.Vitals_Service.repository.SimulationStateRepository;
import com.infosys.Vitals_Service.repository.VitalsRepository;

@Service
public class WearableSimulatorService {

    private static final Logger LOGGER = LoggerFactory.getLogger(WearableSimulatorService.class);
    private static final Random RANDOM = new Random();

    private final VitalsRepository vitalsRepository;
    private final PatientInfoRepository patientInfoRepository;
    private final SimulationStateRepository simulationStateRepository;
    private final KafkaPublisher kafkaPublisher;
    private final com.infosys.Vitals_Service.consumer.VitalsAnomalyConsumer vitalsAnomalyConsumer;

    @Value("${vitals.simulation.enabled:true}")
    private boolean enabled;

    public WearableSimulatorService(VitalsRepository vitalsRepository,
                                   PatientInfoRepository patientInfoRepository,
                                   SimulationStateRepository simulationStateRepository,
                                   KafkaPublisher kafkaPublisher,
                                   com.infosys.Vitals_Service.consumer.VitalsAnomalyConsumer vitalsAnomalyConsumer) {
        this.vitalsRepository = vitalsRepository;
        this.patientInfoRepository = patientInfoRepository;
        this.simulationStateRepository = simulationStateRepository;
        this.kafkaPublisher = kafkaPublisher;
        this.vitalsAnomalyConsumer = vitalsAnomalyConsumer;
    }

    @Scheduled(fixedDelayString = "${vitals.simulation.interval:30000}")
    public void runSimulation() {
        if (!enabled) {
            return;
        }

        LOGGER.info("Starting automated wearable device vital sign simulation round...");
        List<PatientInfo> patients = patientInfoRepository.findAll();
        if (patients.isEmpty()) {
            LOGGER.info("No active patients found in MongoDB collection 'patients'. Simulation idle.");
            return;
        }

        for (PatientInfo patient : patients) {
            try {
                simulateForPatient(patient.getPatientId());
            } catch (Exception ex) {
                LOGGER.error("Failed to run wearable simulation for patientId={}", patient.getPatientId(), ex);
            }
        }
        LOGGER.info("Automated wearable vital sign simulation round completed.");
    }

    public void simulateForPatient(String patientId) {
        // Fetch active simulation mode, default to NORMAL
        String mode = simulationStateRepository.findById(patientId)
                .map(SimulationState::getMode)
                .orElse("NORMAL");

        // Fetch latest vital record
        Vitals prev = vitalsRepository.findTopByPatientIdOrderByTimestampDesc(patientId).orElse(null);

        Vitals next = new Vitals();
        next.setPatientId(patientId);
        next.setTimestamp(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        next.setSimulationMode(mode);

        // Generate baseline or vary existing
        int hr = prev != null ? prev.getHeartRate() : getBaselineHeartRate(mode);
        String bpStr = prev != null ? prev.getBloodPressure() : getBaselineBloodPressure(mode);
        double temp = prev != null ? prev.getTemperature() : getBaselineTemperature(mode);
        int oxygen = prev != null ? prev.getOxygenLevel() : getBaselineOxygen(mode);
        int respiration = (prev != null && prev.getRespiration() != null) ? prev.getRespiration() : getBaselineRespiration(mode);
        int glucose = (prev != null && prev.getGlucose() != null) ? prev.getGlucose() : getBaselineGlucose(mode);
        int battery = (prev != null && prev.getBatteryLevel() != null) ? prev.getBatteryLevel() : 100;

        // Apply mode-specific variations and constraints
        hr = varyHeartRate(hr, mode);
        bpStr = varyBloodPressure(bpStr, mode);
        temp = varyTemperature(temp, mode);
        oxygen = varyOxygen(oxygen, mode);
        respiration = varyRespiration(respiration, mode);
        glucose = varyGlucose(glucose, mode);

        // Decrement battery
        battery = battery > 5 ? battery - 1 : 100;

        next.setHeartRate(hr);
        next.setBloodPressure(bpStr);
        next.setOxygenLevel(oxygen);
        next.setTemperature(Math.round(temp * 10.0) / 10.0);
        next.setRespiration(respiration);
        next.setGlucose(glucose);
        next.setBatteryLevel(battery);

        // Keep static details
        next.setCholesterol(prev != null && prev.getCholesterol() != null ? prev.getCholesterol() : 190);
        next.setSmokingStatus(prev != null && prev.getSmokingStatus() != null ? prev.getSmokingStatus() : false);
        next.setDiabetesStatus(prev != null && prev.getDiabetesStatus() != null ? prev.getDiabetesStatus() : "DIABETES".equals(mode));
        next.setExerciseAngina(prev != null && prev.getExerciseAngina() != null ? prev.getExerciseAngina() : "EXERCISE".equals(mode));
        next.setChestPainType(prev != null && prev.getChestPainType() != null ? prev.getChestPainType() : "ASY");
        next.setRestingEcg(prev != null && prev.getRestingEcg() != null ? prev.getRestingEcg() : "Normal");
        next.setMaxHeartRate(prev != null && prev.getMaxHeartRate() != null ? prev.getMaxHeartRate() : 160);
        next.setOldPeak(prev != null && prev.getOldPeak() != null ? prev.getOldPeak() : 0.0);
        next.setStSlope(prev != null && prev.getStSlope() != null ? prev.getStSlope() : "Up");
        next.setFamilyHistory(prev != null && prev.getFamilyHistory() != null ? prev.getFamilyHistory() : false);

        // Device Metadata
        next.setDeviceId("DEV-" + patientId.hashCode() % 10000);
        next.setDeviceName("Smartwatch Active " + (patientId.hashCode() % 2 == 0 ? "v4" : "Fit"));
        next.setDeviceType("Wearable smartwatch");
        next.setManufacturer("MediSphere Wearables Inc.");
        next.setFirmwareVersion("v2.1.8-LTS");

        // Save to MongoDB
        Vitals saved = vitalsRepository.save(next);
        LOGGER.info("Generated vitals for Patient={}: HR={}, BP={}, Temp={}, SpO2={}, Respiration={}, Glucose={}, Mode={}",
                patientId, hr, bpStr, next.getTemperature(), oxygen, respiration, glucose, mode);

        // Publish Kafka Event
        try {
            kafkaPublisher.publish(saved);
        } catch (Exception ex) {
            LOGGER.warn("Failed to publish simulation event to Kafka for patientId={}: {}", patientId, ex.getMessage());
        }

        // Direct clinical rule evaluation for real-time alert trigger
        try {
            vitalsAnomalyConsumer.consumeVitalsForAnomaly(com.infosys.Vitals_Service.dto.PatientVitalsEvent.from(saved));
        } catch (Exception ex) {
            LOGGER.error("Error evaluating vitals anomaly for patientId={}: {}", patientId, ex.getMessage());
        }
    }

    private int getBaselineHeartRate(String mode) {
        return switch (mode) {
            case "CARDIAC", "EMERGENCY" -> 148;
            case "EXERCISE" -> 120;
            case "SLEEPING" -> 55;
            default -> 72;
        };
    }

    private int varyHeartRate(int current, String mode) {
        int targetMin = 60, targetMax = 100;
        if ("CARDIAC".equals(mode) || "EMERGENCY".equals(mode)) { targetMin = 142; targetMax = 175; }
        else if ("EXERCISE".equals(mode)) { targetMin = 110; targetMax = 160; }
        else if ("SLEEPING".equals(mode)) { targetMin = 48; targetMax = 62; }

        int change = RANDOM.nextInt(7) - 3; // -3 to +3
        int next = current + change;
        return Math.max(targetMin, Math.min(targetMax, next));
    }

    private String getBaselineBloodPressure(String mode) {
        return switch (mode) {
            case "HYPERTENSION", "EMERGENCY" -> "190/105";
            case "EXERCISE" -> "140/85";
            case "SLEEPING" -> "100/65";
            default -> "120/80";
        };
    }

    private String varyBloodPressure(String current, String mode) {
        int sys = 120, dia = 80;
        try {
            String[] parts = current.split("/");
            sys = Integer.parseInt(parts[0]);
            dia = Integer.parseInt(parts[1]);
        } catch (Exception ignored) {}

        int sysMin = 110, sysMax = 130;
        int diaMin = 70, diaMax = 85;

        if ("HYPERTENSION".equals(mode) || "EMERGENCY".equals(mode)) { sysMin = 182; sysMax = 205; diaMin = 95; diaMax = 120; }
        else if ("EXERCISE".equals(mode)) { sysMin = 130; sysMax = 160; diaMin = 80; diaMax = 90; }
        else if ("SLEEPING".equals(mode)) { sysMin = 95; sysMax = 110; diaMin = 60; diaMax = 70; }

        sys += (RANDOM.nextInt(11) - 5); // -5 to +5
        dia += (RANDOM.nextInt(11) - 5);

        sys = Math.max(sysMin, Math.min(sysMax, sys));
        dia = Math.max(diaMin, Math.min(diaMax, dia));

        return sys + "/" + dia;
    }

    private double getBaselineTemperature(String mode) {
        return switch (mode) {
            case "FEVER", "EMERGENCY" -> 103.0;
            case "EXERCISE" -> 99.2;
            case "SLEEPING" -> 97.4;
            default -> 98.6;
        };
    }

    private double varyTemperature(double current, String mode) {
        double min = 97.5, max = 99.0;
        if ("FEVER".equals(mode) || "EMERGENCY".equals(mode)) { min = 102.5; max = 104.5; }
        else if ("EXERCISE".equals(mode)) { min = 98.8; max = 100.2; }
        else if ("SLEEPING".equals(mode)) { min = 97.0; max = 98.0; }

        double change = (RANDOM.nextInt(5) - 2) * 0.1; // -0.2 to +0.2
        double next = current + change;
        return Math.max(min, Math.min(max, next));
    }

    private int getBaselineOxygen(String mode) {
        return ("HYPOXEMIA".equals(mode) || "EMERGENCY".equals(mode)) ? 86 : 98;
    }

    private int varyOxygen(int current, String mode) {
        int min = 95, max = 100;
        if ("HYPOXEMIA".equals(mode) || "EMERGENCY".equals(mode)) { min = 82; max = 89; }
        else if ("SLEEPING".equals(mode)) { min = 96; max = 99; }

        int change = RANDOM.nextInt(3) - 1; // -1 to +1
        int next = current + change;
        return Math.max(min, Math.min(max, next));
    }

    private int getBaselineRespiration(String mode) {
        return switch (mode) {
            case "EXERCISE" -> 25;
            case "SLEEPING" -> 12;
            case "EMERGENCY" -> 30;
            default -> 15;
        };
    }

    private int varyRespiration(int current, String mode) {
        int min = 12, max = 18;
        if ("EXERCISE".equals(mode)) { min = 22; max = 32; }
        else if ("SLEEPING".equals(mode)) { min = 10; max = 14; }
        else if ("EMERGENCY".equals(mode)) { min = 26; max = 38; }

        int change = RANDOM.nextInt(5) - 2; // -2 to +2
        int next = current + change;
        return Math.max(min, Math.min(max, next));
    }

    private int getBaselineGlucose(String mode) {
        return switch (mode) {
            case "DIABETES", "EMERGENCY" -> 235;
            default -> 90;
        };
    }

    private int varyGlucose(int current, String mode) {
        int min = 70, max = 110;
        if ("DIABETES".equals(mode) || "EMERGENCY".equals(mode)) { min = 210; max = 270; }

        int change = RANDOM.nextInt(11) - 5; // -5 to +5
        int next = current + change;
        return Math.max(min, Math.min(max, next));
    }
}
