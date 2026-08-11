# ProjectHub — Implementation Plan

## Overview

ProjectHub is a project-centric social platform where **projects are the primary entities**, not users. It features a dual-backend architecture (Express + FastAPI), a cinematic 3D frontend (React + Three.js/R3F + GSAP + Motion), real-time collaboration via Socket.IO, AI-powered features, and full Docker-based deployment with NGINX failover routing.

This is a **greenfield build** — the workspace currently contains only the specification documents. The project encompasses **22+ application modules**, **2 parity backends**, a **cinematic 3D frontend**, and **full DevOps infrastructure**.

---

## User Review Required

> [!IMPORTANT]
> **This is a massive project.** The full specification describes a product that would take a team of 8-10 engineers several months. To deliver a genuinely working, integrated product rather than a collection of stubs, I propose building in **7 phases**, each delivering a fully working vertical slice. Each phase builds on the previous one.

> [!WARNING]
> **Phase 1 alone** (Foundation + Auth + Projects core) will produce ~150+ files across 3 codebases (frontend, Express backend, FastAPI backend) plus DevOps config. I will begin with Phase 1 and deliver it as a complete, runnable, Docker-launchable unit before proceeding.

---

## Open Questions

> [!IMPORTANT]
> **AI Provider Choice**: The spec allows OpenAI API *or* Gemini API. Which do you prefer? This affects dependency installation and prompt engineering. I'll default to **Gemini API** unless you say otherwise.

> [!IMPORTANT]
> **TailwindCSS Version**: The spec calls for TailwindCSS. Should I use **Tailwind v4** (latest, CSS-first config) or **Tailwind v3** (widely stable, JS config)? I'll default to **v4** unless you specify otherwise.

> [!IMPORTANT]
> **Node Package Manager**: `npm`, `pnpm`, or `yarn`? This affects lockfile strategy. I'll default to **npm** (with committed `package-lock.json`) per the spec's emphasis on lockfile reproducibility.

> [!IMPORTANT]
> **MongoDB Hosting for Local Dev**: The Docker Compose path handles this, but for local dev without Docker, do you have a MongoDB Atlas URI or a local MongoDB install? I'll configure `.env.example` for both paths.

---

## Architecture Overview

```mermaid
graph TD
    Browser["Browser"]
    React["React App<br/>(R3F + GSAP + Motion)"]
    Axios["Axios API Layer"]
    NGINX["NGINX<br/>Reverse Proxy + Failover"]
    Express["Express.js<br/>(Primary Backend)"]
    FastAPI["FastAPI<br/>(Backup Backend)"]
    Mongo["MongoDB<br/>(Shared)"]
    Redis["Redis<br/>(Shared)"]
    SocketIO["Socket.IO<br/>(Express-owned)"]
    PySIO["python-socketio<br/>(FastAPI fallback)"]
    Cloudinary["Cloudinary"]
    AI["AI Provider<br/>(Gemini/OpenAI)"]
    Email["SMTP Email"]
    BullMQ["BullMQ<br/>(Job Queue)"]

    Browser --> React
    React --> Axios
    Axios --> NGINX
    NGINX --> Express
    NGINX --> FastAPI
    Express --> Mongo
    FastAPI --> Mongo
    Express --> Redis
    FastAPI --> Redis
    Express --> SocketIO
    FastAPI --> PySIO
    Express --> Cloudinary
    FastAPI --> Cloudinary
    Express --> AI
    FastAPI --> AI
    Express --> Email
    FastAPI --> Email
    Express --> BullMQ
```

---

## Project Folder Structure

