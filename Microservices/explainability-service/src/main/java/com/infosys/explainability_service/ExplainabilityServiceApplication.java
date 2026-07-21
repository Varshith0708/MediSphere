package com.infosys.explainability_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class ExplainabilityServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ExplainabilityServiceApplication.class, args);
    }
}
