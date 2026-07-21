package com.infosys.HealthTwin_Service.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.infosys.HealthTwin_Service.model.HealthTwin;

public interface HealthTwinRepository extends MongoRepository<HealthTwin, String> {

    Optional<HealthTwin> findByPatientId(String patientId);
}
