import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  LogOut,
  Menu,
  Mic,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { Language } from '../types/interview';
import type { ProfessionTrack } from '../types/platform';
import { B2B_I18N, TRACK_LABELS } from '../data/b2bI18n';
import { PrismMiniIcon } from './PrismLogo3D';

interface GuestLandingPageProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  user: AuthUser | null;
  onStartCompany: () => void;
  onOpenDemo: (preselectedTrack?: ProfessionTrack) => void;
  onOpenLogin: () => void;
  onEnterDashboard: () => void;
  onLogout: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

const TRACK_ICONS: Record<ProfessionTrack, typeof Code2> = {
  it_software: Code2,
  marketing_smm: TrendingUp,
  sales_support: Mic,
  finance_accounting: BarChart3,
  ui_ux: Palette,
};

const TOP_ACCENTS = [
  'linear-gradient(90deg, #8768FF 0%, #3185FF 60%, transparent 100%)',
  'linear-gradient(90deg, #3185FF 0%, #35D5E8 60%, transparent 100%)',
  'linear-gradient(90deg, #35D5E8 0%, #65f298 60%, transparent 100%)',
  'linear-gradient(90deg, #ff6ec7 0%, #8768FF 60%, transparent 100%)',
  'linear-gradient(90deg, #35D5E8 0%, #8768FF 60%, transparent 100%)',
];

