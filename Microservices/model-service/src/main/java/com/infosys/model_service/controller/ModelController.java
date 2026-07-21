package com.infosys.model_service.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.model_service.model.ModelMetadata;
import com.infosys.model_service.repository.ModelMetadataRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.PostConstruct;

@RestController
@RequestMapping("/api/models")
@Tag(name = "Model Management Controller", description = "Endpoints for registering, activating, and versioning AI models")
public class ModelController {

    private static final Logger LOGGER = LoggerFactory.getLogger(ModelController.class);

    private final ModelMetadataRepository modelMetadataRepository;

    public ModelController(ModelMetadataRepository modelMetadataRepository) {
        this.modelMetadataRepository = modelMetadataRepository;
    }

    @PostConstruct
    public void initDefaultModel() {
        try {
            // Seed CVD Risk Model v1.2.0 (Active)
            if (modelMetadataRepository.findByVersion("1.2.0").isEmpty()) {
                LOGGER.info("Seeding default trained Cardiovascular Disease Risk Model v1.2.0 metadata...");
                ModelMetadata model = new ModelMetadata();
                model.setModelId("cvd-1.2.0");
                model.setModelName("Cardiovascular Disease Risk Model");
                model.setVersion("1.2.0");
                model.setStatus("Active");
                model.setIsActive(true);
                model.setDataset("Framingham Heart Study Cohort");
                model.setFramework("TensorFlow Keras");
                model.setAccuracy(0.858);
                model.setPrecision(0.881);
                model.setRecall(0.817);
                model.setF1Score(0.848);
                model.setAuc(0.945);
                model.setTrainedAt(LocalDateTime.now().minusDays(5));
                model.setValidationDate(LocalDateTime.now().minusHours(2));
                model.setTensorflowVersion("2.15.0");
                model.setModelFilePath("model/cvd_model.keras");
                model.setCalibrationScore(0.92);
                model.setNumFeatures(29);
                model.setNumSamples(5455);
                model.setFederatedRound(12);
                model.setModelDescription("Deep neural network model for cardiovascular disease risk calculation trained on clinical demographics.");
                model.setAuthor("MediSphere ML Core Team");
                model.setCreatedBy("System Scheduler");
                model.setCreatedDate(LocalDateTime.now().minusDays(5));
                model.setLastUpdated(LocalDateTime.now());
                model.setDeploymentEnv("Production");
                model.setInputFeatures(List.of("Age", "BMI", "systolicBP", "diastolicBP", "HeartRate", "MaxHR", "Cholesterol", "Glucose", "HbA1c", "Oldpeak", "Gender", "Smoking", "FastingBS", "ExerciseAngina", "FamilyHistory"));
                model.setOutputLabel("HeartDisease");
                model.setPredictionThreshold(0.5);
                model.setAvgPredictionTimeMs(45.2);

                Map<String, Object> metrics = new HashMap<>();
                metrics.put("accuracy", 0.858);
                metrics.put("precision", 0.881);
                metrics.put("recall", 0.817);
                metrics.put("f1", 0.848);
                metrics.put("auc", 0.945);
                model.setMetrics(metrics);

                modelMetadataRepository.save(model);
            }

            // Seed CVD Risk Model v1.1.0 (Archived)
            if (modelMetadataRepository.findByVersion("1.1.0").isEmpty()) {
                LOGGER.info("Seeding archived Cardiovascular Disease Risk Model v1.1.0 metadata...");
                ModelMetadata model = new ModelMetadata();
                model.setModelId("cvd-1.1.0");
                model.setModelName("Cardiovascular Disease Risk Model");
                model.setVersion("1.1.0");
                model.setStatus("Archived");
                model.setIsActive(false);
                model.setDataset("Cleveland Heart Dataset");
                model.setFramework("Scikit-Learn Random Forest");
                model.setAccuracy(0.831);
                model.setPrecision(0.845);
                model.setRecall(0.805);
                model.setF1Score(0.824);
                model.setAuc(0.831);
                model.setTrainedAt(LocalDateTime.now().minusDays(30));
                model.setValidationDate(LocalDateTime.now().minusDays(29));
                model.setTensorflowVersion("Scikit-Learn 1.3.0");
                model.setModelFilePath("model/cvd_rf_legacy.pkl");
                model.setCalibrationScore(0.85);
                model.setNumFeatures(28);
                model.setNumSamples(1215);
                model.setFederatedRound(0);
                model.setModelDescription("Legacy Random Forest classifier used for baseline comparison of cardiovascular disease predictions.");
                model.setAuthor("Clinical Analytics Group");
                model.setCreatedBy("Model Archiver");
                model.setCreatedDate(LocalDateTime.now().minusDays(30));
                model.setLastUpdated(LocalDateTime.now().minusDays(29));
                model.setDeploymentEnv("Testing");
                model.setInputFeatures(List.of("Age", "BMI", "systolicBP", "diastolicBP", "HeartRate", "MaxHR", "Cholesterol", "Glucose", "HbA1c", "Oldpeak", "Gender", "Smoking", "FastingBS", "ExerciseAngina", "FamilyHistory"));
                model.setOutputLabel("HeartDisease");
                model.setPredictionThreshold(0.5);
                model.setAvgPredictionTimeMs(12.8);

                Map<String, Object> metrics = new HashMap<>();
                metrics.put("accuracy", 0.831);
                metrics.put("precision", 0.845);
                metrics.put("recall", 0.805);
                metrics.put("f1", 0.824);
                metrics.put("auc", 0.831);
                model.setMetrics(metrics);

                modelMetadataRepository.save(model);
            }

            // Seed Diabetes Risk Model v1.0.0 (Active)
            if (modelMetadataRepository.findByVersion("1.0.0").isEmpty()) {
                LOGGER.info("Seeding Diabetes Risk Model v1.0.0 metadata...");
                ModelMetadata model = new ModelMetadata();
                model.setModelId("diab-1.0.0");
                model.setModelName("Diabetes Risk Model");
                model.setVersion("1.0.0");
                model.setStatus("Active");
                model.setIsActive(true);
                model.setDataset("Pima Indian Diabetes Dataset");
                model.setFramework("TensorFlow Keras");
                model.setAccuracy(0.982);
                model.setPrecision(0.926);
                model.setRecall(0.915);
                model.setF1Score(0.920);
                model.setAuc(0.950);
                model.setTrainedAt(LocalDateTime.now().minusDays(3));
                model.setValidationDate(LocalDateTime.now().minusHours(1));
                model.setTensorflowVersion("2.15.0");
                model.setModelFilePath("model/diabetes_model.keras");
                model.setCalibrationScore(0.95);
                model.setNumFeatures(29);
                model.setNumSamples(5455);
                model.setFederatedRound(12);
                model.setModelDescription("Deep neural network model for diabetes complication risk calculation trained on clinical diagnostics.");
                model.setAuthor("MediSphere ML Core Team");
                model.setCreatedBy("System Scheduler");
                model.setCreatedDate(LocalDateTime.now().minusDays(3));
                model.setLastUpdated(LocalDateTime.now());
                model.setDeploymentEnv("Production");
                model.setInputFeatures(List.of("Age", "BMI", "systolicBP", "diastolicBP", "HeartRate", "MaxHR", "Cholesterol", "Glucose", "HbA1c", "Oldpeak", "Gender", "Smoking", "FastingBS", "ExerciseAngina", "FamilyHistory"));
                model.setOutputLabel("Diabetes");
                model.setPredictionThreshold(0.5);
                model.setAvgPredictionTimeMs(48.5);

                Map<String, Object> metrics = new HashMap<>();
                metrics.put("accuracy", 0.982);
                metrics.put("precision", 0.926);
                metrics.put("recall", 0.915);
                metrics.put("f1", 0.920);
                metrics.put("auc", 0.950);
                model.setMetrics(metrics);

                modelMetadataRepository.save(model);
            }
        } catch (Exception ex) {
            LOGGER.error("Failed to initialize default model metadata: {}", ex.getMessage());
        }
    }

