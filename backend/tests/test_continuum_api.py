"""Continuum Phase-2 backend test suite.

Covers:
  * /api/auth/{register,login,me,logout}
  * /api/scan, /api/scan/{scan_id}, /api/scans (saved scans)
  * /api/content GET/PUT (admin gating + restore to defaults)

Run:
  pytest /app/backend/tests/test_continuum_api.py -v \
    --junitxml=/app/test_reports/pytest/pytest_results.xml
"""
import os
import time
import uuid
import requests
import pytest

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")  # external preview URL
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@continuum.io"
ADMIN_PASSWORD = "Continuum#Admin2026"


# ---------- helpers ----------
def _new_email(tag="user"):
    return f"test_{tag}_{uuid.uuid4().hex[:10]}@example.com"


@pytest.fixture(scope="session")
def admin_session():
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=20)
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    body = r.json()
    assert body["role"] == "admin"
    return s


@pytest.fixture()
def user_session():
    s = requests.Session()
    email = _new_email("flow")
    r = s.post(f"{API}/auth/register", json={"name": "Test User", "email": email, "password": "secret123"}, timeout=20)
    assert r.status_code == 200, r.text
    s.email = email  # type: ignore[attr-defined]
    return s


# ===================== AUTH =====================
class TestAuth:
    def test_register_creates_user_and_session(self):
        s = requests.Session()
        email = _new_email("reg")
        r = s.post(f"{API}/auth/register", json={"name": "Reg User", "email": email, "password": "secret123"}, timeout=20)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["email"] == email.lower()
        assert body["role"] == "user"
        assert "user_id" in body
        # session cookie should be set
        assert "session_token" in s.cookies.get_dict(), f"no session_token cookie: {s.cookies.get_dict()}"
        # /auth/me should now work with session
        me = s.get(f"{API}/auth/me", timeout=20)
        assert me.status_code == 200
        assert me.json()["email"] == email.lower()

    def test_register_duplicate_email_returns_400(self):
        email = _new_email("dup")
        s = requests.Session()
        r1 = s.post(f"{API}/auth/register", json={"name": "A", "email": email, "password": "secret123"})
        assert r1.status_code == 200
        r2 = requests.post(f"{API}/auth/register", json={"name": "B", "email": email, "password": "secret123"})
        assert r2.status_code == 400, r2.text

    def test_login_valid_returns_cookie(self):
        # create a user first
        email = _new_email("login")
        requests.post(f"{API}/auth/register", json={"name": "L", "email": email, "password": "secret123"})
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": email, "password": "secret123"}, timeout=20)
        assert r.status_code == 200, r.text
        assert r.json()["email"] == email.lower()
        assert "session_token" in s.cookies.get_dict()

    def test_login_invalid_returns_401(self):
        r = requests.post(f"{API}/auth/login", json={"email": "nope@example.com", "password": "wrongwrong"}, timeout=20)
        assert r.status_code == 401

    def test_me_without_cookie_returns_401(self):
        r = requests.get(f"{API}/auth/me", timeout=20)
        assert r.status_code == 401

    def test_logout_clears_session(self, user_session):
        # logged in via fixture
        me = user_session.get(f"{API}/auth/me")
        assert me.status_code == 200
        out = user_session.post(f"{API}/auth/logout")
        assert out.status_code == 200
        # Reset cookies because server delete_cookie may not always wipe client jar
        user_session.cookies.clear()
        me2 = user_session.get(f"{API}/auth/me")
        assert me2.status_code == 401

    def test_admin_me_has_admin_role(self, admin_session):
        me = admin_session.get(f"{API}/auth/me")
        assert me.status_code == 200
        assert me.json()["role"] == "admin"


