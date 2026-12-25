import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Eye,
  EyeOff,
  Globe,
  Landmark,
  MapPin,
  Shield,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { AuthUser, Language, UserRole } from '../types/portal';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/i18n';
import { toEthiopianDate } from '../utils/calculations';
import { ROLE_POLICIES } from '../utils/rbac';

interface LoginViewProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onSignIn: (user: AuthUser) => void;
}

const DEMO_USERS: Record<UserRole, AuthUser> = {
  Administrator: {
    id: 'u-admin',
    name: 'Abebe Kebede',
    email: 'admin@hawassatraffic.gov.et',
    role: 'Administrator',
    badgeNumber: 'HW-0001',
    subCity: 'Mehal Ketema',
  },
  'Field Inspector': {
    id: 'u-insp',
    name: 'Insp. Dawit Bekele',
    email: 'dawit.b@hawassatraffic.gov.et',
    role: 'Field Inspector',
    badgeNumber: 'HW-1042',
    subCity: 'Tabor',
  },
  'Treasury Officer': {
    id: 'u-treas',
    name: 'Solomon Tadesse',
    email: 'treasury@hawassatraffic.gov.et',
    role: 'Treasury Officer',
    badgeNumber: 'HW-2015',
    subCity: 'Haik Dar',
  },
};

const ROLE_ORDER: { role: UserRole; icon: typeof Shield }[] = [
  { role: 'Administrator', icon: Shield },
  { role: 'Field Inspector', icon: MapPin },
  { role: 'Treasury Officer', icon: Landmark },
];

