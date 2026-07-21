package com.infosys.HealthTwin_Service.config;

import java.util.HashMap;
import java.util.Map;

import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.annotation.EnableKafka;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.serializer.ErrorHandlingDeserializer;
import org.springframework.kafka.support.serializer.JsonDeserializer;
import org.springframework.util.backoff.FixedBackOff;

import com.infosys.HealthTwin_Service.dto.PatientVitalsEvent;

/**
 * Kafka consumer configuration for the HealthTwin-Service.
 *
 * <p>Declares the {@code ConsumerFactory} and the
 * {@code ConcurrentKafkaListenerContainerFactory} beans required by
 * {@link org.springframework.kafka.annotation.KafkaListener @KafkaListener}.
 * Spring Kafka resolves {@code @KafkaListener} methods by looking for a bean
 * named exactly {@code kafkaListenerContainerFactory}; that name is therefore
 * used explicitly below.
 *
 * <p>The value deserializer is wrapped in {@link ErrorHandlingDeserializer} so
 * that a malformed JSON payload does not crash the consumer thread — it is
 * routed to the {@link DefaultErrorHandler} instead and logged before the
 * offset is committed, keeping the listener alive.
 */
@Configuration
@EnableKafka
public class KafkaConsumerConfig {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Value("${spring.kafka.consumer.group-id}")
    private String groupId;

    @Value("${spring.kafka.consumer.auto-offset-reset:earliest}")
    private String autoOffsetReset;

    // -------------------------------------------------------------------------
    // ConsumerFactory
    // -------------------------------------------------------------------------

    @Bean
    public ConsumerFactory<String, PatientVitalsEvent> consumerFactory() {
        /*
         * Build the inner JsonDeserializer for PatientVitalsEvent.
         * - useHeadersIfPresent(false)  → ignore Spring type headers; rely on
         *   the explicit target type set on the deserializer itself.
         * - addTrustedPackages(...)      → whitelist the DTO package so
         *   Jackson does not reject the class during deserialization.
         */
        JsonDeserializer<PatientVitalsEvent> jsonDeserializer =
                new JsonDeserializer<>(PatientVitalsEvent.class, false);
        jsonDeserializer.addTrustedPackages("com.infosys.HealthTwin_Service.dto");

        /*
         * Wrap with ErrorHandlingDeserializer so that a poison-pill message
         * (bad JSON, wrong schema, etc.) is handled gracefully instead of
         * throwing an unrecoverable exception that stops the consumer.
         */
        ErrorHandlingDeserializer<PatientVitalsEvent> safeDeserializer =
                new ErrorHandlingDeserializer<>(jsonDeserializer);

        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG,  bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG,           groupId);
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG,  autoOffsetReset);
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG,
                  ErrorHandlingDeserializer.class);
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG,
                  ErrorHandlingDeserializer.class);

        return new DefaultKafkaConsumerFactory<>(
                props,
                new ErrorHandlingDeserializer<>(new StringDeserializer()),
                safeDeserializer);
    }

    // -------------------------------------------------------------------------
    // ConcurrentKafkaListenerContainerFactory
    // Bean name MUST be "kafkaListenerContainerFactory" — that is the default
    // name @KafkaListener resolves when no containerFactory attribute is set.
    // -------------------------------------------------------------------------

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, PatientVitalsEvent>
            kafkaListenerContainerFactory() {

        ConcurrentKafkaListenerContainerFactory<String, PatientVitalsEvent> factory =
                new ConcurrentKafkaListenerContainerFactory<>();

        factory.setConsumerFactory(consumerFactory());

        /*
         * DefaultErrorHandler: on deserialization or listener exception, retry
         * up to 3 times with a 1-second pause, then skip the record.
         * This prevents a single bad message from stalling the partition.
         */
        factory.setCommonErrorHandler(
                new DefaultErrorHandler(new FixedBackOff(1_000L, 3L)));

        return factory;
    }
}