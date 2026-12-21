import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import get_db, SessionLocal
from app.services.ingestion_service import seed_verified_data

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def seed_data():
    db = SessionLocal()
    seed_verified_data(db)
    db.close()

def test_eligibility_engine_statuses():
    # Scenario A: Female citizen explicitly meeting KMUT criteria -> eligible
    female_profile = {
        "gender": "female",
        "age": 35,
        "annual_income": 120000,
        "is_women_head_of_family": True,
        "occupation": "daily_wage",
        "state": "Tamil Nadu",
        "district": "Ramanathapuram"
    }
    res_a = client.post("/api/eligibility/check-all", json=female_profile)
    assert res_a.status_code == 200
    data_a = res_a.json()
    assert data_a["total_evaluated"] > 0
    kmut = next((s for s in data_a["results"] if s["scheme_id"] == "TN_KMUT_001"), None)
    assert kmut is not None
    assert kmut["status"] == "eligible"

    # Scenario A2: Female citizen omitting is_women_head_of_family -> needs_info (NOT false ineligible)
    female_partial = {
        "gender": "female",
        "age": 35,
        "annual_income": 120000,
        "state": "Tamil Nadu",
        "district": "Ramanathapuram"
    }
    res_a2 = client.post("/api/eligibility/check/TN_KMUT_001", json=female_partial)
    assert res_a2.status_code == 200
    assert res_a2.json()["status"] == "needs_info"

    # Scenario B: Male student checking Tamil Pudhalvan
    male_student = {
        "gender": "male",
        "age": 19,
        "is_student": True,
        "education_level": "undergraduate",
        "occupation": "student",
        "state": "Tamil Nadu",
        "district": "Ramanathapuram"
    }
    res_b = client.post("/api/eligibility/check/TN_TAMIL_PUDHALVAN_003", json=male_student)
    assert res_b.status_code == 200
    tp = res_b.json()
    assert tp["scheme_id"] == "TN_TAMIL_PUDHALVAN_003"
    assert tp["status"] in ("eligible", "needs_info")

    # Scenario C: Male user checking women's scheme -> ineligible
    male_for_kmut = {
        "gender": "male",
        "age": 30,
        "annual_income": 50000,
        "state": "Tamil Nadu",
        "district": "Ramanathapuram"
    }
    res_c = client.post("/api/eligibility/check/TN_KMUT_001", json=male_for_kmut)
    assert res_c.status_code == 200
    kmut_c = res_c.json()
    assert kmut_c["status"] == "ineligible"
    assert len(kmut_c["unmatched_conditions"]) > 0