```
ProjectHub/
├── .gitattributes
├── .gitignore
├── .nvmrc
├── docker-compose.yml
├── README.md
├── openapi/
│   └── projecthub-api.yaml          # Single source of truth contract
│
├── nginx/
│   ├── nginx.conf
│   └── Dockerfile
│
├── express-backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   ├── redis.js
│       │   ├── cloudinary.js
│       │   ├── socket.js
│       │   ├── ai.js
│       │   ├── email.js
│       │   └── env.js
│       ├── constants/
│       ├── controllers/
│       ├── middlewares/
│       │   ├── auth.js
│       │   ├── validate.js
│       │   ├── rateLimiter.js
│       │   ├── errorHandler.js
│       │   └── asyncHandler.js
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── sockets/
│       ├── jobs/
│       ├── utils/
│       └── docs/
│
├── fastapi-backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── .python-version
│   ├── pyproject.toml
│   ├── poetry.lock
│   └── app/
│       ├── main.py
│       ├── config/
│       │   ├── database.py
│       │   ├── redis.py
│       │   ├── cloudinary.py
│       │   ├── ai.py
│       │   ├── email.py
│       │   └── settings.py
│       ├── constants/
│       ├── routers/
│       ├── schemas/
│       ├── models/
│       ├── services/
│       ├── dependencies/
│       ├── middleware/
│       ├── sockets/
│       ├── jobs/
│       ├── utils/
│       └── docs/
│
└── frontend/
    ├── Dockerfile
    ├── .dockerignore
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── assets/
        ├── components/
        │   ├── common/          # Primitives: Button, Input, Modal, Toast, etc.
        │   ├── layout/          # MainLayout, AuthLayout, Navigation, Footer
        │   ├── three/           # R3F scenes and 3D components
        │   └── features/        # Feature-specific components per module
        ├── hooks/
        ├── pages/
        ├── routes/
        ├── services/            # API service layer (Axios wrappers)
        ├── stores/              # Zustand stores
        ├── utils/
        └── styles/
```

---

## Proposed Changes — 7 Phases

---

### Phase 1: Foundation, Infrastructure & Auth Module

> **Goal**: A fully running, Docker-launchable system with user registration, login, JWT auth, Google OAuth, email verification, password reset, and the landing page with a cinematic 3D hero scene. Both backends operational and parity-verified.

#### Infrastructure Layer

##### [NEW] Root Configuration Files
- `.gitattributes` — line ending normalization
- `.gitignore` — comprehensive ignore rules
- `.nvmrc` — pins Node 20 LTS
- `docker-compose.yml` — orchestrates Express, FastAPI, MongoDB, Redis, NGINX, frontend
- `README.md` — project overview + developer setup guide

##### [NEW] [openapi/projecthub-api.yaml](file:///d:/Personalized/Manu/ProjectHub/LatestVersion/openapi/projecthub-api.yaml)
- Full OpenAPI 3.1 spec covering all auth endpoints
- Shared response envelope schemas
- Will be extended phase by phase

##### [NEW] NGINX Configuration
- `nginx/nginx.conf` — reverse proxy + health-check failover between Express and FastAPI
- `nginx/Dockerfile` — pinned nginx:1.25-alpine

---

#### Express Backend (Primary)

##### [NEW] Project Setup
- `package.json` with pinned dependencies: express, mongoose, ioredis, jsonwebtoken, bcryptjs, socket.io, cloudinary, zod, helmet, cors, compression, morgan, winston, multer, nodemailer, express-rate-limit, google-auth-library, dotenv
- `Dockerfile` — `node:20.11-slim` base, multi-stage build
- `.env.example` — all env vars with placeholder values

##### [NEW] Core Application
- `src/app.js` — Express app setup (middleware stack: helmet, cors, compression, morgan, rate limiter, JSON parsing, routes, error handler)
- `src/server.js` — HTTP server + Socket.IO attach + graceful shutdown + DB/Redis connect
- `src/config/` — db.js, redis.js, cloudinary.js, socket.js, ai.js, email.js, env.js (centralized env validation via Zod)

##### [NEW] Shared Infrastructure
- `src/middlewares/` — asyncHandler, errorHandler, auth (JWT verification), validate (Zod schema runner), rateLimiter
- `src/utils/` — response helpers (sendSuccess, sendError), token helpers (generateAccessToken, generateRefreshToken, verifyToken), slug generator, sanitizer, pagination builder
- `src/constants/` — roles, permissions, project statuses, notification types, reaction types

##### [NEW] Auth Module (Express)
- **Model**: `models/User.js`, `models/RefreshToken.js`, `models/EmailVerificationToken.js`, `models/PasswordResetToken.js`
- **Validator**: `validators/auth.validator.js` — register, login, forgotPassword, resetPassword, changePassword schemas (Zod)
- **Route**: `routes/auth.routes.js` — all 10 auth endpoints
- **Controller**: `controllers/auth.controller.js` — thin orchestration
- **Service**: `services/auth.service.js` — register, login, logout, refresh, googleAuth, verifyEmail, forgotPassword, resetPassword, changePassword, getMe
- **Socket**: `sockets/index.js` — connection manager (auth-gated)
- **Email Templates**: verification, password reset

##### [NEW] Health Check
- `routes/health.routes.js` — `GET /health` returning `{ status: 'ok', service: 'express', uptime, timestamp }`

