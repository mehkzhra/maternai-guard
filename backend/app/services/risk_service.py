import os
# removed unused import
import joblib
import pandas as pd


MODEL_PATH = "../ml/models/pregnancy_risk_model.pkl"
ENCODER_PATH = "../ml/models/pregnancy_risk_label_encoder.pkl"


def calculate_rule_based_risk(data):
    score = 0
    reasons = []
    recommendations = []
    
    
    
    if data.age < 18 or data.age > 35:
        score += 15
        reasons.append("Age is outside the common lower-risk pregnancy range.")
        recommendations.append("Schedule regular antenatal checkups.")

    if data.systolic_bp >= 140 or data.diastolic_bp >= 90:
        score += 30
        reasons.append("Blood pressure is high.")
        recommendations.append("Monitor blood pressure regularly and consult a doctor.")

    elif data.systolic_bp >= 130 or data.diastolic_bp >= 85:
        score += 15
        reasons.append("Blood pressure is slightly elevated.")
        recommendations.append("Reduce salt intake and keep tracking blood pressure.")

    if data.blood_sugar >= 140:
        score += 25
        reasons.append("Blood sugar level is high.")
        recommendations.append("Follow medical advice for sugar control and diet.")

    elif data.blood_sugar >= 120:
        score += 10
        reasons.append("Blood sugar level is mildly elevated.")
        recommendations.append("Maintain a balanced diet and avoid excess sugar.")

    if data.body_temp >= 100.4:
        score += 10
        reasons.append("Body temperature indicates possible fever.")
        recommendations.append("Stay hydrated and seek medical advice if fever continues.")

    if data.heart_rate > 100:
        score += 10
        reasons.append("Heart rate is higher than normal.")
        recommendations.append("Rest and discuss persistent high heart rate with a doctor.")

    if score >= 60:
        risk_level = "High"
    elif score >= 30:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    if not reasons:
        reasons.append("All entered values are within the lower-risk range.")
        recommendations.append("Continue routine pregnancy checkups and healthy habits.")

    return {
        "risk_level": risk_level,
        "risk_score": min(score, 100),
        "explanation": " ".join(reasons),
        "recommendations": recommendations,
        "model_used": "rule_based",
        "important_features": [],
    }


def calculate_ml_risk(data):
    if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODER_PATH):
        raise FileNotFoundError("ML model or encoder file not found.")

    model = joblib.load(MODEL_PATH)
    encoder = joblib.load(ENCODER_PATH)

    input_df = pd.DataFrame([
        {
            "age": data.age,
            "systolic_bp": data.systolic_bp,
            "diastolic_bp": data.diastolic_bp,
            "blood_sugar": data.blood_sugar,
            "body_temp": data.body_temp,
            "heart_rate": data.heart_rate,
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
    recommendations = [
        "Continue regular antenatal monitoring.",
        "Consult a qualified healthcare professional for medical interpretation.",
    ]

    explanation = (
        f"ML model predicted {risk_level} pregnancy risk "
        f"with approximately {confidence}% confidence."
    )

    return {
        "risk_level": risk_level,
        "risk_score": confidence,
        "explanation": explanation,
        "recommendations": recommendations,
        "model_used": "machine_learning",
        "important_features": feature_importance,
    }


def calculate_pregnancy_risk(data):
    try:
        return calculate_ml_risk(data)
    except Exception as error:
        print("ML model failed. Falling back to rule-based logic:", error)
        return calculate_rule_based_risk(data)