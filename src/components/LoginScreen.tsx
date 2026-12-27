import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import { B2B_I18N } from '../data/b2bI18n';
import type { AuthMode, AuthUser, UserRole } from '../types/auth';
import type { Language } from '../types/interview';
import { login, register } from '../utils/authService';
import { PrismLogo3D, PrismMiniIcon } from './PrismLogo3D';

interface LoginScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  initialMode?: AuthMode;
  onAuthSuccess: (user: AuthUser) => void;
  onBack: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

export function LoginScreen({
  lang,
  onChangeLang,
  t,
  initialMode = 'login',
  onAuthSuccess,
  onBack,
}: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [selectedRole, setSelectedRole] = useState<UserRole>('company_admin');
  const [companyName, setCompanyName] = useState('');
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
  const b2b = B2B_I18N[lang];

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
      shakeTimerRef.current = window.setTimeout(() => setShakeCard(false), 380);
    });
  };

  const completeAuth = (user: AuthUser) => {
    setAuthSuccess(true);
    successTimerRef.current = window.setTimeout(() => onAuthSuccess(user), 400);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (authSuccess) return;
    setErrorMsg(null);

    const result =
      mode === 'login'
        ? login(email, password)
        : register(fullName, email, password, selectedRole, companyName);

    if (!result.ok) {
      setErrorMsg(t.auth.errors[result.errorKey]);
      triggerCardShake();
      return;
    }

    completeAuth(result.user);
  };

  const handleRoleDemo = (demoEmail: string, demoPass: string) => {
    if (authSuccess) return;
    setErrorMsg(null);
    const result = login(demoEmail, demoPass);
    if (result.ok) {
      completeAuth(result.user);
    } else {
      setErrorMsg(t.auth.errors[result.errorKey]);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#050B1C] text-[#F5F7FF]">
      {/* Ambient midnight aurora */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 26% 52%, rgba(49, 133, 255, 0.28) 0%, transparent 48%), radial-gradient(circle at 78% 42%, rgba(53, 213, 232, 0.24) 0%, transparent 48%), linear-gradient(180deg, #040816 0%, #07112B 52%, #050B1C 100%)',
          }}
        />
        <div
          className="aurora-pulse absolute -left-[12%] top-[54%] h-[220px] w-[70%] rotate-[18deg] rounded-full blur-[60px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(53,213,232,0.42) 0%, rgba(49,133,255,0.34) 55%, transparent 100%)',
          }}
        />
      </div>

      {/* Top Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1320px] items-center justify-between px-6 pt-6 sm:px-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B1530]/65 px-4 py-1.5 text-xs font-medium text-[#F5F7FF] backdrop-blur-md transition hover:border-[#35D5E8]/45 hover:bg-[#13234B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.auth.backHome}</span>
        </button>

        <div className="flex items-center rounded-full border border-white/15 bg-[#0B1530]/65 p-0.5 backdrop-blur-md">
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase transition ${
                lang === code
                  ? 'bg-[#3185FF]/25 text-[#35D5E8]'
                  : 'text-[#9BAAC5] hover:text-white'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1260px] flex-1 grid-cols-1 items-center gap-10 px-6 py-8 sm:px-10 lg:grid-cols-12">
        {/* Left: Prism Emblem */}
        <section className="flex flex-col items-center lg:col-span-6 lg:items-start">
          <div className="max-w-md text-center lg:text-left">
            <span className="inline-flex rounded-full border border-[#35D5E8]/30 bg-[#3185FF]/15 px-3 py-1 text-[11px] font-semibold text-[#35D5E8]">
              {b2b.slogan}
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#F5F7FF] sm:text-4xl">
              {t.auth.heroTitleStart}
              <span className="bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF] bg-clip-text text-transparent">
                {t.auth.heroTitleHighlight}
              </span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9BAAC5]">{t.auth.heroSubtitle}</p>
          </div>

          <div className="mt-8 hidden sm:flex lg:pl-4">
            <PrismLogo3D />
          </div>
        </section>

        {/* Right: Role-based Auth Card */}
        <section className="flex w-full justify-center lg:col-span-6 lg:justify-end">
          <div
            className={`relative w-full max-w-[460px] overflow-hidden rounded-[22px] border border-white/15 bg-[#0B1530]/82 px-7 py-8 shadow-[0_32px_90px_rgba(0,4,18,0.85)] backdrop-blur-2xl sm:px-9 ${
              shakeCard ? 'animate-shake' : ''
            }`}
          >
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-3">
                <PrismMiniIcon />
                <div>
                  <span className="block text-2xl font-extrabold leading-none text-[#F5F7FF]">
                    ToWork<span className="text-[#35D5E8]">.uz</span>
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-[#9BAAC5]">
                    {t.auth.poweredBy}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-bold text-[#F5F7FF]">
                {mode === 'login' ? t.auth.loginHeading : t.auth.registerHeading}
              </h2>
              <p className="mt-1 text-xs text-[#9BAAC5]">
                {mode === 'login' ? t.auth.loginSubheading : t.auth.registerSubheading}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#050B1C]/70 p-1">
                    {(['company_admin', 'candidate'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRole(r)}
                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                          selectedRole === r
                            ? 'bg-gradient-to-r from-[#3185FF] to-[#35D5E8] text-[#050B1C]'
                            : 'text-[#9BAAC5] hover:text-white'
                        }`}
                      >
                        {b2b.roles[r]}
                      </button>
                    ))}
                  </div>

                  {selectedRole === 'company_admin' && (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#F5F7FF]/90">
                        {b2b.roles.companyNameLabel}
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC5]" />
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder={b2b.roles.companyNamePlaceholder}
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#050B1C]/75 pl-10 pr-4 text-sm text-[#F5F7FF] placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]/70"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#F5F7FF]/90">
                      {t.auth.fullNameLabel}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC5]" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          setErrorMsg(null);
                        }}
                        placeholder={t.auth.fullNamePlaceholder}
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#050B1C]/75 pl-10 pr-4 text-sm text-[#F5F7FF] placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]/70"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#F5F7FF]/90">
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC5]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder={t.auth.emailPlaceholder}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#050B1C]/75 pl-10 pr-4 text-sm text-[#F5F7FF] placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]/70"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-[#F5F7FF]/90">
                    {t.auth.passwordLabel}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setShowForgotHint((v) => !v)}
                      className="text-[11px] font-medium text-[#35D5E8] hover:underline"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC5]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder={t.auth.passwordPlaceholder}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#050B1C]/75 pl-10 pr-10 text-sm text-[#F5F7FF] placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9BAAC5] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === 'login' && showForgotHint && (
                  <p className="mt-2 rounded-lg border border-[#35D5E8]/25 bg-[#3185FF]/10 px-3 py-1.5 text-[11px] text-[#35D5E8]">
                    hr@towork.uz / demo1234 • admin@towork.uz / admin1234 • candidate@towork.uz / demo1234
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
                className="h-11 w-full rounded-xl bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF] text-sm font-bold text-[#050B1C] shadow-[0_10px_28px_rgba(49,133,255,0.4)] transition hover:brightness-110 disabled:opacity-60"
              >
                {mode === 'login' ? t.auth.submitLogin : t.auth.submitRegister}
              </button>
            </form>

            {/* Quick Role Demo Access */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] text-[#9BAAC5]">{t.auth.orDivider}</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleDemo('hr@towork.uz', 'demo1234')}
                className="flex flex-col items-center gap-1 rounded-xl border border-white/12 bg-white/[0.03] px-2 py-2.5 text-[11px] font-semibold text-[#F5F7FF] transition hover:border-[#35D5E8]/45 hover:bg-white/[0.07]"
              >
                <Building2 className="h-4 w-4 text-[#35D5E8]" />
                <span className="text-center leading-tight">{b2b.roles.quickHrDemo}</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleDemo('candidate@towork.uz', 'demo1234')}
                className="flex flex-col items-center gap-1 rounded-xl border border-white/12 bg-white/[0.03] px-2 py-2.5 text-[11px] font-semibold text-[#F5F7FF] transition hover:border-[#35D5E8]/45 hover:bg-white/[0.07]"
              >
                <Sparkles className="h-4 w-4 text-[#8768FF]" />
                <span className="text-center leading-tight">{b2b.roles.quickCandDemo}</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleDemo('admin@towork.uz', 'admin1234')}
                className="flex flex-col items-center gap-1 rounded-xl border border-white/12 bg-white/[0.03] px-2 py-2.5 text-[11px] font-semibold text-[#F5F7FF] transition hover:border-[#35D5E8]/45 hover:bg-white/[0.07]"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span className="text-center leading-tight">{b2b.roles.quickAdminDemo}</span>
              </button>
            </div>

            <p className="mt-6 text-center text-xs text-[#9BAAC5]">
              {mode === 'login' ? t.auth.noAccountPrompt : t.auth.hasAccountPrompt}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setErrorMsg(null);
                }}
                className="font-semibold text-[#35D5E8] hover:underline"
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
