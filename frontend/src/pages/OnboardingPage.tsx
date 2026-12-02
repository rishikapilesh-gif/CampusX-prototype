import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ACADEMIC_YEARS,
  CAREER_GOALS,
  DAYS_OF_WEEK,
  DEPARTMENTS,
  EXPERIENCE_LEVELS,
  INTEREST_CATEGORIES,
  OPPORTUNITY_TYPES,
  SKILLS_LIST,
} from '../constants/domain';
import { apiRequest, ApiError } from '../lib/api';
import { onboardingFormSchema } from '../lib/validation';
import { StudentProfile } from '../types';

export const OnboardingPage: React.FC = () => {
  const { user, studentProfile, refreshUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState(studentProfile?.fullName || user?.name || '');
  const [collegeEmail, setCollegeEmail] = useState(studentProfile?.collegeEmail || user?.email || '');
  const [college, setCollege] = useState(studentProfile?.college || 'Sri Eshwar College of Engineering');
  const [department, setDepartment] = useState(studentProfile?.department || DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState<(typeof ACADEMIC_YEARS)[number]>(
    (studentProfile?.academicYear as (typeof ACADEMIC_YEARS)[number]) || 'First Year'
  );
  const [section, setSection] = useState(studentProfile?.section || '');
  const [city, setCity] = useState(studentProfile?.city || 'Coimbatore');
  const [bio, setBio] = useState(studentProfile?.bio || '');

  const [skills, setSkills] = useState<string[]>(studentProfile?.skills || []);
  const [interests, setInterests] = useState<string[]>(studentProfile?.interests || []);

  const [careerGoal, setCareerGoal] = useState(studentProfile?.careerGoal || CAREER_GOALS[0].id);
  const [preferredCategories, setPreferredCategories] = useState<string[]>(
    studentProfile?.preferredCategories || ['Workshop', 'Hackathon', 'Club']
  );
  const [availableDays, setAvailableDays] = useState<string[]>(
    studentProfile?.availableDays || ['Sat', 'Sun']
  );
  const [experienceLevel, setExperienceLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    studentProfile?.experienceLevel || 'Beginner'
  );

  const toggleItem = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleNext = () => {
    if (step === 1) {
      if (fullName.trim().length < 2) {
        addToast('Please enter your full name.', 'error');
        return;
      }
      if (!collegeEmail.includes('@')) {
        addToast('Please enter a valid college email.', 'error');
        return;
      }
    }
    if (step === 2 && interests.length === 0) {
      addToast('Select at least one interest to generate matches.', 'error');
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      fullName,
      collegeEmail,
      college,
      department,
      academicYear,
      section,
      bio,
      skills,
      interests,
      careerGoal,
      preferredCategories,
      availableDays,
      experienceLevel,
      city,
    };

    const parsed = onboardingFormSchema.safeParse(payload);
    if (!parsed.success) {
      addToast(parsed.error.errors[0]?.message || 'Check your inputs.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest<{ profile: StudentProfile }>('/students/onboarding', {
        method: 'PUT',
        body: JSON.stringify(parsed.data),
      });
      await refreshUser();
      addToast('Profile completed — your personalized matches are ready!');
      navigate('/app/dashboard');
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to save onboarding.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto cx-card p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex gap-2 mb-4" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-1.5 flex-1 rounded-full transition-colors"
                style={{
                  background: idx <= step ? 'var(--cx-gradient)' : 'var(--cx-card-secondary)',
                }}
              />
            ))}
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            Step {step} of 3
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            {step === 1
              ? 'Academic details'
              : step === 2
              ? 'Your skills & interests'
              : 'Goals, availability & experience'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            CampusX uses these preferences in its transparent six-factor scoring model. You can edit
            them anytime.
          </p>
        </div>

        <form onSubmit={handleFinish} className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ob-name" className="block text-sm font-semibold mb-1.5">
                    Full name
                  </label>
                  <input
                    id="ob-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="cx-input"
                  />
                </div>
                <div>
                  <label htmlFor="ob-email" className="block text-sm font-semibold mb-1.5">
                    College email
                  </label>
                  <input
                    id="ob-email"
                    type="email"
                    value={collegeEmail}
                    onChange={(e) => setCollegeEmail(e.target.value)}
                    className="cx-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ob-college" className="block text-sm font-semibold mb-1.5">
                  Institution
                </label>
                <input
                  id="ob-college"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="cx-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="ob-dept" className="block text-sm font-semibold mb-1.5">
                    Department
                  </label>
                  <select
                    id="ob-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="cx-input"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ob-year" className="block text-sm font-semibold mb-1.5">
                    Academic year
                  </label>
                  <select
                    id="ob-year"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value as (typeof ACADEMIC_YEARS)[number])}
                    className="cx-input"
                  >
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ob-section" className="block text-sm font-semibold mb-1.5">
                    Section (optional)
                  </label>
                  <input
                    id="ob-section"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    placeholder="e.g. A"
                    className="cx-input"
                  />
                </div>
                <div>
                  <label htmlFor="ob-city" className="block text-sm font-semibold mb-1.5">
                    City
                  </label>
                  <input
                    id="ob-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="cx-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ob-bio" className="block text-sm font-semibold mb-1.5">
                  Short bio (optional)
                </label>
                <textarea
                  id="ob-bio"
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="What are you curious to build or explore this semester?"
                  className="cx-input"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Interests <span style={{ color: 'var(--cx-muted)' }}>(select at least 1)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_CATEGORIES.map((item) => {
                    const selected = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(interests, setInterests, item)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                            : 'border-[var(--cx-border)] bg-[var(--cx-card-secondary)] text-[var(--cx-muted)]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Current skills <span style={{ color: 'var(--cx-muted)' }}>(optional)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKILLS_LIST.map((sk) => {
                    const selected = skills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleItem(skills, setSkills, sk)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                            : 'border-[var(--cx-border)] bg-[var(--cx-card-secondary)] text-[var(--cx-muted)]'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-2">Career goal</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CAREER_GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setCareerGoal(g.id)}
                      className={`p-3.5 rounded-xl border text-left ${
                        careerGoal === g.id
                          ? 'border-violet-500 bg-violet-500/15'
                          : 'border-[var(--cx-border)] bg-[var(--cx-card-secondary)]'
                      }`}
                    >
                      <div className="font-semibold text-sm">{g.id}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--cx-muted)' }}>
                        {g.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Preferred opportunity categories
                </label>
                <div className="flex flex-wrap gap-2">
                  {OPPORTUNITY_TYPES.map((cat) => {
                    const selected = preferredCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleItem(preferredCategories, setPreferredCategories, cat)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                          selected
                            ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                            : 'border-[var(--cx-border)] bg-[var(--cx-card-secondary)] text-[var(--cx-muted)]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Available days</label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS_OF_WEEK.map((d) => {
                      const selected = availableDays.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleItem(availableDays, setAvailableDays, d)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                            selected
                              ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                              : 'border-[var(--cx-border)] bg-[var(--cx-card-secondary)] text-[var(--cx-muted)]'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="ob-exp" className="block text-sm font-semibold mb-2">
                    Experience level
                  </label>
                  <select
                    id="ob-exp"
                    value={experienceLevel}
                    onChange={(e) =>
                      setExperienceLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                    }
                    className="cx-input"
                  >
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--cx-border)' }}>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-4 py-2.5 rounded-xl border text-sm font-medium inline-flex items-center gap-2"
                style={{
                  borderColor: 'var(--cx-border)',
                  backgroundColor: 'var(--cx-card-secondary)',
                }}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                key="onboarding-continue"
                type="button"
                onClick={handleNext}
                className="cx-btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                key="onboarding-finish"
                type="button"
                onClick={handleFinish}
                disabled={submitting}
                className="cx-btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {submitting ? 'Saving...' : 'Complete & Go to Dashboard'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
