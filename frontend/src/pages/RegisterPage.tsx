import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { registerFormSchema } from '../lib/validation';
import { ApiError } from '../lib/api';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'student' | 'organizer'>('student');
  const [organizationName, setOrganizationName] = useState('');
  const [departmentOrClub, setDepartmentOrClub] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = registerFormSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
      role,
      organizationName,
      departmentOrClub,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.errors.forEach((err) => {
        if (err.path[0]) next[String(err.path[0])] = err.message;
      });
      setErrors(next);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const res = await register({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        role: parsed.data.role,
        organizationName: parsed.data.organizationName,
        departmentOrClub: parsed.data.departmentOrClub,
      });
      addToast('Account created successfully!');
      if (res.user.role === 'organizer') navigate('/app/organizer');
      else navigate('/onboarding');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Registration failed.';
      setErrors({ form: msg });
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <Link to="/" className="inline-flex items-center gap-2.5 font-extrabold text-xl">
            <span
              className="w-9 h-9 rounded-xl grid place-items-center text-white text-sm"
              style={{ background: 'var(--cx-gradient)' }}
            >
              X
            </span>
            <span>
              Campus<span className="cx-grad-text">X</span>
            </span>
          </Link>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Create your account</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
              Join as a student to discover opportunities or as an organizer to host campus events.
            </p>
          </div>

          {errors.form && (
            <div className="p-3 rounded-xl border border-red-400/40 bg-red-500/10 text-sm text-red-400">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <span className="block text-sm font-semibold mb-1.5">I am registering as a</span>
              <div className="grid grid-cols-2 gap-3">
                {(['student', 'organizer'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      role === r
                        ? 'border-violet-500 bg-violet-500/15'
                        : 'border-[var(--cx-border)] bg-[var(--cx-card-secondary)]'
                    }`}
                  >
                    <div className="font-semibold text-sm capitalize">{r}</div>
                    <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      {r === 'student' ? 'Discover & collaborate' : 'Host & manage events'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold mb-1.5">
                Full name
              </label>
              <input
                id="reg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="cx-input"
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>

            {role === 'organizer' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-org" className="block text-sm font-semibold mb-1.5">
                    Club / Organization name
                  </label>
                  <input
                    id="reg-org"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g. AI & Robotics Club"
                    className="cx-input"
                  />
                </div>
                <div>
                  <label htmlFor="reg-dept-club" className="block text-sm font-semibold mb-1.5">
                    Department / Unit
                  </label>
                  <input
                    id="reg-dept-club"
                    value={departmentOrClub}
                    onChange={(e) => setDepartmentOrClub(e.target.value)}
                    placeholder="e.g. CSE Innovation Cell"
                    className="cx-input"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold mb-1.5">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@sece.ac.in"
                className="cx-input"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters with a number"
                  className="cx-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-semibold mb-1.5">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="cx-input"
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="cx-btn-primary w-full py-3 rounded-xl text-sm font-semibold"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="text-xs text-center" style={{ color: 'var(--cx-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold cx-grad-text">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <div
        className="hidden lg:flex flex-col justify-center p-12 border-l"
        style={{
          background:
            'radial-gradient(650px 450px at 20% 15%, rgba(139, 92, 246, 0.35), transparent 65%), radial-gradient(600px 450px at 90% 90%, rgba(56, 189, 248, 0.25), transparent 65%), #0D1330',
          borderColor: 'var(--cx-border)',
          color: '#F8FAFC',
        }}
      >
        <div className="max-w-md space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            Personalized Student Growth
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Build skills, teams, and proof of work.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Students unlock rule-based recommendations across 17 interest areas, project teams, and
            a printable Experience Portfolio.
          </p>
        </div>
      </div>
    </div>
  );
};
