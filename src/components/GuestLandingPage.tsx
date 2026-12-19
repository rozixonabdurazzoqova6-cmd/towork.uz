import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  Paperclip,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { DirectionId, Language } from '../types/interview';
import type { Translations } from '../data/i18n';
import { DIRECTIONS } from '../data/presets';

interface GuestLandingPageProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  user: AuthUser | null;
  onEnterApp: (preselectedDirection?: DirectionId) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

function GlassRectAccent() {
  return (
    <svg
      viewBox="0 0 120 150"
      className="crystal-float-slow pointer-events-none hidden h-32 w-24 select-none drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)] lg:block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rectEdge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
          <stop offset="38%" stopColor="rgba(203,213,225,0.28)" />
          <stop offset="70%" stopColor="rgba(56,189,248,0.4)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.82)" />
        </linearGradient>
        <linearGradient id="rectFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="50%" stopColor="rgba(15,23,42,0.32)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
        </linearGradient>
      </defs>
      <g transform="rotate(-14 60 75)">
        <rect
          x="24"
          y="16"
          width="68"
          height="112"
          rx="10"
          fill="url(#rectFace)"
          stroke="url(#rectEdge)"
          strokeWidth="6"
        />
        <rect
          x="36"
          y="30"
          width="44"
          height="84"
          rx="5"
          fill="rgba(7,8,14,0.22)"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="1.4"
        />
        <path
          d="M27 26 L44 19 L54 19 L34 118 L25 112 Z"
          fill="rgba(255,255,255,0.24)"
        />
        <path
          d="M84 22 L90 26 L88 118 L79 124 Z"
          fill="rgba(15,23,42,0.55)"
        />
      </g>
    </svg>
  );
}

function GlassHexAccent() {
  return (
    <svg
      viewBox="0 0 130 120"
      className="crystal-float-alt pointer-events-none hidden h-28 w-28 select-none drop-shadow-[0_16px_32px_rgba(0,0,0,0.55)] lg:block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hexFill" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="48%" stopColor="rgba(242,182,158,0.10)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
        </linearGradient>
        <linearGradient id="hexStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(244,180,158,0.68)" />
        </linearGradient>
      </defs>
      <g transform="rotate(8 65 60)">
        <polygon
          points="36,16 92,16 116,60 92,104 36,104 12,60"
          fill="url(#hexFill)"
          stroke="url(#hexStroke)"
          strokeWidth="2.2"
        />
        <polygon
          points="40,22 88,22 108,60 88,98 40,98 20,60"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <path
          d="M36 16 L60 60 L12 60 Z"
          fill="rgba(255,255,255,0.07)"
        />
      </g>
    </svg>
  );
}

function GlassPyramidAccent() {
  return (
    <svg
      viewBox="0 0 150 130"
      className="crystal-float-slow pointer-events-none hidden h-32 w-36 select-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.72)] lg:block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pyrLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
          <stop offset="55%" stopColor="rgba(148,163,184,0.14)" />
          <stop offset="100%" stopColor="rgba(15,23,42,0.7)" />
        </linearGradient>
        <linearGradient id="pyrRight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="50%" stopColor="rgba(242,182,158,0.18)" />
          <stop offset="100%" stopColor="rgba(7,8,14,0.78)" />
        </linearGradient>
      </defs>
      <g transform="rotate(-8 75 65)">
        <polygon
          points="72,12 18,108 92,98"
          fill="url(#pyrLeft)"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.5"
        />
        <polygon
          points="72,12 92,98 134,88"
          fill="url(#pyrRight)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.5"
        />
        <polygon
          points="18,108 92,98 134,88"
          fill="rgba(7,8,14,0.52)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
        <line
          x1="72"
          y1="12"
          x2="92"
          y2="98"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.4"
        />
      </g>
    </svg>
  );
}

