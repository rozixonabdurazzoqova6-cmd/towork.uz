import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Sparkles } from 'lucide-react';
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
  const [rememberMe, setRememberMe] = useState(true);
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
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#eef1f6] text-slate-900">
      {/* Soft pastel ambient orbs behind the frosted glass card & stage */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="aurora-pulse absolute -top-24 right-[6%] h-[420px] w-[420px] rounded-full bg-sky-300/55 blur-[95px]" />
        <div className="aurora-pulse absolute bottom-[-60px] right-[2%] h-[400px] w-[420px] rounded-full bg-indigo-300/45 blur-[100px]" />
        <div className="absolute top-[28%] right-[24%] h-[340px] w-[340px] rounded-full bg-pink-300/45 blur-[95px]" />
        <div className="absolute -bottom-24 left-[8%] h-[360px] w-[460px] rounded-full bg-teal-200/40 blur-[95px]" />
      </div>

      {/* Whisper-quiet floating top bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1360px] items-center justify-between px-6 pt-5 sm:px-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-md transition hover:bg-white/90 hover:text-slate-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.auth.backHome}</span>
        </button>

        <div className="flex items-center rounded-full border border-white/80 bg-white/60 p-0.5 shadow-xs backdrop-blur-md">
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase transition-all ${
                lang === code
                  ? 'bg-slate-950 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </header>

      {/* Main 8-column composition: Left 5/8 Pure Mascot Stage, Right 3/8 Frosted Glass Card */}
      <main className="relative z-10 mx-auto grid w-full max-w-[1320px] flex-1 grid-cols-1 items-center gap-8 px-6 py-6 sm:px-10 lg:grid-cols-8 lg:gap-6 lg:py-8">
        {/* Left 5/8: Pure oversized flat 2D characters anchored cleanly */}
        <section className="order-2 flex flex-col items-center justify-end self-stretch pt-2 lg:order-1 lg:col-span-5 lg:pt-8">
          <MascotTrio mood={petMood} />
        </section>

        {/* Right 3/8: Frosted Glass ("Shisha") Auth Card */}
        <section className="order-1 flex w-full items-center justify-center lg:order-2 lg:col-span-3 lg:justify-end">
          <div
            className={`relative w-full max-w-[430px] overflow-hidden rounded-[32px] border border-white/85 bg-white/55 p-8 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14),0_0_0_1px_rgba(15,23,42,0.03),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.45)] sm:p-10 lg:max-w-none ${
              shakeCard ? 'animate-shake' : ''
            }`}
          >
            {/* Subtle diagonal glass sheen layer */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/60 via-white/10 to-white/25"
              aria-hidden="true"
            />

            {/* Tiny centered dark brand emblem */}
            <div className="relative flex flex-col items-center text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="mt-2 text-[11px] font-bold tracking-wide text-slate-600">
                towork<span className="text-blue-600">.uz</span>
              </span>

              <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-[28px]">
                {mode === 'login' ? t.auth.loginHeading : t.auth.registerHeading}
              </h1>
              <p className="mt-1.5 text-xs text-slate-500">
                {mode === 'login'
                  ? t.auth.loginSubheading
                  : t.auth.registerSubheading}
              </p>
            </div>

            {/* Minimal underline-input Auth Form */}
            <form onSubmit={handleSubmit} className="relative mt-8 space-y-5" noValidate>
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t.auth.fullNameLabel}
                  </label>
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
                    className="w-full border-b border-slate-300/90 bg-transparent py-2.5 text-sm font-medium text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-slate-950"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t.auth.emailLabel}
                </label>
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
                  className="w-full border-b border-slate-300/90 bg-transparent py-2.5 text-sm font-medium text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t.auth.passwordLabel}
                </label>
                <div className="relative">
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
                    className="w-full border-b border-slate-300/90 bg-transparent py-2.5 pr-9 text-sm font-medium text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-slate-950"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:text-slate-950"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-slate-950"
                      />
                      <span>{t.auth.rememberMe}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotHint((prev) => !prev)}
                      className="text-xs font-medium text-slate-500 transition hover:text-slate-950"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  </div>

                  {showForgotHint && (
                    <p className="mt-2.5 rounded-xl border border-sky-200/80 bg-sky-50/75 px-3 py-2 text-[11px] font-medium text-sky-900 backdrop-blur-xs">
                      {t.auth.forgotHint}
                    </p>
                  )}
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200/90 bg-rose-50/80 px-3.5 py-2.5 text-xs font-medium text-rose-700 backdrop-blur-xs"
                >
                  {errorMsg}
                </div>
              )}

              {authSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200/90 bg-emerald-50/85 px-3.5 py-2.5 text-xs font-medium text-emerald-700 backdrop-blur-xs">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.auth.successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authSuccess}
                className="mt-2 w-full rounded-full bg-slate-950 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(15,23,42,0.45)] transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {mode === 'login' ? t.auth.submitLogin : t.auth.submitRegister}
              </button>
            </form>

            {/* Bottom mode switch link */}
            <p className="relative mt-8 text-center text-xs text-slate-500">
              {mode === 'login' ? t.auth.noAccountPrompt : t.auth.hasAccountPrompt}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-semibold text-slate-950 transition hover:underline"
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
