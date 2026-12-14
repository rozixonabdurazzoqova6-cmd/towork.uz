import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Lightbulb,
  LogOut,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type {
  AnswerEvaluation,
  ChatMessage,
  InterviewQuestion,
  Language,
  ParsedResume,
  PersonaId,
} from '../types/interview';
import type { Translations } from '../data/i18n';
import { PERSONAS } from '../data/presets';
import { evaluateAnswer } from '../utils/interviewEngine';

interface InterviewRoomScreenProps {
  lang: Language;
  t: Translations;
  persona: PersonaId;
  resume: ParsedResume;
  questions: InterviewQuestion[];
  onComplete: (evaluations: AnswerEvaluation[], durationSeconds: number) => void;
  onExit: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function InterviewRoomScreen({
  lang,
  t,
  persona,
  resume,
  questions,
  onComplete,
  onExit,
}: InterviewRoomScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const first = questions[0];
    if (!first) return [];
    return [
      {
        id: 'ai-q-0',
        sender: 'ai',
        sublabel: `${first.categoryLabel[lang]} • ${first.personaNote}`,
        text: first.questionText,
        timestamp: formatTime(0),
      },
    ];
  });
  const [evaluations, setEvaluations] = useState<AnswerEvaluation[]>([]);
  const [draft, setDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isBuildingReport, setIsBuildingReport] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const activePersona = PERSONAS.find((p) => p.id === persona);
  const currentQuestion = questions[currentIndex];
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isEvaluating]);

  const handleSubmit = () => {
    if (!currentQuestion || wordCount < 4 || isEvaluating || isBuildingReport) return;

    const userText = draft.trim();
    const userMsg: ChatMessage = {
      id: `user-${currentIndex}`,
      sender: 'user',
      text: userText,
      timestamp: formatTime(elapsedSeconds),
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setShowHint(false);
    setIsEvaluating(true);

    window.setTimeout(() => {
      const evaluation = evaluateAnswer(currentQuestion, userText, persona, lang);
      const nextEvaluations = [...evaluations, evaluation];
      setEvaluations(nextEvaluations);

      const feedbackMsg: ChatMessage = {
        id: `ai-fb-${currentIndex}`,
        sender: 'system',
        text: evaluation.personaReply,
        sublabel: `${evaluation.score}/10`,
        timestamp: formatTime(elapsedSeconds),
      };

      const nextIndex = currentIndex + 1;
      if (nextIndex < questions.length) {
        const nextQ = questions[nextIndex];
        const nextQuestionMsg: ChatMessage = {
          id: `ai-q-${nextIndex}`,
          sender: 'ai',
          sublabel: `${nextQ.categoryLabel[lang]} • ${nextQ.personaNote}`,
          text: nextQ.questionText,
          timestamp: formatTime(elapsedSeconds),
        };
        setMessages((prev) => [...prev, feedbackMsg, nextQuestionMsg]);
        setCurrentIndex(nextIndex);
        setIsEvaluating(false);
      } else {
        setMessages((prev) => [...prev, feedbackMsg]);
        setIsEvaluating(false);
        setIsBuildingReport(true);
        window.setTimeout(() => {
          onComplete(nextEvaluations, elapsedSeconds);
        }, 900);
      }
    }, 550);
  };

  if (isBuildingReport) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
          <Sparkles className="h-7 w-7 animate-pulse" />
        </div>
        <h2 className="mt-5 text-xl font-bold text-slate-900">{t.interview.buildingReportTitle}</h2>
        <p className="mt-2 max-w-md text-sm text-slate-600">{t.interview.buildingReportDesc}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3">
          {activePersona && (
            <span className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${activePersona.accentClass}`}>
              {activePersona.name[lang]}
            </span>
          )}
          <div className="text-xs font-bold text-slate-800">
            {t.interview.questionOf} {currentIndex + 1} / {questions.length}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden w-36 overflow-hidden rounded-full bg-slate-100 sm:block">
            <div
              className="h-2 rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatTime(elapsedSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.interview.exitBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Chat + Context Sidebar */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Chat Stream */}
        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
          <div className="max-h-[460px] min-h-[360px] flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="animate-fade-slide-up flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5 text-xs text-emerald-900"
                  >
                    <span>{msg.text}</span>
                    {msg.sublabel && (
                      <span className="shrink-0 rounded-md bg-white px-2 py-0.5 font-mono font-bold text-emerald-700 border border-emerald-200">
                        {msg.sublabel}
                      </span>
                    )}
                  </div>
                );
              }

              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`animate-fade-slide-up flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.sublabel && (
                    <span className="mb-1 text-[11px] font-semibold text-slate-500">
                      {msg.sublabel}
                    </span>
                  )}
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-slate-400">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isEvaluating && (
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-blue-600" />
                <span>{t.interview.thinkingText}</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Composer */}
          <div className="border-t border-slate-100 p-4">
            {showHint && currentQuestion && (
              <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                <strong className="font-bold">Hint:</strong> {currentQuestion.hint}
              </div>
            )}

            <textarea
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={t.interview.inputPlaceholder}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>{t.interview.hintToggle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => currentQuestion && setDraft(currentQuestion.sampleAnswer)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Wand2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>{t.interview.demoFillBtn}</span>
                </button>

                <span className="font-mono text-[11px] text-slate-400">
                  {wordCount} {t.interview.wordsLabel}
                  {wordCount < 4 ? ` • ${t.interview.minWordsHint}` : ''}
                </span>
              </div>

              <button
                type="button"
                disabled={wordCount < 4 || isEvaluating}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{t.interview.sendBtn}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Context Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.interview.contextTitle}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                PII Masked
              </span>
            </div>

            {currentQuestion && (
              <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                <div className="text-[11px] font-semibold text-blue-700">
                  {t.interview.targetSkillLabel}
                </div>
                <div className="mt-0.5 text-xs font-bold text-slate-900">
                  {currentQuestion.targetSkill}
                </div>
              </div>
            )}

            <div className="mt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Skills
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resume.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.interview.detectedProjectsLabel}
              </div>
              <ul className="mt-2 space-y-2">
                {resume.projects.slice(0, 3).map((proj, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600"
                  >
                    {proj}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
