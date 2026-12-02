# CampusX — Review Questions & Answers (52 Q&As)

Prepared for Design Thinking & Innovation faculty reviews at Sri Eshwar College of Engineering. All answers strictly reflect what is implemented in CampusX today.

---

## Category 1: Problem Identification
1. **What exact problem does CampusX solve?**  
   Students miss workshops, competitions, clubs, volunteering drives, and interdisciplinary projects because announcements are scattered across notice boards and noisy WhatsApp groups without personalization.
2. **Who experiences this problem most acutely?**  
   First- and second-year students who do not yet have broad campus networks, as well as upper-year students seeking teammates outside their own department, and club organizers struggling with mismatched turnout.
3. **Why do students need CampusX when WhatsApp groups already exist?**  
   WhatsApp broadcasts the same unstructured message to hundreds of students. Relevant notices get buried within minutes, there is no filtering by skill, schedule, or career goal, and there is no built-in registration seat tracking or portfolio integration.
4. **What happens if this problem is left unsolved?**  
   Students stay in a classroom-to-hostel routine, untapped interests stay unexplored, and the same small circle of students ends up participating in most campus activities.

## Category 2: Empathy & User Research
5. **Who are your primary user personas?**  
   Students (discovering opportunities, peers, and teams) and Organizers (student clubs, cells, and faculty coordinators hosting events), supported by a platform Administrator for moderation.
6. **What is the biggest student pain point you targeted?**  
   Information overload paired with low relevance — students do not know *which* opportunities fit their interests, current skills, and free days.
7. **How should user research evidence be collected for this project?**  
   Through structured student interviews and short surveys asking about missed events, discovery channels, and team-formation hurdles — recording real quotes and counts rather than inventing survey numbers.
8. **How did empathy insights directly shape the UI?**  
   We designed a 3-step onboarding with selectable chips (under two minutes), put a plain-English *"Why this matches you"* box on every card, and connected discovery directly to registration and portfolio tracking.

## Category 3: Design Thinking
9. **How does CampusX follow the Design Thinking process?**  
   Empathize (student/organizer pain points) $\rightarrow$ Define (How Might We help students discover and join matching opportunities?) $\rightarrow$ Ideate (6-factor matching + collaboration + portfolio) $\rightarrow$ Prototype (full-stack MERN MVP) $\rightarrow$ Test (automated tests + campus pilot).
10. **What is your "How Might We" statement?**  
    *"How might we help students discover and join relevant campus and community opportunities so that no talent or free hour goes unused?"*
11. **How did you validate that your features map to real pain points?**  
    Every core module traces back to a specific empathy finding: scattered notices $\rightarrow$ Smart Feed & Notifications; hidden interests $\rightarrow$ Hidden Talent Discovery; isolated circles $\rightarrow$ Connections & Collaboration Hub; unverified participation $\rightarrow$ Experience Portfolio.

## Category 4: Ideation & Novelty
12. **How is CampusX different from LinkedIn?**  
    LinkedIn is a broad professional networking and job platform built for alumni and industry professionals. CampusX is purpose-built for **inside-campus experiential discovery** — matching students to upcoming workshops, clubs, hackathons, and student project roles based on weekly availability and learning goals.
13. **How is CampusX different from a standard college event calendar?**  
    A standard calendar shows the same chronological list to everyone. CampusX scores each opportunity `0–100` per student, explains the match transparently, enables peer team formation, and issues organizer-verified participation records.
14. **What is the novelty of this solution?**  
    Combining **explainable 6-factor opportunity matching** with **cross-department project team formation** and **organizer-verified portfolio generation** in one unified campus workflow.

## Category 5: Features & Functionality
15. **What can a student do on CampusX end-to-end?**  
    Register, complete onboarding, view personalized dashboard matches, search/filter Explore, inspect 6-factor score breakdowns, register/save/export `.ics`, take the Hidden Talent quiz, connect with peers, join or create Collaboration Hub projects, explore nearby venues, and print an Experience Portfolio.
16. **What happens when a student registers for an event?**  
    The backend checks that the listing is approved and open, the deadline has not passed, the student is not already registered, and seats remain (atomically incrementing `registeredCount`), then creates a `Registration` and sends confirmation notifications.
17. **What does the Hidden Talent Discovery module do?**  
    It asks 8 scenario-based multiple-choice questions, scores 6 exploratory clusters (`Creative`, `Analytical`, `Technical`, `Social`, `Leadership`, `Impact`), displays an SVG radar chart, suggests new interests/skills/clubs/activities, and lets the student add suggested interests to their profile in one click.
