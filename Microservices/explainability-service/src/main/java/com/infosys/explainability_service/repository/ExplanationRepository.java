package com.infosys.explainability_service.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import com.infosys.explainability_service.model.Explanation;

@Repository
public interface ExplanationRepository extends MongoRepository<Explanation, String> {
    Optional<Explanation> findByPredictionId(String predictionId);
    List<Explanation> findByPatientId(String patientId);
    List<Explanation> findByPatientIdOrderByTimestampDesc(String patientId);
}
