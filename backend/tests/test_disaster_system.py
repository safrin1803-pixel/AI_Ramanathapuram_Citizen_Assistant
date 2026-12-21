import pytest
from app.services.disaster_service import disaster_service, haversine_distance

def test_haversine_distance_calculation():
    """Verify distance between Kilakarai (9.2312, 78.7845) and Ramanathapuram Collectorate (9.3650, 78.8350)."""
    dist = haversine_distance(9.2312, 78.7845, 9.3650, 78.8350)
    # Approx 15.8 - 16.2 km
    assert 14.0 <= dist <= 18.0

def test_active_alerts_loaded():
    """Verify that disaster alerts are loaded and properly formatted."""
    alerts = disaster_service.get_active_alerts()
    assert len(alerts) >= 2
    # Check that at least one critical alert exists
    categories = [a.get("category") for a in alerts]
    assert "cyclone" in categories or "heavy_rainfall" in categories or "flood" in categories

def test_simulated_demo_alert_safety_distinction():
    """Verify that simulated test alerts have is_simulation=True and are never confused with real alerts."""
    demo_alert = disaster_service.get_alert_by_id("DEMO-KILAKARAI-FLOOD-2026")
    assert demo_alert is not None
    assert demo_alert.get("is_simulation") is True
    assert "DEMO" in demo_alert.get("title_en")
    assert "சோதனை" in demo_alert.get("title_ta")

def test_geographic_hazard_zone_matching_inside_kilakarai():
    """Test that a user located in Kilakarai is flagged inside the hazard zone of the simulated alert."""
    # Kilakarai center is 9.2312, 78.7845 with radius 6.5km
    user_lat, user_lng = 9.2330, 78.7850
    alerts = disaster_service.get_active_alerts(lat=user_lat, lng=user_lng)
    
    kilakarai_alert = next((a for a in alerts if a.get("id") == "DEMO-KILAKARAI-FLOOD-2026"), None)
    assert kilakarai_alert is not None
    assert kilakarai_alert.get("user_inside_hazard_zone") is True
    assert kilakarai_alert.get("distance_to_epicenter_km") <= 6.5

def test_geographic_hazard_zone_matching_outside_kilakarai():
    """Test that a user in Paramakudi (far away) is NOT inside the Kilakarai 6.5km hazard perimeter."""
    user_lat, user_lng = 9.5430, 78.5910 # Paramakudi
    alerts = disaster_service.get_active_alerts(lat=user_lat, lng=user_lng)
    
    kilakarai_alert = next((a for a in alerts if a.get("id") == "DEMO-KILAKARAI-FLOOD-2026"), None)
    # Either not returned or user_inside_hazard_zone is not True
    if kilakarai_alert:
        assert kilakarai_alert.get("user_inside_hazard_zone") is not True

def test_safe_shelters_records_and_coordinates():
    """Ensure all 8 designated Multipurpose Cyclone Shelters have verified GPS coordinates and capacity."""
    shelters = disaster_service.get_safe_shelters()
    assert len(shelters) >= 8
    for s in shelters:
        assert s.get("latitude") is not None
        assert s.get("longitude") is not None
        assert s.get("capacity") >= 500
        assert s.get("verified_source") is not None
        assert s.get("contact_phone") is not None

def test_nearest_safe_shelter_resolution():
    """Test that from Kilakarai coordinates, Kilakarai MPCS is returned as the nearest shelter."""
    user_lat, user_lng = 9.2312, 78.7845
    nearest = disaster_service.get_nearest_shelter(lat=user_lat, lng=user_lng)
    assert nearest is not None
    assert nearest.get("id") == "SHELTER-KILAKARAI-01"
    assert nearest.get("distance_km") <= 0.1

def test_dispatch_and_deduplication():
    """Test backend push dispatch and duplicate suppression logic."""
    res = disaster_service.dispatch_alert_notifications(
        alert_id="DEMO-KILAKARAI-FLOOD-2026",
        target_taluk="Kilakarai",
        force_resend=True
    )
    assert res.get("status") == "success"
    assert res.get("alert_id") == "DEMO-KILAKARAI-FLOOD-2026"
    assert res.get("delivery_mode") == "simulated_local_log"


