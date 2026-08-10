package com.infosys.Vitals_Service.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.dto.PatientVitalsEvent;
import com.infosys.Vitals_Service.model.Vitals;

/**
 * Live Kafka publisher. Active only when the typed KafkaTemplate bean
 * (declared in KafkaProducerConfig) is present in the application context.
 * If Kafka is unavailable at startup, KafkaPublisherStub takes over instead.
 */
@Component
@ConditionalOnBean(name = "vitalsKafkaTemplate")
public class KafkaPublisherImpl implements KafkaPublisher {

    private final KafkaTemplate<String, PatientVitalsEvent> kafkaTemplate;
    private final String topicName;

    public KafkaPublisherImpl(
            @Qualifier("vitalsKafkaTemplate") KafkaTemplate<String, PatientVitalsEvent> kafkaTemplate,
            @Value("${medisphere.kafka.topics.vitals-stream:vitals-stream}") String topicName) {
        this.kafkaTemplate = kafkaTemplate;
        this.topicName = topicName;
    }

    @Override
    public void publish(Vitals vitals) {
        PatientVitalsEvent event = PatientVitalsEvent.from(vitals);
        kafkaTemplate.send(topicName, event.getPatientId(), event);
    }
}