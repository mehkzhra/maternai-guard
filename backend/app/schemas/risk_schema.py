from pydantic import BaseModel, Field


class PregnancyRiskInput(BaseModel):
    age: int = Field(..., ge=10, le=60)
    systolic_bp: int = Field(..., ge=70, le=220)
    diastolic_bp: int = Field(..., ge=40, le=140)
    blood_sugar: float = Field(..., ge=40, le=400)
    body_temp: float = Field(..., ge=90, le=110)
    heart_rate: int = Field(..., ge=40, le=180)


class PregnancyRiskResponse(BaseModel):
    risk_level: str
    risk_score: int
    explanation: str
    recommendations: list[str]
    model_used: str
    important_features: list[dict] = []