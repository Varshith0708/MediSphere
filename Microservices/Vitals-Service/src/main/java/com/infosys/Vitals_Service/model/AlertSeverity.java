package com.infosys.Vitals_Service.model;

public enum AlertSeverity {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL;

    public boolean isHigherThan(AlertSeverity other) {
        if (other == null) return true;
        return this.ordinal() > other.ordinal();
    }
}
