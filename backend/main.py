import asyncio
import io
import os
import smtplib
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from email.message import EmailMessage
import httpx
from fastapi import FastAPI, HTTPException, Depends, Request, Header, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy.sql import func

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./portfolio.db")
GITHUB_USER  = os.getenv("GITHUB_USER", "Eyosias-befirdu")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
TELEGRAM_CHAT_ID   = os.getenv("TELEGRAM_CHAT_ID", "")
ADMIN_KEY          = os.getenv("ADMIN_KEY", "")
NOTIFY_EMAIL       = os.getenv("NOTIFY_EMAIL", "eyosibef@gmail.com")
SMTP_HOST          = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT          = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER          = os.getenv("SMTP_USER", "")
SMTP_PASSWORD      = os.getenv("SMTP_PASSWORD", "")


def send_email_notification(sender_name: str, sender_email: str, body_text: str) -> None:
    if not (SMTP_USER and SMTP_PASSWORD and NOTIFY_EMAIL):
        return
    msg = EmailMessage()
    msg["Subject"] = f"You have a new message from {sender_name}"
    msg["From"] = SMTP_USER
    msg["To"] = NOTIFY_EMAIL
    msg["Reply-To"] = sender_email
    msg.set_content(
        f"You have a new message on your portfolio:\n\n"
        f"Name: {sender_name}\n"
        f"Email: {sender_email}\n\n"
        f"Message:\n{body_text}\n"
    )
    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as server:
        server.starttls()
        server.login(SMTP_USER, SMTP_PASSWORD)
        server.send_message(msg)
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if o.strip()
]

engine_kwargs = {"connect_args": {"check_same_thread": False}} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ── Models ──────────────────────────────────────────────────────────────────
class ContactMessage(Base):
    __tablename__ = "messages"
    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(100), nullable=False)
    email      = Column(String(100), nullable=False)
    message    = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class VisitorCount(Base):
    __tablename__ = "visitors"
    id    = Column(Integer, primary_key=True, index=True)
    count = Column(Integer, default=0)

# ── Schemas ──────────────────────────────────────────────────────────────────
class MessageCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    message: str = Field(..., min_length=1, max_length=5000)

# ── Simple In-Memory Rate Limiter & Cache ────────────────────────────────────
_rate_buckets: dict[str, list[float]] = defaultdict(list)

def check_rate_limit(key: str, max_requests: int, window_seconds: int) -> bool:
    now = time.monotonic()
    recent = [t for t in _rate_buckets[key] if now - t < window_seconds]
    if len(recent) >= max_requests:
        _rate_buckets[key] = recent
        return False
    recent.append(now)
    _rate_buckets[key] = recent
    return True

_github_cache: dict = {"data": None, "expires_at": 0.0}
GITHUB_CACHE_TTL = 900  # 15 minutes

