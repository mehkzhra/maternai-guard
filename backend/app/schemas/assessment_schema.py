from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AssessmentCreate(BaseModel):
    patient_id: int
    patient_name: str
    patient_email: str

    pregnancy_risk_level: str
    pregnancy_risk_score: int
    pregnancy_explanation: str

    preeclampsia_risk_level: Optional[str] = None
    preeclampsia_risk_score: Optional[int] = None
    preeclampsia_explanation: Optional[str] = None

    ai_care_plan: Optional[str] = None


class DoctorReviewUpdate(BaseModel):
    doctor_note: Optional[str] = None
    review_status: str = "Pending"


class AssessmentResponse(BaseModel):
    id: int
    patient_id: int

    patient_name: str
    patient_email: str

    pregnancy_risk_level: str
    pregnancy_risk_score: int
    pregnancy_explanation: str

    preeclampsia_risk_level: Optional[str] = None
    preeclampsia_risk_score: Optional[int] = None
    preeclampsia_explanation: Optional[str] = None

    ai_care_plan: Optional[str] = None

    doctor_note: Optional[str] = None
    review_status: Optional[str] = "Pending"

    created_at: datetime
    appointment_date: Optional[str] = None
    appointment_reason: Optional[str] = None
    appointment_status: Optional[str] = "Not Scheduled"
    class Config:
        from_attributes = True
class AppointmentUpdate(BaseModel):
    appointment_date: Optional[str] = None
    appointment_reason: Optional[str] = None
    appointment_status: str = "Not Scheduled"
    