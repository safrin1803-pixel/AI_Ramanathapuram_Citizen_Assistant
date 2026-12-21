from fastapi import APIRouter
from app.api.auth import router as auth_router
from app.api.profile import router as profile_router
from app.api.schemes import router as schemes_router
from app.api.eligibility import router as eligibility_router
from app.api.services import router as services_router
from app.api.departments import router as departments_router
from app.api.grievance import router as grievance_router
from app.api.disaster import router as disaster_router
from app.api.chat import router as chat_router
from app.api.saved import router as saved_router
from app.api.voice import router as voice_router
from app.api.admin import router as admin_router
from app.api.feedback import router as feedback_router
from app.api.notifications import router as notifications_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(profile_router)
api_router.include_router(schemes_router)
api_router.include_router(eligibility_router)
api_router.include_router(services_router)
api_router.include_router(departments_router)
api_router.include_router(grievance_router)
api_router.include_router(disaster_router)
api_router.include_router(chat_router)
api_router.include_router(saved_router)
api_router.include_router(voice_router)
api_router.include_router(admin_router)
api_router.include_router(feedback_router)
api_router.include_router(notifications_router)
