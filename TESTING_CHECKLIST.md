# CampusX — Pre-Presentation Manual Testing Checklist

Run through this checklist before your Design Thinking & Innovation review or deployment demo.

## 1. Environment & Startup
- [ ] Backend starts cleanly (`npm --prefix backend run dev`) and `/api/health` returns `status: "ok"` and `database: "connected"`.
- [ ] Frontend starts cleanly (`npm --prefix frontend run dev`) with zero console errors.
- [ ] Database seed (`npm run seed`) completes without errors.

## 2. Public & Theme
- [ ] Landing page renders hero `"Discover Beyond Classrooms."`, `"Get Started"`, and `"Explore Features"`.
- [ ] Dark theme loads by default; Light/Dark toggle switches cleanly and persists across refresh.
- [ ] Interactive Engine Preview updates scores when interests/career goal change.

## 3. Authentication & Onboarding
- [ ] Student registration validates password rules (8+ chars, letter + number) and redirects to `/onboarding`.
- [ ] 3-step onboarding saves all fields (including 17 interest categories) and redirects to `/app/dashboard`.
- [ ] Demo Student (`aanya@campusx.demo`) and Demo Organizer (`organizer@campusx.demo`) login buttons work.
- [ ] Unauthenticated access to `/app/dashboard` redirects to `/login`.
- [ ] Student cannot open `/app/organizer` or `/app/admin`.

## 4. Core Student Workflows
- [ ] Dashboard displays real DB stats, recommendations, upcoming events, saved items, and notifications.
- [ ] Explore search, category/skill/date/mode filters, sort, and Clear Filters work.
- [ ] Opportunity Detail shows 6-factor score breakdown summing to 100% weights.
- [ ] Registering updates seat count, prevents duplicate registration, and creates a confirmation notification.
- [ ] Cancelling registration releases the seat.
- [ ] Hidden Talent Discovery completes 8 questions, renders radar chart, saves to DB, and allows 1-click "Add to profile".
- [ ] Connections directory hides private emails, shows shared interests, and supports Send / Accept / Reject / Cancel / Remove.
- [ ] Collaboration Hub creates a project, submits role application, prevents duplicates, and updates open slots when accepted.
- [ ] Nearby Explorer requests geolocation only on button click, calculates real Haversine distance, provides OpenStreetMap links, and falls back to city filtering if denied.
- [ ] Experience Portfolio distinguishes `Organizer-verified` vs `Self-reported`, supports Add/Edit/Delete on self-reported items, and opens clean print layout (`Print / Save PDF`).

## 5. Organizer & Admin Consoles
- [ ] Organizer creates an opportunity (enters `pending` moderation status) and sees real DB analytics.
- [ ] Organizer opens Participants modal, marks a student `Attended`, and exports CSV.
- [ ] Student Portfolio reflects the newly verified attendance record.
- [ ] Admin logs in, approves pending opportunity, verifies/unverifies organizer, and resolves a report.
- [ ] Approved opportunity immediately appears in Student Explore feed.

## 6. Automated Tests & Production Build
- [ ] `npm run test:backend` passes all unit and Supertest API tests.
- [ ] `npm run test:frontend` passes all Vitest + RTL tests.
- [ ] `npm run build` succeeds for both `backend` and `frontend`.
