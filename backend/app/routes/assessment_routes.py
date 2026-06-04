from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.assessment import Assessment
from app.schemas.assessment_schema import AssessmentCreate, AssessmentResponse ,DoctorReviewUpdate
from app.schemas.assessment_schema import AppointmentUpdate

router = APIRouter(
    prefix="/assessments",
    tags=["Assessment History"]
)
@router.put("/appointment/{assessment_id}")
def update_appointment(
    assessment_id: int,
    appointment_data: AppointmentUpdate,
    db: Session = Depends(get_db),
    
):
    assessment = db.query(Assessment).filter(Assessment.id == assessment_id).first()

    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    allowed_statuses = [
        "Not Scheduled",
        "Scheduled",
        "Completed",
        "Cancelled"
    ]

    if appointment_data.appointment_status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid appointment status")

    assessment.appointment_date = appointment_data.appointment_date
    assessment.appointment_reason = appointment_data.appointment_reason
    assessment.appointment_status = appointment_data.appointment_status

    db.commit()
    db.refresh(assessment)

    return {
        "message": "Appointment updated successfully",
        "assessment": assessment
    }
@router.put("/doctor-review/{assessment_id}")
def update_doctor_review(
    assessment_id: int,
    review_data: DoctorReviewUpdate,
    db: Session = Depends(get_db),
   
):
    assessment = db.query(Assessment).filter(Assessment.id == assessment_id).first()

    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    allowed_statuses = ["Pending", "Reviewed", "Urgent Follow-up"]

    if review_data.review_status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid review status")

    assessment.doctor_note = review_data.doctor_note
    assessment.review_status = review_data.review_status

    db.commit()
    db.refresh(assessment)

    return {
        "message": "Doctor review updated successfully",
        "assessment": assessment
    }

@router.post("/", response_model=AssessmentResponse)
def save_assessment(
    assessment_data: AssessmentCreate,
    db: Session = Depends(get_db),
    
):

    new_assessment = Assessment(**assessment_data.dict())

    db.add(new_assessment)
    db.commit()
    db.refresh(new_assessment)

    return new_assessment


@router.get("/patient/{patient_id}", response_model=List[AssessmentResponse])
def get_patient_assessments(
    patient_id: int,
    db: Session = Depends(get_db)
):
    assessments = (
        db.query(Assessment)
        .filter(Assessment.patient_id == patient_id)
        .order_by(Assessment.created_at.desc())
        .all()
    )

    return assessments


@router.get("/", response_model=list[AssessmentResponse])
def get_all_assessments(
    db: Session = Depends(get_db),
    
):
    assessments = (
        db.query(Assessment)
        .order_by(Assessment.created_at.desc())
        .all()
    )

    return assessments