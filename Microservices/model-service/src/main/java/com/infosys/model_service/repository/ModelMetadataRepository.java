package com.infosys.model_service.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import com.infosys.model_service.model.ModelMetadata;

@Repository
public interface ModelMetadataRepository extends MongoRepository<ModelMetadata, String> {
    Optional<ModelMetadata> findByVersion(String version);
    Optional<ModelMetadata> findTopByIsActiveTrueOrderByTrainedAtDesc();
    List<ModelMetadata> findAllByOrderByTrainedAtDesc();
}
