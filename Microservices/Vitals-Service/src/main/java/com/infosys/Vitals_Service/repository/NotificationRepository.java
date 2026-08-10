package com.infosys.Vitals_Service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.infosys.Vitals_Service.model.Notification;
import com.infosys.Vitals_Service.model.NotificationStatus;

@Repository
public interface NotificationRepository extends MongoRepository<Notification, String> {

    Optional<Notification> findByNotificationId(String notificationId);

    List<Notification> findByPatientIdOrderByCreatedAtDesc(String patientId);

    List<Notification> findByRecipientIdOrderByCreatedAtDesc(String recipientId);

    List<Notification> findByRecipientRoleOrderByCreatedAtDesc(String recipientRole);

    List<Notification> findByStatusOrderByCreatedAtDesc(NotificationStatus status);

    List<Notification> findByStatusNotOrderByCreatedAtDesc(NotificationStatus status);

    List<Notification> findTop50ByOrderByCreatedAtDesc();

    long countByStatus(NotificationStatus status);
}
