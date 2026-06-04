import os
from pyexpat import model
import joblib
import pandas as pd


MODEL_PATH = "../ml/models/preeclampsia_model.pkl"
ENCODER_PATH = "../ml/models/preeclampsia_label_encoder.pkl"


def bool_to_int(value: bool):
    return 1 if value else 0


def calculate_rule_based_preeclampsia(data):
    score = 0
    reasons = []
    recommendations = []

    if data.systolic_bp >= 140 or data.diastolic_bp >= 90:
        score += 35
        reasons.append("High blood pressure detected.")
        recommendations.append("Monitor blood pressure and consult a doctor.")

    if data.protein_uria:
        score += 25
        reasons.append("Proteinuria is present.")
        recommendations.append("Discuss urine protein results with a gynecologist.")

    if data.history_of_hypertension:
        score += 15
        reasons.append("History of hypertension is present.")
        recommendations.append("Increase antenatal monitoring frequency.")

    if data.diabetes:
        score += 10
        reasons.append("Diabetes is present.")
        recommendations.append("Maintain glucose monitoring and medical follow-up.")

    if data.bmi >= 30:
        score += 10
        reasons.append("BMI is in a higher-risk range.")
        recommendations.append("Follow pregnancy-safe nutrition and activity guidance.")

    if data.uterine_artery_ri > 0.7 or data.uterine_artery_pi > 1.5:
        score += 15
        reasons.append("Uterine artery Doppler values are elevated.")
        recommendations.append("Review Doppler findings with a specialist.")

    if score >= 60:
        risk_level = "high"
    elif score >= 30:
        risk_level = "mid"
    else:
        risk_level = "low"

    if not reasons:
        reasons.append("No major pre-eclampsia indicators were detected.")
        recommendations.append("Continue routine antenatal monitoring.")

    return {
        "risk_level": risk_level,
        "risk_score": min(score, 100),
        "explanation": " ".join(reasons),
        "recommendations": recommendations,
        "model_used": "rule_based",
        "important_features": [],
    }


def calculate_ml_preeclampsia(data):
    if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODER_PATH):
        raise FileNotFoundError("Pre-eclampsia ML model or encoder not found.")

    model = joblib.load(MODEL_PATH)
    encoder = joblib.load(ENCODER_PATH)

    input_df = pd.DataFrame([
        {
            "gravida": data.gravida,
            "parity": data.parity,
            "gestational age (weeks)": data.gestational_age_weeks,
            "Age (yrs)": data.age_years,
            "BMI  [kg/m²]": data.bmi,
            "diabetes": bool_to_int(data.diabetes),
            "History of hypertension (y/n)": bool_to_int(data.history_of_hypertension),
            "Systolic BP": data.systolic_bp,
            "Diastolic BP": data.diastolic_bp,
            "HB": data.hb,
            "fetal weight(kgs)": data.fetal_weight_kg,
            "Protien Uria": bool_to_int(data.protein_uria),
            "Uterine Artery Doppler Resistance Index (RI)": data.uterine_artery_ri,
            " Uterine Artery Doppler Pulsatility Index (PI": data.uterine_artery_pi,
            "amniotic fluid levels(cm)": data.amniotic_fluid_level_cm,
        }
    ])

    prediction = model.predict(input_df)[0]
    risk_level = encoder.inverse_transform([prediction])[0]

    probabilities = model.predict_proba(input_df)[0]
    confidence = int(max(probabilities) * 100)
    feature_importance = []

    if hasattr(model, "feature_importances_"):
        features = input_df.columns.tolist()
        importances = model.feature_importances_

        feature_importance = sorted(
            [
                {
                    "feature": feature,
                    "importance": round(float(importance), 4)
                }
                for feature, importance in zip(features, importances)
            ],
            key=lambda x: x["importance"],
            reverse=True
        )[:5]
    explanation = (
        f"ML model predicted {risk_level} pre-eclampsia risk "
        f"with approximately {confidence}% confidence."
    )

    recommendations = [
        "Review this result with a qualified gynecologist.",
        "Continue regular antenatal monitoring.",
    ]

    return {
        "risk_level": risk_level,
        "risk_score": confidence,
        "explanation": explanation,
        "recommendations": recommendations,
        "model_used": "machine_learning",
        "important_features": feature_importance,
    }


def analyze_preeclampsia(data):
    try:
        return calculate_ml_preeclampsia(data)
    except Exception as error:
        print("Pre-eclampsia ML model failed. Falling back to rule-based logic:", error)
        return calculate_rule_based_preeclampsia(data)