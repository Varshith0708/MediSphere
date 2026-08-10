package com.infosys.Vitals_Service.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.infosys.Vitals_Service.model.Alert;
import com.infosys.Vitals_Service.model.AlertSeverity;
import com.infosys.Vitals_Service.model.AlertStatus;

@Repository
public interface AlertRepository extends MongoRepository<Alert, String> {

    Optional<Alert> findByAlertId(String alertId);

    List<Alert> findByPatientIdOrderByDetectedAtDesc(String patientId);

    List<Alert> findByStatusOrderByDetectedAtDesc(AlertStatus status);

    List<Alert> findBySeverityOrderByDetectedAtDesc(AlertSeverity severity);

    List<Alert> findByPatientIdAndStatusOrderByDetectedAtDesc(String patientId, AlertStatus status);

    List<Alert> findByStatusInOrderByDetectedAtDesc(List<AlertStatus> statuses);

    List<Alert> findBySeverityAndStatusInOrderByDetectedAtDesc(AlertSeverity severity, List<AlertStatus> statuses);

    List<Alert> findTop50ByOrderByDetectedAtDesc();

    long countByStatusIn(List<AlertStatus> statuses);

    long countBySeverityAndStatusIn(AlertSeverity severity, List<AlertStatus> statuses);

    long countByCreatedAtAfter(LocalDateTime since);

    Optional<Alert> findFirstByPatientIdAndConditionAndStatusInAndUpdatedAtAfter(
            String patientId,
            String condition,
            List<AlertStatus> statuses,
            LocalDateTime since
    );
}
