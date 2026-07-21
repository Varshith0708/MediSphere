package com.infosys.HealthTwin_Service.service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.infosys.HealthTwin_Service.model.HealthTwin;
import com.infosys.HealthTwin_Service.repository.HealthTwinRepository;

@Service
public class HealthTwinServiceImpl implements HealthTwinService {

    private final HealthTwinRepository healthTwinRepository;
    private final org.springframework.data.mongodb.core.MongoTemplate mongoTemplate;

    public HealthTwinServiceImpl(HealthTwinRepository healthTwinRepository, org.springframework.data.mongodb.core.MongoTemplate mongoTemplate) {
        this.healthTwinRepository = healthTwinRepository;
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public HealthTwin createTwin(HealthTwin healthTwin) {
        Optional<HealthTwin> existingTwin = healthTwinRepository.findByPatientId(healthTwin.getPatientId());
        if (existingTwin.isPresent()) {
            throw new RuntimeException("Health Twin already exists");
        }

        if (healthTwin.getLastUpdated() == null) {
            healthTwin.setLastUpdated(LocalDate.now());
        }

        return healthTwinRepository.save(healthTwin);
    }

    @Override
    public Optional<HealthTwin> getTwin(String patientId) {
        Optional<HealthTwin> twinOpt = healthTwinRepository.findByPatientId(patientId);
        if (twinOpt.isPresent()) {
            return twinOpt;
        }

        try {
            // Self-healing: check if patient exists
            Map patientMap = mongoTemplate.findOne(
                    org.springframework.data.mongodb.core.query.Query.query(
                            org.springframework.data.mongodb.core.query.Criteria.where("patientId").is(patientId)),
                    Map.class,
                    "patients"
            );
            if (patientMap == null) {
                return Optional.empty();
            }

            // Retrieve latest vitals record for patient
            Map vitalMap = mongoTemplate.findOne(
                    org.springframework.data.mongodb.core.query.Query.query(
                            org.springframework.data.mongodb.core.query.Criteria.where("patientId").is(patientId))
                            .with(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "timestamp")),
                    Map.class,
                    "vitals"
            );

            HealthTwin newTwin = new HealthTwin();
            newTwin.setPatientId(patientId);
            newTwin.setHeight(175.0);
            newTwin.setWeight(vitalMap != null && vitalMap.get("weight") != null ? ((Number) vitalMap.get("weight")).doubleValue() : 80.0);
            newTwin.setBloodGroup(vitalMap != null && vitalMap.get("bloodGroup") != null ? (String) vitalMap.get("bloodGroup") : "O+");
            newTwin.setAllergies(java.util.List.of("Dust"));
            newTwin.setChronicDiseases(java.util.List.of("None"));
            newTwin.setCurrentMedications(java.util.List.of("None"));
            newTwin.setRiskScore(95.0);
            newTwin.setLastUpdated(LocalDate.now(java.time.ZoneId.systemDefault()));

            if (vitalMap != null) {
                Map<String, Object> latestVitals = new java.util.LinkedHashMap<>();
                latestVitals.put("heartRate", vitalMap.get("heartRate"));
                latestVitals.put("bloodPressure", vitalMap.get("bloodPressure"));
                latestVitals.put("oxygenSaturation", vitalMap.get("oxygenSaturation") != null ? vitalMap.get("oxygenSaturation") : vitalMap.get("oxygenLevel"));
                latestVitals.put("temperature", vitalMap.get("temperature"));
                latestVitals.put("timestamp", vitalMap.get("timestamp"));
                latestVitals.put("respiration", vitalMap.get("respiration"));
                latestVitals.put("glucose", vitalMap.get("glucose"));
                latestVitals.put("simulationMode", vitalMap.get("simulationMode"));
                newTwin.setLatestVitals(latestVitals);
            }

            HealthTwin saved = healthTwinRepository.save(newTwin);
            return Optional.of(saved);
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    @Override
    public HealthTwin updateTwin(String patientId, HealthTwin healthTwin) {
        Optional<HealthTwin> existingTwin = getTwin(patientId);
        if (existingTwin.isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Health Twin not found");
        }

        HealthTwin twinToUpdate = existingTwin.get();
        twinToUpdate.setHeight(healthTwin.getHeight());
        twinToUpdate.setWeight(healthTwin.getWeight());
        twinToUpdate.setBloodGroup(healthTwin.getBloodGroup());
        twinToUpdate.setAllergies(healthTwin.getAllergies());
        twinToUpdate.setChronicDiseases(healthTwin.getChronicDiseases());
        twinToUpdate.setCurrentMedications(healthTwin.getCurrentMedications());
        twinToUpdate.setRiskScore(healthTwin.getRiskScore());
        twinToUpdate.setLastUpdated(healthTwin.getLastUpdated() != null ? healthTwin.getLastUpdated() : LocalDate.now(java.time.ZoneId.systemDefault()));

        return healthTwinRepository.save(twinToUpdate);
    }

    @Override
    public Map<String, Object> calculateHealthScore(String patientId) {
        Optional<HealthTwin> optionalTwin = getTwin(patientId);
        if (optionalTwin.isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Health Twin not found");
        }

        HealthTwin twin = optionalTwin.get();
        int score = 100;

        if (twin.getWeight() > 90) {
            score -= 20;
        }

        if (twin.getHeight() < 150) {
            score -= 10;
        }

        if (twin.getChronicDiseases() != null && !twin.getChronicDiseases().isEmpty()) {
            score -= 20;
        }

        if (twin.getAllergies() != null && !twin.getAllergies().isEmpty()) {
            score -= 10;
        }

        if (score < 0) {
            score = 0;
        }

        twin.setRiskScore(score);
        healthTwinRepository.save(twin);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("patientId", twin.getPatientId());
        response.put("healthScore", score);
        return response;
    }
}
