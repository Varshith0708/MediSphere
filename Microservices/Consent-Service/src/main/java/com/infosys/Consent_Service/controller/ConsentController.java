package com.infosys.Consent_Service.controller;

import java.util.NoSuchElementException;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.infosys.Consent_Service.model.Consent;
import com.infosys.Consent_Service.service.ConsentService;

@RestController
@RequestMapping("/api/consents")
public class ConsentController {

    private final ConsentService consentService;

    public ConsentController(ConsentService consentService) {
        this.consentService = consentService;
    }

    @PostMapping
    public ResponseEntity<?> createConsent(@RequestBody Consent consent) {
        try {
            Consent created = consentService.createConsent(consent);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException ex) {
            if ("Consent already exists".equals(ex.getMessage())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @GetMapping("/{patientId}")
    public ResponseEntity<Consent> getConsent(@PathVariable String patientId) {
        Optional<Consent> consent = consentService.getConsentByPatientId(patientId);
        return consent.map(c -> new ResponseEntity<>(c, HttpStatus.OK))
                      .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{consentId}")
    public ResponseEntity<?> updateConsent(@PathVariable String consentId, @RequestBody Consent consent) {
        try {
            Consent updated = consentService.updateConsent(consentId, consent);
            return ResponseEntity.ok(updated);
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @PatchMapping("/{consentId}/revoke")
    public ResponseEntity<?> revokeConsent(@PathVariable String consentId) {
        try {
            Consent revoked = consentService.revokeConsent(consentId);
            return ResponseEntity.ok(revoked);
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
        }
    }

}
