# NeuroLens AI

> **See More. Understand More. Do More.**  
> Full-stack Multimodal AI Vision & Intelligence Assistant built incrementally in phases.

## Current Status: Phase 2 — Real-Time Computer Vision

Phases 1 and 2 are implemented with the high-contrast **Lavender & Lilac** theme:
- **Phase 1:** Project architecture, React + Vite + Tailwind CSS dashboard, FastAPI backend, SQLAlchemy ORM models (PostgreSQL), `GET /api/health` endpoint, and verified frontend-to-backend connectivity.
- **Phase 2:** Vision Studio with image upload & on-demand live webcam capture, CPU-only Ultralytics YOLO (`yolov8n.pt`) inference, real bounding boxes, labels, confidence scores, object counts, annotated JPEG output, and strict upload validation (`POST /api/vision/detect`, `GET /api/vision/status`).

**No fake AI outputs or hardcoded detections are included.** Modules scheduled for Phases 3–7 clearly indicate their planned status.

| Phase | Scope | Status |
| --- | --- | --- |
| 1 — Foundation | React/Vite dashboard, FastAPI backend, health check, DB config | Implemented |
| 2 — Computer Vision | Image upload, webcam, YOLO object detection | Implemented (CPU-first) |
| 3 — Visual Intelligence | Scene descriptions & visual Q&A | Planned |
| 4 — AI Chat | Multi-turn chat with context & persistence | Planned |
| 5 — Voice | Microphone capture, Whisper STT, SpeechSynthesis TTS | Planned |
| 6 — Documents | PDF extraction, PaddleOCR, summaries, Q&A | Planned |
| 7 — History & Auth | Saved history, delete controls, JWT auth | Planned |
| 8 — Quality & Deployment | Full test suite, optimization, deployment | Planned |

## Project Structure

```text
NeuroLense_AI/
├── frontend/                 # React + Vite + Tailwind CSS + Lucide + Axios + Router
│   ├── src/
│   │   ├── components/       # Header, Sidebar, StatusBadge, PlannedFeatureCard
│   │   ├── constants/        # Navigation config
│   │   ├── context/          # HealthContext (live GET /api/health state)
│   │   ├── layouts/          # MainLayout
│   │   ├── pages/            # Dashboard, Settings, and Phase 2-7 planned pages
│   │   ├── services/         # Axios API client
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── backend/                  # Python 3.12 + FastAPI + Pydantic + SQLAlchemy
│   ├── app/
│   │   ├── api/routes/       # health.py (more routers added in Phases 2-7)
│   │   ├── core/             # config.py, security.py (placeholder)
│   │   ├── database/         # session.py (engine, SessionLocal, health check)
│   │   ├── models/           # entities.py (User, Conversation, Message, AnalysisHistory, UploadedDocument)
│   │   ├── schemas/          # health.py
│   │   ├── services/         # vision/, chat/, speech/, documents/ placeholders
│   │   └── main.py
│   ├── tests/
│   │   └── test_health.py
│   ├── requirements.txt      # Phase 1 minimal dependencies
│   └── requirements-ml.txt   # Documented future AI/ML dependencies
├── models/                   # Local AI model weights (gitignored)
├── uploads/                  # Private server uploads outside public web dirs (gitignored)
├── .env.example              # Environment variables template
├── .gitignore
├── docker-compose.yml        # Optional PostgreSQL 16 service
└── README.md
```

## Prerequisites (Windows)

- **Python 3.12** (`py -3.12`)
- **Node.js 20+** and **npm**
- **PostgreSQL** (either local installation or `docker compose up -d postgres`)
- Hardware target: CPU-only, 16 GB RAM (no GPU required)

## Setup & Run Instructions (Windows PowerShell)

### 1. Environment Variables

```powershell
Copy-Item .env.example backend\.env
```

Edit `backend\.env` and set `DATABASE_URL` to match your PostgreSQL username, password, host, port, and database name. Optional AI provider keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`) are **not** required to start Phase 1.

*(Optional)* Start PostgreSQL with Docker Compose instead of a local install:

```powershell
docker compose up -d postgres
```

### 2. Backend Setup & Run

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Health Check: `http://127.0.0.1:8000/api/health`
- Interactive API Docs: `http://127.0.0.1:8000/docs`

Run backend tests:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 3. Frontend Setup & Run

Open a second PowerShell terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000` automatically in development (or set `VITE_API_BASE_URL` in `frontend\.env`).

## Security Notes

- Store API keys and database credentials only in `backend\.env` (never commit `.env`).
- Never place secrets in `frontend\.env` with the `VITE_` prefix.
- Uploads are stored outside public web directories (`uploads/`).
- Camera and microphone permissions are never requested until the user explicitly starts those features (Phases 2 and 5).
