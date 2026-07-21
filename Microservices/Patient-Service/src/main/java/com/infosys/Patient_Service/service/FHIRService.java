package com.infosys.Patient_Service.service;

import java.util.Map;

public interface FHIRService {

    String importPatient(String fhirPatientId);

    String syncResources();

    Map<String, Object> getResources(String patientId);

    String validateResource(String patientId);
}