---

#### FastAPI Backend (Backup)

##### [NEW] Project Setup
- `pyproject.toml` + `poetry.lock` with pinned deps: fastapi, uvicorn, motor, beanie, pydantic, pyjwt, bcrypt, redis, python-socketio, cloudinary, authlib, fastapi-mail, slowapi, structlog, python-dotenv
- `Dockerfile` — `python:3.12-slim` base
- `.python-version` — 3.12
- `.env.example`

##### [NEW] Core Application
- `app/main.py` — FastAPI app with CORS, rate limiting, exception handlers, router includes, lifespan (DB + Redis connect/disconnect)
- `app/config/` — settings.py (Pydantic BaseSettings), database.py (Motor/Beanie init), redis.py, cloudinary.py, ai.py, email.py

##### [NEW] Shared Infrastructure (FastAPI parity)
- `app/middleware/` — CORS, rate limiter, error handler
- `app/dependencies/` — auth dependency (JWT verification), pagination dependency
- `app/utils/` — response helpers, token helpers, slug generator, sanitizer
- `app/constants/` — identical to Express constants

##### [NEW] Auth Module (FastAPI)
- **Model**: `app/models/` — user.py, refresh_token.py, email_verification_token.py, password_reset_token.py (Beanie Documents)
- **Schema**: `app/schemas/auth.py` — Pydantic v2 request/response models (mirrors Zod schemas)
- **Router**: `app/routers/auth.py` — all 10 auth endpoints
- **Service**: `app/services/auth.py` — identical business logic to Express
- **Socket**: `app/sockets/` — python-socketio connection manager

##### [NEW] Health Check
- `GET /health` — identical response structure to Express

---

#### Frontend (React + Vite + TailwindCSS + R3F + GSAP + Motion)

##### [NEW] Project Setup
- Vite + React project initialized
- `package.json` with pinned deps: react, react-dom, react-router-dom, @react-three/fiber, @react-three/drei, three, gsap, motion, axios, zustand, react-hook-form, zod, @hookform/resolvers, socket.io-client
- TailwindCSS v4 configuration
- `vite.config.js` with code splitting, alias paths
- `Dockerfile` — multi-stage build (build + nginx serve)

##### [NEW] Design System & Common Components
- `src/styles/` — Tailwind config with ProjectHub's semantic color system (Idea, Planning, Building, Testing, Review, Deployment, Iteration, Completed, Blocked, Experimental, Archived)
- `src/components/common/` — Button, Input, TextArea, Select, Modal, Toast, SkeletonLoader, Spinner, EmptyState, ErrorState, Badge, Avatar, Tooltip
- Google Fonts: custom technical typography (e.g., Space Grotesk for headings, Inter for body)

##### [NEW] Layout & Routing
- `src/components/layout/` — MainLayout, AuthLayout, Navigation, Footer
- `src/routes/` — centralized route config with ProtectedRoute, GuestRoute, lazy loading
- `src/App.jsx` — router provider, global providers (Auth, Socket, Toast, Motion)

##### [NEW] State Management
- `src/stores/` — authStore (Zustand), socketStore, notificationStore, themeStore
- `src/services/` — authService (Axios wrapper for all auth endpoints), apiClient (Axios instance with interceptors: token attach, refresh, retry, error handling)

##### [NEW] Auth Pages
- `src/pages/` — LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage
- React Hook Form + Zod validation
- All states: loading, error, success, validation errors
- Motion page transitions

##### [NEW] Landing Page with Cinematic 3D Hero
- `src/pages/LandingPage.jsx` — the first impression page
- `src/components/three/ProjectGrowthScene.jsx` — R3F scene: an organic, tree-like 3D visualization where branches represent project milestones growing outward, reacting to scroll position. Uses instanced meshes, capped pixel ratio, Suspense fallback. Degrades to a CSS-animated 2D representation for `prefers-reduced-motion` and low-end devices.
- `src/components/features/landing/` — HeroSection (GSAP scroll-linked), FeaturesSection (GSAP reveal on scroll), HowItWorksSection (GSAP pinned sequence), CallToAction
- Motion: page transitions, component entrance animations

---

### Phase 2: Projects, Timeline Updates & Milestones

> **Goal**: Full project CRUD, timeline updates, milestone management, slug-based routing, cover image uploads, project lifecycle states, and the 3D project detail page.