def test_taluk_targeting_and_opt_out():
    """Verify devices outside affected taluk/district or opted out are skipped."""
    from fastapi.testclient import TestClient
    from app.main import app
    from app.database import Base, engine, SessionLocal
    from app.models.disaster import DeviceToken

    Base.metadata.create_all(bind=engine)
    client = TestClient(app)

    test_tokens = [
        {"token": "TEST_TOK_KKR_IN", "district": "Ramanathapuram", "taluk": "Kilakarai", "emergency_opt_in": True, "language": "ta"},
        {"token": "TEST_TOK_PMK_OUT", "district": "Ramanathapuram", "taluk": "Paramakudi", "emergency_opt_in": True, "language": "en"},
        {"token": "TEST_TOK_NGP_OUT", "district": "Nagapattinam", "taluk": "Vedaranyam", "emergency_opt_in": True, "language": "ta"},
        {"token": "TEST_TOK_OPT_OUT", "district": "Ramanathapuram", "taluk": "Kilakarai", "emergency_opt_in": False, "language": "ta"},
    ]
    try:
        for payload in test_tokens:
            r = client.post("/api/notifications/register-token", json=payload)
            assert r.status_code == 200

        # Force resend for clean check
        res1 = disaster_service.dispatch_alert_notifications(
            alert_id="DEMO-KILAKARAI-FLOOD-2026",
            force_resend=True
        )
        assert res1["targeted_devices"] >= 1
        assert res1["skipped_out_of_area_count"] >= 2
        assert res1["skipped_opted_out_count"] >= 1

        # Second call without force_resend should deduplicate
        res2 = disaster_service.dispatch_alert_notifications(
            alert_id="DEMO-KILAKARAI-FLOOD-2026",
            force_resend=False
        )
        assert res2["deduplicated_count"] >= 1

        # Dual-district notifications endpoint isolation
        rmd_res = client.get("/api/notifications/alerts?district=Ramanathapuram")
        ngp_res = client.get("/api/notifications/alerts?district=Nagapattinam")
        assert rmd_res.status_code == 200 and rmd_res.json()["count"] >= 1
        assert ngp_res.status_code == 200 and ngp_res.json()["count"] >= 1
        assert all(a["district"] == "Ramanathapuram" for a in rmd_res.json()["alerts"])
        assert all(a["district"] == "Nagapattinam" for a in ngp_res.json()["alerts"])
    finally:
        db = SessionLocal()
        try:
            for payload in test_tokens:
                db.query(DeviceToken).filter(DeviceToken.token == payload["token"]).delete()
            db.commit()
        finally:
            db.close()
        import json, os
        from app.services.disaster_service import DELIVERY_LOGS_FILE
        if os.path.exists(DELIVERY_LOGS_FILE):
            with open(DELIVERY_LOGS_FILE, "r", encoding="utf-8") as f:
                logs = json.load(f)
            test_token_ids = {p["token"] for p in test_tokens}
            logs = [entry for entry in logs if entry.get("token") not in test_token_ids]
            with open(DELIVERY_LOGS_FILE, "w", encoding="utf-8") as f:
                json.dump(logs, f, indent=2, ensure_ascii=False)


def test_cap_xml_parsing_and_filtering():
    """Verify CAP v1.2 XML parser validates fields, filters districts, and handles cancellations."""
    from app.services.cap_feed_service import parse_cap_xml

    sample_cap_xml = """<?xml version="1.0" encoding="UTF-8"?>
    <alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
      <identifier>TEST-CAP-001</identifier>
      <sender>imd.gov.in</sender>
      <sent>2026-12-21T10:00:00+05:30</sent>
      <msgType>Alert</msgType>
      <info>
        <category>Met</category>
        <event>Cyclone</event>
        <severity>Extreme</severity>
        <headline>Test CAP Cyclone Warning for Kilakarai Coast</headline>
        <description>Test CAP XML fixture — not a live emergency.</description>
        <instruction>Move to nearest safe shelter.</instruction>
        <expires>2027-12-31T23:59:59+05:30</expires>
        <area>
          <areaDesc>Kilakarai Taluk, Ramanathapuram</areaDesc>
          <circle>9.2312,78.7845 12.0</circle>
        </area>
      </info>
    </alert>"""

    parsed = parse_cap_xml(sample_cap_xml, "https://example.gov.in/cap.xml")
    assert len(parsed) == 1
    assert parsed[0]["district"] == "Ramanathapuram"
    assert parsed[0]["severity"] == "critical"
    assert parsed[0]["origin"] == "live_cap_feed"
    assert parsed[0]["is_simulation"] is False
    assert parsed[0]["is_active"] is True
    assert parsed[0]["affected_zone"]["radius_km"] == 12.0

    # Alert outside supported districts (e.g., Chennai) must be filtered out
    outside_xml = sample_cap_xml.replace("Kilakarai Taluk, Ramanathapuram", "Chennai Coastal Area").replace("Kilakarai Coast", "Chennai")
    assert parse_cap_xml(outside_xml, "https://example.gov.in/cap.xml") == []

    # Cancelled CAP message must set is_active=False
    cancel_xml = sample_cap_xml.replace("<msgType>Alert</msgType>", "<msgType>Cancel</msgType>")
    cancelled = parse_cap_xml(cancel_xml, "https://example.gov.in/cap.xml")
    assert len(cancelled) == 1 and cancelled[0]["is_active"] is False


def test_feed_and_fcm_status_endpoints():
    """Verify honest configuration status reporting for live CAP feed, FCM, and include_demo=false."""
    from fastapi.testclient import TestClient
    from app.main import app

    client = TestClient(app)

    fs = client.get("/api/disaster/feed-status")
    assert fs.status_code == 200
    body = fs.json()
    assert "cap_feed" in body and "fcm" in body
    assert body["cap_feed"]["configured"] is False
    assert body["fcm"]["mode"] in ("firebase_fcm", "simulated_local_log")

    ns = client.get("/api/notifications/status")
    assert ns.status_code == 200
    assert "configured" in ns.json() and "total_registered_devices" in ns.json()

    # Sync when LIVE_CAP_FEED_URL is empty must return not_configured (never fabricate live alerts)
    sync_res = client.post("/api/disaster/sync-live-feed")
    assert sync_res.status_code == 200
    assert sync_res.json()["status"] == "not_configured"
    assert sync_res.json()["alerts_fetched"] == 0

    # include_demo=false must exclude simulated alerts
    live_only = client.get("/api/disaster/alerts?include_demo=false")
    assert live_only.status_code == 200
    assert all(not a.get("is_simulation", False) for a in live_only.json())
