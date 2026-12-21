import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.services.ingestion_service import seed_verified_data

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def seed_data():
    db = SessionLocal()
    seed_verified_data(db)
    db.close()

def test_scheme_listing_and_filtering():
    # 1. Get all schemes
    res = client.get("/api/schemes")
    assert res.status_code == 200
    schemes = res.json()
    assert len(schemes) >= 5
    
    # 2. Filter by category "fisheries"
    res_fish = client.get("/api/schemes?category=fisheries")
    assert res_fish.status_code == 200
    fish_schemes = res_fish.json()
    assert len(fish_schemes) >= 2
    assert all(s["category"] == "fisheries" for s in fish_schemes)
    
    # 3. Search in Tamil (e.g. "நிவாரணம்" or "மகளிர்")
    res_ta = client.get("/api/schemes?search=மகளிர்")
    assert res_ta.status_code == 200
    assert len(res_ta.json()) >= 1
    
    # 4. Search in English (e.g. "Kisan")
    res_en = client.get("/api/schemes?search=Kisan")
    assert res_en.status_code == 200
    assert len(res_en.json()) >= 1
    
    # 5. Detail endpoint
    res_detail = client.get("/api/schemes/TN_KMUT_001")
    assert res_detail.status_code == 200
    detail = res_detail.json()
    assert detail["id"] == "TN_KMUT_001"
    assert len(detail["eligibility_rules"]) > 0
    assert len(detail["documents"]) > 0
    assert len(detail["steps"]) > 0
    assert detail["verification_status"] == "verified"
