package com.infosys.Vitals_Service.model;

public enum AlertStatus {
    NEW,
    SENT,
    DELIVERED,
    ACKNOWLEDGED,
    CLOSED,
    ESCALATED;

    public boolean canTransitionTo(AlertStatus target) {
        if (this == CLOSED) {
            return false; // Closed alerts cannot transition to another state
        }
        return true;
    }
}
