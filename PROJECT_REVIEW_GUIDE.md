# CampusX — Design Thinking & Innovation Project Review Guide

**Project Title:** CampusX — Discover Beyond Classrooms  
**Institution:** Sri Eshwar College of Engineering, Coimbatore, Tamil Nadu, India  
**Course / Category:** Design Thinking & Innovation (Review II & Prototype Demonstration)

---

## 1. Problem Identification

### What exact problem are we solving?
College students miss valuable workshops, competitions, hackathons, clubs, volunteering drives, and interdisciplinary project teams because opportunity information is scattered across notice boards, posters, and high-volume WhatsApp groups without personalization.

### Who experiences it?
1. **First-year and second-year students** who are still building their campus network and do not know which clubs or events fit their skills.
2. **Upper-year students** looking for teammates outside their own department for hackathons, final-year builds, or research.
3. **Student club leads and faculty organizers** whose events receive low or mismatched turnout because announcements get buried in general chats.

### Why does it matter?
College years are the primary window for experiential learning. When opportunities go unnoticed, students graduate with classroom grades alone — missing teamwork, leadership, applied technical practice, and community engagement.

### What happens without a solution?
- Students stay on an "autopilot" routine between home/hostel and classroom.
- Talents outside a student's core branch (such as design, photography, sustainability, or public speaking) remain unexplored.
- Organizers repeatedly reach the same small circle of already-active students.

---

## 2. Empathy Stage

### Target Users & Pain Points
- **Student Persona:** Wants relevant, beginner-friendly or skill-matched opportunities without reading dozens of unrelated messages every day.
- **Organizer Persona:** Wants to reach genuinely interested students, track seat capacities, mark attendance cleanly, and understand participation trends.

### What Needs to Be Validated Through Interviews
Before claiming user evidence in a formal review, teams must validate:
1. How many campus/community events students heard about *after* the deadline passed.
2. Whether students avoid attending events because they lack teammates or feel underqualified.
3. How organizers currently track registrations and verify attendance.

### Suggested Interview Questions (for Genuine Field Evidence)
1. *"Walk me through the last time you heard about a workshop or competition too late. Where was it posted?"*
2. *"How do you currently decide whether an event is worth your free time?"*
3. *"Have you ever wanted to join a hackathon or project but couldn't find teammates with complementary skills? What happened?"*
4. *"For organizers: How do you promote your club events today, and what is hardest about managing registrations and attendance?"*

### Suggested Survey Questions
1. *Where do you most often hear about campus events? (WhatsApp / Posters / Friends / Instagram / Faculty)*
2. *How often do you miss an opportunity because you saw the notice too late? (Never / Sometimes / Often)*
3. *Would a personalized feed that explains why an event fits your interests and schedule help you participate more? (Yes / Maybe / No)*

### How to Record Genuine User Evidence
- Log participant initials/branch/year (with consent), date of interview, exact quote, and observed pain point in a spreadsheet or field-notes table.
- **Never fabricate survey percentages or interview quotes.** Clearly separate sample demonstration data from real field observations.

---

## 3. Ideation Stage

### How CampusX Was Conceived
CampusX combines two ideas: **personalized opportunity matching** (so students do not have to hunt through noise) and **actionable follow-through** (team formation, nearby exploration, and verified portfolio records).

### Pain-Point to Feature Mapping
| Pain Point | CampusX Feature |
|---|---|
| Events and workshops slip by unnoticed | **Smart Opportunity Feed** + **Smart Notifications** |
| Untapped interests stay hidden | **Hidden Talent Discovery** (exploratory quiz) + **Experience Portfolio** |
| Hard to meet peers outside one's branch | **Interest-Based Connections** + **Collaboration Hub** |
| Free hours go unused locally | **Nearby Opportunity Explorer** (with real addresses & OpenStreetMap links) |

### What Makes CampusX Different from Conventional Event-Listing Websites?
Conventional event boards show the **exact same chronological list** to every student. CampusX scores every approved opportunity individually for each student using six transparent criteria, explains the score line-by-line, and carries the student from discovery $\rightarrow$ registration $\rightarrow$ team collaboration $\rightarrow$ organizer-verified portfolio record.

---

## 4. Solution Explanation

