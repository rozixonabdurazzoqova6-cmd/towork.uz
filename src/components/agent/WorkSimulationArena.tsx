import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Play,
  Send,
  Sparkles,
  Table2,
  TrendingUp,
} from 'lucide-react';
import type { Language } from '../../types/interview';
import type {
  PersonalizedTask,
  PersonalizedTaskSubmission,
  RoleplayExchange,
} from '../../types/agent';
import type { AgentI18nDict } from '../../data/agentI18n';
import { sendRoleplayMessage } from '../../services/agent/interviewOrchestrator';
import {
  speakText,
  startVoiceListening,
  stopSpeaking,
  type ActiveVoiceController,
} from '../../services/agent/voiceService';

interface WorkSimulationArenaProps {
  tasks: PersonalizedTask[];
  lang: Language;
  dict: AgentI18nDict;
  isSubmittingReport: boolean;
  onCompleteAll: (submissions: PersonalizedTaskSubmission[]) => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function WorkSimulationArena({
  tasks,
  lang,
  dict,
  isSubmittingReport,
  onCompleteAll,
}: WorkSimulationArenaProps) {
  const [taskIdx, setTaskIdx] = useState(0);
  const [submissions, setSubmissions] = useState<PersonalizedTaskSubmission[]>([]);
  const [remainingSecs, setRemainingSecs] = useState((tasks[0]?.timeLimitMinutes ?? 15) * 60);
  const [taskStartSecs, setTaskStartSecs] = useState(0);

  const task = tasks[taskIdx];

  // Shared & mode-specific editor state
  const [solutionText, setSolutionText] = useState('');
  const [artifactEdit, setArtifactEdit] = useState(task?.starterArtifact ?? '');
  const [codeCheckMsg, setCodeCheckMsg] = useState<string[] | null>(null);

  // Marketing simulator budgets
  const [budgetMeta, setBudgetMeta] = useState(35);
  const [budgetTelegram, setBudgetTelegram] = useState(40);
  const [budgetGoogle, setBudgetGoogle] = useState(25);

  // Finance discrepancy field
  const [discrepancyInput, setDiscrepancyInput] = useState('');

  // Role-play state
  const [roleplayHistory, setRoleplayHistory] = useState<RoleplayExchange[]>([]);
  const [roleplayDraft, setRoleplayDraft] = useState('');
  const [roleplayLoading, setRoleplayLoading] = useState(false);
  const [roleplayMicActive, setRoleplayMicActive] = useState(false);
  const [roleplayResolved, setRoleplayResolved] = useState(false);
  const [voiceCtrl, setVoiceCtrl] = useState<ActiveVoiceController | null>(null);

  useEffect(() => {
    if (!task) return;
    setArtifactEdit(task.starterArtifact ?? '');
    setSolutionText('');
    setCodeCheckMsg(null);
    setDiscrepancyInput('');
    setRemainingSecs(task.timeLimitMinutes * 60);
    setTaskStartSecs(0);
    setRoleplayResolved(false);
    setRoleplayDraft('');
    if (task.simulationType === 'sales_roleplay' || task.simulationType === 'support_roleplay') {
      const opening = task.starterArtifact || task.scenario;
      setRoleplayHistory([
        {
          sender: 'client_ai',
          text: opening,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } else {
      setRoleplayHistory([]);
    }
    return () => {
      voiceCtrl?.stop(false);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskIdx, task?.id]);

  useEffect(() => {
    if (isSubmittingReport || !task) return;
    const t = window.setInterval(() => {
      setRemainingSecs((prev) => Math.max(0, prev - 1));
      setTaskStartSecs((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [isSubmittingReport, task]);

  if (isSubmittingReport) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-white/15 bg-[#0B1530]/80 p-8 text-center backdrop-blur-2xl">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3185FF] via-[#35D5E8] to-[#8768FF] text-[#050B1C] shadow-[0_12px_40px_rgba(49,133,255,0.4)]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <h2 className="mt-5 text-xl font-bold text-[#F5F7FF]">{dict.assess.submittingReportTitle}</h2>
        <p className="mt-2 max-w-md text-sm text-[#9BAAC5]">{dict.assess.submittingReportDesc}</p>
      </div>
    );
  }

  if (!task) return null;

  const isRoleplay =
    task.simulationType === 'sales_roleplay' || task.simulationType === 'support_roleplay';
  const budgetTotal = budgetMeta + budgetTelegram + budgetGoogle;
  const projectedRoas = (
    (budgetMeta * 1.9 + budgetTelegram * 3.4 + budgetGoogle * 2.8) /
    Math.max(1, budgetTotal)
  ).toFixed(2);
  const projectedLeads = Math.round(
    (budgetMeta * 30) / 14 + (budgetTelegram * 30) / 8.5 + (budgetGoogle * 30) / 16
  );

  const handleRunLocalCodeCheck = () => {
    const combined = `${artifactEdit}\n${solutionText}`;
    const checks = [
      { label: 'useMemo / Memoization', ok: /usememo|react\.memo|memo\(/i.test(combined) },
      { label: 'Stable key / useCallback', ok: /key\s*=\s*\{.*id|usecallback/i.test(combined) },
      { label: 'Debounce / Virtualization / Deferred', ok: /debounce|deferred|virtual/i.test(combined) },
      { label: 'Batch SQL / JOIN / LIMIT / Index / Redis', ok: /join|any\(|limit|index|redis|ttl/i.test(combined) },
    ];
    const matched = checks.filter((c) => c.ok).map((c) => `✓ ${c.label}`);
    const missed = checks.filter((c) => !c.ok).map((c) => `• ${c.label}`);
    setCodeCheckMsg(
      matched.length > 0
        ? [`${dict.assess.localCheckPassed} ${matched.join(', ')}`, `${dict.assess.localCheckHints} ${missed.slice(0, 2).join(' | ')}`]
        : [`${dict.assess.localCheckHints} ${missed.slice(0, 3).join(' | ')}`]
    );
  };

  const handleRoleplaySend = async (rawText?: string) => {
    const msgText = (rawText ?? roleplayDraft).trim();
    if (!msgText || roleplayLoading) return;
    const userEx: RoleplayExchange = {
      sender: 'candidate',
      text: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...roleplayHistory, userEx];
    setRoleplayHistory(nextHistory);
    setRoleplayDraft('');
    setRoleplayLoading(true);

    const turnNumber = nextHistory.filter((h) => h.sender === 'candidate').length;
    const res = await sendRoleplayMessage({
      task,
      history: nextHistory,
      candidateMessage: msgText,
      turnNumber,
      lang,
    });

    const aiEx: RoleplayExchange = {
      sender: 'client_ai',
      text: res.clientReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setRoleplayHistory([...nextHistory, aiEx]);
    setRoleplayResolved(res.isResolved);
    setRoleplayLoading(false);
    speakText(res.clientReply, lang);
  };

  const handleRoleplayMic = async () => {
    if (roleplayMicActive && voiceCtrl) {
      voiceCtrl.stop(true);
      setRoleplayMicActive(false);
      setVoiceCtrl(null);
      return;
    }
    setRoleplayMicActive(true);
    const ctrl = await startVoiceListening({
      lang,
      onTranscript: (text) => setRoleplayDraft(text),
      onWaveform: () => undefined,
      onSilenceSubmit: (finalText) => {
        setRoleplayMicActive(false);
        setVoiceCtrl(null);
        void handleRoleplaySend(finalText);
      },
      onError: () => {
        setRoleplayMicActive(false);
        setVoiceCtrl(null);
      },
      onEnd: () => {
        setRoleplayMicActive(false);
        setVoiceCtrl(null);
      },
    });
    setVoiceCtrl(ctrl);
  };

  const composedSolution =
    task.simulationType === 'marketing_sim'
      ? `Budget: Meta ${budgetMeta}%, Telegram ${budgetTelegram}%, Google ${budgetGoogle}% (Total ${budgetTotal}%, Est ROAS ${projectedRoas}x, Est Leads ${projectedLeads})\n${solutionText}`
      : task.simulationType === 'finance_sim'
        ? `Discrepancy: ${discrepancyInput || 'N/A'}\n${solutionText}`
        : solutionText;

  const canSubmitTask = isRoleplay
    ? roleplayHistory.filter((h) => h.sender === 'candidate').length >= 1 ||
      solutionText.trim().length >= 15
    : composedSolution.trim().length >= 15 || artifactEdit.trim() !== task.starterArtifact.trim();

  const handleSaveTask = () => {
    if (!canSubmitTask) return;
    const sub: PersonalizedTaskSubmission = {
      taskId: task.id,
      solutionText: composedSolution.trim() || '(roleplay transcript submitted)',
      artifactEdit: task.simulationType === 'code_debug' ? artifactEdit : undefined,
      roleplayTranscript: isRoleplay ? roleplayHistory : undefined,
      timeSpentSeconds: taskStartSecs,
      submittedAt: new Date().toISOString(),
    };

    const nextSubmissions = [...submissions.filter((s) => s.taskId !== task.id), sub];
    setSubmissions(nextSubmissions);

    if (taskIdx + 1 < tasks.length) {
      setTaskIdx(taskIdx + 1);
    } else {
      onCompleteAll(nextSubmissions);
    }
  };

  const simIcon =
    task.simulationType === 'code_debug'
      ? Code2
      : task.simulationType === 'marketing_sim'
        ? TrendingUp
        : task.simulationType === 'finance_sim'
          ? Table2
          : MessageSquare;
  const SimIcon = simIcon;

  return (
    <div className="space-y-5">
      {/* Header / Timer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0B1530]/80 px-5 py-3.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#35D5E8]/35 bg-[#3185FF]/15 px-3 py-1 text-xs font-bold text-[#35D5E8]">
            <SimIcon className="h-3.5 w-3.5" />
            {dict.assess.taskOf} {taskIdx + 1} / {tasks.length}
          </span>
          <span className="rounded-full border border-[#8768FF]/35 bg-[#8768FF]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#c4b5fd]">
            {task.targetCompetency}
          </span>
          <span className="text-[11px] font-medium uppercase text-[#9BAAC5]">{task.difficulty}</span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#050B1C]/80 px-3.5 py-1.5 font-mono text-xs font-bold text-[#35D5E8]">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatTimer(remainingSecs)}</span>
        </div>
      </div>

      {/* Personalization Reason Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#8768FF]/35 bg-[#8768FF]/12 p-4 text-xs text-[#e0d7ff]">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#c4b5fd]" />
        <div>
          <strong className="font-bold text-white">{dict.assess.personalizationReason}</strong>{' '}
          {task.personalizationReason}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Scenario & Rubric */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-white/12 bg-[#0B1530]/75 p-5">
            <h2 className="text-base font-extrabold text-[#F5F7FF]">{task.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#9BAAC5]">{task.scenario}</p>

            <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#050B1C]/75 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#35D5E8]">
                {dict.assess.expectedOutcome}
              </div>
              <p className="mt-1 text-xs text-[#F5F7FF]/85">{task.expectedOutcome}</p>
            </div>

            {task.constraints.length > 0 && (
              <div className="mt-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#9BAAC5]">
                  {dict.assess.constraintsTitle}
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[#F5F7FF]/80">
                  {task.constraints.map((c) => (
                    <li key={c} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {task.rubricCriteria.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#9BAAC5]">
                  {dict.assess.rubricTitle}
                </div>
                <div className="mt-2 space-y-1.5 text-xs">
                  {task.rubricCriteria.map((rc) => (
                    <div key={rc.criterion} className="flex justify-between gap-2">
                      <span className="text-[#F5F7FF]/80">{rc.criterion}</span>
                      <span className="font-mono font-bold text-[#35D5E8]">{rc.maxPoints}pt</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right: Interactive Simulation Workspace */}
        <section className="space-y-4 lg:col-span-8">
          {/* 1. CODE DEBUG */}
          {task.simulationType === 'code_debug' && (
            <div className="rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#35D5E8]">
                  {dict.assess.codeEditorLabel}
                </label>
                <button
                  type="button"
                  onClick={handleRunLocalCodeCheck}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#35D5E8]/35 bg-[#3185FF]/15 px-3 py-1.5 text-[11px] font-semibold text-[#35D5E8] hover:bg-[#3185FF]/25"
                >
                  <Play className="h-3 w-3" />
                  <span>{dict.assess.runLocalCheckBtn}</span>
                </button>
              </div>
              <textarea
                rows={12}
                value={artifactEdit}
                onChange={(e) => setArtifactEdit(e.target.value)}
                spellCheck={false}
                className="w-full rounded-xl border border-white/15 bg-[#020616] p-4 font-mono text-xs leading-relaxed text-sky-100 outline-none focus:border-[#35D5E8]"
              />
              {codeCheckMsg && (
                <div className="space-y-1 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-[11px] text-emerald-100">
                  {codeCheckMsg.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#F5F7FF]">
                  {dict.assess.explanationLabel}
                </label>
                <textarea
                  rows={4}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder={dict.assess.explanationPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-xs leading-relaxed text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                />
              </div>
            </div>
          )}

          {/* 2. MARKETING SIMULATOR */}
          {task.simulationType === 'marketing_sim' && (
            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5">
              <div>
                <div className="text-xs font-bold text-[#35D5E8]">
                  {dict.assess.marketingMetricsTitle}
                </div>
                <pre className="mt-2 overflow-x-auto rounded-xl border border-white/10 bg-[#050B1C] p-3 font-mono text-xs text-sky-100">
                  {task.starterArtifact}
                </pre>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050B1C]/80 p-4">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#F5F7FF]">{dict.assess.marketingBudgetTitle}</span>
                  <span className={budgetTotal === 100 ? 'text-emerald-400' : 'text-amber-300'}>
                    {dict.assess.marketingTotalLabel}: {budgetTotal}%
                  </span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: 'Meta Ads %', value: budgetMeta, set: setBudgetMeta },
                    { label: 'Telegram Ads %', value: budgetTelegram, set: setBudgetTelegram },
                    { label: 'Google Search %', value: budgetGoogle, set: setBudgetGoogle },
                  ].map((ch) => (
                    <label key={ch.label} className="space-y-1 text-xs">
                      <span className="text-[#9BAAC5]">{ch.label}</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={ch.value}
                        onChange={(e) => ch.set(Math.max(0, Math.min(100, Number(e.target.value))))}
                        className="h-9 w-full rounded-lg border border-white/15 bg-[#0B1530] px-3 font-mono text-white"
                      />
                    </label>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-4 border-t border-white/10 pt-3 text-xs">
                  <div>
                    <span className="text-[#9BAAC5]">{dict.assess.marketingProjectedRoas}: </span>
                    <span className="font-mono font-bold text-[#35D5E8]">{projectedRoas}x</span>
                  </div>
                  <div>
                    <span className="text-[#9BAAC5]">{dict.assess.marketingProjectedLeads}: </span>
                    <span className="font-mono font-bold text-emerald-300">{projectedLeads}</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#F5F7FF]">
                  {dict.assess.marketingStrategyLabel}
                </label>
                <textarea
                  rows={5}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder={dict.assess.explanationPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-xs leading-relaxed text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                />
              </div>
            </div>
          )}

          {/* 3. LIVE SALES / SUPPORT ROLE-PLAY */}
          {isRoleplay && (
            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5F7FF]">
                  <MessageSquare className="h-4 w-4 text-[#8768FF]" />
                  <span>{dict.assess.roleplayTitle}</span>
                </div>
                <span className="rounded-full border border-[#8768FF]/35 bg-[#8768FF]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#c4b5fd]">
                  {dict.assess.roleplayTurnCounter}: {roleplayHistory.filter((h) => h.sender === 'candidate').length} / 3
                </span>
              </div>

              <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-[#050B1C]/85 p-4">
                {roleplayHistory.map((ex, i) => (
                  <div
                    key={`${ex.timestamp}-${i}`}
                    className={`flex flex-col ${ex.sender === 'candidate' ? 'items-end' : 'items-start'}`}
                  >
                    <span className="mb-1 text-[10px] font-semibold text-[#9BAAC5]">
                      {ex.sender === 'client_ai' ? dict.assess.roleplayClientBadge : 'You'} • {ex.timestamp}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        ex.sender === 'candidate'
                          ? 'bg-gradient-to-r from-[#3185FF] to-[#35D5E8] font-medium text-[#050B1C]'
                          : 'border border-[#8768FF]/30 bg-[#0B1530] text-[#F5F7FF]'
                      }`}
                    >
                      {ex.text}
                    </div>
                  </div>
                ))}
                {roleplayLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#9BAAC5]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#35D5E8]" />
                    <span>{dict.voiceStatus.analyzing}</span>
                  </div>
                )}
              </div>

              {!roleplayResolved && (
                <div className="flex flex-wrap gap-2">
                  <input
                    value={roleplayDraft}
                    onChange={(e) => setRoleplayDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleRoleplaySend();
                      }
                    }}
                    placeholder={dict.assess.roleplayPlaceholder}
                    className="h-10 min-w-[200px] flex-1 rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleRoleplayMic()}
                    className={`inline-flex h-10 items-center justify-center rounded-xl px-3 text-xs font-bold transition ${
                      roleplayMicActive
                        ? 'bg-rose-500 text-white'
                        : 'border border-white/15 bg-white/[0.06] text-[#35D5E8]'
                    }`}
                  >
                    {roleplayMicActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    disabled={!roleplayDraft.trim() || roleplayLoading}
                    onClick={() => void handleRoleplaySend()}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#8768FF] px-4 text-xs font-bold text-white disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{dict.assess.roleplaySendBtn}</span>
                  </button>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#F5F7FF]">
                  {dict.assess.roleplayFinalSummaryLabel}
                </label>
                <textarea
                  rows={3}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder={dict.assess.explanationPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-xs text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                />
              </div>
            </div>
          )}

          {/* 4. FINANCE SIMULATOR */}
          {task.simulationType === 'finance_sim' && (
            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5">
              <div>
                <div className="text-xs font-bold text-[#35D5E8]">
                  {dict.assess.financeTableTitle}
                </div>
                <pre className="mt-2 overflow-x-auto rounded-xl border border-white/10 bg-[#050B1C] p-3.5 font-mono text-xs leading-relaxed text-sky-100">
                  {task.starterArtifact}
                </pre>
              </div>
              <label className="block space-y-1.5 text-xs">
                <span className="font-bold text-[#F5F7FF]">
                  {dict.assess.financeDiscrepancyLabel}
                </span>
                <input
                  value={discrepancyInput}
                  onChange={(e) => setDiscrepancyInput(e.target.value)}
                  placeholder="e.g. $28,000 AR + $6,000 duplicate vendor entry"
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 font-mono text-xs text-white outline-none focus:border-[#35D5E8]"
                />
              </label>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#F5F7FF]">
                  {dict.assess.financeAuditLabel}
                </label>
                <textarea
                  rows={5}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder={dict.assess.explanationPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-xs leading-relaxed text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                />
              </div>
            </div>
          )}

          {/* 5. CASE WORKSPACE */}
          {task.simulationType === 'case_workspace' && (
            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5">
              {task.starterArtifact && (
                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#050B1C] p-3 font-mono text-xs text-sky-100">
                  {task.starterArtifact}
                </pre>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#F5F7FF]">
                  {dict.assess.caseSolutionLabel}
                </label>
                <textarea
                  rows={9}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder={dict.assess.explanationPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#050B1C] p-4 text-xs leading-relaxed text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                />
              </div>
            </div>
          )}

          {/* Footer Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-[#9BAAC5]">
              {!canSubmitTask ? dict.assess.minResponseNote : ''}
            </span>
            <button
              type="button"
              disabled={!canSubmitTask}
              onClick={handleSaveTask}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF] px-7 py-3 text-xs font-bold text-[#050B1C] shadow-[0_10px_28px_rgba(49,133,255,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {taskIdx + 1 < tasks.length ? dict.assess.nextTaskBtn : dict.assess.finishAllBtn}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
