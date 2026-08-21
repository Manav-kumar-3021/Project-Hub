# 🚀 ProjectHub

<div align="center">

### **A Production-Ready Full-Stack Project Management Platform**

**React • Express • FastAPI • MongoDB • Redis • Docker • Nginx**

A dual-backend architecture where **Express serves as the primary API** and **FastAPI provides an API-compatible backup implementation**, orchestrated alongside the frontend, database, cache, and reverse proxy.

<br/>

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-Primary_API-000000?logo=express&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backup_API-009688?logo=fastapi&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Cache-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Infrastructure-2496ED?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-Reverse_Proxy-009639?logo=nginx&logoColor=white)

<br/>

### **One Project. Multiple Services. One Unified Platform.**

</div>

---

## 🌟 What Is ProjectHub?

**ProjectHub** is a full-stack application built around a multi-service architecture.

Instead of relying on a single backend, the system includes:

- A modern **React + Vite frontend**
- A primary **Node.js + Express API**
- A **Python + FastAPI backend**
- **MongoDB** for persistent data
- **Redis** for caching and supporting backend functionality
- **Nginx** as the reverse proxy
- **Docker Compose** for one-command orchestration
- A shared **OpenAPI 3.1 contract**

The project is designed to demonstrate more than basic CRUD functionality. It brings together **service architecture, API consistency, containerization, reverse proxying, backend interoperability, and full-stack infrastructure**.

---

# ⚡ Architecture at a Glance

```text
                              ┌───────────────┐
                              │     USER      │
                              └───────┬───────┘
                                      │
                                      ▼
                             ┌─────────────────┐
                             │      NGINX      │
                             │ Reverse Proxy   │
                             └────────┬────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
          ┌────────────────┐ ┌─────────────────┐ ┌─────────────────┐
          │    FRONTEND    │ │ EXPRESS API     │ │ FASTAPI API     │
          │ React + Vite   │ │ Primary Backend │ │ Backup Backend  │
          └────────────────┘ └────────┬────────┘ └────────┬────────┘
                                      │                   │
                                      └─────────┬─────────┘
                                                ▼
                                   ┌────────────────────────┐
                                   │  SHARED API CONTRACT   │
                                   │      OpenAPI 3.1       │
                                   └────────────┬───────────┘
                                                │
                              ┌─────────────────┴─────────────────┐
                              ▼                                   ▼
                    ┌─────────────────┐                 ┌─────────────────┐
                    │     MongoDB     │                 │      Redis      │
                    │ Persistent Data │                 │ Cache / Support │
                    └─────────────────┘                 └─────────────────┘
```

---

# 🧠 Core Architecture

## 🔄 Dual Backend Design

ProjectHub contains two backend implementations.

### Primary Backend

**Node.js + Express**

```text
express-backend/
Port 5000
```

### Secondary Backend

**Python + FastAPI**

```text
fastapi-backend/
Port 8000
```

The backends are designed around a shared API contract to maintain consistent API behavior across implementations.

## 📜 Shared OpenAPI Contract

The shared API definition is located in:

```text
openapi/
```

```text
        ┌───────────────────┐
        │   OpenAPI 3.1     │
        │  Shared Contract  │
        └─────────┬─────────┘
                  │
          ┌───────┴───────┐
          ▼               ▼
    Express API       FastAPI API
          │               │
          └───────┬───────┘
                  ▼
          Compatible API
          Expectations
```

---

# 🐳 Full Docker Orchestration

The entire stack can be started using Docker Compose.

| Service | Purpose |
|---|---|
| React Frontend | User interface |
| Express | Primary API |
| FastAPI | Secondary API |
| MongoDB | Persistent database |
| Redis | Cache/supporting service |
| Nginx | Reverse proxy and request routing |

## One Command to Start

```bash
cd LatestVersion
docker compose up --build
```

Then open:

```text
http://localhost
```

Nginx serves the frontend and handles the configured backend proxy routes.

## Stop the Application

```bash
docker compose down
```

## Remove Containers and Volumes

> ⚠️ This removes persisted Docker volumes, including database data.

```bash
docker compose down -v
```

---

# 💻 Manual Development Setup

For active development, run each component in a separate terminal.

## Requirements

- **Node.js >= 20.11**
- **Python >= 3.12**
- Local **MongoDB**
- Local **Redis**

You can also configure remote MongoDB or Redis instances through the relevant environment variables.

