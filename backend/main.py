import os
import httpx
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy.sql import func

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./portfolio.db")
GITHUB_USER  = os.getenv("GITHUB_USER", "Eyosias-befirdu")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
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
    name: str
    email: EmailStr
    message: str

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
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.post("/api/contact", status_code=201)
def create_contact_message(message: MessageCreate, db: Session = Depends(get_db)):
    try:
        new_msg = ContactMessage(name=message.name, email=message.email, message=message.message)
        db.add(new_msg)
        db.commit()
        db.refresh(new_msg)
        return {"success": True, "message": "Message saved successfully!"}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save message.")

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Portfolio Backend API"}

# ── Visitor Counter ───────────────────────────────────────────────────────────
@app.post("/api/visitors/increment")
def increment_visitors(db: Session = Depends(get_db)):
    row = db.query(VisitorCount).first()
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

# ── GitHub Activity (proxy to avoid CORS) ────────────────────────────────────
@app.get("/api/github/repos")
async def get_github_repos():
    url = f"https://api.github.com/users/{GITHUB_USER}/repos?sort=updated&per_page=6"
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            r = await client.get(url, headers={"Accept": "application/vnd.github.v3+json"})
            if r.status_code == 200:
                repos = r.json()
                return [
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
    except Exception:
        pass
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
     "Hey there! 👋 I'm Eyosias's AI assistant. Ask me anything about his skills, experience, or availability!"),
]

class ChatMessage(BaseModel):
    message: str

@app.post("/api/chat")
def chat(payload: ChatMessage):
    text = payload.message.lower().strip()
    for keywords, reply in FAQ:
        if any(kw in text for kw in keywords):
            return {"reply": reply}
    return {
        "reply": "Great question! I'm not sure about that specific thing. "
                 "For the full story, email eyosibef@gmail.com — Eyosias is happy to chat! 😊"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
