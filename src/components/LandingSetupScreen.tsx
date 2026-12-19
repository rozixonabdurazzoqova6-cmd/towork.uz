import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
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
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      {/* Interactive Setup Panel */}
      <section
        id="setup-panel"
        className="scroll-mt-20 rounded-3xl border border-sky-200/15 bg-[#081330]/68 p-6 shadow-[0_24px_70px_rgba(2,8,28,0.65),inset_0_1px_0_rgba(186,230,253,0.14)] backdrop-blur-2xl sm:p-8"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-sky-200/[0.09] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {t.setup.heading}
            </h2>
            <p className="mt-1 text-sm text-sky-100/65">{t.setup.subheading}</p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-200/15 bg-[#050d24]/80 px-3 py-1 text-xs font-semibold text-sky-200/80">
            <Briefcase className="h-3.5 w-3.5 text-sky-300" />
            MVP v1.0 • 5 AI Savol
          </span>
        </div>

        {/* 1. Direction */}
        <div className="mt-6">
          <label className="text-xs font-bold uppercase tracking-wider text-sky-200/55">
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
                      ? 'border-sky-400/60 bg-sky-400/[0.11] ring-2 ring-sky-400/20 shadow-[0_0_24px_rgba(56,189,248,0.14)]'
                      : 'border-sky-200/[0.1] bg-[#050d24]/70 hover:border-sky-300/30 hover:bg-[#0b183d]/75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
                          selected
                            ? 'bg-gradient-to-br from-[#2b73ff] to-[#38bdf8] text-slate-950 shadow-[0_6px_16px_rgba(56,189,248,0.3)]'
                            : 'bg-sky-400/10 text-sky-300 group-hover:bg-sky-400/20'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full border border-sky-200/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-sky-100/70">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-white">
                      {item.title[lang]}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-sky-100/60">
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
            <label className="text-xs font-bold uppercase tracking-wider text-sky-200/55">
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
                        ? 'border-sky-400/60 bg-sky-400/[0.11] ring-2 ring-sky-400/20 shadow-[0_0_24px_rgba(56,189,248,0.14)]'
                        : 'border-sky-200/[0.1] bg-[#050d24]/70 hover:border-sky-300/30 hover:bg-[#0b183d]/75'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{lvl.title[lang]}</div>
                      <div className="mt-0.5 text-xs text-sky-100/60">{lvl.description[lang]}</div>
                    </div>
                    <span
                      className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 transition-all ${
                        selected
                          ? 'border-sky-300 bg-gradient-to-br from-[#2b73ff] to-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.65)]'
                          : 'border-sky-200/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <label className="text-xs font-bold uppercase tracking-wider text-sky-200/55">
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
                        ? 'border-sky-400/60 bg-sky-400/[0.11] ring-2 ring-sky-400/20 shadow-[0_0_24px_rgba(56,189,248,0.14)]'
                        : 'border-sky-200/[0.1] bg-[#050d24]/70 hover:border-sky-300/30 hover:bg-[#0b183d]/75'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex rounded-lg border p-2 ${p.accentClass}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-white">{p.name[lang]}</h3>
                      <p className="text-[11px] font-semibold text-sky-200/65">{p.role[lang]}</p>
                      <p className="mt-2 text-xs leading-relaxed text-sky-100/60">{p.tone[lang]}</p>
                    </div>
                    <div className="mt-3 border-t border-sky-200/[0.08] pt-2 text-[11px] font-semibold text-sky-300">
                      {p.focus[lang]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end border-t border-sky-200/[0.09] pt-6">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_12px_32px_rgba(45,148,255,0.38)] transition-all hover:brightness-110 active:scale-[0.99] sm:w-auto"
          >
            <span>{t.setup.startBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Pipeline */}
      <section id="pipeline" className="mt-14 scroll-mt-20">
        <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          {t.pipeline.heading}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.pipeline.steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-sky-200/[0.1] bg-[#081330]/55 p-5 backdrop-blur-lg"
            >
              <div className="font-mono text-xs font-bold text-sky-300/80">STEP {item.step}</div>
              <h3 className="mt-2 text-sm font-bold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-sky-100/60">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