export function GuestLandingPage({
  lang,
  onChangeLang,
  user,
  onStartCompany,
  onOpenDemo,
  onOpenLogin,
  onEnterDashboard,
  onLogout,
}: GuestLandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dict = B2B_I18N[lang];
  const l = dict.landing;

  const dashboardLabel =
    user?.role === 'super_admin'
      ? l.nav.admin
      : user?.role === 'candidate'
        ? l.nav.candidate
        : l.nav.dashboard;

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#050B1C] text-[#F5F7FF]"
      style={{
        backgroundImage: 'linear-gradient(180deg, #040919 0%, #07112B 52%, #050B1C 100%)',
      }}
    >
      {/* 1. HERO SECTION */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-x-0 -top-24 h-[520px] opacity-90"
            style={{
              background:
                'radial-gradient(60% 56% at 14% 12%, rgba(135,104,255,0.44) 0%, transparent 64%), radial-gradient(58% 58% at 52% 6%, rgba(49,133,255,0.52) 0%, transparent 68%), radial-gradient(56% 56% at 88% 12%, rgba(53,213,232,0.46) 0%, transparent 66%)',
            }}
          />
          <div
            className="aurora-pulse absolute -left-[10%] top-[58%] h-[180px] w-[55%] rotate-[16deg] rounded-full blur-[72px]"
            style={{
              background: 'linear-gradient(90deg, rgba(53,213,232,0.22), rgba(49,133,255,0.16), transparent)',
            }}
          />
        </div>

        {/* Sticky-style Clean Top Navbar */}
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#F5F7FF]"
          >
            <div className="-my-1.5 -ml-1.5 scale-75">
              <PrismMiniIcon />
            </div>
            <div>
              <span>
                ToWork<span className="text-[#35D5E8]">.uz</span>
              </span>
              <span className="hidden text-[10px] font-medium tracking-wider text-[#9BAAC5] sm:block">
                {dict.slogan}
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-xs font-medium text-[#9BAAC5] md:flex"
          >
            <a href="#tracks" className="transition hover:text-[#F5F7FF]">{l.nav.tracks}</a>
            <a href="#how" className="transition hover:text-[#F5F7FF]">{l.nav.how}</a>
            <a href="#pricing" className="transition hover:text-[#F5F7FF]">{l.nav.pricing}</a>
            <a href="#faq" className="transition hover:text-[#F5F7FF]">{l.nav.faq}</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-full border border-white/15 bg-[#0B1530]/75 p-0.5 backdrop-blur-md">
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

            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onEnterDashboard}
                  className="rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-4 py-2 text-xs font-bold text-[#050B1C] shadow-[0_8px_24px_rgba(49,133,255,0.35)] transition hover:brightness-110 sm:px-5"
                >
                  {dashboardLabel}
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title={dict.dashboard.logout}
                  aria-label={dict.dashboard.logout}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0B1530]/75 text-[#9BAAC5] transition hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-5 py-2 text-xs font-bold text-[#050B1C] shadow-[0_8px_24px_rgba(49,133,255,0.35)] transition hover:brightness-110"
              >
                {l.nav.login}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0B1530]/75 text-[#F5F7FF] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <nav className="relative z-20 mx-5 mb-2 flex flex-col gap-1 rounded-2xl border border-white/15 bg-[#0B1530]/95 p-3 backdrop-blur-xl md:hidden">
            {[
              { href: '#tracks', label: l.nav.tracks },
              { href: '#how', label: l.nav.how },
              { href: '#pricing', label: l.nav.pricing },
              { href: '#faq', label: l.nav.faq },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-[#F5F7FF] hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        {/* Hero Grid */}
        <section
          id="top"
          className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-12 lg:pb-24 lg:pt-16"
        >
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#35D5E8]/30 bg-[#3185FF]/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#35D5E8]">
              <Sparkles className="h-3.5 w-3.5" />
              {l.hero.eyebrow}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F5F7FF] sm:text-5xl lg:text-[58px]">
              {l.hero.title}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#9BAAC5] sm:text-lg">
              {l.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartCompany}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF] px-7 py-3.5 text-sm font-bold text-[#050B1C] shadow-[0_12px_34px_rgba(49,133,255,0.42)] transition hover:brightness-110 active:scale-[0.99]"
              >
                <span>{l.hero.ctaCompany}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenDemo()}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B1530]/75 px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] backdrop-blur-xl transition hover:border-[#35D5E8]/50 hover:bg-[#13234B]"
              >
                <Play className="h-3.5 w-3.5 text-[#35D5E8]" />
                <span>{l.hero.ctaDemo}</span>
              </button>
            </div>
          </div>

          {/* Executive Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-[#0B1530]/78 p-6 shadow-[0_28px_80px_rgba(2,8,28,0.7),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
                <span className="rounded-full border border-[#35D5E8]/30 bg-[#35D5E8]/10 px-3 py-1 text-[11px] font-semibold text-[#35D5E8]">
                  {l.hero.cardBadge}
                </span>
                <span className="font-mono text-2xl font-extrabold text-[#F5F7FF]">
                  91<span className="text-sm font-semibold text-[#9BAAC5]">/100</span>
                </span>
              </div>

              <h3 className="mt-4 text-base font-bold text-[#F5F7FF]">{l.hero.cardTitle}</h3>
              <p className="mt-0.5 text-xs text-[#9BAAC5]">{l.hero.cardSubtitle}</p>

              <div className="mt-5 space-y-3">
                {l.assessment.rubric.map((r, i) => {
                  const pct = [93, 90, 90, 90, 90][i] ?? 85;
                  return (
                    <div key={r.label}>
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-[#F5F7FF]/90">{r.label}</span>
                        <span className="font-mono text-[#35D5E8]">
                          {Math.round((r.points * pct) / 100)} / {r.points}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-2.5 text-[11px] font-medium text-emerald-200">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{l.hero.cardFooter}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="relative z-10 border-y border-white/10 bg-[#0B1530]/55 backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {l.stats.map((stat) => (
              <div key={stat.label} className="px-6 py-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC5]">
                  {stat.label}
                </div>
                <div className="mt-1 text-sm font-bold text-[#F5F7FF] sm:text-base">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 2. PROBLEM & SOLUTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-4xl">
            {l.problemSolution.heading}
          </h2>
          <p className="mt-2 text-sm text-[#9BAAC5] sm:text-base">
            {l.problemSolution.subheading}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-rose-400/20 bg-rose-500/[0.06] p-6 sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-bold text-rose-200">
              <XCircle className="h-5 w-5 text-rose-400" />
              {l.problemSolution.problemTitle}
            </h3>
            <ul className="mt-5 space-y-3">
              {l.problemSolution.problems.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#F5F7FF]/85">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#35D5E8]/25 bg-[#0B1530]/75 p-6 shadow-[0_18px_48px_rgba(49,133,255,0.12)] sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-bold text-[#35D5E8]">
              <CheckCircle2 className="h-5 w-5 text-[#35D5E8]" />
              {l.problemSolution.solutionTitle}
            </h3>
            <ul className="mt-5 space-y-3">
              {l.problemSolution.solutions.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#F5F7FF]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#35D5E8]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how" className="border-t border-white/[0.08] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-4xl">
              {l.howItWorks.heading}
            </h2>
            <p className="mt-2 text-sm text-[#9BAAC5]">{l.howItWorks.subheading}</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {l.howItWorks.steps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-white/10 bg-[#0B1530]/60 p-6 backdrop-blur-lg"
              >
                <span className="font-mono text-xs font-bold text-[#35D5E8]">STEP {s.step}</span>
                <h3 className="mt-3 text-base font-bold text-[#F5F7FF]">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9BAAC5]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PLATFORM CAPABILITIES */}
      <section className="relative overflow-hidden py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-x-0 bottom-0 h-[360px] opacity-65"
            style={{
              background:
                'radial-gradient(48% 68% at 15% 88%, rgba(53,213,232,0.34), transparent 68%), radial-gradient(50% 66% at 55% 92%, rgba(49,133,255,0.4), transparent 68%), radial-gradient(46% 62% at 88% 85%, rgba(135,104,255,0.38), transparent 68%)',
            }}
          />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center">
            <span className="inline-flex rounded-full border border-white/15 bg-[#0B1530]/70 px-3.5 py-1 text-[11px] font-semibold text-[#35D5E8]">
              {l.capabilities.pill}
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-4xl">
              {l.capabilities.heading}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#9BAAC5]">
              {l.capabilities.subheading}
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {l.capabilities.cards.map((c, idx) => (
              <article
                key={c.number}
                className="relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0B1530]/75 p-6 backdrop-blur-2xl"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                  style={{ background: TOP_ACCENTS[idx % TOP_ACCENTS.length] }}
                />
                <div>
                  <h3 className="text-lg font-bold text-[#F5F7FF]">{c.title}</h3>
                  <p className="mt-3 text-xs leading-relaxed text-[#9BAAC5]">{c.desc}</p>
                </div>
                <div className="mt-6 text-right font-mono text-base font-bold text-white/25">
                  {c.number}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 5 PROFESSION TRACKS */}
      <section id="tracks" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full border border-[#8768FF]/35 bg-[#8768FF]/15 px-3.5 py-1 text-[11px] font-semibold text-[#c4b5fd]">
            {l.tracks.pill}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-4xl">
            {l.tracks.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#9BAAC5]">{l.tracks.subheading}</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {l.tracks.items.map((item, idx) => {
            const Icon = TRACK_ICONS[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenDemo(item.id)}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0B1530]/65 p-5 text-left transition hover:border-[#35D5E8]/45 hover:bg-[#112147]"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-0 transition-opacity group-hover:opacity-100"
                  style={{ background: TOP_ACCENTS[idx % TOP_ACCENTS.length] }}
                />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3185FF]/15 text-[#35D5E8]">
                      <Icon className="h-4 w-4" />
                    </span>
                    {item.id === 'sales_support' && (
                      <span className="rounded-full bg-[#8768FF]/20 px-2 py-0.5 text-[10px] font-bold text-[#c4b5fd]">
                        {l.tracks.voiceBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-[#F5F7FF]">
                    {TRACK_LABELS[item.id][lang]}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9BAAC5]">{item.desc}</p>
                </div>
                <p className="mt-4 border-t border-white/10 pt-3 font-mono text-[10px] text-[#35D5E8]/85">
                  {item.skills}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. AI ASSESSMENT ENGINE + 7. COMPANY BENEFITS */}
      <section className="border-t border-white/[0.08] py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-white/12 bg-[#0B1530]/75 p-6 sm:p-8 lg:col-span-7">
            <span className="inline-flex rounded-full border border-[#35D5E8]/30 bg-[#35D5E8]/10 px-3 py-1 text-[11px] font-semibold text-[#35D5E8]">
              {l.assessment.badge}
            </span>
            <h2 className="mt-4 text-2xl font-bold text-[#F5F7FF] sm:text-3xl">
              {l.assessment.heading}
            </h2>
            <p className="mt-2 text-sm text-[#9BAAC5]">{l.assessment.subheading}</p>
            <div className="mt-6 space-y-3">
              {l.assessment.rubric.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className="w-44 shrink-0 text-xs font-medium text-[#F5F7FF]/90 sm:w-56">
                    {item.label}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF]"
                      style={{ width: `${item.points * 3}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono text-xs font-bold text-[#35D5E8]">
                    {item.points}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-xl border border-white/10 bg-[#050B1C]/70 px-4 py-3 text-xs text-[#9BAAC5]">
              {l.assessment.note}
            </p>
          </div>

          <div className="flex flex-col justify-center space-y-4 lg:col-span-5">
            <h2 className="text-2xl font-bold text-[#F5F7FF]">{l.benefits.heading}</h2>
            {l.benefits.items.map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-white/10 bg-[#0B1530]/60 p-5"
              >
                <h3 className="text-sm font-bold text-[#F5F7FF]">{b.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9BAAC5]">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. B2B PRICING */}
      <section id="pricing" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full border border-[#3185FF]/35 bg-[#3185FF]/15 px-3.5 py-1 text-[11px] font-semibold text-[#35D5E8]">
            {l.pricing.pill}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-4xl">
            {l.pricing.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#9BAAC5]">{l.pricing.subheading}</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {l.pricing.plans.map((plan) => {
            const isPro = plan.id === 'professional';
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-3xl border p-7 backdrop-blur-xl ${
                  isPro
                    ? 'border-[#35D5E8]/55 bg-[#0D1A3E]/90 shadow-[0_24px_60px_rgba(49,133,255,0.22)]'
                    : 'border-white/12 bg-[#0B1530]/65'
                }`}
              >
                {isPro && (
                  <span className="absolute -top-3 right-6 rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-3 py-1 text-[10px] font-bold uppercase text-[#050B1C]">
                    {l.pricing.popular}
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-bold text-[#F5F7FF]">{plan.name}</h3>
                  <p className="mt-1 text-xs text-[#9BAAC5]">{plan.desc}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-[#F5F7FF]">
                      {plan.price === 'Custom' ? l.pricing.custom : plan.price}
                    </span>
                    {plan.price !== 'Custom' && (
                      <span className="text-xs text-[#9BAAC5]">{l.pricing.perMonth}</span>
                    )}
                  </div>
                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-[#F5F7FF]/90">
                        <Check className="h-4 w-4 shrink-0 text-[#35D5E8]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onStartCompany}
                  className={`mt-7 w-full rounded-full py-3 text-xs font-bold transition ${
                    isPro
                      ? 'bg-gradient-to-r from-[#3185FF] to-[#35D5E8] text-[#050B1C] hover:brightness-110'
                      : 'border border-white/20 bg-white/[0.04] text-[#F5F7FF] hover:border-[#35D5E8]/45 hover:bg-white/10'
                  }`}
                >
                  {l.pricing.cta}
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-5 text-center text-xs text-[#9BAAC5]">{l.pricing.paymentNote}</p>
      </section>

      {/* 9. FAQ */}
      <section id="faq" className="border-t border-white/[0.08] py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className="text-center text-3xl font-bold text-[#F5F7FF]">{l.faq.heading}</h2>
          <div className="mt-10 space-y-3">
            {l.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen ? 'border-[#35D5E8]/40 bg-[#0B1530]/90' : 'border-white/10 bg-[#0B1530]/55'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#F5F7FF]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#9BAAC5] transition-transform ${
                        isOpen ? 'rotate-180 text-[#35D5E8]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.08] px-5 py-4 text-xs leading-relaxed text-[#9BAAC5] sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="border-t border-white/10 bg-[#040816] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center sm:px-8 md:flex-row md:text-left">
          <div className="flex items-center gap-2.5">
            <div className="scale-75">
              <PrismMiniIcon />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F5F7FF]">
                ToWork<span className="text-[#35D5E8]">.uz</span> — {dict.slogan}
              </div>
              <p className="text-xs text-[#9BAAC5]">{l.footerDesc}</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs text-[#9BAAC5]">
            <a href="#tracks" className="hover:text-white">{l.nav.tracks}</a>
            <a href="#how" className="hover:text-white">{l.nav.how}</a>
            <a href="#pricing" className="hover:text-white">{l.nav.pricing}</a>
            <a href="#faq" className="hover:text-white">{l.nav.faq}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
