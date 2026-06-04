import os
from dotenv import load_dotenv
from twilio.rest import Client

load_dotenv()


def send_whatsapp_alert(data):
    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    whatsapp_from = os.getenv("TWILIO_WHATSAPP_FROM")

    if not account_sid or not auth_token or not whatsapp_from:
        return {
            "success": False,
            "message": "Twilio is not configured. Add Twilio credentials in backend/.env.",
            "sid": None
        }

    client = Client(account_sid, auth_token)

    to_number = data.to_phone

    if not to_number.startswith("whatsapp:"):
        to_number = f"whatsapp:{to_number}"

    message_body = f"""
MaternAI Guard Alert

Patient: {data.patient_name}

Pregnancy Risk:
Level: {data.pregnancy_risk_level}
Score: {data.pregnancy_risk_score}/100

Pre-eclampsia Risk:
Level: {data.preeclampsia_risk_level or "Not assessed"}
Score: {data.preeclampsia_risk_score if data.preeclampsia_risk_score is not None else "N/A"}/100

Action Required:
Please review this maternal health assessment and consult a qualified healthcare professional if needed.

Disclaimer:
This is an AI-assisted alert, not a medical diagnosis.
"""

    try:
        message = client.messages.create(
            body=message_body,
            from_=whatsapp_from,
            to=to_number
        )

        return {
            "success": True,
            "message": "WhatsApp alert sent successfully.",
            "sid": message.sid
        }

    except Exception as error:
        return {
            "success": False,
            "message": str(error),
            "sid": None
        }