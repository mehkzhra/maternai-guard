from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models.user import User
from app.routes.auth_routes import router as auth_router
from app.routes.risk_routes import router as risk_router
from app.routes.preeclampsia_routes import router as preeclampsia_router
from app.routes.ai_routes import router as ai_router
from app.models.assessment import Assessment
from app.routes.assessment_routes import router as assessment_router
from app.routes.alert_routes import router as alert_router
from app.routes import admin_routes
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MaternAI Guard API",
    description="AI-powered pregnancy risk and pre-eclampsia monitoring system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(risk_router)
app.include_router(preeclampsia_router)
app.include_router(ai_router)
app.include_router(assessment_router)
app.include_router(alert_router)
app.include_router(admin_routes.router)
@app.get("/")
def home():
    return {
        "message": "MaternAI Guard Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MaternAI Guard API"
    }