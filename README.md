# CampusX — Discover Beyond Classrooms

**A centralized, full-stack student opportunity discovery, collaboration, and portfolio platform built for Design Thinking & Innovation at Sri Eshwar College of Engineering, Coimbatore.**

---

## 1. Project Overview

CampusX helps college students move beyond routine classroom schedules by matching them with relevant workshops, hackathons, competitions, clubs, volunteering drives, research opportunities, and peer project teams. Rather than broadcasting generic event lists, CampusX uses a transparent, six-factor rule-based recommendation engine and connects discovery directly to team formation and a verifiable extracurricular portfolio.

## 2. Problem Statement

College students frequently miss career-shaping workshops, competitions, clubs, and interdisciplinary projects because:
- Announcements are scattered across notice boards, posters, and noisy WhatsApp groups.
- Generic event listings look identical to every student regardless of interests, skills, or goals.
- Students with untapped interests lack a structured way to discover new domains or find teammates outside their immediate classroom circle.

## 3. Target Users

1. **Students** — Discover matched opportunities, explore new interests, connect with peers, form project teams, and maintain an Experience Portfolio.
2. **Organizers (Clubs, Cells & Faculty Coordinators)** — Publish opportunities, manage registrations and seat limits, export participant rosters, verify attendance, and view real registration analytics.
3. **Platform Administrators** — Moderate newly submitted opportunities, verify organizer accounts, review user reports, and manage account safety.

## 4. Proposed Solution

A student enters their academic details, skills, interests (across 17 categories), career goal, preferred opportunity types, availability, and experience level during onboarding. CampusX scores approved opportunities from `0` to `100`, explains every factor transparently, enables 1-click registration, supports opt-in nearby exploration, provides an 8-question exploratory Hidden Talent Discovery guide, enables interest-based student connections and project collaboration, and automatically records organizer-verified attendance in the student's Experience Portfolio.

## 5. Features

- **Public Landing Page** — Problem-to-solution overview, feature showcase, live rule-based scoring preview, FAQ, and dark/light theme toggle.
- **JWT Authentication & Role-Based Access** — Student and Organizer registration/login with bcrypt password hashing, protected routes, and environment-seeded Administrator moderation.
- **3-Step Student Onboarding & Editable Profile** — Captures skills, 17 interest categories, career goal, preferred categories, available days, and experience level.
- **Smart Opportunity Discovery Engine** — Deterministic 6-factor weighted scoring (`30%` interest, `25%` skill, `20%` career goal, `10%` category, `10%` availability, `5%` experience) with line-by-line explanations.
- **Explore & Registration System** — Search, multi-filter, sort, save, `.ics` calendar export, duplicate/deadline/seat-capacity enforcement, and listing reporting.
- **Hidden Talent Discovery** — 8-question exploratory self-discovery questionnaire across 6 clusters (`Creative`, `Analytical`, `Technical`, `Social`, `Leadership`, `Impact`) with SVG radar chart and 1-click profile interest additions.
- **Interest-Based Student Connections** — Search/filter real student accounts by department, interest, or skill (private emails hidden), send/accept/reject/cancel/remove connections.
- **Collaboration Hub** — Post projects, define open roles, apply with motivation messages, accept/reject/waitlist applicants, update recruitment status, and manage team members.
- **Nearby Opportunity Explorer** — Opt-in browser geolocation with real Haversine distance calculation, OpenStreetMap external links, and city/address fallback when location is denied.
- **Smart Notifications** — In-app alerts for matches, registration confirmations, upcoming reminders, approaching deadlines, connections, projects, and moderation updates.
- **Experience Portfolio** — Distinguishes `organizer-verified` participation (auto-synced when marked attended) from `self-reported` achievements, with print-to-PDF layout.
- **Organizer Console & Admin Moderation** — Real MongoDB analytics, attendance marking, CSV export, organizer verification, listing approval queue, and report handling.

## 6. Technology Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, React Router, Lucide React, Zod
- **Backend:** Node.js, Express.js, TypeScript, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS, `express-rate-limit`
- **Database:** MongoDB Atlas (with `mongodb-memory-server` available for local development/testing when `USE_MEMORY_DB=true`)
- **Testing:** Vitest, React Testing Library, Supertest, Playwright
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## 7. System Architecture

- **Frontend SPA (`frontend/`)** communicates with the **REST API (`backend/`)** over JSON/HTTPS using Bearer JWT tokens.
- **Express Middleware** enforces Helmet headers, CORS origin rules, auth rate limiting, JWT verification, role authorization (`student`, `organizer`, `admin`), and Zod payload validation.
- **Mongoose ODM** persists 12 normalized collections in MongoDB with compound unique indexes to prevent duplicate registrations, connections, and project applications.

## 8. Database Architecture (12 Mongoose Models)

1. `User` — Authentication credentials (`passwordHash`), `role`, `isSuspended`
2. `StudentProfile` — Academic metadata, `skills`, `interests`, `careerGoal`, `availableDays`, `savedOpportunities`
3. `OrganizerProfile` — Organization details, `verified` status
4. `Opportunity` — Event details, `mode`, `coordinates`, `totalSeats`, `registeredCount`, `approvalStatus`
5. `Registration` — Compound unique `(opportunityId, studentId)` + `status` (`registered`, `confirmed`, `attended`, `cancelled`, `removed`)
6. `Connection` — Compound unique `(requesterId, recipientId)` + `status`
7. `Project` — Problem statement, `roles[]`, `members[]`, `recruitmentStatus`
8. `ProjectApplication` — Compound unique `(projectId, applicantId, roleName)` + `status`
9. `Notification` — In-app notifications with `dedupeKey` for idempotent reminders
10. `Achievement` — Portfolio records distinguishing `self-reported` vs `organizer-verified`
11. `TalentAssessment` — Saved 8-question exploratory results
12. `Report` — Moderation reports for opportunities, projects, or users

