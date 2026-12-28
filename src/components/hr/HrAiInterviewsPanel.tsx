import { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  FileText,
  Printer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { Language } from '../../types/interview';
import type { HrDecision, PlatformState } from '../../types/platform';
import type { AgentInterviewSession } from '../../types/agent';
import { AGENT_I18N } from '../../data/agentI18n';
import { saveHrSessionReviewInStore } from '../../utils/platformStore';

interface HrAiInterviewsPanelProps {
  lang: Language;
  state: PlatformState;
  actorName: string;
  onStateChange: (next: PlatformState) => void;
  focusSessionId?: string | null;
  onClearFocus?: () => void;
}

type DrawerTab = 'transcript' | 'profile' | 'practical' | 'report';

export function HrAiInterviewsPanel({
  lang,
  state,
  actorName,
  onStateChange,
  focusSessionId = null,
  onClearFocus,
}: HrAiInterviewsPanelProps) {
  const dict = AGENT_I18N[lang];
  const h = dict.hrPanel;

  const [searchQuery, setSearchQuery] = useState('');
  const [vacancyFilter, setVacancyFilter] = useState('all');
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [activeSession, setActiveSession] = useState<AgentInterviewSession | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('transcript');

  // HR Review inputs
  const [overrideScore, setOverrideScore] = useState('');
  const [hrDecision, setHrDecision] = useState<HrDecision>('pending');
  const [hrNote, setHrNote] = useState('');
  const [reviewSavedMsg, setReviewSavedMsg] = useState(false);

  const companyVacancies = useMemo(
    () => state.vacancies.filter((v) => v.companyId === state.activeCompanyId),
    [state.vacancies, state.activeCompanyId]
  );

  const vacancyMap = useMemo(
    () => new Map(companyVacancies.map((v) => [v.id, v])),
    [companyVacancies]
  );

  const companySessions = useMemo(
    () => state.interviewSessions.filter((s) => s.companyId === state.activeCompanyId),
    [state.interviewSessions, state.activeCompanyId]
  );

  const openInspector = (sess: AgentInterviewSession, initialTab: DrawerTab = 'transcript') => {
    setActiveSession(sess);
    setDrawerTab(initialTab);
    setOverrideScore(
      typeof sess.hrOverrideTotalScore === 'number' ? String(sess.hrOverrideTotalScore) : ''
    );
    const linkedCand = state.candidates.find(
      (c) => c.sessionId === sess.id || (sess.candidateId && c.id === sess.candidateId)
    );
    setHrDecision(linkedCand?.hrDecision ?? 'pending');
    setHrNote(sess.hrOverrideNote ?? linkedCand?.hrNote ?? '');
    setReviewSavedMsg(false);
  };

  useEffect(() => {
    if (focusSessionId) {
      const target = companySessions.find((s) => s.id === focusSessionId);
      if (target) {
        openInspector(target, 'transcript');
      }
      onClearFocus?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSessionId]);

  const filteredSessions = useMemo(() => {
    return companySessions.filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.candidateName.toLowerCase().includes(q) ||
        s.candidateEmail.toLowerCase().includes(q);
      const matchVac = vacancyFilter === 'all' || s.vacancyId === vacancyFilter;
      const matchPhase = phaseFilter === 'all' || s.phase === phaseFilter;
      return matchSearch && matchVac && matchPhase;
    });
  }, [companySessions, searchQuery, vacancyFilter, phaseFilter]);

  const kpis = useMemo(
    () => ({
      total: companySessions.length,
      completed: companySessions.filter((s) => s.phase === 'analyze').length,
      inProgress: companySessions.filter((s) => s.phase === 'interview' || s.phase === 'personalize').length,
      movedToTest: companySessions.filter((s) => s.phase === 'assess' || s.phase === 'analyze').length,
    }),
    [companySessions]
  );

  const handleSaveReview = () => {
    if (!activeSession) return;
    const parsedScore = overrideScore.trim() === '' ? undefined : Number(overrideScore);
    const next = saveHrSessionReviewInStore(state, {
      sessionId: activeSession.id,
      overrideTotalScore: parsedScore,
      decision: hrDecision,
      hrNote,
      actorName,
    });
    onStateChange(next);
    const refreshed = next.interviewSessions.find((s) => s.id === activeSession.id) ?? null;
    setActiveSession(refreshed);
    setReviewSavedMsg(true);
  };

  return (
    <div className="mt-6 space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-[#F5F7FF]">{h.title}</h2>
        <p className="mt-1 text-xs text-[#9BAAC5]">{h.subtitle}</p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: h.kpis.total, value: kpis.total, tone: 'text-[#F5F7FF]' },
          { label: h.kpis.completed, value: kpis.completed, tone: 'text-emerald-300' },
          { label: h.kpis.inProgress, value: kpis.inProgress, tone: 'text-[#8768FF]' },
          { label: h.kpis.movedToTest, value: kpis.movedToTest, tone: 'text-[#35D5E8]' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-4">
            <div className="text-[11px] font-medium text-[#9BAAC5]">{k.label}</div>
            <div className={`mt-2 font-mono text-2xl font-extrabold ${k.tone}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9BAAC5]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={h.searchPlaceholder}
            className="h-9 rounded-xl border border-white/15 bg-[#0B1530] pl-9 pr-3 text-xs text-white placeholder:text-[#9BAAC5]/60 outline-none focus:border-[#35D5E8]"
          />
        </div>
        <select
          value={vacancyFilter}
          onChange={(e) => setVacancyFilter(e.target.value)}
          className="h-9 rounded-xl border border-white/15 bg-[#0B1530] px-3 text-xs text-white"
        >
          <option value="all">{h.allVacancies}</option>
          {companyVacancies.map((v) => (
            <option key={v.id} value={v.id}>
              {v.title}
            </option>
          ))}
        </select>
        <select
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value)}
          className="h-9 rounded-xl border border-white/15 bg-[#0B1530] px-3 text-xs text-white"
        >
          <option value="all">{h.allPhases}</option>
          <option value="interview">{dict.phases.interview.short}</option>
          <option value="personalize">{dict.phases.personalize.short}</option>
          <option value="assess">{dict.phases.assess.short}</option>
          <option value="analyze">{dict.phases.analyze.short}</option>
        </select>
      </div>

      {/* Sessions Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1530]/75">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#9BAAC5]">
            <tr>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Vacancy</th>
              <th className="px-4 py-3">Phase</th>
              <th className="px-4 py-3">{h.interviewScoreShort} / {h.practicalScoreShort}</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filteredSessions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#9BAAC5]">
                  {h.emptyState}
                </td>
              </tr>
            ) : (
              filteredSessions.map((sess) => {
                const vac = vacancyMap.get(sess.vacancyId);
                return (
                  <tr
                    key={sess.id}
                    className="cursor-pointer transition hover:bg-white/[0.03]"
                    onClick={() => openInspector(sess)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#F5F7FF]">{sess.candidateName}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            sess.isDemo
                              ? 'bg-white/10 text-[#9BAAC5]'
                              : 'bg-emerald-400/20 text-emerald-300'
                          }`}
                        >
                          {sess.isDemo ? h.demoTag : h.liveTag}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9BAAC5]">{sess.candidateEmail}</div>
                    </td>
                    <td className="px-4 py-3 text-[#F5F7FF]/85">{vac?.title ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-[#35D5E8]/30 bg-[#3185FF]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#35D5E8]">
                        {dict.phases[sess.phase].short}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {sess.finalReport ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[#c4b5fd]">{sess.finalReport.interviewScore}</span>
                          <span className="text-[#9BAAC5]">/</span>
                          <span className="text-emerald-300">{sess.finalReport.practicalScore}</span>
                          <span className="rounded bg-[#3185FF]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#35D5E8]">
                            Σ {sess.hrOverrideTotalScore ?? sess.finalReport.totalScore}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#9BAAC5]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#9BAAC5]">
                        <Sparkles className="h-3 w-3 text-[#8768FF]" />
                        {sess.poweredByAi ? h.aiTag : h.localTag}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openInspector(sess);
                        }}
                        className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-[#35D5E8] hover:border-[#35D5E8]/45"
                      >
                        {h.viewSessionBtn}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 4-TAB FULL SESSION INSPECTOR MODAL */}
      {activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#071028]">
            {/* Modal Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 p-5">
              <div>
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-[#35D5E8]" />
                  <h3 className="text-lg font-extrabold text-[#F5F7FF]">
                    {activeSession.candidateName}
                  </h3>
                  <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#9BAAC5]">
                    {activeSession.language}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#9BAAC5]">
                  {activeSession.candidateEmail} • {vacancyMap.get(activeSession.vacancyId)?.title}
                </p>
              </div>
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#35D5E8]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{h.printPdfBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSession(null)}
                  className="rounded-lg p-1.5 text-[#9BAAC5] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="no-print flex gap-2 overflow-x-auto border-b border-white/10 bg-[#050B1C]/60 px-5 py-2.5">
              {(['transcript', 'profile', 'practical', 'report'] as DrawerTab[]).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setDrawerTab(tabKey)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    drawerTab === tabKey
                      ? 'bg-gradient-to-r from-[#3185FF] to-[#35D5E8] text-[#050B1C]'
                      : 'border border-white/12 text-[#9BAAC5] hover:text-white'
                  }`}
                >
                  {h.drawerTabs[tabKey]}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 text-xs">
              {drawerTab === 'transcript' && (
                <div className="space-y-3">
                  {activeSession.turns.map((turn) => (
                    <div key={turn.id} className="space-y-2 rounded-2xl border border-white/10 bg-[#0B1530]/75 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <span className="font-bold uppercase text-[#8768FF]">
                          #{turn.turnIndex + 1} • {dict.stages[turn.stage]} ({turn.targetCompetency})
                        </span>
                        {turn.answerSignal && (
                          <span className="rounded bg-white/10 px-2 py-0.5 font-mono uppercase text-[#35D5E8]">
                            {turn.answerSignal} • {turn.answerMode ?? 'text'}
                          </span>
                        )}
                      </div>
                      {turn.adaptationReason && (
                        <div className="text-[11px] text-[#c4b5fd]">↗ {turn.adaptationReason}</div>
                      )}
                      <p className="text-sm text-[#F5F7FF]">{turn.aiQuestion}</p>
                      {turn.candidateAnswer && (
                        <div className="rounded-xl border border-[#3185FF]/30 bg-[#3185FF]/12 p-3 text-sky-100">
                          {turn.candidateAnswer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'profile' && (
                activeSession.intelligenceProfile ? (
                  <div className="space-y-4">
                    <p className="text-sm text-[#F5F7FF]">{activeSession.intelligenceProfile.experienceOverview}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeSession.intelligenceProfile.detectedTechnologies.map((tk) => (
                        <span key={tk} className="rounded-md border border-[#35D5E8]/30 bg-[#3185FF]/15 px-2.5 py-1 text-[11px] font-semibold text-[#35D5E8]">
                          {tk}
                        </span>
                      ))}
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4">
                        <h4 className="font-bold text-emerald-300">{dict.personalize.strongTitle}</h4>
                        <ul className="mt-2 space-y-1.5 text-emerald-100/90">
                          {activeSession.intelligenceProfile.strongCompetencies.map((sc, i) => (
                            <li key={i}>
                              <strong>{sc.competency}</strong> (#{sc.turnRef}): {sc.evidence}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4">
                        <h4 className="font-bold text-amber-300">{dict.personalize.verifyTitle}</h4>
                        <ul className="mt-2 space-y-1.5 text-amber-100/90">
                          {activeSession.intelligenceProfile.needsVerificationCompetencies.map((nv, i) => (
                            <li key={i}>
                              <strong>{nv.competency}</strong> (#{nv.turnRef}): {nv.reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-10 text-center text-[#9BAAC5]">{h.noDataYet}</div>
                )
              )}

              {drawerTab === 'practical' && (
                activeSession.personalizedTasks.length > 0 ? (
                  <div className="space-y-4">
                    {activeSession.personalizedTasks.map((tk) => {
                      const sub = activeSession.submissions.find((s) => s.taskId === tk.id);
                      return (
                        <div key={tk.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#0B1530]/75 p-4">
                          <div className="flex flex-wrap justify-between gap-2">
                            <div className="flex items-center gap-2 text-sm font-bold text-[#F5F7FF]">
                              <FileText className="h-4 w-4 text-[#35D5E8]" />
                              <span>{tk.title}</span>
                            </div>
                            <span className="rounded-full bg-[#8768FF]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#c4b5fd]">
                              {tk.simulationType}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#c4b5fd]">{tk.personalizationReason}</p>
                          <p className="text-[#9BAAC5]">{tk.scenario}</p>
                          {sub ? (
                            <div className="space-y-2 border-t border-white/10 pt-3">
                              <div className="font-bold text-emerald-300">Candidate Submission:</div>
                              {sub.artifactEdit && (
                                <pre className="overflow-x-auto rounded-lg bg-[#020616] p-3 font-mono text-[11px] text-sky-100">
                                  {sub.artifactEdit}
                                </pre>
                              )}
                              <p className="rounded-lg bg-[#050B1C] p-3 text-[#F5F7FF]">{sub.solutionText}</p>
                              {sub.roleplayTranscript && sub.roleplayTranscript.length > 0 && (
                                <div className="space-y-1.5 rounded-lg border border-white/10 bg-[#050B1C]/80 p-3">
                                  {sub.roleplayTranscript.map((rx, idx) => (
                                    <div key={idx} className={rx.sender === 'candidate' ? 'text-[#35D5E8]' : 'text-[#c4b5fd]'}>
                                      <strong>{rx.sender === 'candidate' ? 'Candidate' : 'AI Client'}:</strong> {rx.text}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-amber-200">{h.noDataYet}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-[#9BAAC5]">{h.noDataYet}</div>
                )
              )}

              {drawerTab === 'report' && (
                activeSession.finalReport ? (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#35D5E8]/30 bg-[#0B1530] p-4">
                        <div className="text-[11px] text-[#9BAAC5]">Total</div>
                        <div className="font-mono text-2xl font-extrabold text-[#35D5E8]">
                          {activeSession.hrOverrideTotalScore ?? activeSession.finalReport.totalScore} / 100
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#8768FF]/30 bg-[#0B1530] p-4">
                        <div className="text-[11px] text-[#9BAAC5]">{h.interviewScoreShort}</div>
                        <div className="font-mono text-2xl font-extrabold text-[#c4b5fd]">
                          {activeSession.finalReport.interviewScore} / 100
                        </div>
                      </div>
                      <div className="rounded-xl border border-emerald-400/30 bg-[#0B1530] p-4">
                        <div className="text-[11px] text-[#9BAAC5]">{h.practicalScoreShort}</div>
                        <div className="font-mono text-2xl font-extrabold text-emerald-300">
                          {activeSession.finalReport.practicalScore} / 100
                        </div>
                      </div>
                    </div>

                    {activeSession.candidateComment && (
                      <div className="rounded-xl border border-amber-400/35 bg-amber-500/12 p-3 text-amber-100">
                        <strong className="font-bold text-amber-300">{h.candidateAppealLabel}:</strong>{' '}
                        {activeSession.candidateComment}
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {activeSession.finalReport.competencies.map((c) => (
                        <div key={c.criterionId} className="rounded-xl border border-white/10 bg-[#0B1530]/75 p-3">
                          <div className="flex justify-between font-bold">
                            <span>{c.label[lang]}</span>
                            <span className="font-mono text-[#35D5E8]">{c.score}/{c.weight}</span>
                          </div>
                          <div className="mt-1 grid gap-2 text-[11px] text-[#9BAAC5] sm:grid-cols-2">
                            <span><strong className="text-[#c4b5fd]">Suhbat:</strong> {c.interviewEvidence}</span>
                            <span><strong className="text-emerald-300">Amaliy:</strong> {c.practicalEvidence}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* HR Override & Decision */}
                    <div className="no-print space-y-3 rounded-2xl border border-white/12 bg-[#050B1C] p-4">
                      <h4 className="font-bold text-[#F5F7FF]">{h.hrOverrideTitle}</h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="space-y-1">
                          <span className="text-[#9BAAC5]">{h.hrOverrideScoreLabel}</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={overrideScore}
                            onChange={(e) => setOverrideScore(e.target.value)}
                            placeholder={String(activeSession.finalReport.totalScore)}
                            className="h-9 w-full rounded-xl border border-white/15 bg-[#0B1530] px-3 font-mono text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[#9BAAC5]">{h.hrDecisionLabel}</span>
                          <select
                            value={hrDecision}
                            onChange={(e) => setHrDecision(e.target.value as HrDecision)}
                            className="h-9 w-full rounded-xl border border-white/15 bg-[#0B1530] px-3 text-white"
                          >
                            <option value="pending">pending</option>
                            <option value="recommended">recommended</option>
                            <option value="hold">hold</option>
                            <option value="rejected">rejected</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[#9BAAC5]">{h.hrNoteLabel}</span>
                        <textarea
                          rows={2}
                          value={hrNote}
                          onChange={(e) => setHrNote(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#0B1530] p-2.5 text-white"
                        />
                      </label>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {reviewSavedMsg ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" /> {h.reviewSaved}
                          </span>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          onClick={handleSaveReview}
                          className="rounded-xl bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-5 py-2 font-bold text-[#050B1C]"
                        >
                          {h.saveReviewBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-10 text-center text-[#9BAAC5]">{h.noDataYet}</div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
