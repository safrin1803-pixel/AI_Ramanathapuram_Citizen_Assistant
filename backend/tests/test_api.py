import pytest
import os
import sys

# Ensure backend root is in sys.path
backend_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine, SessionLocal
from app.models.scheme import Scheme
from app.models.user import User
from app.services.importer_service import seed_verified_data_if_empty
from app.services.ai_rag_service import detect_language, determine_target_language

client = TestClient(app)

@pytest.fixture(scope="session", autouse=True)
def setup_database():
    import app.models
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_verified_data_if_empty(db)
    from app.core.security import hash_password
    admin = db.query(User).filter(User.role == "admin").first()
    if not admin:
        admin_user = User(
            email="admin@ramanathapuram.gov.in",
            full_name="District Portal Administrator",
            hashed_password=hash_password("admin123"),
            role="admin"
        )
        db.add(admin_user)
        db.commit()
    db.close()
    yield

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"

def test_language_detection():
    # Tamil
    assert detect_language("மகளிர் உரிமைத் திட்டம் பற்றி கூறவும்") == "ta"
    # English
    assert detect_language("What are the documents needed for crop insurance?") == "en"
    # Tanglish / Mixed
    assert detect_language("vivasayi thittam epadi apply panradhu") == "mixed"

def test_target_language_resolution():
    assert determine_target_language("ta", "match_input", "ta") == "ta"
    assert determine_target_language("en", "match_input", "ta") == "en"
    assert determine_target_language("mixed", "match_input", "ta") == "ta"
    assert determine_target_language("ta", "en", "ta") == "en"
    assert determine_target_language("en", "ta", "en") == "ta"
    assert determine_target_language("mixed", "interface", "en") == "en"

def test_schemes_list_and_categories():
    response = client.get("/api/schemes")
    assert response.status_code == 200
    schemes = response.json()
    assert len(schemes) > 0
    
    # Check categories
    cat_response = client.get("/api/schemes/categories")
    assert cat_response.status_code == 200
    categories = cat_response.json()
    assert len(categories) > 0
    agri_cat = next((c for c in categories if c["key"] == "agriculture"), None)
    assert agri_cat is not None
    assert agri_cat["count"] > 0

def test_scheme_detail_and_verified_source():
    # Test getting KMUT
    response = client.get("/api/schemes/kalaignar-magalir-urimai-thittam")
    assert response.status_code == 200
    scheme = response.json()
    assert scheme["slug"] == "kalaignar-magalir-urimai-thittam"
    assert "last_verified_date" in scheme
    assert scheme["verification_status"] == "verified"
    assert len(scheme["eligibility_rules"]) > 0
    assert len(scheme["documents"]) > 0
    assert len(scheme["steps"]) > 0

def test_eligibility_engine_needs_info_and_matching():
    # 1. Empty profile should yield "needs_info" or "eligible" (never blindly disqualified)
    response = client.post("/api/eligibility/check-all", json={})
    assert response.status_code == 200
    data = response.json()
    assert data["total_evaluated"] > 0
    assert data["needs_info_count"] + data["eligible_count"] > 0
    
    # 2. Test specific profile matching KMUT
    female_profile = {
        "gender": "female",
        "age": 32,
        "annual_income": 120000.0,
        "is_women_head_of_family": True,
        "state": "Tamil Nadu",
        "district": "Ramanathapuram"
    }
    kmut_res = client.post("/api/eligibility/check/TN_KMUT_001", json=female_profile)
    assert kmut_res.status_code == 200
    kmut_data = kmut_res.json()
    assert kmut_data["status"] == "eligible"
    
    # 3. Male profile testing KMUT should be ineligible
    male_profile = {
        "gender": "male",
        "age": 35,
        "is_women_head_of_family": False
    }
    kmut_res_male = client.post("/api/eligibility/check/TN_KMUT_001", json=male_profile)
    assert kmut_res_male.status_code == 200
    assert kmut_res_male.json()["status"] == "ineligible"

def test_services_and_departments():
    # Services (e-Sevai)
    s_res = client.get("/api/services")
    assert s_res.status_code == 200
    services = s_res.json()
    assert len(services) > 0
    assert any("Certificate" in s["title_en"] for s in services)
    
    # Departments (Ramanathapuram Collectorate, Fisheries, Agriculture)
    d_res = client.get("/api/departments")
    assert d_res.status_code == 200
    departments = d_res.json()
    assert len(departments) > 0
    collectorate = next((d for d in departments if "Collector" in d["name_en"]), None)
    assert collectorate is not None
    assert collectorate["taluk"] == "Ramanathapuram"

def test_disaster_and_grievance_routes():
    # Disaster alerts and contacts
    alt_res = client.get("/api/disaster/alerts")
    assert alt_res.status_code == 200
    alerts = alt_res.json()
    assert len(alerts) > 0
    assert "issuing_authority_en" in alerts[0]
    
    cont_res = client.get("/api/disaster/emergency-contacts")
    assert cont_res.status_code == 200
    contacts = cont_res.json()
    assert len(contacts) > 0
    assert any(c["toll_free"] == "1077" or "1077" in c["phone_number"] for c in contacts)
    
    # Grievance channels (CM Helpline 1100, Collector Monday)
    grv_res = client.get("/api/grievance/routes")
    assert grv_res.status_code == 200
    routes = grv_res.json()
    assert len(routes) > 0
    assert any(r["toll_free_number"] == "1100" for r in routes)

