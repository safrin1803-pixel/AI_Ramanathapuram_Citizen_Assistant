from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import engine, Base, SessionLocal
from app.services.importer_service import seed_verified_data_if_empty
from app.models.user import User, UserPreference
from app.core.security import hash_password
from app.api import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Create DB tables
    Base.metadata.create_all(bind=engine)
    
    # 2. Seed verified datasets
    db = SessionLocal()
    try:
        seed_stats = seed_verified_data_if_empty(db)
        print(f"Seed Status: {seed_stats}")
        
        # 3. Create default admin and demo citizens if missing
        demo_users = [
            ("admin@ramanathapuram.gov.in", "District Portal Administrator", "admin123", "admin"),
            ("citizen@ramanathapuram.gov.in", "முத்துவேல் (Farmer Muthuvel)", "Citizen@Rmd2026", "citizen"),
            ("meenakshi@fisheries.rmd", "மீனாட்சி (Fisherwoman Meenakshi)", "Citizen@Rmd2026", "citizen"),
            ("student@college.rmd", "கவின் (Student Kavin)", "Citizen@Rmd2026", "citizen"),
            ("citizen@ramanathapuram.example", "Ramanathapuram Citizen", "citizen123", "citizen")
        ]
        for email, full_name, pwd, role in demo_users:
            existing = db.query(User).filter(User.email == email).first()
            if not existing:
                u = User(
                    email=email,
                    full_name=full_name,
                    hashed_password=hash_password(pwd),
                    role=role
                )
                db.add(u)
                db.flush()
                pref = UserPreference(user_id=u.id, interface_language="ta", response_language="match_input")
                db.add(pref)
                db.commit()
                print(f"Demo user created: {email}")
    finally:
        db.close()
        
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Tamil-first, bilingual AI citizen-service assistant for Ramanathapuram district, Tamil Nadu",
    version=settings.VERSION,
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers under /api
app.include_router(api_router, prefix=settings.API_V1_PREFIX)

@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "app_ta": settings.PROJECT_NAME_TA,
        "district": "Ramanathapuram",
        "state": "Tamil Nadu",
        "version": settings.VERSION,
        "docs_url": "/docs",
        "status": "operational"
    }

@app.get("/api/health")
def health_check():
    from app.services.llm_provider import get_llm_status
    llm = get_llm_status()
    return {
        "status": "healthy",
        "database": "connected",
        "ai_engine": "operational",
        "llm_provider": llm["active_provider"],
        "llm_model": llm["active_model"],
        "external_llm_configured": llm["external_llm_configured"],
        "gemini_configured": bool(settings.GEMINI_API_KEY)
    }
