import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, LockKeyhole, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';

interface LocationState {
  from?: {
    pathname?: string;
  };
}

const DEMO_LEARNER = { email: 'learner@portal.edu', password: 'Learner@123' };
const DEMO_ADMIN = { email: 'admin@portal.edu', password: 'Admin@123' };

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      const destination = state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemo = (kind: 'learner' | 'admin') => {
    const creds = kind === 'learner' ? DEMO_LEARNER : DEMO_ADMIN;
    setEmail(creds.email);
    setPassword(creds.password);
    setFieldErrors({});
    setFormError(null);
  };

  return (
    <div className="min-h-screen bg-surface-base px-4 py-10 sm:px-6">
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-2 lg:items-center">
        <div className="order-2 lg:order-1">
          <div className="mx-auto max-w-md">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-navy/5 px-3 py-1 text-xs font-semibold text-brand-navy ring-1 ring-brand-navy/10">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure sign-in
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Welcome back
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Sign in to continue your cybersecurity training, track your hygiene score, and practice spotting
                real-world threats.
              </p>
            </div>

            <div className="card-surface p-6 sm:p-7">
              <div className="mb-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('learner')}
                  className="btn-secondary !px-3 !py-2 !text-xs"
                >
                  Fill Demo Learner
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin')}
                  className="btn-secondary !px-3 !py-2 !text-xs"
                >
                  Fill Demo Admin
                </button>
              </div>

              {formError && (
                <div
                  className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
                  <p>{formError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`input-field ${fieldErrors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    placeholder="you@example.edu"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  />
                  {fieldErrors.email && (
                    <p id="email-error" className="mt-1.5 text-xs text-red-700">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`input-field ${fieldErrors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    placeholder="Enter your password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  />
                  {fieldErrors.password && (
                    <p id="password-error" className="mt-1.5 text-xs text-red-700">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
                  <LogIn className="h-4 w-4" />
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-600">
                New to the portal?{' '}
                <Link to="/register" className="font-semibold text-brand-navy hover:underline">
                  Create an account
                </Link>
              </p>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Demo credentials: <span className="font-medium text-slate-700">learner@portal.edu / Learner@123</span> or{' '}
              <span className="font-medium text-slate-700">admin@portal.edu / Admin@123</span>
            </p>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative overflow-hidden rounded-3xl bg-brand-navy p-8 text-white shadow-card sm:p-10">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-2xl" />
            <div className="absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <div className="relative">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <LockKeyhole className="h-6 w-6 text-emerald-300" />
              </div>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
                Cyber hygiene starts here
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                Build safer habits.
                <span className="block text-emerald-300">Spot threats faster.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-200">
                Learn practical security skills through guided modules, realistic phishing simulations, and quick quizzes
                designed for everyday digital decisions.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {[
                  { title: 'Role-based access', desc: 'Separate learner and admin experiences.' },
                  { title: 'Progress tracking', desc: 'Monitor completion and hygiene score.' },
                  { title: 'Threat simulations', desc: 'Practice on realistic scenarios safely.' },
                  { title: 'Actionable feedback', desc: 'Learn why an answer is risky or safe.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-300">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
