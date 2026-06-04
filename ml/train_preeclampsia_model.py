import pandas as pd
import joblib
import os

from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report


TRAIN_PATH = "ml/datasets/train_dataset.xlsx"
TEST_PATH = "ml/datasets/test_dataset.xlsx"

MODEL_PATH = "ml/models/preeclampsia_model.pkl"
ENCODER_PATH = "ml/models/preeclampsia_label_encoder.pkl"


FEATURE_COLUMNS = [
    "gravida",
    "parity",
    "gestational age (weeks)",
    "Age (yrs)",
    "BMI  [kg/m²]",
    "diabetes",
    "History of hypertension (y/n)",
    "Systolic BP",
    "Diastolic BP",
    "HB",
    "fetal weight(kgs)",
    "Protien Uria",
    "Uterine Artery Doppler Resistance Index (RI)",
    " Uterine Artery Doppler Pulsatility Index (PI",
    "amniotic fluid levels(cm)",
]

TARGET_COLUMN = "Risk_level"


def clean_dataset(df):
    df = df.copy()

    # Drop broken/unnamed column
    if "Unnamed: 12" in df.columns:
        df = df.drop(columns=["Unnamed: 12"])

    # Normalize text columns
    for col in ["diabetes", "History of hypertension (y/n)", "Protien Uria"]:
        df[col] = df[col].astype(str).str.strip().str.lower()

    # Convert yes/no style values to numbers
    mapping = {
        "yes": 1,
        "y": 1,
        "no": 0,
        "n": 0,
        "1": 1,
        "0": 0,
        "true": 1,
        "false": 0,
    }

    for col in ["diabetes", "History of hypertension (y/n)", "Protien Uria"]:
        df[col] = df[col].map(mapping)

    # Fill missing numeric values
    for col in FEATURE_COLUMNS:
        df[col] = pd.to_numeric(df[col], errors="coerce")
        df[col] = df[col].fillna(df[col].median())

    df[TARGET_COLUMN] = df[TARGET_COLUMN].astype(str).str.strip().str.lower()

    return df


def train_model():
    print("Loading pre-eclampsia dataset...")

    train_df = pd.read_excel(TRAIN_PATH)
    test_df = pd.read_excel(TEST_PATH)

    train_df = clean_dataset(train_df)
    test_df = clean_dataset(test_df)

    X_train = train_df[FEATURE_COLUMNS]
    y_train = train_df[TARGET_COLUMN]

    X_test = test_df[FEATURE_COLUMNS]
    y_test = test_df[TARGET_COLUMN]

    encoder = LabelEncoder()
    y_train_encoded = encoder.fit_transform(y_train)
    y_test_encoded = encoder.transform(y_test)

    model = RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced"
    )

    print("Training pre-eclampsia model...")

    model.fit(X_train, y_train_encoded)

    predictions = model.predict(X_test)

    print("\nAccuracy:", accuracy_score(y_test_encoded, predictions))

    print("\nClassification Report:\n")
    print(
        classification_report(
            y_test_encoded,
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