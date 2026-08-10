package com.infosys.Vitals_Service.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Declares the patient-vitals Kafka topic.
 *
 * Guarded by @ConditionalOnProperty so this configuration (and the underlying
 * KafkaAdmin connection attempt) is only active when a bootstrap-servers value
 * is explicitly set in application.properties. This prevents a startup failure
 * when Kafka is not available in the local development environment.
 */
@Configuration
@ConditionalOnProperty(name = "spring.kafka.bootstrap-servers")
public class KafkaTopicConfig {

    @Bean
    NewTopic vitalsStreamTopic(@Value("${medisphere.kafka.topics.vitals-stream:vitals-stream}") String topicName) {
        return TopicBuilder.name(topicName)
                .partitions(1)
                .replicas(1)
                .build();
    }

    @Bean
    NewTopic alertsStreamTopic(@Value("${medisphere.kafka.topics.alerts-stream:alerts-stream}") String topicName) {
        return TopicBuilder.name(topicName)
                .partitions(1)
                .replicas(1)
                .build();
    }

    @Bean
    NewTopic notificationStreamTopic(@Value("${medisphere.kafka.topics.notification-stream:notification-stream}") String topicName) {
        return TopicBuilder.name(topicName)
                .partitions(1)
                .replicas(1)
                .build();
    }

    @Bean
    NewTopic patientVitalsTopic(@Value("${medisphere.kafka.topics.patient-vitals:patient-vitals}") String topicName) {
        return TopicBuilder.name(topicName)
                .partitions(1)
                .replicas(1)
                .build();
    }
}