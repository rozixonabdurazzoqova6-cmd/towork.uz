import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import type {
  DifficultyLevel,
  DirectionId,
  Language,
  PersonaId,
} from '../types/interview';
import { DIFFICULTIES, DIRECTIONS, PERSONAS } from '../data/presets';
import type { Translations } from '../data/i18n';

interface LandingSetupScreenProps {
  lang: Language;
  t: Translations;
  direction: DirectionId;
  difficulty: DifficultyLevel;
  persona: PersonaId;
  onSelectDirection: (d: DirectionId) => void;
  onSelectDifficulty: (l: DifficultyLevel) => void;
  onSelectPersona: (p: PersonaId) => void;
  onContinue: () => void;
}

const DIRECTION_ICONS: Record<DirectionId, typeof Code2> = {
  backend: Terminal,
  frontend: Layers,
  marketing: TrendingUp,
  finance: BarChart3,
};

const PERSONA_ICONS: Record<PersonaId, typeof Sparkles> = {
  mentor: GraduationCap,
  hr: UserCheck,
  techlead: Cpu,
};

export function LandingSetupScreen({
  lang,
  t,
  direction,
  difficulty,
  persona,
  onSelectDirection,
  onSelectDifficulty,
  onSelectPersona,
  onContinue,
}: LandingSetupScreenProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      {/* Hero Section */}
      <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {t.hero.titleStart}
            <span className="text-blue-600">{t.hero.titleHighlight}</span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#setup-panel"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700"
            >
              <span>{t.hero.ctaPrimary}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#pipeline"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <span>{t.hero.ctaSecondary}</span>
            </a>
          </div>
        </div>

        {/* Hero Deep-Dive Preview Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.hero.previewLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3 w-3" />
                PII Protected
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-600 border border-slate-200/70">
                {t.hero.previewResumeTag}
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-sm font-medium leading-relaxed text-slate-800">
                  {t.hero.previewQuestion}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>{t.hero.previewCoachingBadge}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/90">
                  {t.hero.previewCoachingText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Differentiators */}
      <section className="mt-16">
        <div className="max-w-2xl">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {t.differentiators.heading}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">{t.differentiators.subheading}</p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {t.differentiators.items.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 font-mono text-xs font-bold text-blue-600">
                0{idx + 1}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Setup Panel */}
      <section
        id="setup-panel"
        className="mt-16 scroll-mt-20 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {t.setup.heading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.setup.subheading}</p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <Briefcase className="h-3.5 w-3.5" />
            MVP v1.0 • 5 AI Savol
          </span>
        </div>

        {/* 1. Direction */}
        <div className="mt-6">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t.setup.directionLabel}
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DIRECTIONS.map((item) => {
              const Icon = DIRECTION_ICONS[item.id];
              const selected = direction === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDirection(item.id)}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/15'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          selected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-slate-900">
                      {item.title[lang]}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {item.subtitle[lang]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Difficulty & 3. Persona */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.setup.difficultyLabel}
            </label>
            <div className="mt-3 space-y-2.5">
              {DIFFICULTIES.map((lvl) => {
                const selected = difficulty === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onSelectDifficulty(lvl.id)}
                    className={`flex w-full items-start justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                      selected
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">{lvl.title[lang]}</div>
                      <div className="mt-0.5 text-xs text-slate-500">{lvl.description[lang]}</div>
                    </div>
                    <span
                      className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                        selected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.setup.personaLabel}
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {PERSONAS.map((p) => {
                const Icon = PERSONA_ICONS[p.id];
                const selected = persona === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPersona(p.id)}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex rounded-lg border p-2 ${p.accentClass}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-slate-900">{p.name[lang]}</h3>
                      <p className="text-[11px] font-semibold text-slate-500">{p.role[lang]}</p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.tone[lang]}</p>
                    </div>
                    <div className="mt-3 border-t border-slate-100 pt-2 text-[11px] font-semibold text-blue-700">
                      {p.focus[lang]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 sm:w-auto"
          >
            <span>{t.setup.startBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Pipeline */}
      <section id="pipeline" className="mt-16 scroll-mt-20">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {t.pipeline.heading}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.pipeline.steps.map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-xs font-bold text-blue-600">STEP {item.step}</div>
              <h3 className="mt-2 text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Algorix Team */}
      <footer className="mt-16 rounded-2xl border border-slate-200 bg-white px-6 py-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <div className="text-sm font-bold text-slate-900">{t.footer.teamTitle}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{t.footer.teamDesc}</p>
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
            {t.footer.mvpNote}
          </span>
        </div>
      </footer>
    </main>
  );
}
