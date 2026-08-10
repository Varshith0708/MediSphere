package com.infosys.Vitals_Service.config;

import java.util.HashMap;
import java.util.Map;

import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.support.serializer.JsonSerializer;

import com.infosys.Vitals_Service.dto.PatientVitalsEvent;

/**
 * Explicit Kafka producer configuration.
 *
 * Spring Boot's auto-configuration only creates a KafkaTemplate&lt;String, String&gt;.
 * Because KafkaPublisherImpl requires KafkaTemplate&lt;String, PatientVitalsEvent&gt;,
 * we must declare the typed ProducerFactory and KafkaTemplate beans here so that
 * Spring can satisfy the constructor injection.
 */
@Configuration
public class KafkaProducerConfig {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Bean
    public ProducerFactory<String, PatientVitalsEvent> vitalsProducerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        // Do not embed type headers — keeps the event payload clean
        props.put(JsonSerializer.ADD_TYPE_INFO_HEADERS, false);
        return new DefaultKafkaProducerFactory<>(props);
    }

    @Bean
    public KafkaTemplate<String, PatientVitalsEvent> vitalsKafkaTemplate(
            ProducerFactory<String, PatientVitalsEvent> vitalsProducerFactory) {
        return new KafkaTemplate<>(vitalsProducerFactory);
    }

    @Bean
    public ProducerFactory<String, com.infosys.Vitals_Service.dto.AlertEvent> alertProducerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        props.put(JsonSerializer.ADD_TYPE_INFO_HEADERS, false);
        return new DefaultKafkaProducerFactory<>(props);
    }

    @Bean
    public KafkaTemplate<String, com.infosys.Vitals_Service.dto.AlertEvent> alertKafkaTemplate(
            ProducerFactory<String, com.infosys.Vitals_Service.dto.AlertEvent> alertProducerFactory) {
        return new KafkaTemplate<>(alertProducerFactory);
    }

    @Bean
    public ProducerFactory<String, com.infosys.Vitals_Service.dto.NotificationEvent> notificationProducerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        props.put(JsonSerializer.ADD_TYPE_INFO_HEADERS, false);
        return new DefaultKafkaProducerFactory<>(props);
    }

    @Bean
    public KafkaTemplate<String, com.infosys.Vitals_Service.dto.NotificationEvent> notificationKafkaTemplate(
            ProducerFactory<String, com.infosys.Vitals_Service.dto.NotificationEvent> notificationProducerFactory) {
        return new KafkaTemplate<>(notificationProducerFactory);
    }
}
