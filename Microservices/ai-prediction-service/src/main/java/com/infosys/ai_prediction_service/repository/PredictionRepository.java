package com.infosys.ai_prediction_service.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import com.infosys.ai_prediction_service.model.Prediction;

@Repository
public interface PredictionRepository extends MongoRepository<Prediction, String> {
    List<Prediction> findByPatientId(String patientId);
    List<Prediction> findByPatientIdOrderByTimestampDesc(String patientId);
    Optional<Prediction> findTopByPatientIdOrderByTimestampDesc(String patientId);
}
