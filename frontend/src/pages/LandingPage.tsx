import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  CheckCircle2,
  Compass,
  Flag,
  MapPin,
  Moon,
  Sun,
  Target,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { CAREER_GOALS, INTEREST_CATEGORIES } from '../constants/domain';
import { apiRequest } from '../lib/api';
import { RecommendationResult } from '../types';
import { MatchRing } from '../components/ui/Common';

interface PreviewItem {
  id: string;
  title: string;
  category: string;
  organizerName: string;
  mode: string;
  recommendation: RecommendationResult;
}

const FEATURES = [
  {
    icon: Target,
    title: 'Smart Opportunity Discovery',
    desc: 'A transparent six-factor weighted model (30% interest, 25% skill, 20% career goal, 10% category, 10% availability, 5% experience) scores every opportunity 0–100 and explains why it matches.',
    wide: true,
  },
  {
    icon: Zap,
    title: 'Hidden Talent Discovery',
    desc: 'An 8-question exploratory self-discovery guide across Creative, Analytical, Technical, Social, Leadership, and Impact clusters.',
    wide: false,
  },
  {
    icon: Users,
    title: 'Interest-Based Connections',
    desc: 'Discover real students with shared interests across departments without exposing private email addresses.',
    wide: false,
  },
  {
    icon: Flag,
    title: 'Collaboration Hub',
    desc: 'Post project ideas, define open team roles, review applications, and track recruitment status from start to ship.',
    wide: false,
  },
  {
    icon: MapPin,
    title: 'Nearby Explorer',
    desc: 'Opt-in browser geolocation calculates real distances to on-campus and Coimbatore venues with OpenStreetMap links.',
    wide: false,
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    desc: 'In-app reminders for approaching deadlines, registration confirmations, connection requests, and project updates.',
    wide: false,
  },
  {
    icon: Award,
    title: 'Experience Portfolio',
    desc: 'Track self-reported milestones alongside organizer-verified attendance records in a print-ready PDF layout.',
    wide: true,
  },
];

const PAIN_TO_SOLUTION = [
  {
    pain: 'Opportunities slip by — scattered posters and WhatsApp forwards get buried.',
    solution: 'Smart Opportunity Feed + Deadline Notifications match relevant listings automatically.',
  },
  {
    pain: 'Untapped potential — students do not know which activities fit unexplored strengths.',
    solution: 'Hidden Talent Discovery + Experience Portfolio surface new interests and track growth.',
  },
  {
    pain: 'Limited circle — hard to meet collaborators outside your immediate classroom.',
    solution: 'Interest-Based Connections + Collaboration Hub match peers by skills and open project roles.',
  },
  {
    pain: 'Free hours go unused with little structured engagement beyond lectures.',
    solution: 'Nearby Opportunity Explorer highlights on-campus and local workshops, clubs, and volunteering.',
  },
];