- **Express**: Project model, ProjectUpdate model, Milestone model, all CRUD services/controllers/routes/validators
- **FastAPI**: Parity models/routers/services/schemas
- **Frontend**: CreateProjectPage, ProjectDetailPage (with 3D milestone growth visualization), ProjectListPage, EditProjectPage, UpdateFeedPage
- **3D**: Interactive milestone timeline (R3F orbitable scene)
- **Cloudinary**: Cover image and media uploads via Multer
- **Socket**: `project:update`, `project:milestone` events

---

### Phase 3: Social Layer — Follows, Bookmarks, Comments, Reactions, Notifications

> **Goal**: All social interactions, real-time notifications via Socket.IO, notification center UI.

- **Express + FastAPI**: Follow, Bookmark, Comment, Reaction, Notification models + full CRUD
- **Socket**: Real-time notification push for all social events
- **Redis**: Notification queue, follower count caching
- **Frontend**: NotificationCenter, CommentThread, ReactionPicker, FollowButton, BookmarkButton
- **Motion**: Notification toast animations, comment thread expand/collapse

---

### Phase 4: User Profiles, Collaboration & Search

> **Goal**: Professional user profiles (portfolio view), collaboration invite/request flow, global search with filters.

- **Express + FastAPI**: User profile endpoints, Collaboration model + workflow, Search service (MongoDB text indexes)
- **Frontend**: ProfilePage (portfolio layout with project showcase), CollaborationPanel, GlobalSearchPage, CommandCenter (Ctrl+K palette)
- **3D**: User contribution heatmap visualization
- **Redis**: Search suggestion caching

---

### Phase 5: AI Features, Analytics & Recommendation Engine

> **Goal**: AI project summary, mentor, tag generation, architecture analysis, code review. Analytics dashboard. Personalized feed.

- **Express + FastAPI**: AI service layer (Gemini/OpenAI), AIInsight model, AnalyticsSnapshot model, RecommendationEngine service
- **Background Jobs**: BullMQ for AI processing, analytics aggregation
- **Frontend**: AI MentorPanel, AnalyticsDashboard, PersonalizedFeed
- **3D**: Analytics data visualization (3D charts)

---

### Phase 6: GitHub Integration, Roadmap, Collaboration Workspace, Project Replay

> **Goal**: GitHub webhook sync, Kanban/Gantt roadmap builder, real-time collaboration workspace, interactive project replay.

- **Express + FastAPI**: GitHub integration service (webhooks, API sync), Roadmap model (tasks, dependencies), Workspace messaging
- **Socket**: Real-time roadmap sync, presence indicators, workspace messaging
- **Frontend**: RoadmapBuilder (Kanban + Gantt views), CollaborationWorkspace, ProjectReplayPlayer
- **3D/GSAP**: Project Replay with GSAP-driven timeline playback

---

### Phase 7: Advanced Features, Admin, Deployment & Polish

> **Goal**: Recruiter dashboard, reputation system, startup dashboard, system design viewer, version history, offline sync, admin panel, and final deployment hardening.

- Full admin panel (user/project/report management)
- Recruiter Intelligence Dashboard (read-only analytics view)
- Developer Reputation & Skill Verification engine
- Startup Dashboard (investor updates, feature voting)
- System Design Viewer (interactive diagram canvas)
- Version History service (shared, reusable)
- Offline sync (IndexedDB + reconnect strategy)
- Background job dashboard
- Final Docker + NGINX hardening
- Full documentation suite
- Cross-machine verification

---

## Verification Plan

### Automated Tests
- Express: `npm test` — service-layer unit tests with mocked dependencies
- FastAPI: `pytest` — service-layer unit tests with mocked dependencies
- Contract parity: Script that hits identical endpoints on both backends and diffs response envelopes
- Frontend: `npm run build` — ensures zero compilation errors

### Manual Verification
- `docker compose up` from a clean checkout — verify all services boot
- Complete auth flow: register → verify email → login → refresh → logout (on both backends)
- Frontend rendering: landing page 3D scene loads, all auth pages functional
- Responsive: test at 320px, 768px, 1024px, 1440px widths
- `prefers-reduced-motion`: verify 3D degrades gracefully
- Health checks: `GET /health` on both backends returns 200

### Cross-Machine Compatibility
- Delete `node_modules` + `.venv`, reinstall from lockfiles, verify boot
- Verify no hardcoded absolute paths in any file
- Verify `.nvmrc` and `.python-version` match Dockerfile base image versions
