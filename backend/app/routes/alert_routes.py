from fastapi import APIRouter

from app.schemas.alert_schema import (
    WhatsAppAlertRequest,
    WhatsAppAlertResponse
)
from app.services.alert_service import send_whatsapp_alert

router = APIRouter(
    prefix="/alerts",
    tags=["WhatsApp Alerts"]
)


@router.post("/whatsapp", response_model=WhatsAppAlertResponse)
def send_alert(request: WhatsAppAlertRequest):
    result = send_whatsapp_alert(request)
    return result