## 9. Recommendation Algorithm

Rule-based weighted scoring (`0`–`100`):

$$\text{Score} = \text{round}\big(30 \cdot S_{\text{interest}} + 25 \cdot S_{\text{skill}} + 20 \cdot S_{\text{goal}} + 10 \cdot S_{\text{category}} + 10 \cdot S_{\text{availability}} + 5 \cdot S_{\text{experience}}\big)$$

See [PROJECT_REVIEW_GUIDE.md](./PROJECT_REVIEW_GUIDE.md) for the complete mathematical breakdown and worked example.

## 10. Installation & Local Development

### Prerequisites
- Node.js `>= 20`
- npm `>= 10`
- MongoDB Atlas connection string (or leave `USE_MEMORY_DB=true` in `backend/.env` for local in-memory MongoDB during development)

### Setup
```bash
# 1. Install root, backend, and frontend dependencies
npm install
npm --prefix backend install
npm --prefix frontend install

# 2. Configure environment variables
cp .env.example backend/.env
# Edit backend/.env with your MONGODB_URI (or keep USE_MEMORY_DB=true for local dev)

# 3. Seed demonstration data (creates admin, demo student, demo organizer, sample opportunities & projects)
npm run seed

# 4. Run backend (port 5000) and frontend (port 5173) concurrently
npm run dev
```

## 11. Environment Variables

See [`.env.example`](./.env.example):
- **Backend (`backend/.env`):** `PORT`, `NODE_ENV`, `MONGODB_URI`, `USE_MEMORY_DB`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- **Frontend (`frontend/.env`):** `VITE_API_URL` (e.g., `http://localhost:5000/api` locally or your Render API URL in production)

## 12. Demo Credentials

> **Note:** All pre-seeded users, opportunities, and projects are clearly labelled demonstration data.

| Role | Email | Password | Notes |
|---|---|---|---|
| **Student (Demo)** | `aanya@campusx.demo` | `demo1234` | Pre-onboarded student account |
| **Organizer (Demo)** | `organizer@campusx.demo` | `organizer123` | Verified demo organizer |
| **Administrator** | Configured via `ADMIN_EMAIL` | Configured via `ADMIN_PASSWORD` | Seeded from environment variables |

## 13. Testing Instructions

```bash
# Backend unit tests + Supertest API integration tests
npm run test:backend

# Frontend Vitest + React Testing Library component tests
npm run test:frontend

# End-to-end Playwright tests (starts dev servers automatically if not running)
npm run test:e2e
```

## 14. Deployment Instructions

### MongoDB Atlas
1. Create a free M0 cluster in MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render, or Render's outbound IPs).
3. Copy the connection string into `MONGODB_URI`.

### Backend (Render)
1. Connect this repository to Render (or use `render.yaml`).
2. Set **Root Directory** to `backend`, **Build Command** to `npm install && npm run build`, and **Start Command** to `npm start`.
3. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN` (your Vercel URL), `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
4. Health check path: `/api/health`.
5. Run `npm run seed` once against the production `MONGODB_URI` if you want initial sample listings and the admin account created.

### Frontend (Vercel)
1. Import the repository into Vercel with **Root Directory** set to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add environment variable `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
4. `frontend/vercel.json` is pre-configured for SPA routing fallback.

## 15. Project Structure

```text
campusx-fullstack/
├── backend/
│   ├── src/
│   │   ├── config/         # env & MongoDB connection
│   │   ├── constants/      # 17 interest categories, skills, goals, campus coordinates
│   │   ├── middleware/     # JWT auth, role authorization, Zod validation, error handler
│   │   ├── models/         # 12 Mongoose schemas
│   │   ├── routes/         # Express REST endpoints
│   │   ├── scripts/        # CLI seed runner
│   │   ├── seed/           # Demo & admin seed logic
│   │   ├── services/       # Recommendation engine, talent quiz, geo, notifications
│   │   └── __tests__/      # Vitest + Supertest suites
├── frontend/
│   ├── src/
│   │   ├── components/     # AppShell, OpportunityCard, SVG charts, UI primitives
│   │   ├── context/        # AuthContext, ThemeContext, ToastContext
│   │   ├── lib/            # API client & Zod form schemas
│   │   ├── pages/          # Landing, Auth, Onboarding, Student, Organizer & Admin pages
│   │   └── __tests__/      # Vitest + React Testing Library tests
├── e2e/                    # Playwright end-to-end tests
├── PROJECT_REVIEW_GUIDE.md
├── REVIEW_QUESTIONS_AND_ANSWERS.md
├── DEMO_PRESENTATION_SCRIPT.md
├── TESTING_CHECKLIST.md
└── render.yaml
```

## 16. Known Limitations

- Recommendation scoring is rule-based in this MVP rather than trained on historical click/attendance ML datasets.
- Nearby distance calculation requires browser geolocation permission and organizer-submitted coordinates; listings without coordinates display their text address only.
- Notifications are in-app (database-backed) rather than browser Web Push or email/SMS alerts.
- Pre-seeded listings are sample data for demonstration until campus clubs onboard real events.

## 17. Future Enhancements

- Hybrid ML / collaborative filtering once real student participation data scales.
- Institutional SSO (`@sece.ac.in` Google Workspace / OAuth) verification.
- Web Push & email/calendar reminders.
- Multi-campus federation across partner colleges.

## 18. Contributors

- **Member 1:** `[Name — Roll No — Role]`
- **Member 2:** `[Name — Roll No — Role]`
- **Member 3:** `[Name — Roll No — Role]`
- **Faculty Mentor:** `[Name — Designation — Department, Sri Eshwar College of Engineering]`
