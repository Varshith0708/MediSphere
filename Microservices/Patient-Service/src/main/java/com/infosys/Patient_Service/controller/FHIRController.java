package com.infosys.Patient_Service.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.Patient_Service.service.FHIRService;

@RestController
@RequestMapping("/api/fhir")
public class FHIRController {

    private final FHIRService fhirService;

    public FHIRController(FHIRService fhirService) {
        this.fhirService = fhirService;
    }

    @PostMapping("/import/patient")
    public ResponseEntity<String> importPatient(@RequestBody Map<String, String> requestBody) {
        String fhirPatientId = requestBody.get("fhirPatientId");
        return ResponseEntity.ok(fhirService.importPatient(fhirPatientId));
    }

    @PostMapping("/sync")
    public ResponseEntity<String> syncResources() {
        return ResponseEntity.ok(fhirService.syncResources());
    }

    @GetMapping("/resources/{patientId}")
    public ResponseEntity<Map<String, Object>> getFHIRResources(@PathVariable String patientId) {
        return ResponseEntity.ok(fhirService.getResources(patientId));
    }

    @PostMapping("/validate")
    public ResponseEntity<String> validateFHIRResource(@RequestBody Map<String, String> requestBody) {
        String patientId = requestBody.get("patientId");
        return ResponseEntity.ok(fhirService.validateResource(patientId));
    }
}
