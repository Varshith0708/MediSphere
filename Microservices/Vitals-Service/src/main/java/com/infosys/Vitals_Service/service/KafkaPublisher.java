package com.infosys.Vitals_Service.service;

import com.infosys.Vitals_Service.model.Vitals;

/**
 * Kafka publisher interface prepared for future integration. Implementation
 * provided as a no-op stub so the application can run without a Kafka broker.
 */
public interface KafkaPublisher {

    void publish(Vitals vitals);

}