18. **Is the Hidden Talent quiz a psychological test?**  
    No. It is explicitly labelled as an exploratory self-discovery guide to spark curiosity, not a scientific assessment or aptitude diagnosis.
19. **How does the Nearby Opportunity Explorer work without paid Google Maps APIs?**  
    It uses the browser's built-in Geolocation API (only when the student clicks *"Use my location"*), calculates real great-circle distance using the Haversine formula against organizer-submitted coordinates, and provides direct external OpenStreetMap links. If permission is denied, students browse by city/address without fake distances.

## Category 6: Recommendation Algorithm
20. **How do you determine which opportunity is relevant to a student?**  
    Using a six-factor weighted scoring model totaling `100%`: Interest similarity (`30%`), Skill relevance (`25%`), Career-goal relevance (`20%`), Category preference (`10%`), Availability (`10%`), and Experience suitability (`5%`).
21. **How do you prevent irrelevant recommendations?**  
    Opportunities that do not match a student's interests, skills, career goal, or available days naturally receive low scores (`0–30%`) and rank at the bottom, while matching opportunities rank at the top with clear explanations.
22. **What happens when a student has no prior skills or experience?**  
    Skill relevance (`25%`) awards a `0.30` beginner-friendly baseline for `Beginner`-level opportunities with listed skills (or `0.80` when no prerequisites are required), and Experience suitability (`5%`) awards `1.0` for `Beginner` matching `Beginner`. So beginners still discover accessible workshops!
23. **Can a student see why an opportunity was recommended?**  
    Yes. Every opportunity detail page renders a **"Why this matches you"** breakdown showing each factor's weight, earned points, progress bar, and plain-English note.
24. **What happens when a student updates their profile?**  
    Because scores are computed dynamically from the student's current `StudentProfile` document in MongoDB, updating interests, skills, career goal, or available days immediately recalculates all recommendation scores.

## Category 7: AI vs. Rule-Based Systems
25. **Why did you choose rule-based matching instead of machine learning?**  
    At launch, a new campus platform faces the **cold-start problem** — there is no historical click or attendance dataset to train an ML model. Rule-based scoring works accurately from Day 1, is 100% explainable, and costs nothing to run.
26. **Does CampusX claim to use an LLM or deep learning right now?**  
    No. We explicitly document that the current MVP uses deterministic rule-based scoring, with ML personalization planned as a future phase once real interaction data accumulates.
27. **How could machine learning be added later?**  
    Once thousands of registrations and attendance records exist in MongoDB, we can train collaborative filtering or embedding-based similarity models and blend them with the existing 6-factor baseline.

## Category 8: Technology Stack
28. **Why did you choose React, Vite, TypeScript, and Tailwind CSS for the frontend?**  
    React + TypeScript provides strong type safety and modular components; Vite offers fast builds and hot reload; Tailwind CSS enables a consistent dark/light design system and responsive layouts.
29. **Why Node.js, Express.js, and TypeScript for the backend?**  
    Using TypeScript across both frontend and backend shares mental models and Zod validation patterns, while Express.js provides a clean, lightweight REST API architecture.
30. **Why Zod on both frontend and backend?**  
    Frontend Zod schemas give instant form feedback to users, while backend Zod middleware guarantees that malformed or malicious payloads are rejected before touching MongoDB.

## Category 9: Database & Backend
31. **Why MongoDB with Mongoose instead of a relational SQL database?**  
    Student profiles, opportunity tags, project roles, and talent assessments naturally store flexible arrays and nested structures (e.g., `roles[]`, `categoryScores[]`), which map cleanly to MongoDB documents while still supporting compound unique indexes.
32. **How many database models are in CampusX?**  
    Twelve Mongoose models: `User`, `StudentProfile`, `OrganizerProfile`, `Opportunity`, `Registration`, `Connection`, `Project`, `ProjectApplication`, `Notification`, `Achievement`, `TalentAssessment`, and `Report`.
33. **How do you prevent duplicate registrations or overbooking seats?**  
    `Registration` has a compound unique index on `(opportunityId, studentId)`, and registration performs an atomic MongoDB `findOneAndUpdate` checking `$lt: ['$registeredCount', '$totalSeats']` so concurrent requests cannot exceed seat capacity.
