package com.infosys.Patient_Service.service;

import java.util.List;
import java.util.Optional;

import com.infosys.Patient_Service.model.Patient;

public interface PatientService {

    Patient savePatient(Patient patient);

    List<Patient> getAllPatients();

    Optional<Patient> getPatient(String patientId);

    Patient updatePatient(String patientId, Patient patient);

}