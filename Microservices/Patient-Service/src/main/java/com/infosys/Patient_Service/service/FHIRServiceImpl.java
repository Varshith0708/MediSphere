package com.infosys.Patient_Service.service;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

@Service
public class FHIRServiceImpl implements FHIRService {

    @Override
    public String importPatient(String fhirPatientId) {
        if (fhirPatientId == null || fhirPatientId.isBlank()) {
            throw new IllegalArgumentException("FHIR patient ID is required");
        }
        return "FHIR Patient Imported Successfully";
    }

    @Override
    public String syncResources() {
        return "FHIR Resources Synced Successfully";
    }

    @Override
    public Map<String, Object> getResources(String patientId) {
        Map<String, Object> resource = new LinkedHashMap<>();
        resource.put("patientId", patientId);
        resource.put("resourceType", "Patient");
        resource.put("status", "Available");
        return resource;
    }

    @Override
    public String validateResource(String patientId) {
        if (patientId == null || patientId.isBlank()) {
            throw new IllegalArgumentException("Patient ID is required");
        }
        return "FHIR Resource Valid";
    }
}