34. **How does attendance automatically update the student's portfolio?**  
    When an organizer marks a registration as `attended`, the backend upserts an `Achievement` document with `verificationStatus: 'organizer-verified'` linked to `(studentId, opportunityId)` and notifies the student.

## Category 10: Security & Privacy
35. **How are passwords stored?**  
    Passwords are never stored in plain text. They are hashed using `bcryptjs` (`saltRounds = 10`), and `passwordHash` has `select: false` in the Mongoose schema.
36. **How do you protect student data and privacy?**  
    Public student directory queries explicitly omit `collegeEmail` and `User.email`, authentication endpoints are rate-limited, Helmet sets security headers, CORS restricts allowed origins, and JWT middleware enforces role and ownership checks on every protected route.
37. **How are administrator credentials handled?**  
    The admin account is seeded from backend environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) and is never hardcoded or exposed in frontend code.
38. **Can an organizer view or edit another organizer's registrations?**  
    No. Every organizer route verifies `opp.organizerId.toString() === req.user.id` and returns `403 Forbidden` if another user attempts access.

## Category 11: Moderation & Ecosystem
39. **How do you verify organizers?**  
    Organizers register with their organization details, and an Administrator reviews and toggles `verified: true` in the Admin Console (`/app/admin`), which displays a verified badge on their opportunities.
40. **How do you prevent spam or unapproved events from reaching students?**  
    All newly created organizer opportunities start with `approvalStatus: 'pending'`. Only `approved` opportunities appear in the student feed. Students can also report listings.
41. **How will you attract organizers to use CampusX?**  
    Organizers get targeted reach to interested students, 1-click CSV participant exports, seat-limit enforcement, attendance tracking, and real registration analytics without managing Google Forms and Excel sheets separately.
42. **What happens if few opportunities are available at launch?**  
    Before a campus pilot, the team coordinates with 5–10 active college clubs (AI, Robotics, E-Cell, NSS, Media) to seed the upcoming month's events.

## Category 12: Feasibility & Cost
43. **What is the estimated pilot budget and how does it compare to free-tier hosting?**  
    The Review II presentation estimated ₹4,200 (₹800 domain, ₹2,400 for 6 months of paid backend hosting, ₹1,000 campus posters, and ₹0 for MongoDB Atlas M0, maps/OpenStreetMap, and in-app notifications). During development and initial testing on Vercel/Render/Atlas free tiers, cloud cost is ₹0.
44. **What is the biggest technical challenge in this project?**  
    Maintaining data consistency across interconnected workflows — such as atomic seat counting during concurrent registrations, role slot updates when project applications are accepted, and syncing organizer-verified attendance into student portfolios.

## Category 13: Social Impact & SDGs
45. **How do you measure the actual success of CampusX in a pilot?**  
    By tracking real database metrics: active onboarded students, opportunity registration-to-attendance conversion rate, number of cross-department project teams formed, and verified portfolio records issued.
46. **How does CampusX align with UN Sustainable Development Goals?**  
    It maps to **SDG 4 (Quality Education)** by extending practical, skill-based, and peer-driven learning beyond classrooms, and **SDG 11 (Sustainable Cities and Communities)** by connecting students with local volunteering and sustainability initiatives.

## Category 14: Limitations & Future Scope
47. **How can CampusX scale to multiple colleges?**  
    By adding a `College` / `tenantId` reference to `StudentProfile`, `OrganizerProfile`, and `Opportunity`, each institution can run isolated campus feeds while optionally sharing inter-collegiate hackathons and competitions.
48. **Why should a college adopt CampusX?**  
    It centralizes club engagement, boosts event attendance through interest matching, encourages interdisciplinary student projects, and gives students a structured, verifiable extracurricular transcript.
49. **What are the current limitations of the MVP?**  
    Rule-based matching (no ML personalization yet), in-app notifications only (no Web Push/email yet), no institutional SSO yet, and sample data pre-seeded for demonstration.
50. **What if a student denies browser location permission in Nearby Explorer?**  
    The app gracefully falls back to city and venue filtering and displays submitted addresses without fabricating distances or coordinates.
51. **How do you distinguish real achievements from self-reported ones?**  
    The `Achievement` model stores `verificationStatus: 'organizer-verified' | 'self-reported'`. Students can only create, edit, or delete `self-reported` records; `organizer-verified` records are locked and created only when an organizer marks attendance.
52. **How was the application tested?**  
    With Vitest unit tests (6-factor recommendation engine), Supertest API integration tests against MongoDB, React Testing Library component tests, and Playwright end-to-end browser tests.
