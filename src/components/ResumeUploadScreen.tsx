import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import type { DirectionId, Language, ParsedResume } from '../types/interview';
import type { Translations } from '../data/i18n';
import { DIRECTIONS, SAMPLE_RESUMES } from '../data/presets';
import {
  extractTextFromPdfFile,
  parseResumeToProfile,
  validatePdfFile,
} from '../utils/resumeParser';

interface ResumeUploadScreenProps {
  lang: Language;
  t: Translations;
  direction: DirectionId;
  parsedResume: ParsedResume | null;
  onResumeParsed: (resume: ParsedResume) => void;
  onBack: () => void;
  onStartInterview: () => void;
}

export function ResumeUploadScreen({
  lang,
  t,
  direction,
  parsedResume,
  onResumeParsed,
  onBack,
  onStartInterview,
}: ResumeUploadScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [manualText, setManualText] = useState(parsedResume?.rawText ?? '');
  const [showJson, setShowJson] = useState(false);

  const selectedDirection = DIRECTIONS.find((d) => d.id === direction);

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    const validation = validatePdfFile(file);
    if (!validation.valid) {
      setErrorMsg(
        validation.reason === 'size' ? t.resume.errorTooLarge : t.resume.errorInvalidType
      );
      return;
    }

    const extracted = await extractTextFromPdfFile(file);
    if (!extracted) {
      setShowManual(true);
      setErrorMsg(t.resume.errorEmptyPdf);
      return;
    }

    setManualText(extracted);
    const profile = parseResumeToProfile(extracted, direction, {
      fileName: file.name,
      fileSizeBytes: file.size,
      source: 'pdf',
    });
    onResumeParsed(profile);
  };

  const handleLoadSample = () => {
    setErrorMsg(null);
    const sample = SAMPLE_RESUMES[direction];
    setManualText(sample.content);
    const profile = parseResumeToProfile(sample.content, direction, {
      fileName: sample.fileName,
      fileSizeBytes: new Blob([sample.content]).size,
      source: 'sample',
    });
    onResumeParsed(profile);
  };

  const handleAnalyzeManual = () => {
    setErrorMsg(null);
    if (manualText.trim().length < 30) {
      setErrorMsg(t.resume.errorEmptyText);
      return;
    }
    const profile = parseResumeToProfile(manualText, direction, {
      fileName: 'Manual_Resume_Input.pdf',
      fileSizeBytes: new Blob([manualText]).size,
      source: 'manual',
    });
    onResumeParsed(profile);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t.resume.back}</span>
      </button>

      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t.resume.heading}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.resume.subheading}</p>
        </div>
        {selectedDirection && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {selectedDirection.title[lang]}
          </span>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Upload / Sample / Manual Input */}
        <div className="space-y-4 lg:col-span-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
              isDragging
                ? 'border-blue-600 bg-blue-50/70'
                : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = '';
              }}
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-sm font-bold text-slate-900">{t.resume.dropTitle}</h2>
            <p className="mt-1 text-xs text-slate-500">{t.resume.dropSubtitle}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
              <Lock className="h-3 w-3 text-slate-500" />
              <span>{t.resume.dropLimit}</span>
            </div>
          </div>

          {/* 1-click Sample + Manual toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-100/70"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.resume.sampleBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowManual((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{showManual ? t.resume.manualToggleHide : t.resume.manualToggleShow}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {showManual && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <textarea
                rows={7}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={t.resume.manualPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleAnalyzeManual}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <span>{t.resume.manualAnalyzeBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Security PII Masking & Parsed Profile */}
        <div className="lg:col-span-6">
          {parsedResume ? (
            <div className="animate-fade-slide-up space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-bold text-slate-900">
                      {parsedResume.candidateName}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {parsedResume.fileName} • {Math.max(1, Math.round(parsedResume.fileSizeBytes / 1024))} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowJson((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>JSON</span>
                </button>
              </div>

              {/* PII Shield */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>{t.resume.securityTitle}</span>
                </div>
                <p className="mt-1 text-[11px] text-emerald-900/80">{t.resume.securityDesc}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                    {t.resume.phonesMasked}: {parsedResume.piiStats.phones}
                  </span>
                  <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                    {t.resume.emailsMasked}: {parsedResume.piiStats.emails}
                  </span>
                  <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                    {t.resume.addressesMasked}: {parsedResume.piiStats.addresses}
                  </span>
                </div>
              </div>

              {/* Skills */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.resume.skillsTitle}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedResume.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Projects */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.resume.projectsTitle}
                </h3>
                <ul className="mt-2 space-y-2">
                  {parsedResume.projects.map((proj, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700"
                    >
                      {proj}
                    </li>
                  ))}
                </ul>
              </div>

              {showJson ? (
                <pre className="max-h-52 overflow-auto rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100">
                  {JSON.stringify(
                    {
                      candidate: parsedResume.candidateName,
                      direction,
                      skills: parsedResume.skills,
                      projects: parsedResume.projects,
                      piiMasked: parsedResume.piiStats,
                    },
                    null,
                    2
                  )}
                </pre>
              ) : (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t.resume.maskedTextTitle}
                  </h3>
                  <div className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-600">
                    {parsedResume.maskedText}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onStartInterview}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700"
              >
                <span>{t.resume.startInterviewBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="mt-4 max-w-sm text-sm font-medium text-slate-600">
                {t.resume.noResumeHint}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