# ── DB Dependency ─────────────────────────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ── Lifespan ──────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    # seed visitor row if empty
    db = SessionLocal()
    try:
        if not db.query(VisitorCount).first():
            db.add(VisitorCount(count=0))
            db.commit()
    finally:
        db.close()
    yield

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="Portfolio API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.post("/api/contact", status_code=201)
async def create_contact_message(message: MessageCreate, request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(f"contact:{client_ip}", max_requests=5, window_seconds=600):
        raise HTTPException(status_code=429, detail="Too many messages. Please try again later.")
    name = message.name.strip()
    body = message.message.strip()
    if not name or not body:
        raise HTTPException(status_code=422, detail="Name and message cannot be blank.")
    try:
        new_msg = ContactMessage(name=name, email=message.email, message=body)
        db.add(new_msg)
        db.commit()
        db.refresh(new_msg)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save message.")

    # Optional instant Telegram notification when configured
    if TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID:
        try:
            tg_url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
            tg_text = f"New Portfolio Message\nFrom: {name} ({message.email})\n\n{body}"
            async with httpx.AsyncClient(timeout=5) as client:
                await client.post(tg_url, json={"chat_id": TELEGRAM_CHAT_ID, "text": tg_text})
        except Exception:
            pass

    # Optional instant email notification when SMTP_USER + SMTP_PASSWORD are set
    if SMTP_USER and SMTP_PASSWORD:
        try:
            await asyncio.to_thread(send_email_notification, name, str(message.email), body)
        except Exception:
            pass

    return {"success": True, "message": "Message saved successfully!"}

@app.get("/api/messages")
def list_messages(x_admin_key: str = Header(default=""), db: Session = Depends(get_db)):
    if not ADMIN_KEY or x_admin_key != ADMIN_KEY:
        raise HTTPException(status_code=403, detail="Unauthorized")
    rows = db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).limit(50).all()
    return [
        {
            "id": r.id,
            "name": r.name,
            "email": r.email,
            "message": r.message,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Portfolio Backend API"}

# ── Visitor Counter ───────────────────────────────────────────────────────────
@app.post("/api/visitors/increment")
def increment_visitors(request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    row = db.query(VisitorCount).first()
    if not check_rate_limit(f"visitor:{client_ip}", max_requests=1, window_seconds=60):
        return {"count": row.count if row else 0}
    if not row:
        row = VisitorCount(count=1)
        db.add(row)
    else:
        row.count += 1
    db.commit()
    db.refresh(row)
    return {"count": row.count}

@app.get("/api/visitors")
def get_visitors(db: Session = Depends(get_db)):
    row = db.query(VisitorCount).first()
    return {"count": row.count if row else 0}

# ── GitHub Activity (proxy + cache to avoid CORS & rate limits) ──────────────
@app.get("/api/github/repos")
async def get_github_repos():
    now = time.monotonic()
    if _github_cache["data"] is not None and now < _github_cache["expires_at"]:
        return _github_cache["data"]

    url = f"https://api.github.com/users/{GITHUB_USER}/repos?sort=updated&per_page=6"
    headers = {"Accept": "application/vnd.github.v3+json"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            r = await client.get(url, headers=headers)
            if r.status_code == 200:
                repos = r.json()
                data = [
                    {
                        "name":        repo["name"],
                        "description": repo.get("description") or "No description",
                        "url":         repo["html_url"],
                        "stars":       repo["stargazers_count"],
                        "forks":       repo["forks_count"],
                        "language":    repo.get("language") or "—",
                        "updated":     repo["updated_at"][:10],
                    }
                    for repo in repos
                ]
                _github_cache["data"] = data
                _github_cache["expires_at"] = now + GITHUB_CACHE_TTL
                return data
    except Exception:
        pass
    if _github_cache["data"] is not None:
        return _github_cache["data"]
    # fallback static data if GitHub is unreachable
    return [
        {"name": "AI-Vision-Pipeline",  "description": "Computer vision object detection system", "url": f"https://github.com/{GITHUB_USER}", "stars": 12, "forks": 3, "language": "Python",     "updated": "2026-08-01"},
        {"name": "Portfolio-Web",        "description": "This portfolio website",                   "url": f"https://github.com/{GITHUB_USER}", "stars":  8, "forks": 1, "language": "JavaScript",  "updated": "2026-08-08"},
        {"name": "FastAPI-Backend",      "description": "Scalable REST API backend",                "url": f"https://github.com/{GITHUB_USER}", "stars":  5, "forks": 2, "language": "Python",     "updated": "2026-07-20"},
        {"name": "ML-Image-Classifier",  "description": "Deep learning image classifier",           "url": f"https://github.com/{GITHUB_USER}", "stars":  9, "forks": 4, "language": "Python",     "updated": "2026-06-15"},
        {"name": "React-Dashboard",      "description": "Admin dashboard with React",               "url": f"https://github.com/{GITHUB_USER}", "stars":  4, "forks": 1, "language": "TypeScript",  "updated": "2026-05-10"},
        {"name": "Flutter-Finance-App",  "description": "Cross-platform finance tracker",           "url": f"https://github.com/{GITHUB_USER}", "stars":  6, "forks": 2, "language": "Dart",        "updated": "2026-04-22"},
    ]

# ── Chatbot FAQ ───────────────────────────────────────────────────────────────
FAQ = [
    (["stack","tech","use","language","tools","framework"],
     "I work mainly with Python (FastAPI, Django), React/Next.js, TensorFlow/PyTorch for AI, Docker, and AWS. Full-stack + AI!"),
    (["experience","years","work","job","insa"],
     "I have 4+ years of experience. Currently a Full-Stack & AI Engineer at INSA (Ethiopia's Information Network Security Administration)."),
    (["available","hire","open","opportunity","freelance","remote"],
     "Yes! I'm open to full-time roles, freelance projects, and remote work. Hit the 'Let's Talk' button or email me at eyosibef@gmail.com."),
    (["project","build","built","portfolio","vision","detection","classify"],
     "I've built AI image classification systems, real-time object detection pipelines, full-stack web apps, and more. Check the Projects section!"),
    (["education","degree","university","haramaya","study"],
     "I hold a B.Sc. in Information Science from Haramaya University (2024), where I also earned an Entrepreneurship certificate."),
    (["certification","aws","certified","cloud"],
     "I'm AWS Certified Cloud Practitioner — among other certifications. See the Certs section for the full list."),
    (["contact","email","reach","message","call","phone"],
     "Best way to reach me: eyosibef@gmail.com or +251 909 189 149. I typically respond within 24 hours."),
    (["location","where","country","ethiopia","addis"],
     "I'm based in Addis Ababa, Ethiopia, but I work remotely with teams globally."),
    (["language","speak","english","amharic"],
     "I'm fluent in both English and Amharic."),
    (["salary","rate","cost","price","charge"],
     "My rates depend on the project scope. Let's chat — reach me at eyosibef@gmail.com and we can discuss!"),
    (["github","code","repository","repo","open source"],
     f"My GitHub is github.com/{GITHUB_USER} — check out my repos and commit history!"),
    (["hello","hi","hey","greet","sup","yo"],
     "Hey there! I'm Eyosias's AI assistant. Ask me anything about his skills, experience, or availability!"),
]

class ChatMessage(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)

@app.post("/api/analyze-image")
async def analyze_image(request: Request, file: UploadFile = File(...)):
    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(f"vision:{client_ip}", max_requests=20, window_seconds=300):
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Try again shortly.")

    raw = await file.read()
    if not raw or len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be non-empty and under 5 MB.")

    t0 = time.perf_counter()
    try:
        from PIL import Image, ImageStat, ImageFilter
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        w, h = img.size
        fmt = (Image.open(io.BytesIO(raw)).format or "IMAGE").upper()

        thumb = img.resize((120, 120))
        stat = ImageStat.Stat(thumb)
        r_mean, g_mean, b_mean = [int(v) for v in stat.mean]
        brightness = round((0.299 * r_mean + 0.587 * g_mean + 0.114 * b_mean) / 255 * 100, 1)

        edges = thumb.convert("L").filter(ImageFilter.FIND_EDGES)
        edge_stat = ImageStat.Stat(edges)
        detail_score = round(min(100.0, edge_stat.mean[0] / 60 * 100), 1)

        palette_img = thumb.quantize(colors=4).convert("RGB")
        colors_raw = sorted(palette_img.getcolors(maxcolors=14400) or [], reverse=True)[:4]
        palette = [f"#{c[1][0]:02x}{c[1][1]:02x}{c[1][2]:02x}" for c in colors_raw]

        tone = "Bright / High-Key" if brightness > 65 else ("Dark / Low-Key" if brightness < 35 else "Balanced Exposure")
        complexity = "High Detail / Complex Scene" if detail_score > 50 else "Clean / Minimal Composition"
    except Exception:
        raise HTTPException(status_code=400, detail="Unsupported or corrupted image file.")

    latency_ms = round((time.perf_counter() - t0) * 1000, 1)
    return {
        "filename": file.filename or "image",
        "format": fmt,
        "resolution": f"{w} x {h}",
        "brightness_pct": brightness,
        "detail_score": detail_score,
        "tone": tone,
        "complexity": complexity,
        "palette": palette,
        "latency_ms": latency_ms,
    }


@app.post("/api/chat")
def chat(payload: ChatMessage):
    text = payload.message.lower().strip()
    for keywords, reply in FAQ:
        if any(kw in text for kw in keywords):
            return {"reply": reply}
    return {
        "reply": "Great question! I'm not sure about that specific thing. "
                 "For the full story, email eyosibef@gmail.com — Eyosias is happy to chat!"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