---

## 🟢 Terminal 1 — Express Backend

```bash
cd express-backend
npm install
npm run dev
```

Runs on:

```text
http://localhost:5000
```

---

## 🐍 Terminal 2 — FastAPI Backend

```bash
cd fastapi-backend
python3 -m venv .venv
```

### Linux / macOS

```bash
source .venv/bin/activate
```

### Windows PowerShell

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the application:

```bash
uvicorn app.main:app --reload --port 8000
```

Runs on:

```text
http://localhost:8000
```

---

## ⚛️ Terminal 3 — Frontend

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

By default, the frontend communicates with the configured backend API. See:

```text
frontend/.env.example
```

Copy it to `frontend/.env` if you need to override `VITE_API_URL`.

---

# 🔐 Environment Configuration

Important backend configuration includes:

```text
MONGO_URI
REDIS_URL
JWT_SECRET
JWT_REFRESH_SECRET
CLIENT_URL
```

## JWT Compatibility

For cross-backend token compatibility, the Express and FastAPI backends must use matching:

```text
JWT_SECRET
JWT_REFRESH_SECRET
```

```text
        EXPRESS
            │
            │ JWT_SECRET
            │ JWT_REFRESH_SECRET
            ▼
    ┌───────────────────┐
    │ SAME SECRET VALUES│
    └───────────────────┘
            ▲
            │ JWT_SECRET
            │ JWT_REFRESH_SECRET
            │
         FASTAPI
```

---

# 🔌 Optional Third-Party Services

These credentials are optional for starting the application. They are only needed when using the related feature.

| Variable | Feature | Required? |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Google Sign-In | Only for Google authentication |
| `GOOGLE_CLIENT_SECRET` | Google Sign-In | Only for Google authentication |
| `GEMINI_API_KEY` | AI-powered features | Only for AI functionality |
| `CLOUDINARY_CLOUD_NAME` | Image/file uploads | Only for Cloudinary uploads |
| `CLOUDINARY_API_KEY` | Image/file uploads | Only for Cloudinary uploads |
| `CLOUDINARY_API_SECRET` | Image/file uploads | Only for Cloudinary uploads |
| `SMTP_HOST` | Email delivery | Only for email functionality |
| `SMTP_USER` | Email delivery | Only for email functionality |
| `SMTP_PASS` | Email delivery | Only for email functionality |

When shared functionality depends on both backends, keep the relevant configuration synchronized in:

```text
express-backend/.env
fastapi-backend/.env
```

or configure the corresponding environment blocks in:

```text
docker-compose.yml
```

---

# 🏗️ Project Structure

```text
LatestVersion/
│
├── express-backend/    # Primary Node.js + Express API (port 5000)
├── fastapi-backend/    # Python + FastAPI backend (port 8000)
├── frontend/           # React 18 + Vite frontend (port 5173 in development)
├── nginx/              # Reverse proxy and request routing
├── openapi/            # Shared OpenAPI 3.1 contract
├── docs/               # Architecture and project documentation
└── docker-compose.yml  # Full-stack service orchestration
```

---

# 🧪 Verification & Testing Status

The current version underwent a codebase verification pass.

| Component | Verification | Status |
|---|---|---|
| **React + Vite** | Fresh dependency installation + production build | ✅ Builds cleanly |
| **Express Backend** | Fresh install + syntax checking + server boot validation | ✅ No syntax/import errors |
| **FastAPI Backend** | Fresh venv + dependency installation + Python compilation + application startup | ✅ Starts cleanly |
| **FastAPI Routers** | All 14 routers loaded during startup | ✅ Registered |
| **Docker Compose** | Service configuration reviewed for consistency | ✅ Reviewed |
| **Dockerfiles** | All three Dockerfiles reviewed | ✅ Reviewed |
| **Nginx** | Proxy configuration reviewed | ✅ Reviewed |
| **Environment Files** | JWT secrets checked for backend compatibility | ✅ In sync |
| **`.gitignore`** | Dependencies, builds, venvs, env files, and caches checked | ✅ Excluded |

---

# 🐛 Bug Fixed During Verification

A real portability issue was found in the uploaded project.

The source contained:

```text
fastapi-backend/.venv
```

This virtual environment had been generated on Windows and contained:

```text
Scripts/
```

rather than the Linux/macOS structure:

```text
bin/
```

