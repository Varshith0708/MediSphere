package com.infosys.HealthTwin_Service.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.HealthTwin_Service.model.HealthTwin;
import com.infosys.HealthTwin_Service.service.HealthTwinService;

@RestController
@RequestMapping("/api/twins")
public class HealthTwinController {

    private final HealthTwinService healthTwinService;

    public HealthTwinController(HealthTwinService healthTwinService) {
        this.healthTwinService = healthTwinService;
    }

    @PostMapping
    public ResponseEntity<HealthTwin> createTwin(@RequestBody HealthTwin healthTwin) {
        HealthTwin createdTwin = healthTwinService.createTwin(healthTwin);
        return new ResponseEntity<>(createdTwin, HttpStatus.CREATED);
    }

    @GetMapping("/{patientId}")
    public ResponseEntity<HealthTwin> getTwin(@PathVariable String patientId) {
        Optional<HealthTwin> twin = healthTwinService.getTwin(patientId);
        return twin.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{patientId}")
    public ResponseEntity<HealthTwin> updateTwin(@PathVariable String patientId,
                                                 @RequestBody HealthTwin healthTwin) {
        HealthTwin updatedTwin = healthTwinService.updateTwin(patientId, healthTwin);
        return ResponseEntity.ok(updatedTwin);
    }

    @GetMapping("/{patientId}/health-score")
    public ResponseEntity<Map<String, Object>> calculateHealthScore(@PathVariable String patientId) {
        Map<String, Object> response = healthTwinService.calculateHealthScore(patientId);
        return ResponseEntity.ok(response);
    }
}
