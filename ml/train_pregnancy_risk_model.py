import pandas as pd
import joblib
import os

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report


DATASET_PATH = "ml/datasets/Maternal Health Risk Data Set.csv"

MODEL_PATH = "ml/models/pregnancy_risk_model.pkl"

ENCODER_PATH = "ml/models/pregnancy_risk_label_encoder.pkl"


def train_model():

    print("Loading dataset...")

    df = pd.read_csv(DATASET_PATH)

    print(df.head())

    X = df[
        [
            "Age",
            "SystolicBP",
            "DiastolicBP",
            "BS",
            "BodyTemp",
            "HeartRate",
        ]
    ]

    y = df["RiskLevel"]

    encoder = LabelEncoder()

    y_encoded = encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y_encoded,
        test_size=0.2,
        random_state=42,
        stratify=y_encoded
    )

    model = RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced"
    )

    print("Training model...")

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print("\nAccuracy:", accuracy)

    print("\nClassification Report:\n")

    print(
        classification_report(
            y_test,
            predictions,
            target_names=encoder.classes_
        )
    )

    os.makedirs("ml/models", exist_ok=True)

    joblib.dump(model, MODEL_PATH)

    joblib.dump(encoder, ENCODER_PATH)

    print("\nModel saved:", MODEL_PATH)

    print("Encoder saved:", ENCODER_PATH)


if __name__ == "__main__":
    train_model()