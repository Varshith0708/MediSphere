import os
import pandas as pd
import numpy as np

def merge_datasets():
    print("Starting dataset merging and feature engineering...")
    
    # Define absolute paths
    base_dir = r"c:\Users\srusr\OneDrive\Desktop\MediSphere\AI\dataset"
    heart_path = os.path.join(base_dir, "heart.csv")
    cleveland_path = os.path.join(base_dir, "heart_cleveland_upload.csv")
    framingham_path = os.path.join(base_dir, "framingham_heart_study.csv")
    output_path = os.path.join(base_dir, "merged_heart_dataset.csv")

    # Load datasets
    df_heart = pd.read_csv(heart_path)
    df_cleveland = pd.read_csv(cleveland_path)
    df_framingham = pd.read_csv(framingham_path)

    # ----------------------------------------------------
    # 1. Process heart.csv (918 rows)
    # ----------------------------------------------------
    p_heart = pd.DataFrame()
    p_heart['Age'] = df_heart['Age']
    p_heart['Gender'] = df_heart['Sex'].map({'M': 1, 'F': 0})
    
    # Estimations
    p_heart['BMI'] = 25.80  # Estimated: Median BMI
    p_heart['systolicBP'] = df_heart['RestingBP']
    p_heart['diastolicBP'] = (df_heart['RestingBP'] * 0.67).round().astype(int)  # Estimated: MAP ratio
    p_heart['HeartRate'] = 75  # Estimated: Median heart rate
    p_heart['MaxHR'] = df_heart['MaxHR']
    p_heart['Cholesterol'] = df_heart['Cholesterol']
    
    # Fasting blood sugar & glucose relations
    p_heart['FastingBS'] = df_heart['FastingBS']
    p_heart['Glucose'] = p_heart['FastingBS'].map({1: 140, 0: 95})  # Estimated
    p_heart['HbA1c'] = ((p_heart['Glucose'] + 46.7) / 28.7).round(2)  # Derived HbA1c formula
    
    p_heart['Smoking'] = 0  # Estimated: default non-smoker
    p_heart['Diabetes'] = p_heart['FastingBS']  # Derived: FastingBS > 120 indicates diabetes
    p_heart['ExerciseAngina'] = df_heart['ExerciseAngina'].map({'Y': 1, 'N': 0})
    p_heart['ChestPain'] = df_heart['ChestPainType']
    p_heart['RestingECG'] = df_heart['RestingECG']
    p_heart['Oldpeak'] = df_heart['Oldpeak']
    p_heart['STSlope'] = df_heart['ST_Slope']
    p_heart['FamilyHistory'] = 0  # Estimated: default no family history
    
    # Target
    p_heart['HeartDisease'] = df_heart['HeartDisease']

    # ----------------------------------------------------
    # 2. Process heart_cleveland_upload.csv (297 rows)
    # ----------------------------------------------------
    p_cleveland = pd.DataFrame()
    p_cleveland['Age'] = df_cleveland['age']
    p_cleveland['Gender'] = df_cleveland['sex']
    
    # Estimations
    p_cleveland['BMI'] = 25.80  # Estimated
    p_cleveland['systolicBP'] = df_cleveland['trestbps']
    p_cleveland['diastolicBP'] = (df_cleveland['trestbps'] * 0.67).round().astype(int)  # Estimated
    p_cleveland['HeartRate'] = 75  # Estimated
    p_cleveland['MaxHR'] = df_cleveland['thalach']
    p_cleveland['Cholesterol'] = df_cleveland['chol']
    
    p_cleveland['FastingBS'] = df_cleveland['fbs']
    p_cleveland['Glucose'] = p_cleveland['FastingBS'].map({1: 140, 0: 95})  # Estimated
    p_cleveland['HbA1c'] = ((p_cleveland['Glucose'] + 46.7) / 28.7).round(2)  # Derived
    
    p_cleveland['Smoking'] = 0  # Estimated
    p_cleveland['Diabetes'] = p_cleveland['FastingBS']  # Derived
    p_cleveland['ExerciseAngina'] = df_cleveland['exang']
    
    # ChestPain mapping: 0->TA, 1->ATA, 2->NAP, 3->ASY
    p_cleveland['ChestPain'] = df_cleveland['cp'].map({0: 'TA', 1: 'ATA', 2: 'NAP', 3: 'ASY'})
    
    # RestingECG mapping: 0->Normal, 1->ST, 2->LVH
    p_cleveland['RestingECG'] = df_cleveland['restecg'].map({0: 'Normal', 1: 'ST', 2: 'LVH'})
    p_cleveland['Oldpeak'] = df_cleveland['oldpeak']
    
    # STSlope mapping: 0->Up, 1->Flat, 2->Down
    p_cleveland['STSlope'] = df_cleveland['slope'].map({0: 'Up', 1: 'Flat', 2: 'Down'})
    p_cleveland['FamilyHistory'] = 0  # Estimated
    
    # Target
    p_cleveland['HeartDisease'] = df_cleveland['condition']

    # ----------------------------------------------------
    # 3. Process framingham_heart_study.csv (4240 rows)
    # ----------------------------------------------------
    p_framingham = pd.DataFrame()
    p_framingham['Age'] = df_framingham['age']
    p_framingham['Gender'] = df_framingham['male']
    
    # Fill Framingham missing values with medians
    bmi_median = df_framingham['BMI'].median()
    tot_chol_median = df_framingham['totChol'].median()
    hr_median = df_framingham['heartRate'].median()
    glucose_median = df_framingham['glucose'].median()
    
    p_framingham['BMI'] = df_framingham['BMI'].fillna(bmi_median)
    p_framingham['systolicBP'] = df_framingham['sysBP']
    p_framingham['diastolicBP'] = df_framingham['diaBP']
    p_framingham['HeartRate'] = df_framingham['heartRate'].fillna(hr_median)
    
    # MaxHR estimation: 220 - Age
    p_framingham['MaxHR'] = (220 - p_framingham['Age']).astype(int)
    p_framingham['Cholesterol'] = df_framingham['totChol'].fillna(tot_chol_median)
    
    p_framingham['Glucose'] = df_framingham['glucose'].fillna(glucose_median)
    p_framingham['FastingBS'] = (p_framingham['Glucose'] > 120).astype(int)  # Derived
    p_framingham['HbA1c'] = ((p_framingham['Glucose'] + 46.7) / 28.7).round(2)  # Derived
    
    p_framingham['Smoking'] = df_framingham['currentSmoker']
    p_framingham['Diabetes'] = df_framingham['diabetes']
    p_framingham['ExerciseAngina'] = 0  # Estimated
    p_framingham['ChestPain'] = 'ASY'  # Estimated (mode)
    p_framingham['RestingECG'] = 'Normal'  # Estimated (mode)
    p_framingham['Oldpeak'] = 0.0  # Estimated
    p_framingham['STSlope'] = 'Flat'  # Estimated (mode)
    p_framingham['FamilyHistory'] = 0  # Estimated
    
    # Target
    p_framingham['HeartDisease'] = df_framingham['TenYearCHD']

    # ----------------------------------------------------
    # Merge and Save
    # ----------------------------------------------------
    merged_df = pd.concat([p_heart, p_cleveland, p_framingham], ignore_index=True)
    
    # Clean duplicates & handle NaNs in target
    merged_df = merged_df.dropna(subset=['HeartDisease', 'Diabetes'])
    merged_df = merged_df.drop_duplicates()
    
    # Force float/int type conversions for consistency
    merged_df['Age'] = merged_df['Age'].astype(int)
    merged_df['Gender'] = merged_df['Gender'].astype(int)
    merged_df['BMI'] = merged_df['BMI'].astype(float)
    merged_df['systolicBP'] = merged_df['systolicBP'].astype(int)
    merged_df['diastolicBP'] = merged_df['diastolicBP'].astype(int)
    merged_df['HeartRate'] = merged_df['HeartRate'].astype(int)
    merged_df['MaxHR'] = merged_df['MaxHR'].astype(int)
    merged_df['Cholesterol'] = merged_df['Cholesterol'].astype(int)
    merged_df['Glucose'] = merged_df['Glucose'].astype(int)
    merged_df['FastingBS'] = merged_df['FastingBS'].astype(int)
    merged_df['HbA1c'] = merged_df['HbA1c'].astype(float)
    merged_df['Smoking'] = merged_df['Smoking'].astype(int)
    merged_df['Diabetes'] = merged_df['Diabetes'].astype(int)
    merged_df['ExerciseAngina'] = merged_df['ExerciseAngina'].astype(int)
    merged_df['Oldpeak'] = merged_df['Oldpeak'].astype(float)
    merged_df['FamilyHistory'] = merged_df['FamilyHistory'].astype(int)
    merged_df['HeartDisease'] = merged_df['HeartDisease'].astype(int)

    print(f"Merged Shape: {merged_df.shape}")
    print(f"CVD Positives: {merged_df['HeartDisease'].sum()}")
    print(f"Diabetes Positives: {merged_df['Diabetes'].sum()}")
    
    merged_df.to_csv(output_path, index=False)
    print(f"Dataset successfully saved to: {output_path}")

if __name__ == "__main__":
    merge_datasets()
