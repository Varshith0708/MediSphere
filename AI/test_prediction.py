import json
from prediction import AIModelManager

def test_predictions():
    print("Testing AI Prediction and SHAP Explainability Engine...")
    
    manager = AIModelManager.get_instance()
    
    # Sample patients
    # 1. Low Risk Patient (Young, normal BP, normal cholesterol, non-smoker)
    low_risk_patient = {
        "Age": 25,
        "Gender": 0,
        "BMI": 21.0,
        "systolicBP": 115,
        "diastolicBP": 75,
        "HeartRate": 70,
        "MaxHR": 190,
        "Cholesterol": 150,
        "Glucose": 85,
        "FastingBS": 0,
        "Smoking": 0,
        "ExerciseAngina": 0,
        "ChestPain": "ASY",
        "RestingECG": "Normal",
        "Oldpeak": 0.0,
        "STSlope": "Up",
        "FamilyHistory": 0
    }
    
    # 2. High Risk Patient (Older, high BP, high cholesterol, diabetic, smoker, angina)
    high_risk_patient = {
        "Age": 68,
        "Gender": 1,
        "BMI": 32.5,
        "systolicBP": 165,
        "diastolicBP": 95,
        "HeartRate": 85,
        "MaxHR": 130,
        "Cholesterol": 310,
        "Glucose": 180,
        "FastingBS": 1,
        "Smoking": 1,
        "ExerciseAngina": 1,
        "ChestPain": "ASY",
        "RestingECG": "LVH",
        "Oldpeak": 2.5,
        "STSlope": "Flat",
        "FamilyHistory": 1,
        "Diabetes": 1
    }
    
    # Test CVD Prediction
    print("\n--- Running CVD Prediction for Low Risk Patient ---")
    cvd_low = manager.predict_cvd(low_risk_patient)
    print(f"Prediction: {cvd_low['prediction']}, Prob: {cvd_low['probability']:.4f}, Risk Level: {cvd_low['riskLevel']}")
    print(f"Top SHAP features: {cvd_low['shapExplanation']['topContributingFeatures']}")
    
    print("\n--- Running CVD Prediction for High Risk Patient ---")
    cvd_high = manager.predict_cvd(high_risk_patient)
    print(f"Prediction: {cvd_high['prediction']}, Prob: {cvd_high['probability']:.4f}, Risk Level: {cvd_high['riskLevel']}")
    print(f"Top SHAP features: {cvd_high['shapExplanation']['topContributingFeatures']}")
    print(f"Positive Contributors: {cvd_high['shapExplanation']['positiveContributors']}")
    print(f"Negative Contributors: {cvd_high['shapExplanation']['negativeContributors']}")
    
    # Test Combined Predictions
    print("\n--- Running Combined Predictions for High Risk Patient ---")
    both_high = manager.predict_both(high_risk_patient)
    print(f"CVD Risk: {both_high['cvd']['riskPercentage']}% ({both_high['cvd']['riskLevel']})")
    print(f"Diabetes Risk: {both_high['diabetes']['riskPercentage']}% ({both_high['diabetes']['riskLevel']})")
    print(f"Combined time: {both_high['totalPredictionTimeMs']} ms")

if __name__ == "__main__":
    test_predictions()