export function GuestLandingPage({
  lang,
  onChangeLang,
  t,
  user,
  onEnterApp,
  onOpenLogin,
  onLogout,
}: GuestLandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const g = t.guestLanding;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#07080E] text-white">
      {/* Upper Hero Wrapper with Curved Aurora Horizon */}
      <div className="relative overflow-hidden">
        {/* Top Iridescent Horizon Glow */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-x-0 -top-24 h-[520px] opacity-95"
            style={{
              background:
                'radial-gradient(65% 60% at 10% 10%, rgba(242,182,158,0.72) 0%, rgba(196,110,138,0.42) 34%, transparent 68%), radial-gradient(60% 62% at 54% 4%, rgba(62,74,158,0.75) 0%, rgba(30,27,75,0.35) 45%, transparent 72%), radial-gradient(58% 60% at 96% 12%, rgba(16,138,155,0.72) 0%, rgba(14,116,144,0.28) 42%, transparent 72%)',
            }}
          />
          {/* Deep obsidian dome curve carving out the arch like Profico reference */}
          <div
            className="absolute left-1/2 top-[115px] h-[680px] w-[145%] -translate-x-1/2 rounded-[100%]"
            style={{
              background:
                'radial-gradient(50% 42% at 50% 34%, #07080E 64%, rgba(7,8,14,0.92) 78%, transparent 100%)',
            }}
          />
        </div>

        {/* Minimal Transparent Navbar */}
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight text-white transition-opacity hover:opacity-85"
          >
            towork<span className="text-white/60">.uz</span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-xs font-medium text-white/75 md:flex"
          >
            <a href="#about" className="transition-colors hover:text-white">
              {g.nav.about}
            </a>
            <a href="#tracks" className="transition-colors hover:text-white">
              {g.nav.tracks}
            </a>
            <a href="#process" className="transition-colors hover:text-white">
              {g.nav.process}
            </a>
            <a href="#faq" className="transition-colors hover:text-white">
              {g.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-full border border-white/15 bg-black/25 p-0.5 backdrop-blur-md">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase transition-all ${
                    lang === code
                      ? 'bg-white/20 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEnterApp()}
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#07080E] transition hover:bg-slate-200 sm:px-5"
                >
                  {g.nav.enterApp}
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title={g.nav.logout}
                  aria-label={g.nav.logout}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/75 backdrop-blur-md transition hover:border-white/35 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#07080E] transition hover:bg-slate-200"
              >
                {g.nav.login}
              </button>
            )}
          </div>
        </header>

        {/* Centered Display Hero */}
        <section
          id="top"
          className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pb-20 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-24"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-white/60">
            {g.hero.eyebrow}
          </p>

          <h1 className="mt-7 font-bold leading-[0.95] tracking-[-0.045em] text-5xl sm:text-7xl lg:text-[92px]">
            <span className="block text-white">{g.hero.titleLine1}</span>
            <span className="block bg-gradient-to-b from-white via-slate-300/75 to-white/65 bg-clip-text text-transparent">
              {g.hero.titleLine2}
            </span>
          </h1>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onEnterApp()}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-8 py-3 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/55 hover:bg-white/[0.12]"
            >
              <span>{g.hero.startBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-full bg-white px-7 py-3 text-xs font-semibold text-[#07080E] transition hover:bg-slate-200"
              >
                {g.hero.loginBtn}
              </button>
            )}
          </div>
        </section>

        {/* 4-Column Metadata Strip */}
        <section className="relative z-10 border-y border-white/[0.08] bg-white/[0.025] backdrop-blur-sm">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-white/[0.08] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {g.stats.map((stat) => (
              <div key={stat.label} className="px-6 py-5 sm:py-6">
                <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/45">
                  {stat.label}
                </div>
                <div className="mt-1.5 text-sm font-medium text-white sm:text-base">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Benefits Section ("What's in it for you?") with Lower Aurora + Crystals */}
      <section id="about" className="relative overflow-hidden py-24 sm:py-28">
        {/* Lower sweeping aurora glow (teal -> royal indigo -> warm peach) */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-x-0 bottom-0 h-[460px] opacity-90"
            style={{
              background:
                'radial-gradient(52% 65% at 10% 88%, rgba(16,138,155,0.68) 0%, transparent 66%), radial-gradient(48% 62% at 50% 94%, rgba(64,62,145,0.52) 0%, transparent 66%), radial-gradient(54% 68% at 90% 92%, rgba(242,175,148,0.62) 0%, rgba(196,105,134,0.34) 40%, transparent 68%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-32"
            style={{
              background: 'linear-gradient(to top, #07080E 0%, transparent 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          {/* 4-point star */}
          <div className="flex flex-col items-center text-center">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="currentColor" aria-hidden="true">
              <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
            </svg>

            <span className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-md">
              <Paperclip className="h-3 w-3 text-white/60" />
              <span>{g.benefits.pill}</span>
            </span>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {g.benefits.heading}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/60">
              {g.benefits.subheading}
            </p>
          </div>

          {/* 4 Glass Cards with Floating 3D Crystal Accents */}
          <div className="relative mt-16">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {g.benefits.cards.map((card) => (
                <article
                  key={card.number}
                  className="group relative flex min-h-[260px] flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0B0D18]/65 p-6 backdrop-blur-xl transition duration-300 hover:border-white/25 hover:bg-[#101325]/75 sm:min-h-[285px]"
                >
                  <div>
                    <h3 className="text-lg font-medium tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-xs leading-relaxed text-white/60 sm:text-[13px]">
                      {card.desc}
                    </p>
                  </div>
                  <div className="mt-8 text-right font-mono text-base font-medium text-white/30 transition-colors group-hover:text-white/60">
                    {card.number}
                  </div>
                </article>
              ))}
            </div>

            {/* Decorative floating glass geometry (matches Profico reference Image 2) */}
            <div className="pointer-events-none absolute -bottom-10 -left-8 z-20">
              <GlassRectAccent />
            </div>
            <div className="pointer-events-none absolute -bottom-12 left-[63%] z-20 -translate-x-1/2">
              <GlassHexAccent />
            </div>
            <div className="pointer-events-none absolute -bottom-8 -right-8 z-20">
              <GlassPyramidAccent />
            </div>
          </div>
        </div>
      </section>

      {/* Tracks Section ("Courses" equivalent) */}
      <section id="tracks" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1 text-[11px] font-medium text-white/75">
              {g.tracksSection.pill}
            </span>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {g.tracksSection.heading}
            </h2>
            <p className="mt-3 max-w-xl text-sm text-white/60">
              {g.tracksSection.subheading}
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIRECTIONS.map((dir) => (
              <button
                key={dir.id}
                type="button"
                onClick={() => onEnterApp(dir.id)}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 text-left backdrop-blur-lg transition hover:border-white/25 hover:bg-white/[0.07]"
              >
                <div>
                  <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-white/75">
                    {dir.badge}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {dir.title[lang]}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/55">
                    {dir.subtitle[lang]}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs font-semibold text-white/80 group-hover:text-white">
                  <span>{g.tracksSection.startTrackBtn}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="border-t border-white/[0.07] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {g.processSection.heading}
            </h2>
            <p className="mt-2 text-sm text-white/60">{g.processSection.subheading}</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.pipeline.steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
              >
                <div className="font-mono text-xs font-semibold text-white/45">
                  {item.step}
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/55">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="border-t border-white/[0.07] py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {g.faqSection.heading}
          </h2>

          <div className="mt-10 space-y-3">
            {g.faqSection.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.03]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-white transition hover:bg-white/[0.03]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-white/55 transition-transform ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.06] px-5 py-4 text-xs leading-relaxed text-white/65 sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA & Footer */}
      <section className="px-5 pb-16 pt-6 sm:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/12 bg-white/[0.04] px-6 py-14 text-center backdrop-blur-xl sm:px-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(60% 80% at 15% 100%, rgba(16,138,155,0.45), transparent 65%), radial-gradient(60% 80% at 85% 0%, rgba(242,182,158,0.35), transparent 65%)',
            }}
          />
          <div className="relative z-10">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {g.ctaBanner.heading}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/65">
              {g.ctaBanner.subheading}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onEnterApp()}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-semibold text-[#07080E] transition hover:bg-slate-200"
              >
                <span>{g.ctaBanner.startBtn}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="rounded-full border border-white/25 bg-white/[0.05] px-7 py-3 text-xs font-semibold text-white transition hover:border-white/50 hover:bg-white/[0.12]"
                >
                  {g.ctaBanner.loginBtn}
                </button>
              )}
            </div>
          </div>
        </div>

        <footer className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-center text-xs text-white/45 md:flex-row md:text-left">
          <div>
            <span className="font-semibold text-white/80">{t.footer.teamTitle}</span>
            <p className="mt-1 text-[11px] text-white/45">{t.footer.teamDesc}</p>
          </div>
          <span className="shrink-0 rounded-full border border-white/10 px-3 py-1 text-[11px] text-white/50">
            {t.footer.mvpNote}
          </span>
        </footer>
      </section>
    </div>
  );
}
