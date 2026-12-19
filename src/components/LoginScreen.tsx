import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LayoutGrid,
  Lock,
  Mail,
  Share2,
  Sparkles,
  User,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { AuthMode, AuthUser } from '../types/auth';
import type { Language } from '../types/interview';
import { login, register } from '../utils/authService';
import { PrismLogo3D, PrismMiniIcon } from './PrismLogo3D';

interface LoginScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  onAuthSuccess: (user: AuthUser) => void;
  onContinueAsGuest: () => void;
  onBack: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];
const FEATURE_ICONS = [LayoutGrid, Share2, Sparkles, CheckCircle2] as const;

export function LoginScreen({
  lang,
  onChangeLang,
  t,
  onAuthSuccess,
  onContinueAsGuest,
  onBack,
}: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  const successTimerRef = useRef<number | undefined>(undefined);
  const shakeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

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

  const completeAuth = (user: AuthUser) => {
    setAuthSuccess(true);
    successTimerRef.current = window.setTimeout(() => {
      onAuthSuccess(user);
    }, 450);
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

    completeAuth(result.user);
  };

  const handleQuickDemo = () => {
    if (authSuccess) return;
    setErrorMsg(null);
    const result = login('demo@towork.uz', 'demo1234');
    if (result.ok) {
      completeAuth(result.user);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#020616] text-white">
      {/* 1:1 Deep Midnight Navy & Sweeping Cyan Light-Beam Background */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Base dark radial vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 26% 52%, rgba(16, 62, 165, 0.34) 0%, transparent 48%), radial-gradient(circle at 78% 42%, rgba(14, 116, 214, 0.32) 0%, transparent 48%), linear-gradient(180deg, #010412 0%, #030d2b 52%, #010411 100%)',
          }}
        />

        {/* Left-to-center sweeping diagonal cyan beam crossing under the 3D glass prism */}
        <div
          className="aurora-pulse absolute top-[54%] -left-[12%] h-[230px] w-[72%] rotate-[19deg] rounded-full blur-[52px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(14, 165, 233, 0.58) 0%, rgba(37, 99, 235, 0.45) 55%, rgba(2, 6, 22, 0) 100%)',
          }}
        />
        <div
          className="absolute top-[63%] -left-[6%] h-[86px] w-[58%] rotate-[19deg] rounded-full blur-[24px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(56, 189, 248, 0.52) 0%, rgba(59, 130, 246, 0.25) 65%, transparent 100%)',
          }}
        />

        {/* Right-edge luminous electric-blue crescent sweeping behind top-right of the glass card */}
        <div
          className="aurora-pulse absolute -top-20 right-[-6%] h-[470px] w-[420px] -rotate-[18deg] rounded-full blur-[64px]"
          style={{
            background:
              'radial-gradient(ellipse at 55% 45%, rgba(37, 165, 255, 0.55) 0%, rgba(29, 78, 216, 0.36) 45%, transparent 74%)',
          }}
        />
        <div
          className="absolute top-[14%] right-[4%] h-[320px] w-[260px] rotate-[16deg] rounded-full blur-[44px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(56, 189, 248, 0.48) 0%, rgba(37, 99, 235, 0.2) 70%, transparent 100%)',
          }}
        />

        {/* Subtle geometric wireframe watermark peeking at bottom-right behind card */}
        <svg
          viewBox="0 0 360 360"
          className="absolute -right-8 -bottom-10 h-60 w-60 text-sky-300 opacity-[0.14]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M 46 28 H 84 C 134 28, 168 62, 168 112 V 150 C 168 161, 160 168, 149 168 H 46 C 35 168, 28 161, 28 150 V 46 C 28 35, 35 28, 46 28 Z" />
          <path d="M 210 28 H 314 C 325 28, 332 35, 332 46 V 84 C 332 134, 298 168, 248 168 H 210 C 199 168, 192 161, 192 150 V 46 C 192 35, 199 28, 210 28 Z" />
          <path d="M 46 192 H 150 C 161 192, 168 199, 168 210 V 314 C 168 325, 161 332, 150 332 H 46 C 35 332, 28 325, 28 314 V 210 C 28 199, 35 192, 46 192 Z" />
          <path d="M 262 188 C 271 188, 275 232, 284 242 C 294 251, 336 254, 336 262 C 336 270, 294 273, 284 282 C 275 292, 271 336, 262 336 C 253 336, 249 292, 240 282 C 230 273, 188 270, 188 262 C 188 254, 230 251, 240 242 C 249 232, 253 188, 262 188 Z" />
        </svg>
      </div>

      {/* Whisper-quiet top utility controls */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1280px] items-center justify-between px-6 pt-5 sm:px-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition hover:border-sky-300/30 hover:bg-white/[0.08] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.auth.backHome}</span>
        </button>

        <div className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5 backdrop-blur-md">
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase transition-all ${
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

      {/* Centered 1:1 Two-Column Composition */}
      <main className="relative z-10 mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 items-center gap-12 px-6 py-8 sm:px-10 lg:grid-cols-12 lg:gap-12 lg:py-6">
        {/* Left Column: Headline + 4-Piece 3D Glass Prism + 4 Monochrome Feature Columns */}
        <section className="flex flex-col items-center lg:col-span-6 lg:items-start lg:pl-6">
          <div className="max-w-[400px] text-center lg:text-left">
            <h1 className="text-[30px] leading-[1.18] font-semibold tracking-tight text-white sm:text-[36px]">
              {t.auth.heroTitleStart}
              <span className="bg-gradient-to-r from-[#9b8cff] via-[#52b6ff] to-[#67e8b3] bg-clip-text text-transparent">
                {t.auth.heroTitleHighlight}
              </span>
            </h1>
            <p className="mx-auto mt-3 max-w-[295px] text-[14px] leading-relaxed text-[#8b9ec4] lg:mx-0">
              {t.auth.heroSubtitle}
            </p>
          </div>

          <div className="mt-8 flex w-full justify-center lg:justify-start">
            <PrismLogo3D />
          </div>

          <div className="mt-7 grid w-full max-w-[390px] grid-cols-4 gap-3 text-center">
            {t.auth.features.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <div key={feat.title} className="flex flex-col items-center">
                  <Icon
                    className="mb-2 h-5 w-5 text-[#8ba3d4]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] leading-[1.35] font-medium text-[#9cb0d6]">
                    {feat.title}
                  </span>
                  <span className="text-[11px] leading-[1.35] text-[#788eb8]">
                    {feat.subtitle}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Tall Deep-Blue Luminous Frosted Glass Card */}
        <section className="flex w-full items-center justify-center lg:col-span-6 lg:justify-end">
          <div
            className={`relative w-full max-w-[440px] overflow-hidden rounded-[22px] border border-sky-200/20 bg-[linear-gradient(155deg,rgba(13,34,88,0.68)_0%,rgba(6,16,46,0.82)_46%,rgba(4,11,32,0.9)_100%)] px-8 py-9 backdrop-blur-2xl shadow-[0_32px_90px_rgba(0,4,18,0.85),inset_0_1px_0_rgba(255,255,255,0.28)] sm:px-10 sm:py-10 ${
              shakeCard ? 'animate-shake' : ''
            }`}
          >
            {/* Inner top-right electric-blue rim glow */}
            <div
              className="pointer-events-none absolute -top-16 -right-16 h-72 w-72 rounded-full bg-sky-400/30 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.1)_0%,transparent_42%,rgba(56,189,248,0.06)_100%)]"
              aria-hidden="true"
            />

            {/* Centered Brand Lockup */}
            <div className="relative flex flex-col items-center">
              <div className="flex items-center gap-3">
                <PrismMiniIcon />
                <div className="text-left">
                  <span className="block text-[30px] leading-none font-bold tracking-tight text-white">
                    towork<span className="text-sky-400">.uz</span>
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-slate-300/80">
                    {t.auth.poweredBy}
                  </span>
                </div>
              </div>
            </div>

            {/* Left-aligned Heading */}
            <div className="relative mt-8">
              <h2 className="text-[21px] font-semibold tracking-tight text-white">
                {mode === 'login' ? t.auth.loginHeading : t.auth.registerHeading}
              </h2>
              <p className="mt-1 text-[13px] text-[#7f94be]">
                {mode === 'login'
                  ? t.auth.loginSubheading
                  : t.auth.registerSubheading}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="relative mt-6 space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="mb-1.5 block text-[12px] font-medium text-slate-200"
                  >
                    {t.auth.fullNameLabel}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#647aa6]" />
                    <input
                      id="auth-fullname"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      placeholder={t.auth.fullNamePlaceholder}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrorMsg(null);
                      }}
                      className="h-11 w-full rounded-[10px] border border-white/15 bg-[#06112d]/65 pr-4 pl-10 text-[13px] text-white placeholder:text-[#5c729c] outline-none transition focus:border-sky-400/70 focus:bg-[#08173c]/80 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-[12px] font-medium text-slate-200"
                >
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#647aa6]" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    placeholder={t.auth.emailPlaceholder}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg(null);
                    }}
                    className="h-11 w-full rounded-[10px] border border-white/15 bg-[#06112d]/65 pr-4 pl-10 text-[13px] text-white placeholder:text-[#5c729c] outline-none transition focus:border-sky-400/70 focus:bg-[#08173c]/80 focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="auth-password"
                    className="text-[12px] font-medium text-slate-200"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setShowForgotHint((prev) => !prev)}
                      className="text-[11px] font-medium text-[#5ea3ff] transition hover:text-sky-300"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#647aa6]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    placeholder={t.auth.passwordPlaceholder}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    className="h-11 w-full rounded-[10px] border border-white/15 bg-[#06112d]/65 pr-10 pl-10 text-[13px] text-white placeholder:text-[#5c729c] outline-none transition focus:border-sky-400/70 focus:bg-[#08173c]/80 focus:ring-2 focus:ring-sky-400/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#647aa6] transition hover:text-white"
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
                  className="rounded-[10px] border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              {authSuccess && (
                <div className="flex items-center gap-2 rounded-[10px] border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.auth.successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authSuccess}
                className="mt-1 h-11 w-full rounded-[10px] bg-gradient-to-r from-[#2c72ff] via-[#349bff] to-[#5ee2ff] text-[14px] font-semibold text-white shadow-[0_8px_28px_rgba(48,156,255,0.4)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {mode === 'login' ? t.auth.submitLogin : t.auth.submitRegister}
              </button>
            </form>

            {/* "or" Divider */}
            <div className="relative my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/12" />
              <span className="text-[11px] font-medium text-[#7085ad]">
                {t.auth.orDivider}
              </span>
              <div className="h-px flex-1 bg-white/12" />
            </div>

            {/* Two Outlined Dark-Glass Secondary Action Buttons */}
            <div className="relative space-y-2.5">
              <button
                type="button"
                onClick={handleQuickDemo}
                disabled={authSuccess}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-[10px] border border-white/15 bg-white/[0.02] text-[13px] font-medium text-slate-200 transition hover:border-sky-300/35 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Building2 className="h-4 w-4 text-[#7c94c2]" />
                <span>{t.auth.quickDemoBtn}</span>
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                disabled={authSuccess}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-[10px] border border-white/15 bg-white/[0.02] text-[13px] font-medium text-slate-200 transition hover:border-sky-300/35 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                <KeyRound className="h-4 w-4 text-[#7c94c2]" />
                <span>{t.auth.guestAccessBtn}</span>
              </button>
            </div>

            {/* Bottom Footer Link */}
            <p className="relative mt-7 text-center text-[12px] text-[#7c91b8]">
              {mode === 'login' ? t.auth.noAccountPrompt : t.auth.hasAccountPrompt}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-medium text-[#5ea3ff] transition hover:text-sky-300"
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
