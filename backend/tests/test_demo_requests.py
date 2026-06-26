"""Backend tests for Continuum demo-requests API."""
import os
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    # Fall back to frontend .env (testing context)
    from pathlib import Path
    env_path = Path("/app/frontend/.env")
    if env_path.exists():
        for line in env_path.read_text().splitlines():
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip()
                break

BASE_URL = BASE_URL.rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Health ----------
class TestHealth:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("message") == "Continuum API"


# ---------- POST /api/demo-requests ----------
class TestCreateDemoRequest:
    def test_create_valid_full_payload(self, session):
        payload = {
            "name": "TEST_Jane Doe",
            "email": "test_jane@example.com",
            "company": "Acme Inc.",
            "message": "Want to see exposure for our team.",
        }
        r = session.post(f"{API}/demo-requests", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["company"] == payload["company"]
        assert data["message"] == payload["message"]
        assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
        assert "created_at" in data and isinstance(data["created_at"], str)

    def test_create_minimal_valid(self, session):
        payload = {"name": "TEST_Minimal", "email": "test_min@example.com"}
        r = session.post(f"{API}/demo-requests", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data.get("company") is None
        assert data.get("message") is None

    def test_invalid_email_returns_422(self, session):
        r = session.post(
            f"{API}/demo-requests",
            json={"name": "TEST_BadEmail", "email": "not-an-email"},
        )
        assert r.status_code == 422

    def test_missing_email_returns_422(self, session):
        r = session.post(f"{API}/demo-requests", json={"name": "TEST_NoEmail"})
        assert r.status_code == 422

    def test_missing_name_returns_422(self, session):
        r = session.post(
            f"{API}/demo-requests", json={"email": "test_noname@example.com"}
        )
        assert r.status_code == 422

    def test_empty_name_returns_422(self, session):
        r = session.post(
            f"{API}/demo-requests",
            json={"name": "", "email": "test_empty@example.com"},
        )
        assert r.status_code == 422


# ---------- GET /api/demo-requests ----------
class TestListDemoRequests:
    def test_list_returns_recent_first_and_includes_created(self, session):
        # Create a fresh record now
        unique_email = f"test_list_{int(time.time()*1000)}@example.com"
        payload = {"name": "TEST_ListCheck", "email": unique_email}
        c = session.post(f"{API}/demo-requests", json=payload)
        assert c.status_code == 200, c.text

        r = session.get(f"{API}/demo-requests")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1

        # Verify our just-created record is in the list
        emails = [d["email"] for d in data]
        assert unique_email in emails

        # Most recent first: created_at descending
        created_ats = [d.get("created_at", "") for d in data if d.get("created_at")]
        assert created_ats == sorted(created_ats, reverse=True)

        # Should not leak Mongo _id
        for d in data:
            assert "_id" not in d
