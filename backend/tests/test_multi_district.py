import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_departments_district_isolation():
    # Ramanathapuram departments
    res_rmd = client.get("/api/departments?district=Ramanathapuram")
    assert res_rmd.status_code == 200
    depts_rmd = res_rmd.json()
    assert len(depts_rmd) >= 10
    for d in depts_rmd:
        assert d["district"].lower() == "ramanathapuram"

    # Nagapattinam departments
    res_ngp = client.get("/api/departments?district=Nagapattinam")
    assert res_ngp.status_code == 200
    depts_ngp = res_ngp.json()
    assert len(depts_ngp) >= 8
    for d in depts_ngp:
        assert d["district"].lower() == "nagapattinam"

    # Verify no overlap in IDs
    rmd_ids = {d["id"] for d in depts_rmd}
    ngp_ids = {d["id"] for d in depts_ngp}
    assert rmd_ids.isdisjoint(ngp_ids)

def test_shelters_district_isolation():
    # Ramanathapuram shelters
    res_rmd = client.get("/api/disaster/shelters?district=Ramanathapuram")
    assert res_rmd.status_code == 200
    shelters_rmd = res_rmd.json()
    assert len(shelters_rmd) == 8
    for s in shelters_rmd:
        assert s["district"].lower() == "ramanathapuram"

    # Nagapattinam shelters
    res_ngp = client.get("/api/disaster/shelters?district=Nagapattinam")
    assert res_ngp.status_code == 200
    shelters_ngp = res_ngp.json()
    assert len(shelters_ngp) == 8
    for s in shelters_ngp:
        assert s["district"].lower() == "nagapattinam"

    # Verify no overlap
    rmd_ids = {s["id"] for s in shelters_rmd}
    ngp_ids = {s["id"] for s in shelters_ngp}
    assert rmd_ids.isdisjoint(ngp_ids)

def test_disaster_alerts_district_isolation():
    # Ramanathapuram alerts
    res_rmd = client.get("/api/disaster/alerts?district=Ramanathapuram")
    assert res_rmd.status_code == 200
    alerts_rmd = res_rmd.json()
    for a in alerts_rmd:
        assert a.get("district", "Ramanathapuram").lower() == "ramanathapuram"

    # Nagapattinam alerts
    res_ngp = client.get("/api/disaster/alerts?district=Nagapattinam")
    assert res_ngp.status_code == 200
    alerts_ngp = res_ngp.json()
    for a in alerts_ngp:
        assert a.get("district", "").lower() == "nagapattinam"

def test_schemes_district_filtering():
    # Nagapattinam schemes: must NOT include Mundu Chilli
    res_ngp = client.get("/api/schemes?district=Nagapattinam&limit=100")
    assert res_ngp.status_code == 200
    schemes_ngp = res_ngp.json()
    names_ngp = [s["official_name_en"] for s in schemes_ngp]
    assert not any("Mundu Chilli" in n for n in names_ngp)
    assert any("Salt Pan" in n or "Delta" in n or "Tuna" in n for n in names_ngp)

    # Ramanathapuram schemes: must NOT include Vedaranyam Salt Pan
    res_rmd = client.get("/api/schemes?district=Ramanathapuram&limit=100")
    assert res_rmd.status_code == 200
    schemes_rmd = res_rmd.json()
    names_rmd = [s["official_name_en"] for s in schemes_rmd]
    assert not any("Salt Pan" in n for n in names_rmd)

def test_chat_district_context():
    # Chat with Nagapattinam district context
    res_ngp = client.post("/api/chat/message", json={
        "message": "Where is the nearest Taluk e-Sevai centre?",
        "interface_language": "en",
        "district": "Nagapattinam"
    })
    assert res_ngp.status_code == 200
    reply_ngp = res_ngp.json()["content"]
    assert "Nagapattinam" in reply_ngp

    # Chat with Ramanathapuram district context
    res_rmd = client.post("/api/chat/message", json={
        "message": "Where is the nearest Taluk e-Sevai centre?",
        "interface_language": "en",
        "district": "Ramanathapuram"
    })
    assert res_rmd.status_code == 200
    reply_rmd = res_rmd.json()["content"]
    assert "Ramanathapuram" in reply_rmd
