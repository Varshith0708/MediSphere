package com.infosys.Vitals_Service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Component;

import com.infosys.Vitals_Service.model.Vitals;

/**
 * No-op Kafka publisher stub.
 *
 * Activated automatically when the live KafkaPublisherImpl is NOT registered
 * (i.e. when Kafka is not configured or the vitalsKafkaTemplate bean is absent).
 * Allows the Vitals-Service to start and serve HTTP requests even without a
 * running Kafka broker.
 */
@Component
@ConditionalOnMissingBean(KafkaPublisher.class)
public class KafkaPublisherStub implements KafkaPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(KafkaPublisherStub.class);

    @Override
    public void publish(Vitals vitals) {
        LOGGER.warn("Kafka publisher stub active — vitals event NOT sent for patientId={}. " +
                    "Start a Kafka broker and configure spring.kafka.bootstrap-servers to enable publishing.",
                    vitals.getPatientId());
    }
}
