import { LogIn, LogOut } from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { AppStep, Language } from '../types/interview';
import type { Translations } from '../data/i18n';
import { PrismMiniIcon } from './PrismLogo3D';

interface NavbarProps {
  currentStep: AppStep;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onNavigateStep: (step: AppStep) => void;
  onGoHome: () => void;
  canAccessResume: boolean;
  user: AuthUser | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  t: Translations;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

export function Navbar({
  currentStep,
  lang,
  onChangeLang,
  onNavigateStep,
  onGoHome,
  canAccessResume,
  user,
  onOpenLogin,
  onLogout,
  t,
}: NavbarProps) {
  const steps: { id: AppStep; label: string; clickable: boolean }[] = [
    { id: 1, label: t.steps[1], clickable: currentStep !== 3 },
    { id: 2, label: t.steps[2], clickable: canAccessResume && currentStep !== 3 },
    { id: 3, label: t.steps[3], clickable: false },
    { id: 4, label: t.steps[4], clickable: false },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-sky-200/[0.09] bg-[#040b22]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => currentStep !== 3 && onGoHome()}
          title={t.guestLanding.nav.home}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
        >
          <div className="scale-[0.82] -my-1 -ml-1">
            <PrismMiniIcon />
          </div>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-white">
              towork<span className="text-sky-400">.uz</span>
            </span>
            <span className="hidden text-[11px] font-medium text-sky-200/55 sm:block">
              {t.brandTag}
            </span>
          </div>
        </button>

        {/* 4-Step Progress Bar */}
        <nav aria-label="Progress" className="hidden items-center gap-1.5 md:flex">
          {steps.map((step, index) => {
            const isActive = currentStep === step.id;
            const isDone = currentStep > step.id;
            return (
              <div key={step.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!step.clickable}
                  onClick={() => step.clickable && onNavigateStep(step.id)}
                  className={`rounded-full px-3.5 py-1 text-xs transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] font-bold text-slate-950 shadow-[0_6px_18px_rgba(56,189,248,0.28)]'
                      : isDone
                        ? 'border border-emerald-400/30 bg-emerald-400/15 font-semibold text-emerald-300'
                        : 'border border-sky-200/10 bg-[#081330]/75 font-medium text-sky-100/50'
                  } ${step.clickable ? 'cursor-pointer hover:brightness-110' : 'cursor-default'}`}
                >
                  {step.label}
                </button>
                {index < steps.length - 1 && (
                  <span className="h-px w-3 bg-sky-200/15" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions: Language Switcher & Auth */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center rounded-full border border-sky-200/15 bg-[#07112b]/70 p-0.5 backdrop-blur-md">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase transition-all ${
                  lang === code
                    ? 'border border-sky-300/20 bg-sky-400/20 text-sky-200'
                    : 'text-slate-300/65 hover:text-white'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {user ? (
            <div className="flex items-center gap-1.5 rounded-full border border-sky-200/15 bg-[#081330]/80 py-1 pl-1.5 pr-1.5 backdrop-blur-md">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#2b73ff] to-[#38bdf8] text-[11px] font-bold text-slate-950"
                title={user.email}
              >
                {user.fullName.trim().charAt(0).toUpperCase() || 'U'}
              </span>
              <span className="hidden max-w-[110px] truncate text-xs font-semibold text-sky-100 sm:inline">
                {user.fullName}
              </span>
              <button
                type="button"
                onClick={onLogout}
                title={t.auth.navLogout}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-sky-200/70 transition-colors hover:bg-white/[0.08] hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t.auth.navLogout}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-[0_6px_18px_rgba(56,189,248,0.28)] transition hover:brightness-110"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{t.auth.navLogin}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
