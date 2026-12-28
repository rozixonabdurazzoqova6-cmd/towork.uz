import { useMemo, useState } from 'react';
import {
  BarChart3,
  Brain,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Download,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  Mic,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { DifficultyLevel, Language } from '../types/interview';
import type {
  CandidateRecord,
  CandidateStatus,
  CompetencyCriterion,
  HrDecision,
  PlatformState,
  ProfessionTrack,
  SubscriptionPlan,
  VacancyStatus,
} from '../types/platform';
import { B2B_I18N, TRACK_LABELS } from '../data/b2bI18n';
import { AGENT_I18N } from '../data/agentI18n';
import {
  DEFAULT_RUBRIC,
  createVacancyInStore,
  exportCandidatesCsv,
  inviteCandidateInStore,
  inviteHrMemberInStore,
  resetPlatformDemoData,
  updateCandidateDecisionInStore,
  updateCompanyProfileInStore,
  updateVacancyStatusInStore,
} from '../utils/platformStore';
import { PrismMiniIcon } from './PrismLogo3D';
import { HrAiInterviewsPanel } from './hr/HrAiInterviewsPanel';

type DashboardTab = 'overview' | 'vacancies' | 'candidates' | 'ai_interviews' | 'analytics' | 'settings';

interface CompanyDashboardProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  user: AuthUser | null;
  state: PlatformState;
  onStateChange: (next: PlatformState) => void;
  onLaunchSimulator: (track?: ProfessionTrack) => void;
  onBackLanding: () => void;
  onLogout: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

const STATUS_BADGE: Record<CandidateStatus, string> = {
  invited: 'border-white/15 bg-white/5 text-[#9BAAC5]',
  in_progress: 'border-[#3185FF]/35 bg-[#3185FF]/15 text-[#35D5E8]',
  completed: 'border-amber-400/35 bg-amber-400/15 text-amber-200',
  recommended: 'border-emerald-400/35 bg-emerald-400/15 text-emerald-300',
  rejected: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
};

export function CompanyDashboard({
  lang,
  onChangeLang,
  user,
  state,
  onStateChange,
  onLaunchSimulator,
  onBackLanding,
  onLogout,
}: CompanyDashboardProps) {
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [vacancyFilter, setVacancyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Comparison & Drawer
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [activeCandidate, setActiveCandidate] = useState<CandidateRecord | null>(null);
  const [drawerDecision, setDrawerDecision] = useState<HrDecision>('pending');
  const [drawerNote, setDrawerNote] = useState('');

  // Create Vacancy Modal
  const [showVacancyModal, setShowVacancyModal] = useState(false);
  const [vTitle, setVTitle] = useState('');
  const [vTrack, setVTrack] = useState<ProfessionTrack>('it_software');
  const [vLevel, setVLevel] = useState<DifficultyLevel>('middle');
  const [vDesc, setVDesc] = useState('');
  const [vSkills, setVSkills] = useState('React, TypeScript, REST API');
  const [vDeadline, setVDeadline] = useState(7);
  const [vMax, setVMax] = useState(30);
  const [vVoice, setVVoice] = useState(false);
  const [vInterviewMins, setVInterviewMins] = useState(8);
  const [vInterviewQs, setVInterviewQs] = useState(6);
  const [vRubric, setVRubric] = useState<CompetencyCriterion[]>(DEFAULT_RUBRIC);
  const [focusSessionId, setFocusSessionId] = useState<string | null>(null);

  // Invite Candidate Modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [iVacancyId, setIVacancyId] = useState(state.vacancies[0]?.id ?? '');
  const [iName, setIName] = useState('');
  const [iEmail, setIEmail] = useState('');
  const [iPhone, setIPhone] = useState('');

  // Profile & Team
  const activeCompany =
    state.companies.find((c) => c.id === state.activeCompanyId) ?? state.companies[0];
  const [pName, setPName] = useState(activeCompany?.name ?? '');
  const [pIndustry, setPIndustry] = useState(activeCompany?.industry ?? '');
  const [pLocation, setPLocation] = useState(activeCompany?.location ?? '');
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');

  const dict = B2B_I18N[lang];
  const agentDict = AGENT_I18N[lang];
  const d = dict.dashboard;
  const actorName = user?.fullName ?? 'HR Admin';

  const companyVacancies = useMemo(
    () => state.vacancies.filter((v) => v.companyId === state.activeCompanyId),
    [state.vacancies, state.activeCompanyId]
  );

  const companyCandidates = useMemo(
    () => state.candidates.filter((c) => c.companyId === state.activeCompanyId),
    [state.candidates, state.activeCompanyId]
  );

  const companyLogs = useMemo(
    () => state.auditLogs.filter((l) => l.companyId === state.activeCompanyId).slice(0, 10),
    [state.auditLogs, state.activeCompanyId]
  );

  const vacancyMap = useMemo(
    () => new Map(companyVacancies.map((v) => [v.id, v])),
    [companyVacancies]
  );

  const kpis = useMemo(
    () => ({
      totalVacancies: companyVacancies.length,
      activeVacancies: companyVacancies.filter((v) => v.status === 'active').length,
      totalCandidates: companyCandidates.length,
      inProgress: companyCandidates.filter((c) => c.status === 'in_progress' || c.status === 'invited').length,
      completed: companyCandidates.filter((c) => c.totalScore !== null).length,
      recommended: companyCandidates.filter((c) => c.status === 'recommended').length,
    }),
    [companyVacancies, companyCandidates]
  );

  const filteredCandidates = useMemo(() => {
    return companyCandidates.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q || c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
      const matchVac = vacancyFilter === 'all' || c.vacancyId === vacancyFilter;
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchVac && matchStatus;
    });
  }, [companyCandidates, searchQuery, vacancyFilter, statusFilter]);

  const compareCandidates = useMemo(
    () => companyCandidates.filter((c) => compareIds.includes(c.id)),
    [companyCandidates, compareIds]
  );

  const rubricSum = vRubric.reduce((s, r) => s + Number(r.weight || 0), 0);

  const handleCopyInvite = (token: string, id: string) => {
    const url = `${window.location.origin}/?invite=${encodeURIComponent(token)}`;
    void navigator.clipboard?.writeText(url);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const openCandidateDrawer = (cand: CandidateRecord) => {
    setActiveCandidate(cand);
    setDrawerDecision(cand.hrDecision);
    setDrawerNote(cand.hrNote);
  };

  const handleSaveDecision = () => {
    if (!activeCandidate) return;
    const next = updateCandidateDecisionInStore(
      state,
      activeCandidate.id,
      drawerDecision,
      drawerNote,
      actorName
    );
    onStateChange(next);
    const updated = next.candidates.find((c) => c.id === activeCandidate.id) ?? null;
    setActiveCandidate(updated);
  };

  const handleCreateVacancy = () => {
    if (!vTitle.trim()) return;
    const next = createVacancyInStore(state, {
      title: vTitle,
      track: vTrack,
      level: vLevel,
      description: vDesc || `${vTitle} bo‘yicha amaliy topshiriqlar va baholash.`,
      skills: vSkills.split(',').map((s) => s.trim()).filter(Boolean),
      deadlineDays: vDeadline,
      maxCandidates: vMax,
      language: lang,
      rubric: vRubric,
      voiceEnabled: vVoice,
      interviewDurationMinutes: vInterviewMins,
      interviewMaxQuestions: vInterviewQs,
      actorName,
    });
    onStateChange(next);
    setShowVacancyModal(false);
    setVTitle('');
    setVDesc('');
    setTab('vacancies');
  };

  const handleInviteCandidate = () => {
    if (!iName.trim() || !iEmail.trim() || !iVacancyId) return;
    const next = inviteCandidateInStore(state, {
      vacancyId: iVacancyId,
      fullName: iName,
      email: iEmail,
      phone: iPhone,
      actorName,
    });
    onStateChange(next);
    setShowInviteModal(false);
    setIName('');
    setIEmail('');
    setIPhone('');
    setTab('candidates');
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const navItems: { id: DashboardTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: d.tabs.overview, icon: LayoutDashboard },
    { id: 'vacancies', label: d.tabs.vacancies, icon: Briefcase },
    { id: 'candidates', label: d.tabs.candidates, icon: Users },
    { id: 'ai_interviews', label: d.tabs.ai_interviews, icon: Brain },
    { id: 'analytics', label: d.tabs.analytics, icon: BarChart3 },
    { id: 'settings', label: d.tabs.settings, icon: Settings },
  ];

  const funnelRows = [
    { label: 'Invited', count: companyCandidates.length, color: 'from-[#3185FF] to-[#35D5E8]' },
    {
      label: 'In Progress',
      count: companyCandidates.filter((c) => c.status !== 'invited').length,
      color: 'from-[#35D5E8] to-[#8768FF]',
    },
    { label: 'Completed', count: kpis.completed, color: 'from-[#8768FF] to-[#3185FF]' },
    { label: 'Recommended', count: kpis.recommended, color: 'from-emerald-400 to-[#35D5E8]' },
  ];

  return (
    <div className="min-h-screen bg-[#050B1C] text-[#F5F7FF]">
      {/* Demo / Local Storage Transparency Bar */}
      <div className="border-b border-[#35D5E8]/20 bg-[#0B1530] px-4 py-1.5 text-center text-[11px] font-medium text-[#35D5E8]">
        {dict.demoBanner}
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="flex flex-col justify-between border-b border-white/10 bg-[#071028]/90 p-4 lg:sticky lg:top-0 lg:min-h-[calc(100vh-30px)] lg:w-64 lg:border-b-0 lg:border-r">
          <div>
            <button
              type="button"
              onClick={onBackLanding}
              className="flex items-center gap-2 text-left"
            >
              <div className="-ml-1 scale-75">
                <PrismMiniIcon />
              </div>
              <div>
                <div className="text-base font-extrabold text-[#F5F7FF]">
                  ToWork<span className="text-[#35D5E8]">.uz</span>
                </div>
                <div className="truncate text-[10px] font-medium text-[#9BAAC5]">
                  {activeCompany?.name}
                </div>
              </div>
            </button>

            <nav className="mt-5 flex gap-1.5 overflow-x-auto lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-gradient-to-r from-[#3185FF]/25 to-[#35D5E8]/15 text-[#35D5E8] border border-[#35D5E8]/35'
                        : 'text-[#9BAAC5] hover:bg-white/[0.05] hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 hidden space-y-2 border-t border-white/10 pt-4 lg:block">
            <button
              type="button"
              onClick={() => onLaunchSimulator()}
              className="flex w-full items-center gap-2 rounded-xl border border-[#8768FF]/35 bg-[#8768FF]/15 px-3 py-2 text-xs font-semibold text-[#c4b5fd] hover:bg-[#8768FF]/25"
            >
              <Sparkles className="h-4 w-4" />
              <span>{d.trySimulator}</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#9BAAC5] hover:bg-white/5 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span>{d.logout}</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h1 className="text-xl font-extrabold text-[#F5F7FF] sm:text-2xl">
                {navItems.find((n) => n.id === tab)?.label}
              </h1>
              <p className="text-xs text-[#9BAAC5]">
                {activeCompany?.name} • {actorName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-full border border-white/15 bg-[#0B1530] p-0.5">
                {LANGS.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase ${
                      lang === code ? 'bg-[#3185FF]/25 text-[#35D5E8]' : 'text-[#9BAAC5]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowVacancyModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-4 py-2 text-xs font-bold text-[#050B1C] hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{d.newVacancy}</span>
              </button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="mt-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {[
                  { label: d.kpis.totalVacancies, value: kpis.totalVacancies, tone: 'text-[#F5F7FF]' },
                  { label: d.kpis.activeVacancies, value: kpis.activeVacancies, tone: 'text-[#35D5E8]' },
                  { label: d.kpis.totalCandidates, value: kpis.totalCandidates, tone: 'text-[#F5F7FF]' },
                  { label: d.kpis.inProgress, value: kpis.inProgress, tone: 'text-[#8768FF]' },
                  { label: d.kpis.completed, value: kpis.completed, tone: 'text-amber-300' },
                  { label: d.kpis.recommended, value: kpis.recommended, tone: 'text-emerald-300' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-4 backdrop-blur-lg"
                  >
                    <div className="text-[11px] font-medium text-[#9BAAC5]">{kpi.label}</div>
                    <div className={`mt-2 font-mono text-2xl font-extrabold ${kpi.tone}`}>
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                {/* Funnel Chart */}
                <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5 lg:col-span-7">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">{d.funnelTitle}</h2>
                  <div className="mt-5 space-y-4">
                    {funnelRows.map((row) => {
                      const pct = kpis.totalCandidates
                        ? Math.max(6, Math.round((row.count / kpis.totalCandidates) * 100))
                        : 0;
                      return (
                        <div key={row.label}>
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-[#F5F7FF]/85">{row.label}</span>
                            <span className="font-mono text-[#35D5E8]">{row.count}</span>
                          </div>
                          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${row.color}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 6-step HR Onboarding */}
                <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5 lg:col-span-5">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">{d.onboardingTitle}</h2>
                  <ul className="mt-4 space-y-2.5">
                    {d.onboardingSteps.map((stepText, idx) => (
                      <li key={stepText} className="flex items-center gap-2.5 text-xs">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            idx < 4 || companyVacancies.length > 0
                              ? 'text-emerald-400'
                              : 'text-white/25'
                          }`}
                        />
                        <span className="text-[#F5F7FF]/90">{stepText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
                <h2 className="text-sm font-bold text-[#F5F7FF]">{d.recentActivity}</h2>
                <div className="mt-4 divide-y divide-white/[0.06]">
                  {companyLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#F5F7FF]">{log.actorName}</span>{' '}
                        <span className="rounded bg-[#3185FF]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#35D5E8]">
                          {log.action}
                        </span>{' '}
                        <span className="text-[#9BAAC5]">{log.target}</span>
                      </div>
                      <span className="font-mono text-[10px] text-[#9BAAC5]">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VACANCIES TAB */}
          {tab === 'vacancies' && (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {companyVacancies.map((vac) => {
                const count = companyCandidates.filter((c) => c.vacancyId === vac.id).length;
                return (
                  <div
                    key={vac.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border border-[#3185FF]/30 bg-[#3185FF]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#35D5E8]">
                          {TRACK_LABELS[vac.track][lang]}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {vac.voiceEnabled && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#8768FF]/20 px-2 py-0.5 text-[10px] font-bold text-[#c4b5fd]">
                              <Mic className="h-3 w-3" /> Voice AI
                            </span>
                          )}
                          <select
                            value={vac.status}
                            onChange={(e) =>
                              onStateChange(
                                updateVacancyStatusInStore(
                                  state,
                                  vac.id,
                                  e.target.value as VacancyStatus,
                                  actorName
                                )
                              )
                            }
                            className="rounded-lg border border-white/15 bg-[#050B1C] px-2 py-0.5 text-[11px] font-semibold text-[#F5F7FF]"
                          >
                            <option value="active">active</option>
                            <option value="paused">paused</option>
                            <option value="closed">closed</option>
                          </select>
                        </div>
                      </div>

                      <h3 className="mt-3 text-base font-bold text-[#F5F7FF]">{vac.title}</h3>
                      <p className="mt-1 text-xs text-[#9BAAC5]">{vac.description}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {vac.skills.map((s) => (
                          <span
                            key={s}
                            className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#F5F7FF]/80"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#050B1C]/70 p-3">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#9BAAC5]">
                          AI Tasks ({vac.tasks.length})
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-[#F5F7FF]/85">
                          {vac.tasks.map((tItem) => (
                            <li key={tItem.id}>• {tItem.title}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <span className="text-xs text-[#9BAAC5]">
                        {count} / {vac.maxCandidates} candidates • {vac.deadlineDays}d
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyInvite(vac.inviteToken, vac.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-[#F5F7FF] hover:border-[#35D5E8]/45"
                        >
                          {copiedId === vac.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-[#35D5E8]" />
                          )}
                          <span>{copiedId === vac.id ? d.copied : d.copyLink}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* CANDIDATES TAB */}
          {tab === 'candidates' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9BAAC5]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={d.searchPlaceholder}
                      className="h-9 rounded-xl border border-white/15 bg-[#0B1530] pl-9 pr-3 text-xs text-white placeholder:text-[#9BAAC5]/60 outline-none focus:border-[#35D5E8]"
                    />
                  </div>
                  <select
                    value={vacancyFilter}
                    onChange={(e) => setVacancyFilter(e.target.value)}
                    className="h-9 rounded-xl border border-white/15 bg-[#0B1530] px-3 text-xs text-white"
                  >
                    <option value="all">{d.allVacancies}</option>
                    {companyVacancies.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-9 rounded-xl border border-white/15 bg-[#0B1530] px-3 text-xs text-white"
                  >
                    <option value="all">{d.allStatuses}</option>
                    <option value="recommended">recommended</option>
                    <option value="completed">completed</option>
                    <option value="in_progress">in_progress</option>
                    <option value="invited">invited</option>
                    <option value="rejected">rejected</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  {compareIds.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => setShowCompareModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#8768FF]/45 bg-[#8768FF]/20 px-3 py-2 text-xs font-semibold text-[#F5F7FF]"
                    >
                      <GitCompareArrows className="h-3.5 w-3.5" />
                      <span>
                        {d.compareSelected} ({compareIds.length})
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => exportCandidatesCsv(filteredCandidates, companyVacancies)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0B1530] px-3 py-2 text-xs font-semibold text-[#F5F7FF] hover:border-[#35D5E8]/45"
                  >
                    <Download className="h-3.5 w-3.5 text-[#35D5E8]" />
                    <span>{d.exportCsv}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIVacancyId(companyVacancies[0]?.id ?? '');
                      setShowInviteModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#3185FF] px-3 py-2 text-xs font-bold text-white hover:brightness-110"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{d.inviteCandidate}</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1530]/75">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#9BAAC5]">
                    <tr>
                      <th className="px-4 py-3 w-10">Cmp</th>
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Vacancy</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Score</th>
                      <th className="px-4 py-3">HR Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredCandidates.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-[#9BAAC5]">
                          {d.noResults}
                        </td>
                      </tr>
                    ) : (
                      filteredCandidates.map((c) => {
                        const vac = vacancyMap.get(c.vacancyId);
                        return (
                          <tr
                            key={c.id}
                            className="cursor-pointer transition hover:bg-white/[0.03]"
                            onClick={() => openCandidateDrawer(c)}
                          >
                            <td
                              className="px-4 py-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(c.id);
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={compareIds.includes(c.id)}
                                disabled={c.totalScore === null}
                                onChange={() => {}}
                                className="h-4 w-4 accent-[#35D5E8]"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-[#F5F7FF]">{c.fullName}</div>
                              <div className="text-[11px] text-[#9BAAC5]">{c.email}</div>
                            </td>
                            <td className="px-4 py-3 text-[#F5F7FF]/85">{vac?.title ?? '—'}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status]}`}>
                                {c.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-[#35D5E8]">
                              {c.totalScore !== null ? `${c.totalScore} / 100` : '—'}
                            </td>
                            <td className="px-4 py-3 font-medium text-[#9BAAC5]">{c.hrDecision}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI INTERVIEWS TAB */}
          {tab === 'ai_interviews' && (
            <HrAiInterviewsPanel
              lang={lang}
              state={state}
              actorName={actorName}
              onStateChange={onStateChange}
              focusSessionId={focusSessionId}
              onClearFocus={() => setFocusSessionId(null)}
            />
          )}

          {/* ANALYTICS TAB */}
          {tab === 'analytics' && (
            <div className="mt-6 space-y-5">
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">Vacancy Performance</h2>
                  <button
                    type="button"
                    onClick={() => exportCandidatesCsv(companyCandidates, companyVacancies)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#35D5E8]"
                  >
                    <Download className="h-3.5 w-3.5" /> CSV
                  </button>
                </div>
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="border-b border-white/10 text-[11px] uppercase text-[#9BAAC5]">
                    <tr>
                      <th className="py-2.5 pr-4">Vacancy</th>
                      <th className="py-2.5 pr-4">Track</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5 pr-4">Completed</th>
                      <th className="py-2.5 pr-4">Avg Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {companyVacancies.map((v) => {
                      const list = companyCandidates.filter((c) => c.vacancyId === v.id);
                      const scored = list.filter((c) => c.totalScore !== null);
                      const avg =
                        scored.length > 0
                          ? Math.round(scored.reduce((s, c) => s + (c.totalScore ?? 0), 0) / scored.length)
                          : null;
                      return (
                        <tr key={v.id}>
                          <td className="py-3 pr-4 font-semibold text-[#F5F7FF]">{v.title}</td>
                          <td className="py-3 pr-4 text-[#9BAAC5]">{TRACK_LABELS[v.track][lang]}</td>
                          <td className="py-3 pr-4 font-mono">{list.length}</td>
                          <td className="py-3 pr-4 font-mono">{scored.length}</td>
                          <td className="py-3 pr-4 font-mono font-bold text-[#35D5E8]">
                            {avg !== null ? `${avg} / 100` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SETTINGS & BILLING TAB */}
          {tab === 'settings' && activeCompany && (
            <div className="mt-6 grid gap-5 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">{d.companyProfileTitle}</h2>
                  <div className="mt-4 space-y-3">
                    <input
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="Company Name"
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
                    />
                    <input
                      value={pIndustry}
                      onChange={(e) => setPIndustry(e.target.value)}
                      placeholder="Industry"
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
                    />
                    <input
                      value={pLocation}
                      onChange={(e) => setPLocation(e.target.value)}
                      placeholder="Location"
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onStateChange(
                          updateCompanyProfileInStore(
                            state,
                            { name: pName, industry: pIndustry, location: pLocation },
                            actorName
                          )
                        )
                      }
                      className="rounded-xl bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-4 py-2 text-xs font-bold text-[#050B1C]"
                    >
                      {d.saveProfile}
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">{d.teamTitle}</h2>
                  <ul className="mt-3 space-y-2 text-xs">
                    {activeCompany.members.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#050B1C]/70 px-3 py-2"
                      >
                        <div>
                          <div className="font-semibold text-[#F5F7FF]">{m.fullName}</div>
                          <div className="text-[11px] text-[#9BAAC5]">{m.email}</div>
                        </div>
                        <span className="rounded bg-[#3185FF]/15 px-2 py-0.5 font-mono text-[10px] text-[#35D5E8]">
                          {m.role}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex gap-2">
                    <input
                      value={mName}
                      onChange={(e) => setMName(e.target.value)}
                      placeholder="Name"
                      className="h-9 flex-1 rounded-lg border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
                    />
                    <input
                      value={mEmail}
                      onChange={(e) => setMEmail(e.target.value)}
                      placeholder="Email"
                      className="h-9 flex-1 rounded-lg border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!mName.trim() || !mEmail.trim()) return;
                        onStateChange(inviteHrMemberInStore(state, mName, mEmail, 'hr_manager', actorName));
                        setMName('');
                        setMEmail('');
                      }}
                      className="rounded-lg bg-[#3185FF] px-3 text-xs font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-5 lg:col-span-6">
                <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">{d.billingTitle}</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(['starter', 'professional', 'enterprise'] as SubscriptionPlan[]).map((planId) => (
                      <button
                        key={planId}
                        type="button"
                        onClick={() =>
                          onStateChange(updateCompanyProfileInStore(state, { plan: planId }, actorName))
                        }
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold uppercase ${
                          activeCompany.plan === planId
                            ? 'border-[#35D5E8] bg-[#3185FF]/25 text-[#35D5E8]'
                            : 'border-white/15 text-[#9BAAC5]'
                        }`}
                      >
                        {planId}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-[#9BAAC5]">Assessments used</span>
                        <span className="font-mono text-[#35D5E8]">
                          {activeCompany.assessmentsUsed} / {activeCompany.assessmentsLimit}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8]"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((activeCompany.assessmentsUsed / activeCompany.assessmentsLimit) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStateChange(resetPlatformDemoData())}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[#9BAAC5] hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{d.resetDemo}</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
                  <h2 className="text-sm font-bold text-[#F5F7FF]">{d.auditTitle}</h2>
                  <div className="mt-3 max-h-60 space-y-2 overflow-auto text-xs">
                    {companyLogs.map((l) => (
                      <div key={l.id} className="rounded-lg bg-[#050B1C]/70 px-3 py-2">
                        <span className="font-mono text-[10px] text-[#35D5E8]">{l.action}</span>{' '}
                        <span className="text-[#F5F7FF]">{l.target}</span>
                        <div className="text-[10px] text-[#9BAAC5]">
                          {l.actorName} • {new Date(l.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CANDIDATE EXPLAINABLE EVALUATION DRAWER */}
      {activeCandidate && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-white/15 bg-[#071028] p-6">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#F5F7FF]">{activeCandidate.fullName}</h2>
                <p className="text-xs text-[#9BAAC5]">
                  {activeCandidate.email} • {vacancyMap.get(activeCandidate.vacancyId)?.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCandidate(null)}
                className="rounded-lg p-1.5 text-[#9BAAC5] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeCandidate.totalScore !== null && (
              <div className="mt-5 space-y-3 rounded-2xl border border-[#35D5E8]/30 bg-[#0B1530] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[#9BAAC5]">Overall AI Score</div>
                    <div className="font-mono text-3xl font-extrabold text-[#35D5E8]">
                      {activeCandidate.hrOverrideScore ?? activeCandidate.totalScore} / 100
                    </div>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${STATUS_BADGE[activeCandidate.status]}`}>
                    {activeCandidate.status}
                  </span>
                </div>
                {(typeof activeCandidate.interviewScore === 'number' || typeof activeCandidate.practicalScore === 'number') && (
                  <div className="flex flex-wrap gap-3 border-t border-white/10 pt-2.5 text-[11px] font-mono">
                    <span className="text-[#c4b5fd]">
                      {agentDict.hrPanel.interviewScoreShort}: {activeCandidate.interviewScore ?? '—'}/100
                    </span>
                    <span className="text-emerald-300">
                      {agentDict.hrPanel.practicalScoreShort}: {activeCandidate.practicalScore ?? '—'}/100
                    </span>
                  </div>
                )}
              </div>
            )}

            {activeCandidate.sessionId && (
              <button
                type="button"
                onClick={() => {
                  const sid = activeCandidate.sessionId!;
                  setActiveCandidate(null);
                  setFocusSessionId(sid);
                  setTab('ai_interviews');
                }}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#8768FF]/45 bg-[#8768FF]/18 px-4 py-2.5 text-xs font-bold text-[#e0d7ff] hover:bg-[#8768FF]/28"
              >
                <Brain className="h-4 w-4 text-[#c4b5fd]" />
                <span>{agentDict.hrPanel.viewAiTranscriptShortcut}</span>
              </button>
            )}

            <p className="mt-4 text-xs leading-relaxed text-[#F5F7FF]/85">
              {activeCandidate.aiSummary}
            </p>

            {activeCandidate.competencies.length > 0 && (
              <div className="mt-5 space-y-3">
                {activeCandidate.competencies.map((comp) => (
                  <div
                    key={comp.criterionId}
                    className="rounded-xl border border-white/10 bg-[#0B1530]/75 p-3"
                  >
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#F5F7FF]">{comp.label[lang]}</span>
                      <span className="font-mono text-[#35D5E8]">
                        {comp.score} / {comp.weight}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8]"
                        style={{ width: `${Math.round((comp.score / comp.weight) * 100)}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-[#9BAAC5]">
                      <strong className="text-[#F5F7FF]/80">{d.evidenceLabel}</strong> {comp.evidence}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-[11px] text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{d.humanLoopNote}</span>
            </div>

            <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
              <label className="text-xs font-bold text-[#F5F7FF]">{d.decisionLabel}</label>
              <select
                value={drawerDecision}
                onChange={(e) => setDrawerDecision(e.target.value as HrDecision)}
                className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
              >
                <option value="pending">pending</option>
                <option value="recommended">recommended</option>
                <option value="hold">hold</option>
                <option value="rejected">rejected</option>
              </select>
              <textarea
                rows={3}
                value={drawerNote}
                onChange={(e) => setDrawerNote(e.target.value)}
                placeholder={d.hrNotePlaceholder}
                className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-xs text-white outline-none focus:border-[#35D5E8]"
              />
              <button
                type="button"
                onClick={handleSaveDecision}
                className="w-full rounded-xl bg-gradient-to-r from-[#3185FF] to-[#35D5E8] py-2.5 text-xs font-bold text-[#050B1C]"
              >
                {d.saveDecision}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIDE-BY-SIDE COMPARISON MODAL */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[88vh] w-full max-w-4xl overflow-auto rounded-3xl border border-white/15 bg-[#071028] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-[#F5F7FF]">
                {d.compareSelected} ({compareCandidates.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="text-[#9BAAC5] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {compareCandidates.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-white/12 bg-[#0B1530] p-4"
                >
                  <div className="text-sm font-bold text-[#F5F7FF]">{c.fullName}</div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#35D5E8]">
                    {c.hrOverrideScore ?? c.totalScore ?? '—'} / 100
                  </div>
                  {(typeof c.interviewScore === 'number' || typeof c.practicalScore === 'number') && (
                    <div className="mt-1 flex gap-2 font-mono text-[10px]">
                      <span className="text-[#c4b5fd]">{agentDict.hrPanel.interviewScoreShort}: {c.interviewScore ?? '—'}</span>
                      <span className="text-emerald-300">{agentDict.hrPanel.practicalScoreShort}: {c.practicalScore ?? '—'}</span>
                    </div>
                  )}
                  <div className="mt-4 space-y-2 text-[11px]">
                    {c.competencies.map((comp) => (
                      <div key={comp.criterionId}>
                        <div className="flex justify-between text-[#9BAAC5]">
                          <span>{comp.label[lang]}</span>
                          <span className="font-mono text-[#F5F7FF]">
                            {comp.score}/{comp.weight}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CREATE VACANCY MODAL */}
      {showVacancyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-3xl border border-white/15 bg-[#071028] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-[#F5F7FF]">{d.createVacancyModal.title}</h2>
              <button
                type="button"
                onClick={() => setShowVacancyModal(false)}
                className="text-[#9BAAC5] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.jobTitle}</label>
                <input
                  value={vTitle}
                  onChange={(e) => setVTitle(e.target.value)}
                  placeholder="e.g. Junior Frontend Developer"
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.track}</label>
                  <select
                    value={vTrack}
                    onChange={(e) => setVTrack(e.target.value as ProfessionTrack)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                  >
                    {(Object.keys(TRACK_LABELS) as ProfessionTrack[]).map((tr) => (
                      <option key={tr} value={tr}>
                        {TRACK_LABELS[tr][lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.level}</label>
                  <select
                    value={vLevel}
                    onChange={(e) => setVLevel(e.target.value as DifficultyLevel)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                  >
                    <option value="intern">Intern</option>
                    <option value="junior">Junior</option>
                    <option value="middle">Middle</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.description}</label>
                <textarea
                  rows={2}
                  value={vDesc}
                  onChange={(e) => setVDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.skills}</label>
                <input
                  value={vSkills}
                  onChange={(e) => setVSkills(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.deadline}</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={vDeadline}
                    onChange={(e) => setVDeadline(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#9BAAC5]">{d.createVacancyModal.maxCandidates}</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={vMax}
                    onChange={(e) => setVMax(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[#9BAAC5]">{agentDict.hrPanel.durationLabel}</label>
                  <input
                    type="number"
                    min={5}
                    max={25}
                    value={vInterviewMins}
                    onChange={(e) => setVInterviewMins(Math.max(5, Math.min(25, Number(e.target.value))))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#9BAAC5]">{agentDict.hrPanel.questionsLabel}</label>
                  <input
                    type="number"
                    min={4}
                    max={10}
                    value={vInterviewQs}
                    onChange={(e) => setVInterviewQs(Math.max(4, Math.min(10, Number(e.target.value))))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#050B1C]/70 px-3 py-2.5 text-[#F5F7FF]">
                <input
                  type="checkbox"
                  checked={vVoice}
                  onChange={(e) => setVVoice(e.target.checked)}
                  className="accent-[#35D5E8]"
                />
                <span>{d.createVacancyModal.voiceToggle}</span>
              </label>

              <div className="rounded-xl border border-white/10 bg-[#050B1C]/70 p-3">
                <div className="flex justify-between font-semibold text-[#F5F7FF]">
                  <span>{d.createVacancyModal.rubricTitle}</span>
                  <span className={rubricSum === 100 ? 'text-emerald-400' : 'text-amber-300'}>
                    {rubricSum} / 100
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {vRubric.map((r, i) => (
                    <div key={r.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-[#9BAAC5]">{r.label[lang]}</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={r.weight}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setVRubric((prev) =>
                            prev.map((item, idx) => (idx === i ? { ...item, weight: val } : item))
                          );
                        }}
                        className="h-7 w-14 rounded-lg border border-white/15 bg-[#0B1530] px-2 text-center font-mono text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVacancyModal(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-[#9BAAC5]"
                >
                  {d.createVacancyModal.cancel}
                </button>
                <button
                  type="button"
                  disabled={!vTitle.trim()}
                  onClick={handleCreateVacancy}
                  className="rounded-xl bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-5 py-2 font-bold text-[#050B1C] disabled:opacity-40"
                >
                  {d.createVacancyModal.submit}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INVITE CANDIDATE MODAL */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#071028] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-[#F5F7FF]">{d.inviteModal.title}</h2>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="text-[#9BAAC5] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <select
                value={iVacancyId}
                onChange={(e) => setIVacancyId(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
              >
                {companyVacancies.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title}
                  </option>
                ))}
              </select>
              <input
                value={iName}
                onChange={(e) => setIName(e.target.value)}
                placeholder={d.inviteModal.fullName}
                className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
              />
              <input
                type="email"
                value={iEmail}
                onChange={(e) => setIEmail(e.target.value)}
                placeholder={d.inviteModal.email}
                className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
              />
              <input
                value={iPhone}
                onChange={(e) => setIPhone(e.target.value)}
                placeholder={d.inviteModal.phone}
                className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-white"
              />
              <button
                type="button"
                disabled={!iName.trim() || !iEmail.trim()}
                onClick={handleInviteCandidate}
                className="w-full rounded-xl bg-gradient-to-r from-[#3185FF] to-[#35D5E8] py-2.5 font-bold text-[#050B1C] disabled:opacity-40"
              >
                {d.inviteModal.submit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
