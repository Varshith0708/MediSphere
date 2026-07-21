package com.infosys.Patient_Service.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.infosys.Patient_Service.model.Patient;
import com.infosys.Patient_Service.repository.PatientRepository;

@Service
public class PatientServiceImpl implements PatientService {

    @Autowired
    private PatientRepository repository;

    @Override
    public Patient savePatient(Patient patient) {

        Optional<Patient> existingPatient =
                repository.findByPatientId(patient.getPatientId());

        if (existingPatient.isPresent()) {
            throw new RuntimeException("Patient already exists");
        }

        return repository.save(patient);
    }

    @Override
    public List<Patient> getAllPatients() {
        return repository.findAll();
    }

    @Override
    public Optional<Patient> getPatient(String patientId) {
        return repository.findByPatientId(patientId);
    }

    @Override
    public Patient updatePatient(String patientId, Patient patient) {

        Optional<Patient> existingPatient =
                repository.findByPatientId(patientId);

        if (existingPatient.isPresent()) {

            patient.setId(existingPatient.get().getId());
            patient.setPatientId(patientId);

            return repository.save(patient);
        }

        throw new RuntimeException("Patient not found");
    }

}