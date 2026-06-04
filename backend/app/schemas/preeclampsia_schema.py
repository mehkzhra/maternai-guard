from pydantic import BaseModel, Field


class PreeclampsiaInput(BaseModel):
    gravida: int = Field(..., ge=0, le=20)
    parity: int = Field(..., ge=0, le=20)
    gestational_age_weeks: float = Field(..., ge=1, le=45)
    age_years: int = Field(..., ge=10, le=60)
    bmi: float = Field(..., ge=10, le=60)
    diabetes: bool
    history_of_hypertension: bool
    systolic_bp: int = Field(..., ge=70, le=220)
    diastolic_bp: int = Field(..., ge=40, le=140)
    hb: float = Field(..., ge=3, le=20)
    fetal_weight_kg: float = Field(..., ge=0.1, le=6)
    protein_uria: bool
    uterine_artery_ri: float = Field(..., ge=0, le=2)
    uterine_artery_pi: float = Field(..., ge=0, le=5)
    amniotic_fluid_level_cm: float = Field(..., ge=0, le=40)


class PreeclampsiaResponse(BaseModel):
    risk_level: str
    risk_score: int
    explanation: str
    recommendations: list[str]
    model_used: str
    important_features: list[dict] = []