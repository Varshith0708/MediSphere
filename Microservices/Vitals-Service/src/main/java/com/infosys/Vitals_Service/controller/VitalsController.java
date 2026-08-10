package com.infosys.Vitals_Service.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.Vitals_Service.model.SimulationState;
import com.infosys.Vitals_Service.model.Vitals;
import com.infosys.Vitals_Service.repository.SimulationStateRepository;
import com.infosys.Vitals_Service.repository.VitalsRepository;
import com.infosys.Vitals_Service.service.VitalsService;

import jakarta.validation.Valid;

import com.infosys.Vitals_Service.service.WearableSimulatorService;

@RestController
@RequestMapping("/api/vitals")
public class VitalsController {

    private static final Logger LOGGER = LoggerFactory.getLogger(VitalsController.class);

    private final VitalsService vitalsService;
    private final VitalsRepository vitalsRepository;
    private final SimulationStateRepository simulationStateRepository;
    private final WearableSimulatorService wearableSimulatorService;

    public VitalsController(VitalsService vitalsService, 
                            VitalsRepository vitalsRepository,
                            SimulationStateRepository simulationStateRepository,
                            WearableSimulatorService wearableSimulatorService) {
        this.vitalsService = vitalsService;
        this.vitalsRepository = vitalsRepository;
        this.simulationStateRepository = simulationStateRepository;
        this.wearableSimulatorService = wearableSimulatorService;
    }

    @PostMapping
    public ResponseEntity<Vitals> addVitals(@Valid @RequestBody Vitals vitals) {
        Vitals saved = vitalsService.addVitals(vitals);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    // Keep duplicate for strict backward compatibility
    @GetMapping("/{patientId}/latest")
    public ResponseEntity<Vitals> getLatestVitalsLegacy(@PathVariable String patientId) {
        Optional<Vitals> latest = vitalsService.getLatestVitals(patientId);
        return latest.map(v -> new ResponseEntity<>(v, HttpStatus.OK))
                     .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/latest/{patientId}")
    public ResponseEntity<Vitals> getLatestVitals(@PathVariable String patientId) {
        Optional<Vitals> latest = vitalsService.getLatestVitals(patientId);
        return latest.map(v -> new ResponseEntity<>(v, HttpStatus.OK))
                     .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Keep duplicate for strict backward compatibility
    @GetMapping("/{patientId}/history")
    public ResponseEntity<List<Vitals>> getVitalsHistoryLegacy(@PathVariable String patientId) {
        List<Vitals> history = vitalsRepository.findByPatientIdOrderByTimestampDesc(patientId);
        return new ResponseEntity<>(history, HttpStatus.OK);
    }

    @GetMapping("/history/{patientId}")
    public ResponseEntity<List<Vitals>> getVitalsHistory(
            @PathVariable String patientId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        
        List<Vitals> history;
        if (from != null && to != null) {
            LOGGER.info("Retrieving vital history for patient={} between {} and {}", patientId, from, to);
            history = vitalsRepository.findByPatientIdAndTimestampBetweenOrderByTimestampDesc(patientId, from, to);
        } else {
            LOGGER.info("Retrieving all vital history for patient={}", patientId);
            history = vitalsRepository.findByPatientIdOrderByTimestampDesc(patientId);
        }
        return new ResponseEntity<>(history, HttpStatus.OK);
    }

    @PostMapping("/simulation/mode/{patientId}")
    public ResponseEntity<SimulationState> setSimulationMode(
            @PathVariable String patientId,
            @RequestBody Map<String, String> body) {
        
        String mode = body.getOrDefault("mode", "NORMAL").toUpperCase();
        LOGGER.info("Updating simulation mode for patient={} to {}", patientId, mode);
        
        SimulationState state = simulationStateRepository.findById(patientId)
                .orElse(new SimulationState(patientId, "NORMAL"));
        state.setMode(mode);
        SimulationState saved = simulationStateRepository.save(state);
        
        // Trigger immediate simulation for patient so alert is published instantly
        try {
            wearableSimulatorService.simulateForPatient(patientId);
        } catch (Exception ex) {
            LOGGER.error("Error triggering immediate simulation for patient={}: {}", patientId, ex.getMessage());
        }

        return new ResponseEntity<>(saved, HttpStatus.OK);
    }

    @PostMapping("/publish")
    public ResponseEntity<String> publishVitals(@Valid @RequestBody Vitals vitals) {
        String result = vitalsService.publishVitals(vitals);
        return new ResponseEntity<>(result, HttpStatus.OK);
    }
}
