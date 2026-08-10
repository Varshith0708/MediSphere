package com.infosys.Patient_Service.config;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.infosys.Patient_Service.model.Patient;
import com.infosys.Patient_Service.repository.PatientRepository;

@Component
public class PatientDataLoader implements CommandLineRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(PatientDataLoader.class);

    private final PatientRepository patientRepository;

    public PatientDataLoader(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Override
    public void run(String... args) {
        long count = patientRepository.count();
        LOGGER.info("PatientDataLoader checking MongoDB 'patients' collection count: {}", count);

        if (count == 0) {
            LOGGER.info("MongoDB 'patients' collection is empty. Seeding initial realistic demo patients...");

            Patient p1 = new Patient(
                    "P1001",
                    "P1001",
                    "Rohit",
                    "Kumar",
                    "MALE",
                    LocalDate.of(1975, 5, 20),
                    "rohit.kumar@example.com",
                    "+91-9876543210",
                    "123 Healthcare Ave, Sector 15, Gurgaon",
                    LocalDate.now()
            );

            Patient p2 = new Patient(
                    "P1002",
                    "P1002",
                    "Ananya",
                    "Sharma",
                    "FEMALE",
                    LocalDate.of(1982, 8, 14),
                    "ananya.sharma@example.com",
                    "+91-9876543211",
                    "456 Med Park, HSR Layout, Bengaluru",
                    LocalDate.now()
            );

            Patient p3 = new Patient(
                    "P1003",
                    "P1003",
                    "Vikram",
                    "Singh",
                    "MALE",
                    LocalDate.of(1968, 11, 30),
                    "vikram.singh@example.com",
                    "+91-9876543212",
                    "789 Wellness St, Jubilee Hills, Hyderabad",
                    LocalDate.now()
            );

            patientRepository.saveAll(List.of(p1, p2, p3));
            LOGGER.info("Successfully seeded 3 realistic demo patients (P1001, P1002, P1003) into MongoDB 'patients' collection.");
        } else {
            LOGGER.info("MongoDB 'patients' collection already contains {} patients. Preserving existing records.", count);
        }
    }
}
