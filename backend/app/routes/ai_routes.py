from fastapi import APIRouter

from app.schemas.ai_schema import AICareRequest, AICareResponse
from app.services.ai_service import generate_ai_care_plan

router = APIRouter(
    prefix="/ai",
    tags=["AI Care Assistant"]
)


@router.post("/care-plan", response_model=AICareResponse)
def create_ai_care_plan(request: AICareRequest):
    care_plan = generate_ai_care_plan(request)

    return {
        "care_plan": care_plan
    }