const FAQS = [
  {
    q: 'Does CampusX use black-box AI or a large language model?',
    a: 'No. This MVP uses a transparent, deterministic six-factor rule-based scoring engine (30/25/20/10/10/5 weights). Every match displays its exact factor breakdown. Machine-learning personalization is planned as a future phase once sufficient real usage data is collected.',
  },
  {
    q: 'How is CampusX different from college WhatsApp groups or generic event websites?',
    a: 'WhatsApp groups broadcast the same message to everyone, so relevant events get lost in noise. CampusX filters and ranks opportunities against each student’s interests, skills, career goals, and schedule, and connects discovery directly to team formation and a verified participation portfolio.',
  },
  {
    q: 'Is the Hidden Talent Discovery quiz a psychological test?',
    a: 'No. It is an exploratory self-discovery questionnaire designed to spark curiosity about campus clubs, skills, and activities — not a scientific aptitude diagnosis.',
  },
  {
    q: 'How are organizer listings moderated?',
    a: 'Newly submitted organizer opportunities enter a moderation queue and appear in the public student feed only after administrator approval. Administrators can also verify organizer accounts.',
  },
  {
    q: 'Are the pre-loaded opportunities and profiles real?',
    a: 'No. Pre-loaded listings and demo accounts are clearly labelled sample data created for demonstration and evaluation at Sri Eshwar College of Engineering.',
  },
];

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [previewInts, setPreviewInts] = useState<string[]>([
    'AI and Machine Learning',
    'Design',
  ]);
  const [previewGoal, setPreviewGoal] = useState<string>(CAREER_GOALS[0].id);
  const [previews, setPreviews] = useState<PreviewItem[]>([]);

  useEffect(() => {
    let active = true;
    apiRequest<{ previews: PreviewItem[] }>('/opportunities/preview-score', {
      method: 'POST',
      body: JSON.stringify({ interests: previewInts, careerGoal: previewGoal }),
    })
      .then((res) => {
        if (active) setPreviews(res.previews || []);
      })
      .catch(() => {
        if (active) setPreviews([]);
      });
    return () => {
      active = false;
    };
  }, [previewInts, previewGoal]);

  const togglePreviewInterest = (val: string) => {
    setPreviewInts((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    );
  };

  const appTarget =
    user?.role === 'admin'
      ? '/app/admin'
      : user?.role === 'organizer'
      ? '/app/organizer'
      : '/app/dashboard';

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--cx-bg) 82%, transparent)',
          borderColor: 'var(--cx-border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight">
            <span
              className="w-9 h-9 rounded-xl grid place-items-center text-white font-extrabold text-sm"
              style={{ background: 'var(--cx-gradient)' }}
            >
              X
            </span>
            <span>
              Campus<span className="cx-grad-text">X</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" style={{ color: 'var(--cx-muted)' }}>
            <a href="#problem" className="hover:text-[var(--cx-text)]">Problem</a>
            <a href="#features" className="hover:text-[var(--cx-text)]">Features</a>
            <a href="#how-it-works" className="hover:text-[var(--cx-text)]">How It Works</a>
            <a href="#engine-preview" className="hover:text-[var(--cx-text)]">Scoring Engine</a>
            <a href="#faq" className="hover:text-[var(--cx-text)]">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl border"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link to={appTarget} className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2">
                Open App <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold border hover:border-violet-500/50"
                  style={{ borderColor: 'var(--cx-border)' }}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(750px 420px at 15% 5%, rgba(139, 92, 246, 0.25), transparent 65%), radial-gradient(650px 380px at 85% 20%, rgba(56, 189, 248, 0.18), transparent 65%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card)',
                color: 'var(--cx-muted)',
              }}
            >
              <span className="font-bold text-[#38BDF8]">Design Thinking & Innovation</span>
              <span>· Sri Eshwar College of Engineering</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06]">
              Discover Beyond <span className="cx-grad-text">Classrooms.</span>
            </h1>

            <p className="text-lg sm:text-xl max-w-2xl leading-relaxed" style={{ color: 'var(--cx-muted)' }}>
              Find opportunities that match your interests, uncover your potential, connect with
              ambitious students and turn your free time into meaningful experiences.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={user ? appTarget : '/register'}
                className="cx-btn-primary px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center gap-2"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold border inline-flex items-center gap-2 hover:border-violet-500/50"
                style={{
                  borderColor: 'var(--cx-border)',
                  backgroundColor: 'var(--cx-card-secondary)',
                }}
              >
                <Compass className="w-4 h-4" /> Explore Features
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="cx-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                  Transparent Recommendation Architecture
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 font-semibold">
                  6 Weighted Signals
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
                Every opportunity score is computed from your profile — never a random number:
              </p>
              <div className="space-y-2.5 text-sm">
                {[
                  ['Interest similarity', '30%'],
                  ['Skill relevance', '25%'],
                  ['Career-goal relevance', '20%'],
                  ['Category preference', '10%'],
                  ['Schedule availability', '10%'],
                  ['Experience suitability', '5%'],
                ].map(([label, weight]) => (
                  <div
                    key={label}
                    className="cx-card-flat px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="font-medium">{label}</span>
                    <span className="font-bold text-[#38BDF8]">{weight}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="problem" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            Problem & Proposed Solution
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">
            Students miss out on opportunities that fit them best
          </h2>
          <p className="mt-3 text-base" style={{ color: 'var(--cx-muted)' }}>
            College students often stay stuck between classroom routines and scattered notice boards
            or WhatsApp broadcasts — missing workshops, teams, and projects aligned with their goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PAIN_TO_SOLUTION.map((row, idx) => (
            <div key={idx} className="cx-card p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Pain Point {idx + 1}
              </div>
              <p className="font-semibold">{row.pain}</p>
              <div className="pt-2 border-t text-sm flex items-start gap-2" style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}>
                <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                <span>{row.solution}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            Platform Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">
            From discovery to collaboration and verified records
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className={`cx-card p-6 flex flex-col gap-3 ${
                  f.wide ? 'lg:col-span-2' : ''
                }`}
              >
                <div
                  className="w-11 h-11 rounded-xl grid place-items-center text-white"
                  style={{ background: 'var(--cx-gradient)' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--cx-muted)' }}>
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How CampusX Works */}
      <section id="how-it-works" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            How CampusX Works
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-2">
            Four clear steps from onboarding to impact
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            ['01', 'Complete Onboarding', 'Share your department, skills, interests, career goal, and weekly availability once.'],
            ['02', 'Review Transparent Matches', 'Explore opportunities ranked 0–100 with line-by-line explanations for every score.'],
            ['03', 'Connect & Team Up', 'Find students with shared interests and apply to open project roles in the Collaboration Hub.'],
            ['04', 'Attend & Build Portfolio', 'Register for events; organizer-verified attendance automatically builds your Experience Portfolio.'],
          ].map(([step, title, body]) => (
            <div key={step} className="cx-card p-6 space-y-2">
              <div className="text-3xl font-extrabold text-violet-400/50">{step}</div>
              <h3 className="text-base font-bold">{title}</h3>
              <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Live Engine Preview */}
      <section id="engine-preview" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            Interactive Engine Preview
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-2">
            Test the rule-based matching logic live
          </h2>
          <p className="text-sm mt-2" style={{ color: 'var(--cx-muted)' }}>
            Select interests and a career goal below to query the live backend scoring engine against
            sample approved listings.
          </p>
        </div>

        <div className="cx-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--cx-muted)' }}>
                Select Interests
              </div>
              <div className="flex flex-wrap gap-2">
                {INTEREST_CATEGORIES.slice(0, 12).map((interest) => {
                  const active = previewInts.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => togglePreviewInterest(interest)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                          : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--cx-muted)' }}>
                Career Goal
              </div>
              <div className="flex flex-wrap gap-2">
                {CAREER_GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setPreviewGoal(g.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                      previewGoal === g.id
                        ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {g.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            {previews.length === 0 ? (
              <div className="cx-card-flat p-5 text-sm" style={{ color: 'var(--cx-muted)' }}>
                Start the backend API server and select at least one interest to view live scored sample listings.
              </div>
            ) : (
              previews.map((item) => (
                <div key={item.id} className="cx-card-flat p-4 flex items-start gap-3">
                  <MatchRing score={item.recommendation.overallScore} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold">{item.title}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--cx-muted)' }}>
                      {item.category} · {item.mode}
                    </div>
                    <p className="text-xs mt-2" style={{ color: 'var(--cx-muted)' }}>
                      {item.recommendation.explanation}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Benefits for Students & Organizers */}
      <section className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cx-card p-7 space-y-4">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-violet-400" />
              <h3 className="text-xl font-bold">Benefits for Students</h3>
            </div>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--cx-muted)' }}>
              <li>• Discover relevant campus and community opportunities without sifting through noise.</li>
              <li>• See transparent reasons behind every match score.</li>
              <li>• Explore unfamiliar domains via the Hidden Talent Discovery questionnaire.</li>
              <li>• Find teammates across departments and maintain a printable Experience Portfolio.</li>
            </ul>
          </div>

          <div className="cx-card p-7 space-y-4">
            <div className="flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-sky-400" />
              <h3 className="text-xl font-bold">Benefits for Organizers & Clubs</h3>
            </div>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--cx-muted)' }}>
              <li>• Reach students whose skills, interests, and schedules align with your event.</li>
              <li>• Manage participant registrations, seat capacities, and CSV exports in one console.</li>
              <li>• Record attendance to issue organizer-verified participation entries automatically.</li>
              <li>• View real registration and category analytics derived directly from MongoDB.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 px-4 sm:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">FAQ</span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-2">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item) => (
            <details key={item.q} className="cx-card p-5 group">
              <summary className="font-semibold cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{item.q}</span>
                <span className="text-violet-400 font-bold">+</span>
              </summary>
              <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--cx-muted)' }}>
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10 px-4 sm:px-8 mt-8" style={{ borderColor: 'var(--cx-border)' }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="font-extrabold text-lg">
              Campus<span className="cx-grad-text">X</span> — Discover Beyond Classrooms
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--cx-muted)' }}>
              Design Thinking & Innovation MVP · Sri Eshwar College of Engineering, Coimbatore
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'var(--cx-muted)' }}>
            <Link to="/login" className="hover:text-[var(--cx-text)]">Log in</Link>
            <Link to="/register" className="hover:text-[var(--cx-text)]">Register</Link>
            <a href="#features" className="hover:text-[var(--cx-text)]">Features</a>
            <a href="#faq" className="hover:text-[var(--cx-text)]">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