def test_ai_chat_rag_fallback():
    # Query regarding Ramanathapuram Mundu Chilli
    chat_payload = {
        "message": "முண்டு மிளகாய் மானியம் எப்படி பெறுவது?",
        "language_mode": "ta",
        "interface_language": "ta"
    }
    chat_res = client.post("/api/chat/message", json=chat_payload)
    assert chat_res.status_code == 200
    data = chat_res.json()
    assert data["session_id"] is not None
    assert len(data["content"]) > 50
    assert len(data["sources"]) > 0
    assert data["response_language"] == "ta"
    assert data["speech_text"] is not None

def test_auth_registration_and_login():
    test_email = "testcitizen_rmd@example.com"
    reg_payload = {
        "email": test_email,
        "full_name": "Murugesan R",
        "password": "Password@123",
        "interface_language": "ta"
    }
    reg_res = client.post("/api/auth/register", json=reg_payload)
    # May already exist in repeated test runs
    if reg_res.status_code == 400:
        login_res = client.post("/api/auth/login", json={"email": test_email, "password": "Password@123"})
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
    else:
        assert reg_res.status_code in (200, 201)
        token = reg_res.json()["access_token"]
        
    # Test authenticated me
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    user_info = me_res.json()
    assert user_info["email"] == test_email
    
    # Test update profile
    profile_update = {
        "taluk": "Paramakudi",
        "occupation": "farmer",
        "has_patta_land": True,
        "annual_income": 95000.0
    }
    prof_res = client.patch("/api/profile", json=profile_update, headers={"Authorization": f"Bearer {token}"})
    assert prof_res.status_code == 200
    assert prof_res.json()["taluk"] == "Paramakudi"
    
    # Test saving scheme
    save_res = client.post("/api/saved/PM_KISAN_007", headers={"Authorization": f"Bearer {token}"})
    assert save_res.status_code == 200
    
    saved_list = client.get("/api/saved", headers={"Authorization": f"Bearer {token}"})
    assert saved_list.status_code == 200
    assert any(s["id"] == "PM_KISAN_007" for s in saved_list.json())
    
    # Test checklist
    chk_res = client.get("/api/saved/checklist", headers={"Authorization": f"Bearer {token}"})
    assert chk_res.status_code == 200
    assert len(chk_res.json()) > 0
    
    # Clean up test user
    del_res = client.delete("/api/profile", headers={"Authorization": f"Bearer {token}"})
    assert del_res.status_code == 200

def test_admin_metrics_export_and_audit():
    # Login as seeded default admin
    login_res = client.post("/api/auth/login", json={
        "email": "admin@ramanathapuram.gov.in",
        "password": "admin123"
    })
    assert login_res.status_code == 200
    admin_token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {admin_token}"}
    
    # 1. Admin Metrics
    metrics_res = client.get("/api/admin/metrics", headers=headers)
    assert metrics_res.status_code == 200
    metrics = metrics_res.json()
    assert metrics["total_schemes"] >= 15
    assert metrics["verified_schemes"] >= 15
    assert len(metrics["data_sources"]) >= 5
    
    # 2. Dataset Export
    export_res = client.get("/api/admin/export", headers=headers)
    assert export_res.status_code == 200
    exported_data = export_res.json()
    assert len(exported_data) >= 15
    assert "eligibility_rules" in exported_data[0]
    
    # 3. Audit Logs
    audit_res = client.get("/api/admin/audit-logs", headers=headers)
    assert audit_res.status_code == 200
    assert isinstance(audit_res.json(), list)
    
    # 4. JSON Import with Duplicate Detection
    import time
    test_scheme_id = f"TEST_IMPORT_{int(time.time() * 1000)}"
    import_payload = [
        {
            "id": test_scheme_id,
            "slug": f"test-scheme-import-{int(time.time() * 1000)}",
            "official_name_en": "Test District Farmer Subsidy",
            "name_ta": "சோதனை மாவட்ட உழவர் மானியம்",
            "category": "agriculture",
            "financial_benefit_amount": "₹3,000",
            "source_url": "https://ramanathapuram.nic.in/",
            "verification_status": "verified"
        }
    ]
    import_res = client.post("/api/admin/import", json=import_payload, headers=headers)
    assert import_res.status_code == 200
    import_summary = import_res.json()
    assert import_summary["success"] is True
    assert import_summary["processed"] == 1
    assert import_summary["added"] == 1

    # Ingesting the same record again should update existing without crashing
    import_dup_res = client.post("/api/admin/import", json=import_payload, headers=headers)
    assert import_dup_res.status_code == 200
    dup_summary = import_dup_res.json()
    assert dup_summary["success"] is True
    assert dup_summary["updated"] == 1

    # Clean up test scheme
    del_scheme = client.delete(f"/api/admin/schemes/{test_scheme_id}", headers=headers)
    assert del_scheme.status_code == 200

def test_feedback_submission():
    fb_res = client.post("/api/feedback", json={
        "rating": 5,
        "category": "ai_assistant",
        "comments": "Very fast Tamil scheme recommendations and accurate e-Sevai fee guidance."
    })
    assert fb_res.status_code == 200
    data = fb_res.json()
    assert data["rating"] == 5
    assert data["category"] == "ai_assistant"
    assert "id" in data

