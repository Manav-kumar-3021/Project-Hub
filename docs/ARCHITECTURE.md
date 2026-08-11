# ProjectHub — Project-Centric Social Platform

> **What are you building?**
> ProjectHub is a developer-centric social platform where **projects are the primary entities** — living, growing, branching entities with milestones, evolution histories, and communities.

---

## Architecture Overview

ProjectHub runs on a **dual-backend architecture** with a **cinematic 3D frontend**:

```
                              ┌────────────────────────┐
                              │    React 18 Frontend   │
                              │ (R3F + GSAP + Motion)  │
                              └───────────┬────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │      NGINX Gateway     │
                              │ (Reverse Proxy/Failover)│
                              └───────────┬────────────┘
                                          │
                     ┌────────────────────┴────────────────────┐
                     ▼                                         ▼
         ┌───────────────────────┐                 ┌───────────────────────┐
         │ Express.js (Node.js)  │                 │   FastAPI (Python)    │
         │    Primary Backend    │                 │    Backup Backend     │
         └───────────┬───────────┘                 └───────────┬───────────┘
                     │                                         │
                     └────────────────────┬────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │   MongoDB 6.0 Cluster  │
                              │     Shared Database    │
                              └────────────────────────┘
```

---

## Features Implemented in Phase 1

### Infrastructure & DevOps
- **OpenAPI 3.1 Specification**: Shared contract (`openapi/projecthub-api.yaml`) defining all endpoint schemas, HTTP status codes, and response envelopes.
- **NGINX Gateway**: Automated reverse proxying and health-checked failover routing from Express (Primary) to FastAPI (Backup).
- **Docker Compose Orchestration**: Multi-container stack (`mongodb`, `redis`, `express-backend`, `fastapi-backend`, `frontend`, `nginx`).

### Dual-Backend Parity (Express & FastAPI)
- **Shared Response Envelopes**:
  - Success: `{ "success": true, "message": "...", "data": { ... } }`
  - Failure: `{ "success": false, "message": "...", "errors": [ ... ] }`
- **10 Auth Endpoints Implemented Identically**:
  - `POST /api/v1/auth/register` — User registration & email verification dispatch
  - `POST /api/v1/auth/login` — Password authentication & rotative session cookies
  - `POST /api/v1/auth/logout` — Token revocation & Redis blacklisting
  - `POST /api/v1/auth/refresh` — Rotative JWT token refresh
  - `POST /api/v1/auth/google` — Google OAuth credential exchange
  - `POST /api/v1/auth/verify-email` — Account email verification
  - `POST /api/v1/auth/forgot-password` — Password recovery link dispatch
  - `POST /api/v1/auth/reset-password` — Token-validated password reset
  - `POST /api/v1/auth/change-password` — Authenticated password change
  - `GET /api/v1/auth/me` — Current user session details
- **Health Checks**: `GET /api/v1/health` returning uptime, status, and backend identifier.

### Cinematic 3D Frontend
- **React Three Fiber (R3F)**: `ProjectGrowthScene` 3D visualization representing project evolution as glowing, orbitable milestone nodes.
- **TailwindCSS v4**: Design system with semantic engineering-state colors (`--color-state-idea`, `--color-state-building`, etc.).
- **Motion (Framer Motion)**: Page transitions and interactive component micro-animations.
- **Zustand State Management**: `authStore`, `socketStore`, `notificationStore`, `themeStore`.
- **React Hook Form + Zod**: Complete client-side validation for all auth forms.

---

## Quick Start (Docker Compose)

The entire stack can be launched on any machine with Docker installed:

```bash
# Clone repository
git clone https://github.com/projecthub/projecthub.git
cd projecthub

# Launch full stack via Docker Compose
docker compose up --build
```

Access points:
- **Application Gateway**: [http://localhost](http://localhost)
- **API (Primary - Express)**: [http://localhost/api/v1](http://localhost/api/v1)
- **API (Backup - FastAPI)**: [http://localhost:8000/api/v1](http://localhost:8000/api/v1)
- **MongoDB**: `localhost:27017`
- **Redis**: `localhost:6379`

---

## Local Development Setup

### Prerequisites
- **Node.js**: v20.11.0 LTS (pinned via `.nvmrc`)
- **Python**: 3.12+ (pinned via `.python-version`)
- **MongoDB**: Local server on `localhost:27017`
- **Redis**: Local server on `localhost:6379`

### Step 1: Express Backend
```bash
cd express-backend
cp .env.example .env
npm install
npm run dev
```

### Step 2: FastAPI Backend
```bash
cd fastapi-backend
cp .env.example .env
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000 --reload
```

### Step 3: Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Environment Variables Reference

| Variable | Description | Default |
|---|---|---|
| `MONGO_URI` | MongoDB Connection String | `mongodb://localhost:27017/projecthub` |
| `REDIS_URL` | Redis Connection String | `redis://localhost:6379` |
| `JWT_SECRET` | Secret key for JWT Access tokens | *Shared secret string* |
| `JWT_REFRESH_SECRET` | Secret key for Refresh tokens | *Shared refresh secret* |
| `GEMINI_API_KEY` | Google Gemini API Key | *API Key* |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Storage Account | *Cloud Name* |

---

## Code Quality & Standards

- **Cross-Platform Compatibility**: No local hardcoded paths, `.gitattributes` LF line endings.
- **Zero Placeholder Logic**: Every module has complete validation, error handling, logging, and database mapping.
- **Security Principles**: Password hashing with bcrypt, HTTP-only secure refresh cookies, rate limiting, Helmet headers, Zod/Pydantic request validation.
