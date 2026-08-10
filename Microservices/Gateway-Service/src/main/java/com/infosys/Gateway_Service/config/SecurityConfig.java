package com.infosys.Gateway_Service.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .authorizeHttpRequests(auth -> auth

                // Public URLs
                .requestMatchers("/actuator/**", "/ws/**").permitAll()

                // Secure all microservice APIs
                .requestMatchers("/api/patients/**").authenticated()
                .requestMatchers("/api/fhir/**").authenticated()
                .requestMatchers("/api/twins/**").authenticated()
                .requestMatchers("/api/vitals/**").authenticated()
                .requestMatchers("/api/consents/**").authenticated()
                .requestMatchers("/api/predictions/**").authenticated()
                .requestMatchers("/api/explanations/**").authenticated()
                .requestMatchers("/api/models/**").authenticated()

                .anyRequest().permitAll()
            )

            .oauth2ResourceServer(oauth ->
                    oauth.jwt(Customizer.withDefaults()));

        return http.build();
    }
}