### In Simple Language
A student creates a profile once (skills, interests, career goal, preferred categories, available days, and experience level). CampusX scores approved campus and local opportunities from `0` to `100`, explains why each match fits, lets the student register or team up with peers, and records verified attendance in a printable Experience Portfolio.

### Student Journey
1. Register & complete 3-step onboarding (`/onboarding`).
2. Review top personalized matches on the Dashboard (`/app/dashboard`) and filter in Explore (`/app/explore`).
3. Inspect the 6-factor score breakdown on an opportunity detail page and register.
4. Optionally take the 8-question Hidden Talent Discovery guide (`/app/talent`).
5. Connect with peers (`/app/connections`), join or post a project (`/app/collaboration`), and view/print their Experience Portfolio (`/app/portfolio`).

### Organizer Journey
1. Register as an Organizer and log into `/app/organizer`.
2. Create an opportunity (submitted to the admin moderation queue).
3. Once approved by an Administrator, monitor registrations, confirm participants, export CSV rosters, and mark attendance (`Attended` automatically writes an `organizer-verified` entry into the student's portfolio).

---

## 5. Recommendation Algorithm

CampusX uses a **deterministic, rule-based six-factor weighted scoring model** (not an external LLM or black-box ML model):

| Factor | Weight | How It Is Computed |
|---|---:|---|
| **Interest similarity** | 30% | Compares student's selected interests against opportunity topic tags |
| **Skill relevance** | 25% | Compares student's skills against required skills (with beginner-friendly credit if no skills match on a Beginner listing) |
| **Career-goal relevance** | 20% | Checks if the student's career goal matches the opportunity's target goals |
| **Category preference** | 10% | Checks if the opportunity type is in the student's preferred categories |
| **Availability** | 10% | `1.0` for Online events; `1.0` if the event's weekday matches the student's available days |
| **Experience suitability** | 5% | Compatibility matrix between student experience level (`Beginner`/`Intermediate`/`Advanced`) and event level |
| **Total** | **100%** | Final rounded score between `0` and `100` |

### Mathematical Formula
$$\text{Score} = \text{round}\big(30 \cdot S_{\text{interest}} + 25 \cdot S_{\text{skill}} + 20 \cdot S_{\text{goal}} + 10 \cdot S_{\text{category}} + 10 \cdot S_{\text{availability}} + 5 \cdot S_{\text{experience}}\big)$$

### Worked Example
Suppose **Aanya** (`Beginner`) has:
- Interests: `['AI and Machine Learning', 'Design']`
- Skills: `['Python', 'Figma']`
- Career Goal: `'Technology and Innovation'`
- Preferred Categories: `['Workshop', 'Hackathon']`
- Available Days: `['Sat', 'Sun']`

And the opportunity **"Intro to Machine Learning with Python"** (`Workshop`, `Beginner`, `Saturday`, `On-Campus`) has:
- Tags: `['AI and Machine Learning', 'Programming']` (1 of 2 matched $\rightarrow S_{\text{interest}} = 0.5$)
- Required Skills: `['Python']` (1 of 1 matched $\rightarrow S_{\text{skill}} = 1.0$)
- Relevant Goals: `['Technology and Innovation']` (matched $\rightarrow S_{\text{goal}} = 1.0$)
- Category: `'Workshop'` (preferred $\rightarrow S_{\text{category}} = 1.0$)
- Day: `'Sat'` (available $\rightarrow S_{\text{availability}} = 1.0$)
- Experience: Beginner for Beginner ($\rightarrow S_{\text{experience}} = 1.0$)

$$\text{Score} = (30 \times 0.5) + (25 \times 1.0) + (20 \times 1.0) + (10 \times 1.0) + (10 \times 1.0) + (5 \times 1.0) = 15 + 25 + 20 + 10 + 10 + 5 = \mathbf{85\%}$$

### Why Rule-Based First, ML Later?
1. **Cold-start resilience:** Works immediately on Day 1 without needing thousands of historical clicks.
2. **Explainability:** Students and faculty can inspect every single point out of 100.
3. **Future ML path:** Once real registration and attendance logs accumulate in MongoDB, collaborative filtering or embedding similarity can be layered on top.

---

## 6. Technical Architecture

```mermaid
flowchart LR
    U["Student / Organizer / Admin Browser"] --> FE["React + Vite + TypeScript + Tailwind SPA (Vercel)"]
    FE -->|"HTTPS REST + JWT Bearer"| API["Node.js + Express + TypeScript API (Render)"]
    API --> AUTH["JWT + bcrypt + Role Middleware + Zod"]
    API --> REC["6-Factor Recommendation Engine & Talent Quiz"]
    API --> DB[("MongoDB Atlas / Mongoose 12 Collections")]
```

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons, Zod.
- **Backend:** Node.js, Express.js, TypeScript, Helmet, CORS, `express-rate-limit`, Zod.
- **Database:** MongoDB Atlas via Mongoose across 12 indexed collections.
- **Authentication:** `bcryptjs` password hashing + signed JWT tokens + role guards (`student`, `organizer`, `admin`).

---

## 7. Feasibility

- **Technical Feasibility:** Built entirely with proven open-source JavaScript/TypeScript technologies (MERN stack).
- **Operational Feasibility:** Lightweight moderation workflow — clubs submit events, campus admin approves, students self-serve.
- **Economic Feasibility:** Runs on free developer tiers (Vercel Hobby, Render Free, MongoDB Atlas M0, OpenStreetMap links) during pilot testing.
- **Risks & Mitigation:**
  - *Few listings at launch* $\rightarrow$ Onboard 5–10 core SECE clubs before pilot week.
  - *Outdated/unverified listings* $\rightarrow$ Admin approval queue + verified organizer badges.
  - *Cold-start profile data* $\rightarrow$ Fast 3-step onboarding + Hidden Talent quiz.

---

## 8. Cost Analysis (Pilot Budget vs. Actual Cloud Costs)

From our Review II presentation, the **estimated pilot budget was ₹4,200** (estimates — verify before procurement):
1. Custom domain name (1 year): **₹800** *(estimate)*
2. Cloud hosting — Node.js/Express server (6 months × ₹400/mo): **₹2,400** *(estimate for paid always-on tier)*
3. MongoDB Atlas M0 free tier: **₹0**
4. OpenStreetMap external links + browser Geolocation API: **₹0**
5. In-app notifications (database-backed): **₹0**
6. Pilot promotion (posters & printouts): **₹1,000** *(estimate)*

**Free-tier distinction:** During development and initial campus testing, Vercel (Frontend), Render Free Web Service (Backend), and MongoDB Atlas M0 cost **₹0/month** (with Render free-tier cold starts after inactivity). The ₹2,400 hosting estimate applies only if upgrading to a paid always-on instance for a 6-month semester pilot.

---

## 9. Impact & SDG Mapping

- **Direct Beneficiaries:** Students gain structured discovery, peer teams, and verifiable records.
- **Indirect Beneficiaries:** Organizers, Sri Eshwar College of Engineering clubs/departments, and local Coimbatore community initiatives.
- **Pilot Metrics to Track:** Registration conversion rate, attendance verification rate, number of cross-department project teams formed, and repeat weekly active students.
- **UN SDG 4 (Quality Education):** Extends experiential, skill-based, and collaborative learning beyond classrooms.
- **UN SDG 11 (Sustainable Cities and Communities):** Connects students with local volunteering, sustainability drives, and civic community activities.

---

## 10. Roadmap

1. **Design Finalization:** Wireframes, 6-factor scoring model, and 12-collection schema.
2. **Rule-Based MVP:** Auth, onboarding, Explore, and transparent recommendation engine.
3. **Collaboration & Portfolio:** Hidden Talent Discovery, Connections, Collaboration Hub, Nearby Explorer, Organizer & Admin consoles.
4. **Student Testing:** Unit, API, and E2E verification + usability testing with SECE students.
5. **Campus Pilot:** Onboard college clubs and measure attendance & team-formation metrics.

---

## 11. Limitations & Future Improvements

- Rule-based scoring does not yet learn from implicit click/attendance history (future ML personalization).
- No institutional OAuth SSO yet (planned `@sece.ac.in` Google Workspace sign-in).
- Notifications are in-app only (future Web Push & email reminders).
- Nearby distance requires user geolocation permission and organizer-provided coordinates.
