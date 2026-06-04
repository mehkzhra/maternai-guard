from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from datetime import datetime

from app.database import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)

    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    patient_name = Column(String, nullable=False)
    patient_email = Column(String, nullable=False)
    pregnancy_risk_level = Column(String, nullable=False)
    pregnancy_risk_score = Column(Integer, nullable=False)
    pregnancy_explanation = Column(Text, nullable=False)

    preeclampsia_risk_level = Column(String, nullable=True)
    preeclampsia_risk_score = Column(Integer, nullable=True)
    preeclampsia_explanation = Column(Text, nullable=True)

    ai_care_plan = Column(Text, nullable=True)
    doctor_note = Column(Text, nullable=True)
    review_status = Column(String, default="Pending")

    created_at = Column(DateTime, default=datetime.utcnow)
    appointment_date = Column(String, nullable=True)
    appointment_reason = Column(Text, nullable=True)
    appointment_status = Column(String, default="Not Scheduled")