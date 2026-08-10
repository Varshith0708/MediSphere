import os
import time
import json
import joblib
import pandas as pd
import numpy as np

# Set tensorflow logging
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
import tensorflow as tf
import shap

# Disable eager execution compatibility warnings in SHAP
import warnings
warnings.filterwarnings("ignore", category=UserWarning, module="shap")

class AIModelManager:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def __init__(self):
        self.base_dir = r"c:\Users\srusr\OneDrive\Desktop\MediSphere\AI"
        self.model_dir = os.path.join(self.base_dir, "model")
        
        self.initialized = False
        self.scaler = None
        self.encoder = None
        self.feature_columns_info = None
        self.model_cvd = None
        self.model_diab = None
        
        self.cvd_background = None
        self.diab_background = None
        self.cvd_explainer = None
        self.diab_explainer = None
        self.model_version = "v1.0.0"

    def initialize(self):
        if self.initialized:
            return
        
        print("Initializing AI Models and Preprocessors (Lazy Loading)...")
        t0 = time.time()
        
        # Check files
        scaler_path = os.path.join(self.model_dir, "scaler.pkl")
        encoder_path = os.path.join(self.model_dir, "encoder.pkl")
        features_path = os.path.join(self.model_dir, "feature_columns.json")
        cvd_model_path = os.path.join(self.model_dir, "cvd_model.keras")
        diab_model_path = os.path.join(self.model_dir, "diabetes_model.keras")
        cvd_bg_path = os.path.join(self.model_dir, "cvd_background.csv")
        diab_bg_path = os.path.join(self.model_dir, "diab_background.csv")
        metadata_path = os.path.join(self.model_dir, "metadata.json")

        if not (os.path.exists(scaler_path) and os.path.exists(encoder_path) and 
                os.path.exists(features_path) and os.path.exists(cvd_model_path) and 
                os.path.exists(diab_model_path)):
            raise FileNotFoundError("Models or preprocessors not trained yet. Run train_model.py first.")

        # Load scalers & metadata
        self.scaler = joblib.load(scaler_path)
        self.encoder = joblib.load(encoder_path)
        with open(features_path, "r") as f:
            self.feature_columns_info = json.load(f)
            
        if os.path.exists(metadata_path):
            with open(metadata_path, "r") as f:
                metadata = json.load(f)
                self.model_version = metadata.get("model_version", "v1.0.0")

        # GPU detection & CPU fallback
        gpus = tf.config.list_physical_devices('GPU')
        if gpus:
            print(f"GPU detected: {gpus}. Initializing with GPU acceleration.")
            try:
                for gpu in gpus:
                    tf.config.experimental.set_memory_growth(gpu, True)
            except Exception as e:
                print(f"Error configuring GPU, falling back to default device configuration: {e}")
        else:
            print("No GPU detected. Running on CPU.")

        # Load models
        self.model_cvd = tf.keras.models.load_model(cvd_model_path)
        self.model_diab = tf.keras.models.load_model(diab_model_path)
        
        # Load SHAP background data
        self.cvd_background = pd.read_csv(cvd_bg_path)
        self.diab_background = pd.read_csv(diab_bg_path)
        
        # Initialize and Cache SHAP DeepExplainers
        print("Initializing SHAP DeepExplainers (Model Warmup)...")
        cvd_bg_sample = self.cvd_background.head(50).values
        diab_bg_sample = self.diab_background.head(50).values
        
        self.cvd_explainer = shap.DeepExplainer(self.model_cvd, cvd_bg_sample)
        self.diab_explainer = shap.DeepExplainer(self.model_diab, diab_bg_sample)
        
        # Run model warm-up (dummy predictions to compile tf graphs)
        dummy_row = np.zeros((1, cvd_bg_sample.shape[1]))
        _ = self.model_cvd.predict(dummy_row, verbose=0)
        _ = self.model_diab.predict(dummy_row, verbose=0)
        
        self.initialized = True
        latency = (time.time() - t0) * 1000
        print(f"AI Models successfully warmed up and loaded in {latency:.2f} ms.")

    def preprocess_input(self, data_dict, target_type="cvd"):
        # Convert inputs to pandas dataframe matching training format
        raw_df = pd.DataFrame([data_dict])
        
        num_cols = self.feature_columns_info["num_cols"]
        cat_cols = self.feature_columns_info["cat_cols"]
        bin_cols = self.feature_columns_info["bin_cols"]
        encoded_cat_names = self.feature_columns_info["encoded_cat_names"]
        
        # Check that we have all numerical and binary columns, fill missing with defaults/medians
        for col in num_cols:
            if col not in raw_df.columns:
                raw_df[col] = 0.0
        for col in bin_cols:
            if col not in raw_df.columns:
                raw_df[col] = 0
                
        # Scale numericals
        scaled_nums = self.scaler.transform(raw_df[num_cols])
        df_scaled = pd.DataFrame(scaled_nums, columns=num_cols)
        
        # One-hot encode categoricals
        encoded_cats = self.encoder.transform(raw_df[cat_cols])
        df_cats = pd.DataFrame(encoded_cats, columns=encoded_cat_names)
        
        # Build base feature vector
        X = pd.concat([df_scaled, raw_df[bin_cols], df_cats], axis=1)
        
        # Add target-specific feature column
        if target_type == "cvd":
            # CVD model requires 'Diabetes' feature
            X['Diabetes'] = int(data_dict.get('Diabetes', 0))
        else:
            # Diabetes model requires 'HeartDisease' feature
            X['HeartDisease'] = int(data_dict.get('HeartDisease', 0))
            
        # Reconstruct expected columns list dynamically
        expected_cols = list(num_cols) + list(bin_cols) + list(encoded_cat_names)
        if target_type == "cvd":
            expected_cols.append("Diabetes")
        else:
            expected_cols.append("HeartDisease")
            
        # Ensure we have all target features and order them
        for col in expected_cols:
            if col not in X.columns:
                X[col] = 0.0
        X = X[expected_cols]
        
        return X

    def get_risk_level(self, prob):
        if prob < 0.3:
            return "Low Risk", "Low"
        elif prob < 0.6:
            return "Moderate Risk", "Medium"
        else:
            return "High Risk", "High"

    def predict_cvd(self, clinical_data):
        self.initialize()
        t0 = time.time()
        
        # Preprocess clinical data
        X = self.preprocess_input(clinical_data, target_type="cvd")
        
        # Run prediction
        prob = float(self.model_cvd.predict(X, verbose=0)[0][0])
        pred = 1 if prob >= 0.5 else 0
        risk_level, confidence = self.get_risk_level(prob)
        
        # Run SHAP explanations (using DeepExplainer)
        # check_additivity=False suppresses TF2/Keras DeepExplainer compatibility warning
        shap_values_raw = self.cvd_explainer.shap_values(X.values, check_additivity=False)
        shap_values = shap_values_raw[0][:, 0] if isinstance(shap_values_raw, list) else shap_values_raw[0, :, 0]
        explanation = self.generate_shap_explanation(shap_values, X.columns)
        
        latency = (time.time() - t0) * 1000
        
        return {
            "prediction": pred,
            "probability": prob,
            "riskPercentage": round(prob * 100, 2),
            "riskLevel": risk_level,
            "confidence": confidence,
            "modelVersion": self.model_version,
            "predictionTimeMs": round(latency, 2),
            "shapExplanation": explanation
        }

    def predict_diabetes(self, clinical_data):
        self.initialize()
        t0 = time.time()
        
        # Preprocess clinical data
        X = self.preprocess_input(clinical_data, target_type="diabetes")
        
        # Run prediction
        prob = float(self.model_diab.predict(X, verbose=0)[0][0])
        pred = 1 if prob >= 0.5 else 0
        risk_level, confidence = self.get_risk_level(prob)
        
        # Run SHAP explanations (using DeepExplainer)
        # check_additivity=False suppresses TF2/Keras DeepExplainer compatibility warning
        shap_values_raw = self.diab_explainer.shap_values(X.values, check_additivity=False)
        shap_values = shap_values_raw[0][:, 0] if isinstance(shap_values_raw, list) else shap_values_raw[0, :, 0]
        explanation = self.generate_shap_explanation(shap_values, X.columns)
        
        latency = (time.time() - t0) * 1000
        
        return {
            "prediction": pred,
            "probability": prob,
            "riskPercentage": round(prob * 100, 2),
            "riskLevel": risk_level,
            "confidence": confidence,
            "modelVersion": self.model_version,
            "predictionTimeMs": round(latency, 2),
            "shapExplanation": explanation
        }

    def generate_shap_explanation(self, shap_vals, feature_names):
        # Create dict mapping feature name to SHAP value
        contributions = {}
        for name, val in zip(feature_names, shap_vals):
            contributions[name] = float(val)
            
        # Group positive and negative contributors
        pos_contribs = []
        neg_contribs = []
        for name, val in contributions.items():
            if val > 0:
                pos_contribs.append({"feature": name, "value": val})
            else:
                neg_contribs.append({"feature": name, "value": val})
                
        # Sort contributions
        pos_contribs = sorted(pos_contribs, key=lambda x: x["value"], reverse=True)
        neg_contribs = sorted(neg_contribs, key=lambda x: x["value"])
        
        # Top features based on absolute magnitude
        top_features = sorted(
            [{"feature": name, "value": abs(val)} for name, val in contributions.items()],
            key=lambda x: x["value"],
            reverse=True
        )[:5]
        
        return {
            "topContributingFeatures": [item["feature"] for item in top_features],
            "positiveContributors": [item["feature"] for item in pos_contribs[:5]],
            "negativeContributors": [item["feature"] for item in neg_contribs[:5]],
            "contributionValues": contributions
        }
        
    def predict_both(self, clinical_data):
        self.initialize()
        t0 = time.time()
        
        cvd_res = self.predict_cvd(clinical_data)
        
        # Feed CVD prediction outcome as a feature for Diabetes model
        clinical_data_diab = clinical_data.copy()
        clinical_data_diab['HeartDisease'] = cvd_res['prediction']
        
        diab_res = self.predict_diabetes(clinical_data_diab)
        
        latency = (time.time() - t0) * 1000
        
        return {
            "cvd": cvd_res,
            "diabetes": diab_res,
            "totalPredictionTimeMs": round(latency, 2),
            "modelVersion": self.model_version
        }

    def detect_anomaly(self, data):
        """
        Real-time statistical & physiological anomaly detector.
        Evaluates incoming vitals for physiological deviation and returns anomaly risk and confidence.
        Note: Prototype statistical fallback.
        """
        hr = data.get("heartRate", 72)
        spo2 = data.get("spo2", data.get("oxygenLevel", 98))
        temp = data.get("temperature", 98.6)
        glucose = data.get("glucose", 90)
        sys_bp = data.get("systolicBP", 120)
        
        indicators = []
        scores = []
        
        if hr > 140:
            indicators.append("Possible Atrial Fibrillation indicator (HR > 140)")
            scores.append(0.92)
        elif hr > 120:
            indicators.append("Tachycardia indicator (HR > 120)")
            scores.append(0.85)
        elif hr < 50:
            indicators.append("Bradycardia indicator (HR < 50)")
            scores.append(0.82)
            
        if spo2 < 90:
            indicators.append("Potential hypoxemia indicator (SpO2 < 90%)")
            scores.append(0.95)
            
        if sys_bp > 180:
            indicators.append("Hypertensive crisis indicator (Systolic > 180)")
            scores.append(0.94)
            
        if (temp > 39.0 and temp < 60.0) or temp > 102.2:
            indicators.append("High fever indicator")
            scores.append(0.89)
            
        if glucose > 200 or glucose < 70:
            indicators.append("Abnormal glucose indicator")
            scores.append(0.88)
            
        is_anomalous = len(indicators) > 0
        if not is_anomalous:
            return {
                "anomaly_detected": False,
                "risk": "Low",
                "confidence": 98.0,
                "indicators": [],
                "modelVersion": self.model_version
            }
            
        max_score = max(scores)
        confidence = round(max_score * 100, 1)
        risk = "Critical" if any(s >= 0.90 for s in scores) else "High"
        
        return {
            "anomaly_detected": True,
            "risk": risk,
            "confidence": confidence,
            "indicators": indicators,
            "modelVersion": self.model_version
        }

