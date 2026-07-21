package com.infosys.Vitals_Service.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.infosys.Vitals_Service.model.Vitals;
import com.infosys.Vitals_Service.repository.VitalsRepository;

@Service
public class VitalsServiceImpl implements VitalsService {

    private static final Logger LOGGER = LoggerFactory.getLogger(VitalsServiceImpl.class);

    private final VitalsRepository vitalsRepository;
    private final KafkaPublisher kafkaPublisher;

    public VitalsServiceImpl(VitalsRepository vitalsRepository, KafkaPublisher kafkaPublisher) {
        this.vitalsRepository = vitalsRepository;
        this.kafkaPublisher = kafkaPublisher;
    }

    @Override
    public Vitals addVitals(Vitals vitals) {
        if (vitals.getTimestamp() == null) {
            vitals.setTimestamp(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        }
        Vitals saved = vitalsRepository.save(vitals);
        publishSavedVitals(saved);
        return saved;
    }

    @Override
    public Optional<Vitals> getLatestVitals(String patientId) {
        return vitalsRepository.findTopByPatientIdOrderByTimestampDesc(patientId);
    }

    @Override
    public List<Vitals> getVitalsHistory(String patientId) {
        return vitalsRepository.findByPatientIdOrderByTimestampDesc(patientId);
    }

    @Override
    public String publishVitals(Vitals vitals) {
        if (vitals.getTimestamp() == null) {
            vitals.setTimestamp(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        }
        Vitals saved = vitalsRepository.save(vitals);
        publishSavedVitals(saved);
        return "Vitals Published Successfully";
    }

    private void publishSavedVitals(Vitals saved) {
        try {
            kafkaPublisher.publish(saved);
        } catch (Exception ex) {
            LOGGER.error("Failed to publish vitals event for patientId={}", saved.getPatientId(), ex);
        }
    }

}