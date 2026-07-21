package com.infosys.Patient_Service.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.infosys.Patient_Service.model.Patient;

public interface PatientRepository extends MongoRepository<Patient, String> {

    Optional<Patient> findByPatientId(String patientId);

}