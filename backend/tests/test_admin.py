import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.models.user import User
from app.services.ingestion_service import seed_verified_data

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def seed_data():
    import app.models
    from app.database import Base, engine
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_verified_data(db)
    from app.core.security import hash_password
    admin = db.query(User).filter(User.email == "admin@ramanathapuram.gov.in").first()
    if not admin:
        admin = User(
            email="admin@ramanathapuram.gov.in",
            full_name="District Administrator",
            hashed_password=hash_password("admin123"),
            role="admin",
            is_active=True
        )
        db.add(admin)
    else:
        admin.hashed_password = hash_password("admin123")
    db.commit()
    db.close()

def get_admin_token():
    login_data = {
        "email": "admin@ramanathapuram.gov.in",
        "password": "admin123"
    }
    res = client.post("/api/auth/login", json=login_data)
    if res.status_code != 200:
        login_data["password"] = "Admin@Rmd2026"
        res = client.post("/api/auth/login", json=login_data)
    assert res.status_code == 200
    return res.json()["access_token"]

def test_admin_coverage_report():
    token = get_admin_token()
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/api/admin/metrics", headers=headers)
    assert res.status_code == 200
    report = res.json()
    assert report["total_schemes"] >= 5
    assert report["verified_schemes"] >= 5
    assert len(report["category_distribution"]) > 0
    assert len(report["data_sources"]) > 0

def test_admin_json_import():
    token = get_admin_token()
    headers = {"Authorization": f"Bearer {token}"}
    json_payload = [
        {
            "id": "TEST_SCHEME_999",
            "slug": "test-json-scheme-999",
            "official_name_en": "Test Community Support",
            "name_ta": "பரிசோதனை நலத்திட்டம்",
            "short_description_en": "Temporary test scheme imported during automated test verification.",
            "short_description_ta": "தானியங்கி சோதனைக்காக இறக்குமதி செய்யப்பட்ட தற்காலிகத் திட்டம்.",
            "category": "social_welfare",
            "financial_benefit_amount": 5000.0,
            "application_method": "online",
            "source_url": "https://ramanathapuram.nic.in/",
            "last_verified_date": "2026-12-21",
            "is_active": True
        }
    ]
    res = client.post("/api/admin/import", json=json_payload, headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["processed"] == 1
    assert (data.get("added", 0) + data.get("updated", 0)) == 1
    # Clean up temporary test scheme so DB stays clean
    del_res = client.delete("/api/admin/schemes/TEST_SCHEME_999", headers=headers)
    assert del_res.status_code == 200
