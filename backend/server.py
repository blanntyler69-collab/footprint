from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Body
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import logging
import uuid
import hashlib
import random
import secrets
import bcrypt
import requests
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timezone, timedelta


mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

SESSION_DAYS = 7
EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ============================ Auth helpers ============================
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


async def create_session(user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)
    await db.user_sessions.insert_one({
        "session_token": token,
        "user_id": user_id,
        "expires_at": expires.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return token


def set_session_cookie(response: Response, token: str):
    response.set_cookie(
        key="session_token", value=token, httponly=True,
        secure=True, samesite="none", max_age=SESSION_DAYS * 86400, path="/",
    )


def public_user(user: dict) -> dict:
    return {
        "user_id": user.get("user_id"),
        "email": user.get("email"),
        "name": user.get("name"),
        "picture": user.get("picture"),
        "role": user.get("role", "user"),
    }


async def _resolve_user(request: Request) -> Optional[dict]:
    token = request.cookies.get("session_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        return None
    sess = await db.user_sessions.find_one({"session_token": token})
    if not sess:
        return None
    expires = sess["expires_at"]
    if isinstance(expires, str):
        expires = datetime.fromisoformat(expires)
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < datetime.now(timezone.utc):
        return None
    user = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0, "password_hash": 0})
    return user


async def get_current_user(request: Request) -> dict:
    user = await _resolve_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


async def get_admin_user(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ============================ Models ============================
class RegisterIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=200)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class GoogleIn(BaseModel):
    session_id: str


class DemoRequestCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    company: Optional[str] = Field(default=None, max_length=160)
    message: Optional[str] = Field(default=None, max_length=2000)


class ScanIn(BaseModel):
    email: EmailStr


# ============================ Auth endpoints ============================
@api_router.post("/auth/register")
async def register(payload: RegisterIn, response: Response):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    await db.users.insert_one({
        "user_id": user_id, "email": email, "name": payload.name,
        "password_hash": hash_password(payload.password), "role": "user",
        "auth_provider": "password", "picture": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    token = await create_session(user_id)
    set_session_cookie(response, token)
    return public_user({"user_id": user_id, "email": email, "name": payload.name, "role": "user"})


@api_router.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not user.get("password_hash") or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = await create_session(user["user_id"])
    set_session_cookie(response, token)
    return public_user(user)


@api_router.post("/auth/google")
async def google_auth(payload: GoogleIn, response: Response):
    try:
        r = requests.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": payload.session_id}, timeout=15)
    except Exception:
        raise HTTPException(status_code=502, detail="Auth service unreachable")
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    data = r.json()
    email = (data.get("email") or "").lower()
    if not email:
        raise HTTPException(status_code=401, detail="Could not resolve Google account")
    user = await db.users.find_one({"email": email})
    if not user:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id, "email": email, "name": data.get("name") or email.split("@")[0],
            "picture": data.get("picture"), "role": "user", "auth_provider": "google",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    token = await create_session(user["user_id"])
    set_session_cookie(response, token)
    return public_user(user)


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return public_user(user)


# ============================ Footprint scan ============================
BREACH_POOL = [
    {"name": "LinkedIn", "year": 2021, "types": ["Email", "Phone", "Job history"]},
    {"name": "Adobe", "year": 2013, "types": ["Email", "Password hint", "Encrypted password"]},
    {"name": "Dropbox", "year": 2012, "types": ["Email", "Hashed password"]},
    {"name": "Canva", "year": 2019, "types": ["Email", "Name", "City"]},
    {"name": "MyFitnessPal", "year": 2018, "types": ["Email", "Username", "Hashed password"]},
    {"name": "Twitter", "year": 2022, "types": ["Email", "Phone", "Handle"]},
    {"name": "Facebook", "year": 2019, "types": ["Email", "Phone", "Name", "Location"]},
    {"name": "Last.fm", "year": 2012, "types": ["Email", "Username", "Password"]},
    {"name": "Tumblr", "year": 2013, "types": ["Email", "Hashed password"]},
]
SERVICES = ["Google", "Spotify", "Amazon", "Netflix", "GitHub", "Slack", "Airbnb", "Uber", "PayPal", "Instagram", "Reddit", "Notion"]
LOCATIONS = ["San Francisco, US", "London, UK", "Berlin, DE", "Toronto, CA", "Mumbai, IN", "Sydney, AU", "Amsterdam, NL"]
DEVICES = ["iPhone 14", "MacBook Pro", "Windows PC", "Android (Pixel)", "iPad", "Linux Workstation"]
BROKERS = ["Spokeo", "Whitepages", "BeenVerified", "Intelius", "PeopleFinders", "Radaris"]


def generate_footprint(email: str) -> dict:
    seed = int(hashlib.sha256(email.lower().encode()).hexdigest(), 16)
    rng = random.Random(seed)
    breaches = rng.sample(BREACH_POOL, rng.randint(2, 5))
    breaches = sorted(breaches, key=lambda b: b["year"], reverse=True)
    linked = rng.sample(SERVICES, rng.randint(4, 8))
    locations = rng.sample(LOCATIONS, rng.randint(1, 3))
    devices = rng.sample(DEVICES, rng.randint(1, 3))
    brokers = rng.sample(BROKERS, rng.randint(1, 4))
    password_reuse = rng.randint(0, 4)

    raw = len(breaches) * 9 + password_reuse * 6 + len(linked) * 2 + len(brokers) * 3
    score = min(94, max(22, raw + rng.randint(-5, 5)))
    if score >= 70:
        level = "High exposure"
    elif score >= 45:
        level = "Moderate exposure"
    else:
        level = "Low exposure"

    recs = []
    if password_reuse > 0:
        recs.append({"label": f"Rotate {password_reuse} reused password{'s' if password_reuse > 1 else ''}", "impact": "high"})
    recs.append({"label": f"Enable 2FA on {len(linked)} linked accounts", "impact": "high"})
    recs.append({"label": f"Request removal from {len(brokers)} data-broker listings", "impact": "medium"})
    if breaches:
        recs.append({"label": f"Change your password for {breaches[0]['name']}", "impact": "high"})
    recs.append({"label": "Review and revoke stale third-party app access", "impact": "medium"})
    recs.append({"label": "Set up breach monitoring alerts", "impact": "low"})

    return {
        "score": score,
        "level": level,
        "breaches": breaches,
        "linked_accounts": linked,
        "data_broker_listings": brokers,
        "metadata": {
            "locations": locations,
            "devices": devices,
            "last_seen": (datetime.now(timezone.utc) - timedelta(days=rng.randint(1, 30))).strftime("%b %d, %Y"),
        },
        "password_reuse": password_reuse,
        "recommendations": recs,
        "stats": {
            "breaches": len(breaches),
            "linked_accounts": len(linked),
            "data_brokers": len(brokers),
            "password_reuse": password_reuse,
        },
    }


@api_router.post("/scan")
async def run_scan(payload: ScanIn, request: Request):
    user = await _resolve_user(request)
    result = generate_footprint(payload.email)
    scan_id = f"scan_{uuid.uuid4().hex[:12]}"
    doc = {
        "scan_id": scan_id,
        "user_id": user["user_id"] if user else None,
        "email": payload.email.lower(),
        "result": result,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.scans.insert_one(doc)
    return {"scan_id": scan_id, "email": payload.email.lower(), "saved": bool(user), **result}


@api_router.get("/scan/{scan_id}")
async def get_scan(scan_id: str):
    doc = await db.scans.find_one({"scan_id": scan_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Scan not found")
    return {"scan_id": doc["scan_id"], "email": doc["email"], "created_at": doc["created_at"], **doc["result"]}


@api_router.get("/scans")
async def list_scans(user: dict = Depends(get_current_user)):
    docs = await db.scans.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [{
        "scan_id": d["scan_id"], "email": d["email"], "created_at": d["created_at"],
        "score": d["result"]["score"], "level": d["result"]["level"], "stats": d["result"]["stats"],
    } for d in docs]


# ============================ Site content (editable) ============================
DEFAULT_CONTENT = {
    "key": "site",
    "hero": {
        "badge": "Private beta · 2026",
        "title1": "Your digital footprint,",
        "titleItalic": "unraveled",
        "title2": "— and finally calm.",
        "subtitle": "Continuum reads what's already exposed across your inbox and the open web, then lays it out as a simple, navigable continuum. No panic. No jargon. Just a clear view — and the controls to close every gap.",
        "scanPlaceholder": "you@email.com",
        "scanCta": "Scan my footprint",
    },
    "pricing": {
        "heading": "Pricing that scales with your footprint.",
        "subheading": "Start free. Upgrade when you want continuous monitoring and family coverage.",
        "tiers": [
            {"id": "free", "name": "Glance", "price": "$0", "period": "/forever", "description": "See your footprint once and act on the essentials.", "features": ["1 email scan", "Exposure score & breach list", "Top 5 recommendations", "Manual re-scan"], "cta": "Start free", "highlighted": False},
            {"id": "pro", "name": "Continuum", "price": "$12", "period": "/month", "description": "Always-on monitoring with guided clean-up.", "features": ["Unlimited emails", "Continuous monitoring & alerts", "Full metadata map", "Data-broker removal requests", "Priority support"], "cta": "Start 14-day trial", "highlighted": True},
            {"id": "family", "name": "Circle", "price": "$29", "period": "/month", "description": "Protect everyone under one calm dashboard.", "features": ["Up to 5 members", "Everything in Continuum", "Shared family dashboard", "Quarterly footprint report", "Dedicated advisor"], "cta": "Protect my circle", "highlighted": False},
        ],
    },
    "faqs": [
        {"q": "Does Continuum read the content of my emails?", "a": "No. We analyze signals and metadata — where your address is used, what's been breached, and which accounts are linked — not the contents of your private messages."},
        {"q": "Can I connect more than one email?", "a": "Yes. Continuum is built for the reality that most people have several addresses. Connect as many as you like and see them woven into a single footprint."},
        {"q": "What can I actually do once I see my footprint?", "a": "You can revoke app access, trigger deletion and opt-out requests to data brokers, rotate compromised credentials, and get guided steps to close each gap."},
        {"q": "Is my data safe with you?", "a": "We encrypt everything in transit and at rest, never sell your data, and give you one-click export and deletion of your Continuum account at any time."},
    ],
}


@api_router.get("/content")
async def get_content():
    doc = await db.site_content.find_one({"key": "site"}, {"_id": 0})
    return doc or DEFAULT_CONTENT


@api_router.put("/content")
async def update_content(payload: dict = Body(...), admin: dict = Depends(get_admin_user)):
    payload["key"] = "site"
    await db.site_content.update_one({"key": "site"}, {"$set": payload}, upsert=True)
    doc = await db.site_content.find_one({"key": "site"}, {"_id": 0})
    return doc


# ============================ Demo requests ============================
@api_router.post("/demo-requests")
async def create_demo_request(payload: DemoRequestCreate):
    doc = {
        "request_id": f"req_{uuid.uuid4().hex[:12]}",
        "name": payload.name, "email": payload.email, "company": payload.company,
        "message": payload.message, "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.demo_requests.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.get("/demo-requests")
async def list_demo_requests(admin: dict = Depends(get_admin_user)):
    docs = await db.demo_requests.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs


@api_router.get("/")
async def root():
    return {"message": "Continuum API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("user_id")
    await db.user_sessions.create_index("session_token")
    await db.scans.create_index("scan_id")
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@continuum.io").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "user_id": f"user_{uuid.uuid4().hex[:12]}", "email": admin_email,
            "name": "Continuum Admin", "password_hash": hash_password(admin_password),
            "role": "admin", "auth_provider": "password", "picture": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing.get("password_hash", "")):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password), "role": "admin"}})


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
