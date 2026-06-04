from fastapi import APIRouter

from app.schemas.risk_schema import PregnancyRiskInput, PregnancyRiskResponse
from app.services.risk_service import calculate_pregnancy_risk

router = APIRouter(
    prefix="/risk",
    tags=["Pregnancy Risk Prediction"]
)


@router.post("/predict", response_model=PregnancyRiskResponse)
def predict_pregnancy_risk(input_data: PregnancyRiskInput):
    result = calculate_pregnancy_risk(input_data)
    return result