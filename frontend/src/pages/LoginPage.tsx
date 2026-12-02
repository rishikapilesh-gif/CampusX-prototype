import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Eye, EyeOff, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { loginFormSchema } from '../lib/validation';
import { ApiError } from '../lib/api';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    setSubmitting(true);
    setErrors({});
    try {
      const { user, onboarded } = await login(targetEmail, targetPassword);
      addToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      if (user.role === 'admin') navigate('/app/admin');
      else if (user.role === 'organizer') navigate('/app/organizer');
      else navigate(onboarded ? '/app/dashboard' : '/onboarding');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in.';
      setErrors({ form: msg });
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[String(err.path[0])] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }
    await performLogin(parsed.data.email, parsed.data.password);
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
            <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
              Sign in to access your personalized opportunity feed and portfolio.
            </p>
          </div>

          {errors.form && (
            <div className="p-3 rounded-xl border border-red-400/40 bg-red-500/10 text-sm text-red-400">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold mb-1.5">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@sece.ac.in"
                className="cx-input"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="cx-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="cx-btn-primary w-full py-3 rounded-xl text-sm font-semibold"
            >
              {submitting ? 'Signing in...' : 'Log in'}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t" style={{ borderColor: 'var(--cx-border)' }} />
            <span className="px-3 text-xs" style={{ color: 'var(--cx-muted)' }}>
              or explore demo accounts
            </span>
            <div className="flex-grow border-t" style={{ borderColor: 'var(--cx-border)' }} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => performLogin('aanya@campusx.demo', 'demo1234')}
              className="px-4 py-2.5 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 hover:border-violet-500/50"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <User className="w-4 h-4" /> Demo Student
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => performLogin('organizer@campusx.demo', 'organizer123')}
              className="px-4 py-2.5 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 hover:border-sky-500/50"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <Briefcase className="w-4 h-4" /> Demo Organizer
            </button>
          </div>

          <p className="text-xs text-center" style={{ color: 'var(--cx-muted)' }}>
            New to CampusX?{' '}
            <Link to="/register" className="font-semibold cx-grad-text">
              Create an account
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
            CampusX · Sri Eshwar College of Engineering
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Discover Beyond Classrooms.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Turn free campus hours into workshops, research fellowships, collaborative student
            projects, and verified extracurricular records.
          </p>
        </div>
      </div>
    </div>
  );
};
