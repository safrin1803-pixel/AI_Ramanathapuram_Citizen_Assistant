import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.services.ingestion_service import seed_verified_data
from app.services.speech_service import detect_language

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def seed_data():
    db = SessionLocal()
    seed_verified_data(db)
    db.close()

def test_language_detection():
    # Pure Tamil
    assert detect_language("எனக்கு என்ன அரசு உதவித்தொகை கிடைக்கும்?") == "ta"
    # Pure English
    assert detect_language("What scholarships are available for college students?") == "en"
    # Tanglish (mixed)
    assert detect_language("Ramanathapuram farmers-ku enna schemes irukku?") in ["mixed", "en"]

def test_chat_assistant_grounding():
    # 1. Ask question in Tamil regarding fisheries ban relief
    ta_query = {
        "message": "மீன்பிடி தடைக்கால நிவாரணம் எவ்வளவு கிடைக்கும்?",
        "language_mode": "ta",
        "district": "Ramanathapuram"
    }
    res_ta = client.post("/api/chat/message", json=ta_query)
    assert res_ta.status_code == 200
    data_ta = res_ta.json()
    assert "8,000" in data_ta["content"] or "8000" in data_ta["content"]
    assert len(data_ta["sources"]) > 0
    assert len(data_ta["suggested_questions"]) > 0

    # 2. Ask question in English regarding grievance
    en_query = {
        "message": "How do I submit a grievance to the government?",
        "language_mode": "en",
        "district": "Ramanathapuram"
    }
    res_en = client.post("/api/chat/message", json=en_query)
    assert res_en.status_code == 200
    data_en = res_en.json()
    assert "1100" in data_en["content"] or "Grievance" in data_en["content"] or "grievance" in data_en["content"]
    assert len(data_en["sources"]) > 0


def test_llm_provider_status_and_priority(monkeypatch):
    """Verify multi-provider LLM router status endpoint and auto-selection order without Gemini."""
    from app.config import settings
    from app.services.llm_provider import get_llm_status

    res = client.get("/api/chat/provider-status")
    assert res.status_code == 200
    body = res.json()
    assert set(["groq", "openrouter", "openai", "ollama", "gemini"]).issubset(body["providers"].keys())

    health = client.get("/api/health")
    assert health.status_code == 200
    assert "llm_provider" in health.json() and "external_llm_configured" in health.json()

    # Groq should win over Gemini in auto mode when configured
    monkeypatch.setattr(settings, "LLM_PROVIDER", "auto")
    monkeypatch.setattr(settings, "GROQ_API_KEY", "dummy-test-key")
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "dummy-gemini-key")
    assert get_llm_status()["active_provider"] == "groq"

    # Ollama should work with NO API key when Groq/OpenRouter/OpenAI are empty
    monkeypatch.setattr(settings, "GROQ_API_KEY", "")
    monkeypatch.setattr(settings, "OPENROUTER_API_KEY", "")
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "")
    monkeypatch.setattr(settings, "OLLAMA_BASE_URL", "http://localhost:11434")
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    status = get_llm_status()
    assert status["active_provider"] == "ollama"
    assert status["external_llm_configured"] is True

    # Forcing none selects deterministic rule-based fallback
    monkeypatch.setattr(settings, "LLM_PROVIDER", "none")
    assert get_llm_status()["active_provider"] == "rule_based_fallback"