A generated virtual environment should not be committed as part of the source code because it is machine and operating-system dependent.

## Fix

The `.venv` directory was removed.

Create a fresh environment on your own machine:

```bash
python3 -m venv .venv
```

Activate it for your operating system and install dependencies:

```bash
pip install -r requirements.txt
```

---

# ⚠️ Honest Verification Limitation

The verification pass confirmed that:

- The frontend builds successfully
- JavaScript files pass syntax validation
- Python files compile successfully
- Both backends load successfully
- FastAPI routers register successfully
- Docker and Nginx configuration was reviewed

However, complete database-dependent flows were not click-tested against a live MongoDB instance in the sandboxed verification environment.

The following should therefore be exercised locally using Docker Compose:

```bash
docker compose up --build
```

Examples include:

- User registration
- Login
- Database persistence
- Project operations
- Comments
- Image/file uploads
- Redis-dependent runtime behavior
- Third-party integrations

This is a limitation of the verification environment, not a claim that these runtime flows are broken.

---

# 🛠️ Troubleshooting

## MongoDB Connection Error

### Error

```text
MongoServerSelectionError
```

### Cause

MongoDB is not running or `MONGO_URI` is incorrect.

### Fix

With Docker Compose:

```bash
docker compose up --build
```

For manual development, start MongoDB first or update:

```text
MONGO_URI
```

---

## Redis Connection Error

### Cause

Redis is not running or `REDIS_URL` is incorrect.

### Fix

Docker Compose starts Redis automatically.

For manual development, start Redis:

```bash
redis-server
```

Or configure the correct remote Redis URL.

---

## CORS Errors

Make sure:

```text
CLIENT_URL
```

matches the frontend URL.

### Manual Development

```text
http://localhost:5173
```

### Docker / Nginx

```text
http://localhost
```

---

## Port Already in Use

Check whether another application is using:

```text
5000  → Express
8000  → FastAPI
5173  → React development server
80    → Nginx
27017 → MongoDB
6379  → Redis
```

Stop the conflicting process or change the relevant configuration.

---

## npm Vulnerability Warnings

Some warnings may originate from transitive dependencies and do not necessarily prevent the application from running.

Inspect them with:

```bash
npm audit
```

To attempt compatible automatic fixes:

```bash
npm audit fix
```

Review dependency changes before using force-based upgrades because they may introduce breaking changes.

---

# 🎯 Full System Workflow

```text
                 ┌──────────────────┐
                 │      USER        │
                 └────────┬─────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │   REACT CLIENT   │
                 └────────┬─────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │      NGINX       │
                 └────────┬─────────┘
                          │
                 ┌────────┴────────┐
                 ▼                 ▼
        ┌─────────────────┐  ┌─────────────────┐
        │    EXPRESS      │  │     FASTAPI     │
        │    PRIMARY      │  │    SECONDARY    │
        └────────┬────────┘  └────────┬────────┘
                 │                    │
                 └─────────┬──────────┘
                           ▼
                 ┌──────────────────┐
                 │ Shared API Logic │
                 │ OpenAPI Contract │
                 └────────┬─────────┘
                          ▼
              ┌───────────┴───────────┐
              ▼                       ▼
      ┌───────────────┐       ┌───────────────┐
      │    MongoDB    │       │     Redis     │
      │ Persistent DB │       │ Cache/Support │
      └───────────────┘       └───────────────┘
```

---

# 📚 Architecture Documentation

For the detailed architecture, API conventions, response envelopes, and broader system design, see:

[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

---

# 💡 What This Project Demonstrates

ProjectHub brings several full-stack engineering concepts into one codebase:

- **Modern Frontend Development** — React 18 + Vite
- **Backend Engineering** — Node.js/Express and Python/FastAPI
- **API Contract Design** — Shared OpenAPI 3.1 specification
- **Multi-Service Architecture** — Multiple coordinated services
- **Containerization** — Docker and Docker Compose
- **Reverse Proxying** — Nginx
- **Data Infrastructure** — MongoDB and Redis
- **Cross-Service Authentication Compatibility** — Shared JWT configuration

---

<div align="center">

## ⭐ ProjectHub

### **Modern Full-Stack Architecture. Multiple Services. One Platform.**

Built with:

**React • Express • FastAPI • MongoDB • Redis • Docker • Nginx**

<br/>

If you find this project interesting, consider giving the repository a star.

</div>
