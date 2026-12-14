import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { AuthMode, AuthUser } from '../types/auth';
import type { Language } from '../types/interview';
import { login, register } from '../utils/authService';
import { MascotTrio, type PetMood } from './MascotTrio';

interface LoginScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  onAuthSuccess: (user: AuthUser) => void;
  onBack: () => void;
}

type FocusedField = 'name' | 'email' | 'password' | null;

const LANGS: Language[] = ['uz', 'ru', 'en'];
const FEATURE_ICONS = [Sparkles, FileText, Target, ShieldCheck] as const;

export function LoginScreen({
  lang,
  onChangeLang,
  t,
  onAuthSuccess,
  onBack,
}: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);

  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  const typingTimerRef = useRef<number | undefined>(undefined);
  const successTimerRef = useRef<number | undefined>(undefined);
  const shakeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerTyping = () => {
    setIsTyping(true);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
    }, 900);
  };

  const triggerCardShake = () => {
    setShakeCard(false);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    requestAnimationFrame(() => {
      setShakeCard(true);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakeCard(false);
      }, 380);
    });
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setShowForgotHint(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (authSuccess) return;
    setErrorMsg(null);

    const result =
      mode === 'login'
        ? login(email, password)
        : register(fullName, email, password);

    if (!result.ok) {
      setErrorMsg(t.auth.errors[result.errorKey]);
      triggerCardShake();
      return;
    }

    setAuthSuccess(true);
    setFocusedField(null);
    setIsTyping(false);
    successTimerRef.current = window.setTimeout(() => {
      onAuthSuccess(result.user);
    }, 620);
  };

  const petMood: PetMood = authSuccess
    ? 'happy'
    : showPassword && (focusedField === 'password' || password.length > 0)
      ? 'peek'
      : focusedField !== null || isTyping
        ? 'shy'
        : 'idle';

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#030816] text-white">
      {/* Ambient cosmic & neon-cyan glassmorphism backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 72%, rgba(29, 78, 216, 0.34), transparent 46%), radial-gradient(circle at 82% 24%, rgba(56, 189, 248, 0.28), transparent 45%), linear-gradient(135deg, #020614 0%, #051232 52%, #020718 100%)',
          }}
        />
        {/* Bottom-left sweeping cyan light streak */}
        <div
          className="aurora-pulse absolute -bottom-24 -left-24 h-[420px] w-[620px] -rotate-12 rounded-full blur-3xl"
          style={{
            background:
              'linear-gradient(90deg, rgba(14,165,233,0.34) 0%, rgba(59,130,246,0.22) 55%, transparent 100%)',
          }}
        />
        {/* Top-right sweeping electric-blue glow */}
        <div
          className="aurora-pulse absolute -top-28 right-0 h-[440px] w-[520px] rotate-12 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 60% 40%, rgba(56,189,248,0.38), rgba(37,99,235,0.16) 60%, transparent 80%)',
          }}
        />
        {/* Subtle geometric watermark on bottom-right */}
        <svg
          viewBox="0 0 240 240"
          className="absolute -bottom-8 -right-6 h-56 w-56 text-sky-300 opacity-[0.06]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="20" y="20" width="84" height="84" rx="22" />
          <path d="M 124 20 H 184 A 24 24 0 0 1 208 44 V 104 H 148 A 24 24 0 0 1 124 80 Z" />
          <rect x="20" y="124" width="84" height="84" rx="18" />
          <path d="M 166 122 Q 168 164 210 166 Q 168 168 166 210 Q 164 168 122 166 Q 164 164 166 122 Z" />
        </svg>
      </div>

      {/* Top minimal navigation bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-5 sm:px-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-sky-400/40 hover:bg-white/[0.1] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.auth.backHome}</span>
        </button>

        <div className="flex items-center rounded-xl border border-white/12 bg-white/[0.05] p-0.5 backdrop-blur-md">
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase transition-all ${
                lang === code
                  ? 'bg-sky-500/25 text-sky-200 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </header>

      {/* Main 8-column composition: Left 5/8 Mascot Stage, Right 3/8 Glass Card */}
      <main className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-6 py-8 sm:px-10 lg:grid-cols-8 lg:gap-10 lg:py-8">
        {/* Left 5/8: Headline + Minimalist 2D Mascots + 4 Subtle Feature Icons */}
        <section className="flex flex-col items-center justify-between gap-7 lg:col-span-5 lg:items-start">
          <div className="max-w-xl text-center lg:text-left">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
              {t.auth.heroTitleStart}
              <span className="bg-gradient-to-r from-[#818cf8] via-[#38bdf8] to-[#34d399] bg-clip-text text-transparent">
                {t.auth.heroTitleHighlight}
              </span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300/80 sm:text-base mx-auto lg:mx-0">
              {t.auth.heroSubtitle}
            </p>
          </div>

          <div className="flex w-full justify-center lg:justify-start">
            <MascotTrio mood={petMood} statusLabel={t.auth.petStatus[petMood]} />
          </div>

          <div className="grid w-full max-w-[540px] grid-cols-2 gap-4 pt-1 sm:grid-cols-4">
            {t.auth.features.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <div
                  key={feat.title}
                  className="flex flex-col items-center text-center lg:items-start lg:text-left"
                >
                  <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-sky-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-100">
                    {feat.title}
                  </span>
                  <span className="text-[11px] text-slate-400">{feat.subtitle}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 3/8: Frosted Glassmorphic Auth Card */}
        <section className="flex w-full items-center justify-center lg:col-span-3 lg:justify-end">
          <div
            className={`relative w-full max-w-[440px] overflow-hidden rounded-[28px] border border-white/15 bg-[#091536]/60 p-7 backdrop-blur-2xl shadow-[0_24px_80px_rgba(2,8,28,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] sm:p-9 lg:max-w-none ${
              shakeCard ? 'animate-shake' : ''
            }`}
          >
            {/* Top-right inner glass reflection */}
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl"
              aria-hidden="true"
            />

            {/* Brand Header */}
            <div className="relative flex flex-col items-center text-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#818cf8] via-[#38bdf8] to-[#34d399] text-slate-950 shadow-lg shadow-sky-500/25">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="text-left">
                  <span className="block text-2xl font-extrabold tracking-tight text-white">
                    towork<span className="text-sky-400">.uz</span>
                  </span>
                  <span className="block text-[11px] font-medium text-sky-200/75">
                    {t.auth.poweredBy}
                  </span>
                </div>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="mt-6 grid w-full grid-cols-2 rounded-xl border border-white/10 bg-white/[0.04] p-1">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    mode === 'login'
                      ? 'bg-gradient-to-r from-[#2b73ff] to-[#38bdf8] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.auth.loginTab}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    mode === 'register'
                      ? 'bg-gradient-to-r from-[#2b73ff] to-[#38bdf8] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.auth.registerTab}
                </button>
              </div>
            </div>

            {/* Card Heading */}
            <div className="relative mt-6">
              <h2 className="text-xl font-bold text-white">
                {mode === 'login' ? t.auth.loginHeading : t.auth.registerHeading}
              </h2>
              <p className="mt-1 text-xs text-slate-300/75">
                {mode === 'login'
                  ? t.auth.loginSubheading
                  : t.auth.registerSubheading}
              </p>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="relative mt-5 space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="mb-1.5 block text-xs font-medium text-slate-200"
                  >
                    {t.auth.fullNameLabel}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-fullname"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      placeholder={t.auth.fullNamePlaceholder}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() =>
                        setFocusedField((prev) => (prev === 'name' ? null : prev))
                      }
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrorMsg(null);
                        triggerTyping();
                      }}
                      className="w-full rounded-xl border border-white/12 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400/65 outline-none transition focus:border-sky-400/70 focus:bg-white/[0.08] focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    placeholder={t.auth.emailPlaceholder}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() =>
                      setFocusedField((prev) => (prev === 'email' ? null : prev))
                    }
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg(null);
                      triggerTyping();
                    }}
                    className="w-full rounded-xl border border-white/12 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400/65 outline-none transition focus:border-sky-400/70 focus:bg-white/[0.08] focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-medium text-slate-200"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setShowForgotHint((prev) => !prev)}
                      className="text-[11px] font-medium text-sky-400 transition hover:text-sky-300"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    placeholder={t.auth.passwordPlaceholder}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() =>
                      setFocusedField((prev) =>
                        prev === 'password' ? null : prev
                      )
                    }
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                      triggerTyping();
                    }}
                    className="w-full rounded-xl border border-white/12 bg-white/[0.04] py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-400/65 outline-none transition focus:border-sky-400/70 focus:bg-white/[0.08] focus:ring-2 focus:ring-sky-400/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {mode === 'login' && showForgotHint && (
                  <p className="mt-2 rounded-lg border border-sky-400/25 bg-sky-500/10 px-3 py-1.5 text-[11px] text-sky-200">
                    {t.auth.forgotHint}
                  </p>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              {authSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.auth.successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authSuccess}
                className="mt-2 w-full rounded-xl bg-gradient-to-r from-[#2b73ff] via-[#3498ff] to-[#42d3ff] py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(45,148,255,0.38)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {mode === 'login' ? t.auth.submitLogin : t.auth.submitRegister}
              </button>
            </form>

            {/* Bottom mode switch link */}
            <p className="relative mt-6 text-center text-xs text-slate-400">
              {mode === 'login' ? t.auth.noAccountPrompt : t.auth.hasAccountPrompt}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-semibold text-sky-400 transition hover:text-sky-300"
              >
                {mode === 'login' ? t.auth.noAccountAction : t.auth.hasAccountAction}
              </button>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
