import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  Menu,
  Paperclip,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { DirectionId, Language } from '../types/interview';
import type { Translations } from '../data/i18n';
import { DIRECTIONS } from '../data/presets';
import { PrismMiniIcon } from './PrismLogo3D';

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

const CARD_TOP_ACCENTS = [
  'linear-gradient(90deg, #ff6ec7 0%, #b07eff 55%, transparent 100%)',
  'linear-gradient(90deg, #32b7ff 0%, #65f298 55%, transparent 100%)',
  'linear-gradient(90deg, #c084fc 0%, #2b73ff 55%, transparent 100%)',
  'linear-gradient(90deg, #5df2d6 0%, #38bdf8 55%, transparent 100%)',
];

function GlassRectAccent() {
  return (
    <svg
      viewBox="0 0 120 150"
      className="crystal-float-slow pointer-events-none hidden h-32 w-24 select-none drop-shadow-[0_18px_36px_rgba(2,6,22,0.85)] lg:block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rectEdge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(186,230,253,0.95)" />
          <stop offset="40%" stopColor="rgba(56,189,248,0.42)" />
          <stop offset="72%" stopColor="rgba(176,126,255,0.52)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.85)" />
        </linearGradient>
        <linearGradient id="rectFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(56,189,248,0.22)" />
          <stop offset="52%" stopColor="rgba(9,21,54,0.48)" />
          <stop offset="100%" stopColor="rgba(176,126,255,0.18)" />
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
          fill="rgba(2,6,22,0.28)"
          stroke="rgba(186,230,253,0.42)"
          strokeWidth="1.4"
        />
        <path
          d="M27 26 L44 19 L54 19 L34 118 L25 112 Z"
          fill="rgba(186,230,253,0.24)"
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
      className="crystal-float-alt pointer-events-none hidden h-28 w-28 select-none drop-shadow-[0_16px_32px_rgba(2,6,22,0.75)] lg:block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hexFill" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="rgba(192,132,252,0.24)" />
          <stop offset="50%" stopColor="rgba(56,189,248,0.14)" />
          <stop offset="100%" stopColor="rgba(93,242,214,0.10)" />
        </linearGradient>
        <linearGradient id="hexStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
          <stop offset="50%" stopColor="rgba(56,189,248,0.45)" />
          <stop offset="100%" stopColor="rgba(176,126,255,0.72)" />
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
          stroke="rgba(186,230,253,0.2)"
          strokeWidth="1"
        />
        <path
          d="M36 16 L60 60 L12 60 Z"
          fill="rgba(186,230,253,0.09)"
        />
      </g>
    </svg>
  );
}

