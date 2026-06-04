from fastapi import APIRouter

from app.schemas.preeclampsia_schema import (
    PreeclampsiaInput,
    PreeclampsiaResponse
)

from app.services.preeclampsia_service import analyze_preeclampsia

router = APIRouter(
    prefix="/preeclampsia",
    tags=["Pre-eclampsia Detection"]
)


@router.post(
    "/predict",
    response_model=PreeclampsiaResponse
)
def predict_preeclampsia(input_data: PreeclampsiaInput):
    result = analyze_preeclampsia(input_data)
    return result