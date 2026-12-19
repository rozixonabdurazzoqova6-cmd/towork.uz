import { LogIn, LogOut, Sparkles } from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { AppStep, Language } from '../types/interview';
import type { Translations } from '../data/i18n';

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
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => currentStep !== 3 && onGoHome()}
          title={t.guestLanding.nav.home}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-slate-900">
              towork<span className="text-blue-600">.uz</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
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
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                  } ${step.clickable ? 'cursor-pointer hover:opacity-90' : 'cursor-default'}`}
                >
                  {step.label}
                </button>
                {index < steps.length - 1 && (
                  <span className="h-px w-3 bg-slate-200" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions: Language Switcher & Auth */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase transition-all ${
                  lang === code
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {user ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 pl-1.5 pr-1 py-1">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-[11px] font-bold text-white"
                title={user.email}
              >
                {user.fullName.trim().charAt(0).toUpperCase() || 'U'}
              </span>
              <span className="hidden max-w-[110px] truncate text-xs font-semibold text-slate-700 sm:inline">
                {user.fullName}
              </span>
              <button
                type="button"
                onClick={onLogout}
                title={t.auth.navLogout}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-white hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t.auth.navLogout}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs shadow-blue-600/20 transition hover:bg-blue-700"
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