function GlassPyramidAccent() {
  return (
    <svg
      viewBox="0 0 150 130"
      className="crystal-float-slow pointer-events-none hidden h-32 w-36 select-none drop-shadow-[0_22px_36px_rgba(2,6,22,0.88)] lg:block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pyrLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(93,242,214,0.34)" />
          <stop offset="55%" stopColor="rgba(56,189,248,0.16)" />
          <stop offset="100%" stopColor="rgba(9,21,54,0.75)" />
        </linearGradient>
        <linearGradient id="pyrRight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,110,199,0.22)" />
          <stop offset="50%" stopColor="rgba(176,126,255,0.18)" />
          <stop offset="100%" stopColor="rgba(2,6,22,0.82)" />
        </linearGradient>
      </defs>
      <g transform="rotate(-8 75 65)">
        <polygon
          points="72,12 18,108 92,98"
          fill="url(#pyrLeft)"
          stroke="rgba(186,230,253,0.52)"
          strokeWidth="1.5"
        />
        <polygon
          points="72,12 92,98 134,88"
          fill="url(#pyrRight)"
          stroke="rgba(196,181,253,0.42)"
          strokeWidth="1.5"
        />
        <polygon
          points="18,108 92,98 134,88"
          fill="rgba(2,6,22,0.62)"
          stroke="rgba(186,230,253,0.24)"
          strokeWidth="1"
        />
        <line
          x1="72"
          y1="12"
          x2="92"
          y2="98"
          stroke="rgba(186,230,253,0.75)"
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const g = t.guestLanding;

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#020616] text-white"
      style={{
        backgroundImage: 'linear-gradient(180deg, #010412 0%, #030d2b 48%, #010411 100%)',
      }}
    >
      {/* Upper Hero Wrapper with Curved Prism Horizon & Midnight Cyan Beam */}
      <div className="relative overflow-hidden">
        {/* Top Iridescent Prism Horizon Glow */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-x-0 -top-24 h-[540px] opacity-95"
            style={{
              background:
                'radial-gradient(60% 58% at 12% 10%, rgba(176,126,255,0.52) 0%, rgba(255,110,199,0.28) 32%, transparent 66%), radial-gradient(60% 62% at 52% 4%, rgba(43,115,255,0.68) 0%, rgba(30,58,138,0.34) 44%, transparent 72%), radial-gradient(58% 60% at 92% 12%, rgba(56,189,248,0.62) 0%, rgba(93,242,214,0.36) 38%, transparent 70%)',
            }}
          />
          {/* Deep midnight dome carving out the minimalist curved horizon */}
          <div
            className="absolute left-1/2 top-[118px] h-[700px] w-[145%] -translate-x-1/2 rounded-[100%]"
            style={{
              background:
                'radial-gradient(50% 42% at 50% 34%, #020616 62%, rgba(2,6,22,0.94) 76%, transparent 100%)',
            }}
          />
          {/* Subtle diagonal cyan light beam echoing LoginScreen */}
          <div
            className="aurora-pulse absolute -left-[12%] top-[56%] h-[180px] w-[62%] rotate-[17deg] rounded-full blur-[64px]"
            style={{
              background:
                'linear-gradient(90deg, rgba(14,165,233,0.32) 0%, rgba(37,99,235,0.22) 55%, transparent 100%)',
            }}
          />
          <div
            className="aurora-pulse absolute -right-[6%] top-[22%] h-[340px] w-[320px] rounded-full blur-[78px]"
            style={{
              background:
                'radial-gradient(circle, rgba(56,189,248,0.26) 0%, rgba(43,115,255,0.12) 52%, transparent 75%)',
            }}
          />
        </div>

        {/* Minimal Transparent Navbar */}
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white transition-opacity hover:opacity-90"
          >
            <div className="scale-75 -my-1.5 -ml-1.5">
              <PrismMiniIcon />
            </div>
            <span>
              towork<span className="text-sky-400">.uz</span>
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-xs font-medium text-sky-100/70 md:flex"
          >
            <a href="#about" className="transition-colors hover:text-sky-200">
              {g.nav.about}
            </a>
            <a href="#tracks" className="transition-colors hover:text-sky-200">
              {g.nav.tracks}
            </a>
            <a href="#process" className="transition-colors hover:text-sky-200">
              {g.nav.process}
            </a>
            <a href="#faq" className="transition-colors hover:text-sky-200">
              {g.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-full border border-sky-200/15 bg-[#07112b]/60 p-0.5 backdrop-blur-md">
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
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEnterApp()}
                  className="rounded-full bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_8px_24px_rgba(56,189,248,0.32)] transition hover:brightness-110 sm:px-5"
                >
                  {g.nav.enterApp}
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title={g.nav.logout}
                  aria-label={g.nav.logout}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-200/15 bg-[#091536]/60 text-sky-100/75 backdrop-blur-md transition hover:border-sky-300/40 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-full bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_8px_24px_rgba(56,189,248,0.32)] transition hover:brightness-110 sm:px-5"
              >
                {g.nav.login}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-200/15 bg-[#091536]/65 text-sky-100/85 backdrop-blur-md transition hover:border-sky-300/40 hover:text-white md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="relative z-20 mx-5 mb-2 flex flex-col gap-1 rounded-2xl border border-sky-200/15 bg-[#081330]/90 p-3 backdrop-blur-2xl md:hidden"
          >
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-sky-100/85 hover:bg-white/[0.06] hover:text-white"
            >
              {g.nav.about}
            </a>
            <a
              href="#tracks"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-sky-100/85 hover:bg-white/[0.06] hover:text-white"
            >
              {g.nav.tracks}
            </a>
            <a
              href="#process"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-sky-100/85 hover:bg-white/[0.06] hover:text-white"
            >
              {g.nav.process}
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-sky-100/85 hover:bg-white/[0.06] hover:text-white"
            >
              {g.nav.faq}
            </a>
          </nav>
        )}

        {/* Centered Display Hero */}
        <section
          id="top"
          className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pb-20 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-24"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-sky-300/80">
            {g.hero.eyebrow}
          </p>

          <h1 className="mt-7 text-5xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-7xl lg:text-[92px]">
            <span className="block text-white">{g.hero.titleLine1}</span>
            <span className="block bg-gradient-to-r from-[#c4b5fd] via-[#38bdf8] to-[#5df2d6] bg-clip-text text-transparent">
              {g.hero.titleLine2}
            </span>
          </h1>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onEnterApp()}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-8 py-3 text-xs font-bold text-slate-950 shadow-[0_12px_34px_rgba(45,148,255,0.42)] transition hover:brightness-110 active:scale-[0.99]"
            >
              <span>{g.hero.startBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-full border border-sky-200/20 bg-[#091536]/65 px-7 py-3 text-xs font-semibold text-white backdrop-blur-xl transition hover:border-sky-400/50 hover:bg-[#0f2252]/75"
              >
                {g.hero.loginBtn}
              </button>
            )}
          </div>
        </section>

        {/* 4-Column Metadata Strip */}
        <section className="relative z-10 border-y border-sky-200/[0.09] bg-[#07112b]/55 backdrop-blur-md">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-sky-200/[0.08] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {g.stats.map((stat) => (
              <div key={stat.label} className="px-6 py-5 sm:py-6">
                <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-sky-200/50">
                  {stat.label}
                </div>
                <div className="mt-1.5 text-sm font-semibold text-white sm:text-base">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Benefits Section ("What's in it for you?") with Lower Prism Aurora + Crystals */}
      <section id="about" className="relative overflow-hidden py-24 sm:py-28">
        {/* Lower sweeping aurora glow (cyan-mint -> electric royal blue -> violet-orchid) */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-x-0 bottom-0 h-[470px] opacity-85"
            style={{
              background:
                'radial-gradient(50% 65% at 10% 88%, rgba(93,242,214,0.38) 0%, rgba(56,189,248,0.28) 38%, transparent 68%), radial-gradient(48% 62% at 50% 94%, rgba(43,115,255,0.52) 0%, transparent 66%), radial-gradient(54% 68% at 90% 90%, rgba(176,126,255,0.48) 0%, rgba(255,110,199,0.24) 38%, transparent 68%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-36"
            style={{
              background: 'linear-gradient(to top, #020616 0%, transparent 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col items-center text-center">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="starMintCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#5df2d6" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
              <path
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                fill="url(#starMintCyan)"
              />
            </svg>

            <span className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-sky-200/15 bg-[#091536]/65 px-3.5 py-1 text-[11px] font-medium text-sky-200/90 backdrop-blur-md">
              <Paperclip className="h-3 w-3 text-sky-300" />
              <span>{g.benefits.pill}</span>
            </span>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {g.benefits.heading}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-sky-100/60">
              {g.benefits.subheading}
            </p>
          </div>

          {/* 4 Midnight Frosted Glass Cards with Subtle Prism Top Edges */}
          <div className="relative mt-16">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {g.benefits.cards.map((card, idx) => (
                <article
                  key={card.number}
                  className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-sky-200/[0.11] bg-[#081330]/68 p-6 shadow-[0_16px_48px_rgba(2,8,28,0.55),inset_0_1px_0_rgba(186,230,253,0.14)] backdrop-blur-2xl transition duration-300 hover:border-sky-300/35 hover:bg-[#0d1c45]/78 sm:min-h-[285px]"
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-75 transition-opacity group-hover:opacity-100"
                    style={{ background: CARD_TOP_ACCENTS[idx % CARD_TOP_ACCENTS.length] }}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-lg font-medium tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-xs leading-relaxed text-sky-100/60 sm:text-[13px]">
                      {card.desc}
                    </p>
                  </div>
                  <div className="mt-8 text-right font-mono text-base font-medium text-sky-200/35 transition-colors group-hover:text-sky-300/75">
                    {card.number}
                  </div>
                </article>
              ))}
            </div>

            {/* Decorative floating glass geometry tuned to the prism palette */}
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

      {/* Tracks Section */}
      <section id="tracks" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex rounded-full border border-sky-200/15 bg-[#091536]/60 px-3.5 py-1 text-[11px] font-medium text-sky-200/85">
              {g.tracksSection.pill}
            </span>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {g.tracksSection.heading}
            </h2>
            <p className="mt-3 max-w-xl text-sm text-sky-100/60">
              {g.tracksSection.subheading}
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIRECTIONS.map((dir, idx) => (
              <button
                key={dir.id}
                type="button"
                onClick={() => onEnterApp(dir.id)}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-sky-200/[0.11] bg-[#081330]/60 p-6 text-left shadow-[0_14px_38px_rgba(2,8,28,0.45),inset_0_1px_0_rgba(186,230,253,0.1)] backdrop-blur-xl transition hover:border-sky-400/35 hover:bg-[#0d1d47]/72"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-0 transition-opacity group-hover:opacity-100"
                  style={{ background: CARD_TOP_ACCENTS[idx % CARD_TOP_ACCENTS.length] }}
                  aria-hidden="true"
                />
                <div>
                  <span className="inline-flex rounded-full border border-sky-300/20 bg-sky-400/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-200">
                    {dir.badge}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {dir.title[lang]}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-sky-100/55">
                    {dir.subtitle[lang]}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-sky-200/[0.09] pt-4 text-xs font-semibold text-sky-300/85 group-hover:text-sky-200">
                  <span>{g.tracksSection.startTrackBtn}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="border-t border-sky-200/[0.08] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {g.processSection.heading}
            </h2>
            <p className="mt-2 text-sm text-sky-100/60">{g.processSection.subheading}</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.pipeline.steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-sky-200/[0.1] bg-[#081330]/52 p-5 backdrop-blur-lg"
              >
                <div className="font-mono text-xs font-semibold text-sky-300/75">
                  {item.step}
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-sky-100/55">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="px-5 py-14 sm:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-sky-200/15 bg-[#091536]/65 px-6 py-14 text-center shadow-[0_24px_70px_rgba(2,8,28,0.65),inset_0_1px_0_rgba(186,230,253,0.16)] backdrop-blur-2xl sm:px-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-75"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(60% 80% at 14% 100%, rgba(56,189,248,0.42), transparent 65%), radial-gradient(56% 76% at 50% 100%, rgba(43,115,255,0.28), transparent 65%), radial-gradient(60% 80% at 88% 0%, rgba(176,126,255,0.38), transparent 65%)',
            }}
          />
          <div className="relative z-10">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {g.ctaBanner.heading}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-sky-100/70">
              {g.ctaBanner.subheading}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onEnterApp()}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-7 py-3 text-xs font-bold text-slate-950 shadow-[0_12px_32px_rgba(45,148,255,0.4)] transition hover:brightness-110"
              >
                <span>{g.ctaBanner.startBtn}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="rounded-full border border-sky-200/20 bg-[#07112b]/65 px-7 py-3 text-xs font-semibold text-white transition hover:border-sky-400/50 hover:bg-[#0f2252]/75"
                >
                  {g.ctaBanner.loginBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section (bottom of page, no footer) */}
      <section id="faq" className="border-t border-sky-200/[0.08] py-16 sm:py-20">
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
                  className={`overflow-hidden rounded-2xl border backdrop-blur-lg transition-colors ${
                    isOpen
                      ? 'border-sky-400/35 bg-[#0b1940]/72'
                      : 'border-sky-200/[0.1] bg-[#081330]/55 hover:border-sky-300/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-white transition hover:bg-white/[0.02]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-sky-300' : 'text-sky-200/50'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-sky-200/[0.08] px-5 py-4 text-xs leading-relaxed text-sky-100/70 sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
