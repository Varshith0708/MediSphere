package com.infosys.Vitals_Service.engine;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.infosys.Vitals_Service.dto.PatientVitalsEvent;

/**
 * Clinical Rule Engine.
 * Evaluates real-time patient vitals against medical thresholds and rule logic.
 * Note: Research/student prototype. Advisory alerts are indicators, not confirmed diagnoses.
 */
@Service
public class ClinicalRuleEngine {

    private static final Logger LOGGER = LoggerFactory.getLogger(ClinicalRuleEngine.class);

    public List<ClinicalCondition> evaluate(PatientVitalsEvent event) {
        List<ClinicalCondition> conditions = new ArrayList<>();
        if (event == null) return conditions;

        int hr = event.getHeartRate();
        int spo2 = event.getOxygenLevel();
        double temp = event.getTemperature();
        Integer glucose = event.getGlucose();

        // Parse blood pressure
        int systolic = 120;
        int diastolic = 80;
        if (event.getBloodPressure() != null) {
            String[] parts = event.getBloodPressure().split("/");
            if (parts.length == 2) {
                try {
                    systolic = Integer.parseInt(parts[0].trim());
                    diastolic = Integer.parseInt(parts[1].trim());
                } catch (NumberFormatException ignored) {}
            }
        }

        // RULE 2 — Severe Tachycardia / Possible AFib (Highest Priority HR rule)
        if (hr > 140) {
            conditions.add(new ClinicalCondition(
                    "POSSIBLE_AFIB",
                    "CRITICAL",
                    "Possible Atrial Fibrillation indicator: HR " + hr + " bpm exceeds critical boundary",
                    92.0
            ));
        } else if (hr > 120) {
            // RULE 1 — Tachycardia
            conditions.add(new ClinicalCondition(
                    "TACHYCARDIA",
                    "HIGH",
                    "Abnormal heart rate detected: " + hr + " bpm (Tachycardia indicator)",
                    88.0
            ));
        }

        // RULE 3 — Low Oxygen / Hypoxemia
        if (spo2 < 90) {
            conditions.add(new ClinicalCondition(
                    "HYPOXEMIA",
                    "CRITICAL",
                    "Potential hypoxemia detected: Oxygen saturation SpO2 at " + spo2 + "%",
                    95.0
            ));
        }

        // RULE 4 — Severe Hypertension Crisis
        if (systolic > 180 || diastolic > 120) {
            conditions.add(new ClinicalCondition(
                    "HYPERTENSION_CRISIS",
                    "CRITICAL",
                    "Hypertensive crisis indicator: Systolic BP " + systolic + " mmHg (diastolic " + diastolic + " mmHg)",
                    94.0
            ));
        }

        // RULE 5 — High Temperature / Fever
        // Check for > 39.0°C (if Celsius) or > 102.2°F (if Fahrenheit)
        if ((temp > 39.0 && temp < 60.0) || temp > 102.2) {
            conditions.add(new ClinicalCondition(
                    "HIGH_FEVER",
                    "HIGH",
                    "High fever indicator: Body temperature measured at " + String.format("%.1f", temp) + "°",
                    89.0
            ));
        }

        // RULE 6 — Diabetes-related glucose abnormality
        if (glucose != null && (glucose > 200 || glucose < 70)) {
            String subType = glucose > 200 ? "Hyperglycemia" : "Hypoglycemia";
            conditions.add(new ClinicalCondition(
                    "DIABETES_ABNORMALITY",
                    "HIGH",
                    "Abnormal blood glucose level detected: " + glucose + " mg/dL (" + subType + " indicator)",
                    90.0
            ));
        }

        LOGGER.info("ClinicalRuleEngine evaluated patientId={}: found {} condition(s)",
                event.getPatientId(), conditions.size());
        return conditions;
    }
}
