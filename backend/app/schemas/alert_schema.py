from pydantic import BaseModel


class WhatsAppAlertRequest(BaseModel):
    to_phone: str
    patient_name: str
    pregnancy_risk_level: str
    pregnancy_risk_score: int
    preeclampsia_risk_level: str | None = None
    preeclampsia_risk_score: int | None = None


class WhatsAppAlertResponse(BaseModel):
    success: bool
    message: str
    sid: str | None = None