    @GetMapping("/latest")
    @Operation(summary = "Get the latest active model metadata")
    public ResponseEntity<ModelMetadata> getLatestActiveModel() {
        LOGGER.info("Retrieving latest active model metadata");
        return modelMetadataRepository.findTopByIsActiveTrueOrderByTrainedAtDesc()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/history")
    @Operation(summary = "Get complete model training version history")
    public ResponseEntity<List<ModelMetadata>> getModelHistory() {
        LOGGER.info("Retrieving all model version history");
        List<ModelMetadata> history = modelMetadataRepository.findAllByOrderByTrainedAtDesc();
        return ResponseEntity.ok(history);
    }

    @PostMapping
    @Operation(summary = "Register a new trained model version metadata")
    public ResponseEntity<?> registerModel(@RequestBody ModelMetadata modelMetadata) {
        LOGGER.info("Registering new model version: {}", modelMetadata.getVersion());
        try {
            if (modelMetadata.getTrainedAt() == null) {
                modelMetadata.setTrainedAt(LocalDateTime.now());
            }
            if (modelMetadata.getIsActive()) {
                deactivateModelsOfSameType(modelMetadata.getModelName());
            }
            ModelMetadata saved = modelMetadataRepository.save(modelMetadata);
            return new ResponseEntity<>(saved, HttpStatus.CREATED);
        } catch (Exception ex) {
            LOGGER.error("Failed to register model: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @PutMapping("/{version}/activate")
    @Operation(summary = "Activate a specific model version and archive conflicting ones")
    public ResponseEntity<?> activateModel(@PathVariable String version) {
        LOGGER.info("Activating model version: {}", version);
        Optional<ModelMetadata> optionalModel = modelMetadataRepository.findByVersion(version);
        if (optionalModel.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ModelMetadata model = optionalModel.get();
        deactivateModelsOfSameType(model.getModelName());

        model.setIsActive(true);
        model.setStatus("Active");
        model.setLastUpdated(LocalDateTime.now());
        ModelMetadata updated = modelMetadataRepository.save(model);
        LOGGER.info("Successfully activated model version: {}", version);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{version}/archive")
    @Operation(summary = "Archive a specific model version")
    public ResponseEntity<?> archiveModel(@PathVariable String version) {
        LOGGER.info("Archiving model version: {}", version);
        Optional<ModelMetadata> optionalModel = modelMetadataRepository.findByVersion(version);
        if (optionalModel.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ModelMetadata model = optionalModel.get();
        model.setIsActive(false);
        model.setStatus("Archived");
        model.setLastUpdated(LocalDateTime.now());
        ModelMetadata updated = modelMetadataRepository.save(model);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{version}/deactivate")
    @Operation(summary = "Deactivate a specific model version")
    public ResponseEntity<?> deactivateModel(@PathVariable String version) {
        LOGGER.info("Deactivating model version: {}", version);
        Optional<ModelMetadata> optionalModel = modelMetadataRepository.findByVersion(version);
        if (optionalModel.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ModelMetadata model = optionalModel.get();
        model.setIsActive(false);
        model.setStatus("Archived");
        model.setLastUpdated(LocalDateTime.now());
        ModelMetadata updated = modelMetadataRepository.save(model);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{version}/download")
    @Operation(summary = "Download metadata configurations for a specific model version")
    public ResponseEntity<?> downloadMetadata(@PathVariable String version) {
        LOGGER.info("Downloading metadata configuration for model version: {}", version);
        Optional<ModelMetadata> optionalModel = modelMetadataRepository.findByVersion(version);
        if (optionalModel.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(optionalModel.get());
    }

    @GetMapping("/health")
    @Operation(summary = "Health check endpoint")
    public ResponseEntity<Map<String, Object>> getHealth() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "model-service");
        health.put("timestamp", LocalDateTime.now());
        return ResponseEntity.ok(health);
    }

    private void deactivateModelsOfSameType(String modelName) {
        if (modelName == null) return;
        List<ModelMetadata> allModels = modelMetadataRepository.findAll();
        for (ModelMetadata m : allModels) {
            if (modelName.equalsIgnoreCase(m.getModelName()) && m.getIsActive()) {
                m.setIsActive(false);
                m.setStatus("Archived");
                modelMetadataRepository.save(m);
            }
        }
    }
}
