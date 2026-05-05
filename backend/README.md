# CortexAI — Backend API

Production-ready REST API for the CortexAI adaptive learning platform.  
Built with **FastAPI · PostgreSQL (Supabase) · Google Gemini · JWT Auth**.

---

## Project Structure

```
backend/
├── app/
│   ├── main.py               # FastAPI app entry point
│   ├── config.py             # Settings from .env
│   ├── routes/               # One file per feature
│   │   ├── auth.py           # POST /auth/register, /auth/login, GET /auth/me
│   │   ├── chat.py           # POST /chat, GET /chat/history/{user_id}
│   │   ├── analysis.py       # POST /analysis, POST /analysis/explanation
│   │   ├── score.py          # POST /score/update, GET /score/{user_id}
│   │   ├── teaching.py       # POST /teaching
│   │   └── user.py           # GET /users, GET /users/{id}, DELETE /users/{id}
│   ├── services/             # Business logic layer
│   │   ├── gemini_service.py # All 4 Gemini API functions
│   │   ├── analysis_service.py
│   │   └── scoring_service.py
│   ├── models/               # SQLAlchemy ORM models
│   │   ├── user.py
│   │   ├── attempt.py
│   │   └── chat.py
│   ├── schemas/              # Pydantic request/response contracts
│   │   ├── request.py
│   │   └── response.py
│   ├── db/
│   │   └── database.py       # Async engine + session factory
│   └── utils/
│       ├── auth.py           # JWT + bcrypt + FastAPI dependencies
│       └── helpers.py        # JSON extractor, clamp, etc.
├── .env.example
├── requirements.txt
└── README.md
```

---

## Quick Start

### 1. Create virtual environment

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env with your Supabase DATABASE_URL, SECRET_KEY, and GEMINI_API_KEY
```

### 4. Run the server

```bash
uvicorn app.main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/docs**

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | — | Register new user |
| POST | `/api/v1/auth/login` | — | Login, returns JWT |
| GET | `/api/v1/auth/me` | ✅ | Get current user |
| POST | `/api/v1/chat` | ✅ | Send message to AI tutor |
| GET | `/api/v1/chat/history/{user_id}` | ✅ | Get chat history |
| POST | `/api/v1/analysis` | ✅ | Classify cognitive error |
| POST | `/api/v1/analysis/explanation` | ✅ | Evaluate explanation |
| POST | `/api/v1/teaching` | ✅ | Adaptive teaching response |
| POST | `/api/v1/score/update` | ✅ | Calculate + store score |
| GET | `/api/v1/score/{user_id}` | ✅ | Get latest Cortex Score |
| GET | `/api/v1/users` | ✅ Admin/Teacher | List all users |
| DELETE | `/api/v1/users/{id}` | ✅ Admin | Deactivate user |

---

## Error Types (Strict Enum)

| Error Type | Triggered When |
|---|---|
| `Concept Confusion` | Student mixes up related concepts |
| `Missing Foundation` | Lacks prerequisite knowledge |
| `Procedural Error` | Knows concept but makes process mistakes |
| `Careless Mistake` | Random error, high confidence |
| `Shallow Understanding` | Surface-level, lacks depth |

---

## Cortex Score Formula

| Dimension | Max Points |
|---|---|
| Accuracy | 30 |
| Explanation Clarity | 30 |
| Consistency | 25 |
| Confidence Calibration | 15 |
| **Total** | **100** |

---

## Security

- Passwords hashed with **bcrypt** (passlib)
- Tokens signed with **HS256 JWT**
- Role-based access control on all protected routes
- All inputs validated by **Pydantic v2**
