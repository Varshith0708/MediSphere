package com.infosys.Consent_Service.service;

import java.util.Optional;

import com.infosys.Consent_Service.model.Consent;

public interface ConsentService {

    Consent createConsent(Consent consent);

    Optional<Consent> getConsentByPatientId(String patientId);

    Consent updateConsent(String consentId, Consent consent);

    Consent revokeConsent(String consentId);

}
