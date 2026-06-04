import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def generate_ai_care_plan(data):
    if not os.getenv("GROQ_API_KEY"):
        return (
            "AI service is not configured. Please add GROQ_API_KEY in backend/.env."
        )

    role_instruction = (
        "Explain in simple, supportive language for a pregnant patient."
        if data.user_role == "patient"
        else "Write a concise clinical-style summary for a doctor."
    )

    prompt = f"""
You are an AI maternal health assistant.

Important safety rule:
You are not a doctor. Do not diagnose. Do not prescribe medicine.
Give educational guidance only and advise consulting a qualified healthcare professional.

User role:
{data.user_role}

Instruction:
{role_instruction}

Pregnancy risk:
Level: {data.pregnancy_risk_level}
Score: {data.pregnancy_risk_score}
Explanation: {data.pregnancy_explanation}

Pre-eclampsia risk:
Level: {data.preeclampsia_risk_level}
Score: {data.preeclampsia_risk_score}
Explanation: {data.preeclampsia_explanation}

Generate:
1. Short risk summary
2. Recommended next steps
3. Lifestyle/care suggestions
4. Warning signs
5. Safety disclaimer
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": "You are a safe maternal health education assistant."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.4,
        max_tokens=700,
    )

    return response.choices[0].message.content