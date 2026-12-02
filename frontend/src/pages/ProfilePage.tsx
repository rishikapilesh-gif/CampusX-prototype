import React, { useState } from 'react';
import { Check } from 'lucide-react';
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
import { Avatar } from '../components/ui/Common';

export const ProfilePage: React.FC = () => {
  const { studentProfile, profileCompletion, refreshUser } = useAuth();
  const { addToast } = useToast();

  const [fullName, setFullName] = useState(studentProfile?.fullName || '');
  const [collegeEmail, setCollegeEmail] = useState(studentProfile?.collegeEmail || '');
  const [college, setCollege] = useState(studentProfile?.college || 'Sri Eshwar College of Engineering');
  const [department, setDepartment] = useState(studentProfile?.department || DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState(studentProfile?.academicYear || 'First Year');
  const [section, setSection] = useState(studentProfile?.section || '');
  const [city, setCity] = useState(studentProfile?.city || 'Coimbatore');
  const [bio, setBio] = useState(studentProfile?.bio || '');
  const [skills, setSkills] = useState<string[]>(studentProfile?.skills || []);
  const [interests, setInterests] = useState<string[]>(studentProfile?.interests || []);
  const [careerGoal, setCareerGoal] = useState(studentProfile?.careerGoal || CAREER_GOALS[0].id);
  const [preferredCategories, setPreferredCategories] = useState<string[]>(
    studentProfile?.preferredCategories || []
  );
  const [availableDays, setAvailableDays] = useState<string[]>(studentProfile?.availableDays || []);
  const [experienceLevel, setExperienceLevel] = useState(
    studentProfile?.experienceLevel || 'Beginner'
  );
  const [saving, setSaving] = useState(false);

  const toggle = (list: string[], setter: (v: string[]) => void, val: string) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length === 0) {
      addToast('Keep at least one interest selected.', 'error');
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/students/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          collegeEmail,
          college,
          department,
          academicYear,
          section,
          city,
          bio,
          skills,
          interests,
          careerGoal,
          preferredCategories,
          availableDays,
          experienceLevel,
        }),
      });
      await refreshUser();
      addToast('Profile updated — recommendation scores refreshed!');
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Student Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
          Updating your interests, skills, goals, or availability immediately updates your
          recommendation scores.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="cx-card p-6 lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pr-name" className="block text-sm font-semibold mb-1">
                Full name
              </label>
              <input
                id="pr-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="pr-email" className="block text-sm font-semibold mb-1">
                College email (private)
              </label>
              <input
                id="pr-email"
                type="email"
                required
                value={collegeEmail}
                onChange={(e) => setCollegeEmail(e.target.value)}
                className="cx-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="pr-dept" className="block text-sm font-semibold mb-1">
                Department
              </label>
              <select
                id="pr-dept"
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
              <label htmlFor="pr-year" className="block text-sm font-semibold mb-1">
                Academic year
              </label>
              <select
                id="pr-year"
                value={academicYear}
                onChange={(e) =>
                  setAcademicYear(e.target.value as (typeof ACADEMIC_YEARS)[number])
                }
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pr-college" className="block text-sm font-semibold mb-1">
                College
              </label>
              <input
                id="pr-college"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="pr-sec" className="block text-sm font-semibold mb-1">
                Section
              </label>
              <input
                id="pr-sec"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="pr-city" className="block text-sm font-semibold mb-1">
                City
              </label>
              <input
                id="pr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="cx-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-bio" className="block text-sm font-semibold mb-1">
              Bio
            </label>
            <textarea
              id="pr-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="cx-input"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">Interests</span>
            <div className="flex flex-wrap gap-2">
              {INTEREST_CATEGORIES.map((i) => {
                const active = interests.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggle(interests, setInterests, i)}
                    className={`px-3 py-1 rounded-full text-xs border ${
                      active
                        ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {i}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">Skills</span>
            <div className="flex flex-wrap gap-2">
              {SKILLS_LIST.map((sk) => {
                const active = skills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggle(skills, setSkills, sk)}
                    className={`px-3 py-1 rounded-full text-xs border ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pr-goal" className="block text-sm font-semibold mb-1">
                Career goal
              </label>
              <select
                id="pr-goal"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="cx-input"
              >
                {CAREER_GOALS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pr-exp" className="block text-sm font-semibold mb-1">
                Experience level
              </label>
              <select
                id="pr-exp"
                value={experienceLevel}
                onChange={(e) =>
                  setExperienceLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                }
                className="cx-input"
              >
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">Preferred Categories</span>
            <div className="flex flex-wrap gap-2">
              {OPPORTUNITY_TYPES.map((c) => {
                const active = preferredCategories.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggle(preferredCategories, setPreferredCategories, c)}
                    className={`px-3 py-1 rounded-full text-xs border ${
                      active
                        ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">Available Days</span>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((d) => {
                const active = availableDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggle(availableDays, setAvailableDays, d)}
                    className={`px-3 py-1 rounded-full text-xs border ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cx-btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" /> {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>

        <div className="space-y-6">
          <div className="cx-card p-6 text-center space-y-3">
            <Avatar name={fullName || 'Student'} hue={studentProfile?.avatarHue ?? 262} size={72} />
            <div>
              <div className="font-bold text-lg">{fullName}</div>
              <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                {department} · {academicYear}
              </div>
            </div>
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--cx-card-secondary)' }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${profileCompletion}%`, background: 'var(--cx-gradient)' }}
              />
            </div>
            <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
              Profile {profileCompletion}% complete
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
