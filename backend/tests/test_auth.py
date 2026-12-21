import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app

# In-memory SQLite with StaticPool for fast testing
TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app_previous_override = None

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    global app_previous_override
    app_previous_override = app.dependency_overrides.get(get_db)
    app.dependency_overrides[get_db] = override_get_db
    Base.metadata.create_all(bind=test_engine)
    try:
        yield
    finally:
        Base.metadata.drop_all(bind=test_engine)
        if app_previous_override is not None:
            app.dependency_overrides[get_db] = app_previous_override
        else:
            app.dependency_overrides.pop(get_db, None)

client = TestClient(app)

def test_register_and_login():
    # 1. Register Citizen
    reg_data = {
        "email": "test_citizen@ramanathapuram.gov.in",
        "full_name": "வீரபாண்டி (Veerapandi)",
        "password": "SecurePassword@123",
        "interface_language": "ta",
        "response_language": "match_input"
    }
    res = client.post("/api/auth/register", json=reg_data)
    assert res.status_code == 201
    data = res.json()
    assert "access_token" in data
    assert data["role"] == "citizen"
    assert data["email"] == "test_citizen@ramanathapuram.gov.in"
    
    # 2. Login with correct password
    login_data = {
        "email": "test_citizen@ramanathapuram.gov.in",
        "password": "SecurePassword@123"
    }
    res_login = client.post("/api/auth/login", json=login_data)
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    
    # 3. Access /api/auth/me
    headers = {"Authorization": f"Bearer {token}"}
    res_me = client.get("/api/auth/me", headers=headers)
    assert res_me.status_code == 200
    assert res_me.json()["email"] == "test_citizen@ramanathapuram.gov.in"
    
    # 4. Login with wrong password
    bad_login = {
        "email": "test_citizen@ramanathapuram.gov.in",
        "password": "WrongPassword!"
    }
    res_bad = client.post("/api/auth/login", json=bad_login)
    assert res_bad.status_code == 401
