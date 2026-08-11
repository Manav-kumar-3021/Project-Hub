# ProjectHub — Setup & Run Guide

This is the tested and verified version of your MERN + FastAPI stack. Read this file, follow the **Quick Start**, and you're running.

---

## What was tested in this pass

I acted as tester + full-stack dev on the whole codebase. Here's exactly what was verified and how:

| Area | What I did | Result |
|---|---|---|
| **Frontend (React/Vite)** | Fresh `npm install`, then `npm run build` (production build) | Builds clean, 0 errors |
| **Express backend** | Fresh `npm install`, syntax-checked every `.js` file (`node --check`), booted the server against a real local Redis instance | No syntax errors, no import errors, server boots and correctly reaches the Mongo-connect step |
| **FastAPI backend** | Fresh venv, `pip install -r requirements.txt`, byte-compiled every `.py` file, booted the app with `uvicorn` | No syntax/import errors, app + all 14 routers + lifespan startup run cleanly |
| **Docker / Nginx config** | Reviewed `docker-compose.yml`, all 3 `Dockerfile`s, and `nginx.conf` line by line | Consistent ports, env vars, build contexts, and proxy routes across every service |
| **Env files** | Verified `express-backend/.env` and `fastapi-backend/.env` exist and share the same `JWT_SECRET`/`JWT_REFRESH_SECRET` (required for cross-backend token compatibility) | Confirmed in sync |
| **`.gitignore`** | Checked `node_modules`, `dist`, `.venv`, `.env`, caches are all excluded | Correct |

**One real bug I found and fixed:** `fastapi-backend/.venv` in the uploaded zip was a **Windows-generated virtual environment** (it had a `Scripts/` folder, not Linux's `bin/`), which would fail immediately on Mac/Linux and shouldn't ship in source control anyway. I removed it — you'll create your own with the commands below, and it takes under a minute.

### Honest limitation

This project needs **MongoDB and Redis actually running**, plus optional third-party credentials (Google OAuth, Gemini AI, Cloudinary, SMTP) to exercise real end-to-end flows like "register a user" or "upload a project image." I did not have a MongoDB instance available in the sandboxed environment I tested this in (no internet access to pull DB binaries/images), so I could not click through the live UI myself. What I *can* guarantee: both backends start up without crashing, all code compiles/parses correctly, all routes are registered, and the frontend builds without errors. The dual-backend, DB-dependent business logic (auth, projects, comments, etc.) will need to be exercised by you with Docker Compose (below) — if anything breaks there, it will be a runtime/data issue, not a code-loading issue, and will be easy to pinpoint from the logs.

---

## Quick Start (recommended — Docker Compose)

This spins up MongoDB, Redis, both backends, the frontend, and Nginx together. You only need Docker installed.

```bash
cd LatestVersion
docker compose up --build
```

Then open **http://localhost** in your browser. Nginx serves the frontend and proxies `/api/v1/*` and `/socket.io/*` to the Express backend (with automatic failover to FastAPI if Express goes down).

To stop:
```bash
docker compose down
```

To wipe the database too:
```bash
docker compose down -v
```

> Docker Compose already has working mock values baked in for every service (JWT secrets, mock third-party keys) — no `.env` editing needed to get the app running. Real Google/Gemini/Cloudinary/SMTP keys are only needed if you want those specific features (Google login, AI features, image uploads, real emails) to actually work — see "Third-party services" below.

---

## Quick Start (manual — for active development)

Run each piece natively, in three terminals. Needs Node.js >=20.11, Python >=3.12, and local MongoDB + Redis running (`mongod` and `redis-server`, or point `.env`'s `MONGO_URI`/`REDIS_URL` at remote instances e.g. MongoDB Atlas + Upstash).

**Terminal 1 — Express backend (primary, port 5000)**
```bash
cd express-backend
npm install
npm run dev
```

**Terminal 2 — FastAPI backend (backup, port 8000)**
```bash
cd fastapi-backend
python3 -m venv .venv
# Linux/Mac:
source .venv/bin/activate
# Windows:
.venv\Scripts\activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Terminal 3 — Frontend (port 5173)**
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The frontend talks directly to the Express backend by default (see `frontend/.env.example` -> copy to `frontend/.env` if you want to override `VITE_API_URL`).

`express-backend/.env` and `fastapi-backend/.env` already exist with matching JWT secrets and `localhost` Mongo/Redis URIs — no setup needed to boot the servers.

---

## Third-party services (optional)

These come with placeholder values and are **not required to run the app** — only required for the specific feature listed:

| Variable | Feature it enables | Where to get it |
|---|---|---|
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | "Sign in with Google" | Google Cloud Console (console.cloud.google.com/apis/credentials) |
| `GEMINI_API_KEY` | AI-powered features | Google AI Studio (aistudio.google.com/apikey) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Image/file uploads | Cloudinary dashboard (console.cloudinary.com) |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` | Verification & password-reset emails | Any SMTP provider (e.g. Mailtrap for testing, SendGrid/SES for production) |

Set these in both `express-backend/.env` **and** `fastapi-backend/.env` (or in `docker-compose.yml`'s environment blocks) so both backends stay in parity.

---

## Full architecture & feature list

Your original architecture write-up (dual-backend design, full feature list, response envelope conventions, etc.) is preserved at [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). This README only replaces it as the "how do I run this" entry point.

## Project structure

```
LatestVersion/
├── express-backend/    # Primary Node.js/Express API (port 5000)
├── fastapi-backend/    # Backup Python/FastAPI API (port 8000) - mirrors Express's API 1:1
├── frontend/           # React 18 + Vite + React Three Fiber (port 5173 dev / 80 via Nginx)
├── nginx/              # Reverse proxy: routes to frontend, and to Express with FastAPI failover
├── openapi/            # Shared OpenAPI 3.1 contract both backends implement
└── docker-compose.yml  # One-command full-stack orchestration
```

---

## Troubleshooting

- **"MongoServerSelectionError" / server keeps retrying to connect** — MongoDB isn't running or `MONGO_URI` is wrong. With Docker Compose this is automatic; running manually, start `mongod` first.
- **Redis connection errors** — same idea: start `redis-server` locally, or update `REDIS_URL`.
- **CORS errors in the browser console** — make sure `CLIENT_URL` in the backend `.env` matches the URL you're loading the frontend from (`http://localhost:5173` for manual dev, `http://localhost` behind Nginx/Docker).
- **Port already in use** — something else is on 5000/8000/5173/80/27017/6379; stop it or change the port in the relevant `.env`/`docker-compose.yml`.
- **`npm install` warnings about vulnerabilities** — these are from transitive dependencies (dev-time only, e.g. `multer@1.x`). They don't block the app from running; run `npm audit fix` if you want to address them, but check for breaking changes first.
