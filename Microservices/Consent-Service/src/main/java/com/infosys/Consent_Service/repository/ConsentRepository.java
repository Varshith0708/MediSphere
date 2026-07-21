package com.infosys.Consent_Service.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.infosys.Consent_Service.model.Consent;

@Repository
public interface ConsentRepository extends MongoRepository<Consent, String> {

    Optional<Consent> findByPatientId(String patientId);

}
