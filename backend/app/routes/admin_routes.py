from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.assessment import Assessment

router = APIRouter(
    prefix="/admin",
    tags=["Admin Dashboard"]
)


@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    
):
    total_users = db.query(User).count()

    total_patients = db.query(User).filter(User.role == "patient").count()
    total_doctors = db.query(User).filter(User.role == "doctor").count()

    total_assessments = db.query(Assessment).count()

    high_risk_cases = (
        db.query(Assessment)
        .filter(
            (Assessment.pregnancy_risk_level == "High") |
            (Assessment.preeclampsia_risk_level == "High")
        )
        .count()
    )

    urgent_followups = (
        db.query(Assessment)
        .filter(Assessment.review_status == "Urgent Follow-up")
        .count()
    )

    scheduled_appointments = (
        db.query(Assessment)
        .filter(Assessment.appointment_status == "Scheduled")
        .count()
    )

    return {
        "total_users": total_users,
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_assessments": total_assessments,
        "high_risk_cases": high_risk_cases,
        "urgent_followups": urgent_followups,
        "scheduled_appointments": scheduled_appointments,
    }