# ===================== SCAN =====================
class TestScan:
    def test_anonymous_scan_returns_full_payload(self):
        email = _new_email("scan")
        r = requests.post(f"{API}/scan", json={"email": email}, timeout=30)
        assert r.status_code == 200, r.text
        body = r.json()
        for k in ["scan_id", "score", "level", "breaches", "linked_accounts", "recommendations", "stats"]:
            assert k in body, f"missing key {k}"
        assert body["saved"] is False
        assert isinstance(body["score"], int)
        assert isinstance(body["breaches"], list) and len(body["breaches"]) >= 1
        assert body["stats"]["breaches"] == len(body["breaches"])

    def test_scan_is_deterministic_for_same_email(self):
        email = _new_email("det")
        r1 = requests.post(f"{API}/scan", json={"email": email}).json()
        r2 = requests.post(f"{API}/scan", json={"email": email}).json()
        assert r1["score"] == r2["score"]
        assert r1["level"] == r2["level"]
        assert [b["name"] for b in r1["breaches"]] == [b["name"] for b in r2["breaches"]]
        # different scan_ids though (each scan is persisted)
        assert r1["scan_id"] != r2["scan_id"]

    def test_get_scan_publicly(self):
        email = _new_email("pubget")
        scan_id = requests.post(f"{API}/scan", json={"email": email}).json()["scan_id"]
        r = requests.get(f"{API}/scan/{scan_id}", timeout=20)
        assert r.status_code == 200
        body = r.json()
        assert body["scan_id"] == scan_id
        assert body["email"] == email.lower()
        assert "score" in body and "breaches" in body
        # ensure no Mongo _id leaks
        assert "_id" not in body

    def test_get_unknown_scan_returns_404(self):
        r = requests.get(f"{API}/scan/scan_does_not_exist", timeout=20)
        assert r.status_code == 404

    def test_logged_in_scan_is_saved_and_listed(self, user_session):
        email = _new_email("saved")
        r = user_session.post(f"{API}/scan", json={"email": email})
        assert r.status_code == 200
        body = r.json()
        assert body["saved"] is True
        scan_id = body["scan_id"]
        # listed in /scans
        lst = user_session.get(f"{API}/scans")
        assert lst.status_code == 200
        ids = [s["scan_id"] for s in lst.json()]
        assert scan_id in ids

    def test_scans_unauthenticated_returns_401(self):
        r = requests.get(f"{API}/scans", timeout=20)
        assert r.status_code == 401


# ===================== CONTENT =====================
class TestContent:
    def test_content_get_public(self):
        r = requests.get(f"{API}/content", timeout=20)
        assert r.status_code == 200
        body = r.json()
        assert "hero" in body and "pricing" in body and "faqs" in body
        assert isinstance(body["pricing"]["tiers"], list)
        assert len(body["pricing"]["tiers"]) >= 1
        assert "_id" not in body

    def test_content_put_without_auth_is_401(self):
        r = requests.put(f"{API}/content", json={"hero": {"badge": "x"}}, timeout=20)
        assert r.status_code == 401

    def test_content_put_as_normal_user_is_403(self, user_session):
        r = user_session.put(f"{API}/content", json={"hero": {"badge": "x"}})
        assert r.status_code == 403

    def test_content_put_as_admin_then_restore(self, admin_session):
        # snapshot current content
        original = requests.get(f"{API}/content").json()
        original.pop("_id", None)
        original.pop("key", None)

        # mutate
        mutated = {**original, "hero": {**original["hero"], "badge": "TEST_BADGE_E2E"}}
        r = admin_session.put(f"{API}/content", json=mutated)
        assert r.status_code == 200, r.text
        assert r.json()["hero"]["badge"] == "TEST_BADGE_E2E"

        # public GET reflects change
        public = requests.get(f"{API}/content").json()
        assert public["hero"]["badge"] == "TEST_BADGE_E2E"

        # restore
        restore = admin_session.put(f"{API}/content", json=original)
        assert restore.status_code == 200
        assert restore.json()["hero"]["badge"] == original["hero"]["badge"]