export function HawassaEmblem({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-lg bg-[#0B5D4A] text-white ${className}`}>
      <svg viewBox="0 0 28 28" className="h-[62%] w-[62%]" fill="none" aria-hidden="true">
        <path
          d="M14 2.5L4.5 6.5V13.2C4.5 18.8 8.5 23.8 14 25.5C19.5 23.8 23.5 18.8 23.5 13.2V6.5L14 2.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 18.5L12.5 9.5M17.5 18.5L15.5 9.5M14 11V13M14 15.5V17.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function LoginView({ language, onChangeLanguage, onSignIn }: LoginViewProps) {
  const t = TRANSLATIONS[language];
  const [selectedRole, setSelectedRole] = useState<UserRole>('Administrator');
  const [email, setEmail] = useState(DEMO_USERS.Administrator.email);
  const [password, setPassword] = useState('••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const policy = ROLE_POLICIES[selectedRole];
  const ethDate = toEthiopianDate('2026-12-24T10:00:00Z', language === 'am' ? 'am' : 'en');

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(DEMO_USERS[role].email);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your municipal email and password.');
      return;
    }
    setError('');
    // Strictly authenticate into the selected role portal only
    const baseUser = DEMO_USERS[selectedRole];
    onSignIn({ ...baseUser, email: email.trim() });
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Enter your registered email address first.');
      return;
    }
    setError('');
    setResetSent(true);
  };

  const accentBg =
    selectedRole === 'Field Inspector'
      ? 'bg-[#1E40AF] hover:bg-[#1E3A8A]'
      : selectedRole === 'Treasury Officer'
      ? 'bg-[#92400E] hover:bg-[#78350F]'
      : 'bg-[#0B5D4A] hover:bg-[#08493A]';

  return (
    <div className="min-h-screen bg-[#F6F8F7] lg:grid lg:grid-cols-12">
      {/* Left Civic Identity Panel */}
      <aside className="relative flex flex-col justify-between bg-[#0D211C] px-8 py-10 text-white sm:px-12 lg:col-span-6 lg:px-16 lg:py-12 xl:col-span-7">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3.5">
          <HawassaEmblem className="h-11 w-11 bg-[#0B5D4A] ring-1 ring-white/20" />
          <div>
            <p className="text-xs font-medium tracking-wide text-emerald-200/90">{t.regionLabel}</p>
            <p className="text-base font-semibold tracking-tight text-white">{t.municipality}</p>
          </div>
        </div>

        <div className="relative z-10 my-12 max-w-xl">
          <p className="text-sm font-medium text-emerald-300">{t.department}</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white text-balance sm:text-4xl lg:text-[42px]">
            {t.login.portalTitle}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">{t.login.portalSubtitle}</p>

          <div className="mt-10 divide-y divide-white/10 border-t border-b border-white/10">
            <div className="flex items-start gap-4 py-4">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-white">Admin Command Portal</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  Executive analytics, statutory violation catalogs, tribunal dispute rulings, and municipal bulletins.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 py-4">
              <Calculator className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-white">Field Enforcement Portal</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  Dedicated inspector workspace for roadside plate checks, Schedule B citation issuance, and patrol schedules.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 py-4">
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-white">Treasury &amp; Revenue Portal</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  Exclusive Telebirr &amp; CBE Birr settlement console, deposit reconciliation, and document release verification.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>{ethDate} · Hawassa, Sidama</span>
          <span>© 2026 Hawassa City Administration</span>
        </div>
      </aside>

      {/* Right Role-Separated Authentication Panel */}
      <main className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16 lg:py-10 xl:col-span-5">
        <div className="flex items-center justify-end">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
            <Globe className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span className="sr-only">Select language</span>
            <select
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as Language)}
              className="rounded-md border border-[#E2E8E5] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:border-slate-300"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          {!forgotMode ? (
            <>
              <p className="text-xs font-semibold text-slate-500">Select your authorized portal</p>

              {/* Strict Role Selector Tabs */}
              <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-[#E2E8E5] bg-slate-100/80 p-1" role="tablist" aria-label="Role portal selector">
                {ROLE_ORDER.map(({ role, icon: Icon }) => {
                  const active = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectRole(role)}
                      className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2.5 text-center text-[11px] font-semibold transition-all ${
                        active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon
                        className="h-4 w-4"
                        style={{ color: active ? ROLE_POLICIES[role].badgeColor : undefined }}
                        aria-hidden="true"
                      />
                      <span className="leading-tight whitespace-nowrap">
                        {role === 'Field Inspector'
                          ? 'Inspector'
                          : role === 'Treasury Officer'
                          ? 'Treasury'
                          : 'Admin'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                <span
                  className="inline-block rounded-md px-2.5 py-1 text-[11px] font-semibold"
                  style={{ backgroundColor: policy.badgeBg, color: policy.badgeColor }}
                >
                  {policy.portalName}
                </span>
                <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900">
                  {selectedRole} sign in
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{policy.description}</p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-700">
                    {t.login.email}
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={policy.demoEmail}
                    className="mt-1.5 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B5D4A] focus:outline-none"
                    autoComplete="email"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="block text-xs font-medium text-slate-700">
                      {t.login.password}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setResetSent(false);
                        setError('');
                      }}
                      className="text-xs font-medium text-[#0B5D4A] hover:underline"
                    >
                      {t.login.forgotPassword}
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B5D4A] focus:outline-none"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="rounded-md bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors ${accentBg}`}
                >
                  <span>Enter {policy.shortLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <p className="mt-5 text-center text-[11px] text-slate-500">
                Demo account: <span className="font-mono font-medium text-slate-700">{policy.demoName}</span> · Badge{' '}
                <span className="font-mono">{policy.demoBadge}</span>
              </p>
            </>
          ) : (
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Reset password</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                Enter your municipal email address and we will simulate sending a secure reset instruction.
              </p>

              {resetSent ? (
                <div className="mt-6 rounded-lg border border-[#0B5D4A]/20 bg-[#E6F2EE] p-4">
                  <div className="flex items-start gap-2.5 text-sm font-medium text-[#0B5D4A]">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p>Reset link queued</p>
                      <p className="mt-1 text-xs font-normal text-slate-700">
                        In production, a one-time recovery link is sent to <span className="font-mono">{email}</span>.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleResetSubmit} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="reset-email" className="block text-xs font-medium text-slate-700">
                      {t.login.email}
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B5D4A] focus:outline-none"
                    />
                  </div>
                  {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#0B5D4A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#08493A]"
                  >
                    Send reset link
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setResetSent(false);
                  setError('');
                }}
                className="mt-5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline"
              >
                ← Return to sign in
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400">
          Each role is strictly isolated. Log out to switch portals.
        </p>
      </main>
    </div>
  );
}
