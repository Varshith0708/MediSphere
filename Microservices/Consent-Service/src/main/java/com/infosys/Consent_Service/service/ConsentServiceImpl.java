package com.infosys.Consent_Service.service;

import java.util.NoSuchElementException;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.infosys.Consent_Service.model.Consent;
import com.infosys.Consent_Service.repository.ConsentRepository;

@Service
public class ConsentServiceImpl implements ConsentService {

    private final ConsentRepository consentRepository;

    public ConsentServiceImpl(ConsentRepository consentRepository) {
        this.consentRepository = consentRepository;
    }

    @Override
    public Consent createConsent(Consent consent) {
        if (consent.getPatientId() == null || consent.getPatientId().trim().isEmpty()) {
            throw new IllegalArgumentException("patientId must be provided");
        }
        Optional<Consent> existing = consentRepository.findByPatientId(consent.getPatientId());
        if (existing.isPresent()) {
            throw new RuntimeException("Consent already exists");
        }
        return consentRepository.save(consent);
    }

    @Override
    public Optional<Consent> getConsentByPatientId(String patientId) {
        return consentRepository.findByPatientId(patientId);
    }

    @Override
    public Consent updateConsent(String consentId, Consent consent) {
        Consent stored = consentRepository.findById(consentId)
                .orElseThrow(() -> new NoSuchElementException("Consent not found"));
        // update fields
        if (consent.getPatientId() != null) {
            stored.setPatientId(consent.getPatientId());
        }
        if (consent.getConsentType() != null) {
            stored.setConsentType(consent.getConsentType());
        }
        if (consent.getStatus() != null) {
            stored.setStatus(consent.getStatus());
        }
        if (consent.getGrantedDate() != null) {
            stored.setGrantedDate(consent.getGrantedDate());
        }
        if (consent.getExpiryDate() != null) {
            stored.setExpiryDate(consent.getExpiryDate());
        }
        return consentRepository.save(stored);
    }

    @Override
    public Consent revokeConsent(String consentId) {
        Consent stored = consentRepository.findById(consentId)
                .orElseThrow(() -> new NoSuchElementException("Consent not found"));
        stored.setStatus("REVOKED");
        return consentRepository.save(stored);
    }

}
