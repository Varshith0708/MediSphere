package com.infosys.Vitals_Service.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.infosys.Vitals_Service.model.Vitals;

@Repository
public interface VitalsRepository extends MongoRepository<Vitals, String> {

    Optional<Vitals> findTopByPatientIdOrderByTimestampDesc(String patientId);

    List<Vitals> findByPatientId(String patientId);
    
    List<Vitals> findByPatientIdOrderByTimestampDesc(String patientId);

    List<Vitals> findByPatientIdAndTimestampBetweenOrderByTimestampDesc(String patientId, LocalDateTime from, LocalDateTime to);

}
