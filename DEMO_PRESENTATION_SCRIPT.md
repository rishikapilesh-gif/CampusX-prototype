# CampusX — 5 to 7 Minute Live Demonstration Script

**Goal:** Show a working full-stack MERN + TypeScript application end-to-end — not static slides.

---

## 0:00 – 0:45 | Introduction & Problem
- **Say:** *"Good morning/afternoon everyone. Our project is **CampusX — Discover Beyond Classrooms**, built for students at Sri Eshwar College of Engineering."*
- **Show:** Open the **Landing Page (`/`)** in dark mode. Point out the hero heading and toggle Light/Dark theme briefly.
- **Say:** *"Today, students hear about workshops, hackathons, and clubs through scattered posters and noisy WhatsApp groups. Opportunities slip by, talents stay hidden, and free hours go unused."*

## 0:45 – 1:30 | Proposed Solution & Live Engine Preview
- **Show:** Scroll to the **Interactive Engine Preview** on the Landing Page. Toggle 2–3 interests (e.g., *AI and Machine Learning*, *Robotics*).
- **Say:** *"Instead of showing every student the same generic event list, CampusX uses a transparent six-factor weighted scoring model — 30% interest, 25% skill, 20% career goal, 10% category, 10% availability, and 5% experience — so every recommendation is explainable."*

## 1:30 – 2:30 | Student Registration / Demo Login & Dashboard
- **Action:** Click **Log in** $\rightarrow$ click **Demo Student** (`aanya@campusx.demo` / `demo1234`) — or register a fresh student and walk through the 3-step **Onboarding (`/onboarding`)**.
- **Show:** **Student Dashboard (`/app/dashboard`)**.
- **Say:** *"All numbers on this dashboard come from MongoDB — profile completion, top ranked recommendations, upcoming registered events, saved opportunities, and unread notifications."*

## 2:30 – 3:30 | Explore, Transparent Score Breakdown & Registration
- **Action:** Open **Explore (`/app/explore`)**, filter by category or search, and click **"Intro to Machine Learning with Python (Sample)"**.
- **Show:** The **"Why this matches you"** card with all 6 weighted bars. Click **Register now** and show the confirmation toast + updated seat count.
- **Say:** *"Students see exactly why an opportunity matches them. Registration enforces deadlines, seat capacity, and duplicate prevention on the backend."*

## 3:30 – 4:30 | Hidden Talent Discovery, Connections & Collaboration Hub
- **Action:**
  1. Open **Hidden Talent (`/app/talent`)** and highlight the 8-question exploratory guide + 6-category radar chart (explicitly noting it is an exploratory tool, not a psychological test).
  2. Open **Connections (`/app/connections`)** — show shared interest badges and note that private college emails are never exposed publicly.
  3. Open **Collaboration Hub (`/app/collaboration`)** — show open project roles and team applications.

## 4:30 – 5:45 | Organizer Console & Verified Experience Portfolio
- **Action:** Log out $\rightarrow$ click **Demo Organizer** (`organizer@campusx.demo` / `organizer123`).
- **Show:** **Organizer Console (`/app/organizer`)** — real MongoDB analytics bar chart, **Create Opportunity** modal (note it enters admin approval queue), and click **Participants** on an existing event $\rightarrow$ click **Attended** on a student.
- **Say:** *"When an organizer marks a student as Attended, CampusX automatically writes an organizer-verified record into that student's Experience Portfolio — clearly separated from self-reported achievements, and printable as a PDF."*

## 5:45 – 6:30 | Impact & Conclusion
- **Say:** *"CampusX aligns with **UN SDG 4 (Quality Education)** and **SDG 11 (Sustainable Cities and Communities)** by turning free campus hours into skill-building, cross-department teamwork, and local community impact. Thank you — we are ready for your questions."*
