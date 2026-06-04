from pydantic import BaseModel
from typing import Optional


class AICareRequest(BaseModel):
    user_role: str
    pregnancy_risk_level: str
    pregnancy_risk_score: int
    pregnancy_explanation: str
    preeclampsia_risk_level: Optional[str] = None
    preeclampsia_risk_score: Optional[int] = None
    preeclampsia_explanation: Optional[str] = None


class AICareResponse(BaseModel):
    care_plan: str