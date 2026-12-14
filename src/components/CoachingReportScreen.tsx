import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { FinalReport, Language, ParsedResume } from '../types/interview';
import type { Translations } from '../data/i18n';

interface CoachingReportScreenProps {
  lang: Language;
  t: Translations;
  report: FinalReport;
  resume: ParsedResume;
  onChangePersona: () => void;
  onRestart: () => void;
}

export function CoachingReportScreen({
  lang,
  t,
  report,
  resume,
  onChangePersona,
  onRestart,
}: CoachingReportScreenProps) {
  const toneClasses = {
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    blue: 'border-blue-200 bg-blue-50 text-blue-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
  }[report.readinessTone];

  const rubricItems = [
    { label: t.report.rubricLabels.technicalDepth, value: report.rubric.technicalDepth },
    { label: t.report.rubricLabels.starStructure, value: report.rubric.starStructure },
    { label: t.report.rubricLabels.resumeDefense, value: report.rubric.resumeDefense },
    { label: t.report.rubricLabels.communicationClarity, value: report.rubric.communicationClarity },
  ];

  const handleDownloadJson = () => {
    const payload = {
      platform: 'towork.uz — AI Interview Coach',
      candidate: resume.candidateName,
      generatedAt: new Date().toISOString(),
      overallScore: report.overallScore,
      rubric: report.rubric,
      questionsAndCoaching: report.questions.map((q, idx) => ({
        question: q.questionText,
        targetSkill: q.targetSkill,
        userAnswer: report.evaluations[idx]?.userAnswer ?? '',
        score: report.evaluations[idx]?.score ?? 0,
        mistakes: report.evaluations[idx]?.mistakes ?? [],
        idealAnswer: q.idealAnswer,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `towork-uz-report-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const mins = Math.floor(report.durationSeconds / 60);
  const secs = report.durationSeconds % 60;

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      {/* Header + Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t.report.heading}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.report.subheading}</p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.report.printBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.report.downloadJsonBtn}</span>
          </button>
        </div>
      </div>

      {/* Top Score & Rubric Summary */}
      <section className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.report.overallTitle}
              </span>
              <Award className="h-5 w-5 text-blue-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-5xl font-extrabold tracking-tight text-slate-900">
                {report.overallScore}
              </span>
              <span className="text-lg font-bold text-slate-400">{t.report.outOfTen}</span>
            </div>
            <div className={`mt-4 inline-flex rounded-xl border px-3 py-1.5 text-xs font-bold ${toneClasses}`}>
              {report.readinessLabel[lang]}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>{resume.candidateName}</span>
            <span className="font-mono font-semibold">
              {t.report.durationLabel}: {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">{t.report.rubricTitle}</h2>
          <div className="mt-4 space-y-4">
            {rubricItems.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700">{item.label}</span>
                  <span className="font-mono text-slate-900">{item.value} / 10</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, item.value * 10)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Strengths & Improvements */}
      <section className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{t.report.strengthsTitle}</span>
          </div>
          <ul className="mt-3 space-y-2">
            {report.topStrengths.map((s, i) => (
              <li key={i} className="text-xs leading-relaxed text-emerald-900/90">
                • {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>{t.report.improvementsTitle}</span>
          </div>
          <ul className="mt-3 space-y-2">
            {report.improvementPlan.map((m, i) => (
              <li key={i} className="text-xs leading-relaxed text-amber-900/90">
                • {m}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Question-by-Question Active Coaching */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">{t.report.coachingTitle}</h2>
        <div className="mt-4 space-y-4">
          {report.questions.map((question, idx) => {
            const evalItem = report.evaluations[idx];
            if (!evalItem) return null;

            return (
              <article
                key={question.id}
                className="print-break-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                      {question.categoryLabel[lang]}
                    </span>
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {question.targetSkill}
                    </span>
                  </div>
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {evalItem.score} / 10
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-bold leading-relaxed text-slate-900">
                  {question.questionText}
                </h3>

                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.report.yourAnswerLabel}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {evalItem.userAnswer}
                  </p>
                </div>

                {evalItem.mistakes.length > 0 && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                      {t.report.mistakesLabel}
                    </div>
                    <ul className="mt-1 space-y-1">
                      {evalItem.mistakes.map((mistake, mIdx) => (
                        <li key={mIdx} className="text-xs text-amber-900">
                          • {mistake}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{t.report.idealAnswerLabel}</span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-emerald-950">
                    {question.idealAnswer}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom Restart Actions */}
      <div className="no-print mt-8 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onChangePersona}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          <span>{t.report.tryPersonaBtn}</span>
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{t.report.restartBtn}</span>
        </button>
      </div>
    </main>
  );
}
