import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import type { DirectionId, Language, ParsedResume } from '../types/interview';
import type { Translations } from '../data/i18n';
import { DIRECTIONS, SAMPLE_RESUMES } from '../data/presets';
import {
  extractTextFromResumeFile,
  parseResumeToProfile,
  validateResumeFile,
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
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [manualText, setManualText] = useState(parsedResume?.rawText ?? '');
  const [showJson, setShowJson] = useState(false);

  const selectedDirection = DIRECTIONS.find((d) => d.id === direction);

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    const validation = validateResumeFile(file);
    if (!validation.valid || !validation.kind) {
      setErrorMsg(
        validation.reason === 'size' ? t.resume.errorTooLarge : t.resume.errorInvalidType
      );
      return;
    }

    setIsParsing(true);
    try {
      const extracted = await extractTextFromResumeFile(file, validation.kind);
      if (!extracted || extracted.trim().length < 20) {
        setShowManual(true);
        setErrorMsg(t.resume.errorEmptyPdf);
        return;
      }

      setManualText(extracted);
      const profile = parseResumeToProfile(extracted, direction, {
        fileName: file.name,
        fileSizeBytes: file.size,
        source: validation.kind,
      });
      onResumeParsed(profile);
    } catch {
      setShowManual(true);
      setErrorMsg(t.resume.errorEmptyPdf);
    } finally {
      setIsParsing(false);
    }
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
      fileName: 'Manual_Resume_Input.txt',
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
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200/70 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t.resume.back}</span>
      </button>

      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {t.resume.heading}
          </h1>
          <p className="mt-1 text-sm text-sky-100/65">{t.resume.subheading}</p>
        </div>
        {selectedDirection && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 text-xs font-semibold text-sky-200">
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
              if (!isParsing) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (isParsing) return;
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            onClick={() => !isParsing && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-busy={isParsing}
            onKeyDown={(e) => {
              if (!isParsing && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center backdrop-blur-xl transition-all ${
              isParsing
                ? 'cursor-wait border-sky-400/50 bg-[#0b1940]/70'
                : isDragging
                  ? 'border-sky-400 bg-sky-400/15 shadow-[0_0_28px_rgba(56,189,248,0.2)]'
                  : 'border-sky-200/20 bg-[#081330]/60 hover:border-sky-400/50 hover:bg-[#0b1940]/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = '';
              }}
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-400/15 text-sky-300">
              {isParsing ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <UploadCloud className="h-6 w-6" />
              )}
            </div>
            <h2 className="mt-4 text-sm font-bold text-white">
              {isParsing ? t.resume.parsingLabel : t.resume.dropTitle}
            </h2>
            <p className="mt-1 text-xs text-sky-100/60">{t.resume.dropSubtitle}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sky-200/15 bg-[#050d24]/80 px-3 py-1 text-[11px] font-semibold text-sky-200/80">
              <Lock className="h-3 w-3 text-sky-300" />
              <span>{t.resume.dropLimit}</span>
            </div>
          </div>

          {/* 1-click Sample + Manual toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isParsing}
              onClick={handleLoadSample}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-400/12 px-4 py-2.5 text-xs font-bold text-sky-200 transition-colors hover:bg-sky-400/20 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-sky-300" />
              <span>{t.resume.sampleBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowManual((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200/15 bg-[#081330]/70 px-4 py-2.5 text-xs font-semibold text-sky-100 transition-colors hover:border-sky-300/35 hover:bg-[#0c1c45]/80"
            >
              <FileText className="h-3.5 w-3.5 text-sky-300" />
              <span>{showManual ? t.resume.manualToggleHide : t.resume.manualToggleShow}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-xs font-medium text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{errorMsg}</span>
            </div>
          )}

          {showManual && (
            <div className="rounded-2xl border border-sky-200/15 bg-[#081330]/70 p-4 backdrop-blur-xl">
              <textarea
                rows={7}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={t.resume.manualPlaceholder}
                className="w-full rounded-xl border border-sky-200/15 bg-[#050d24]/85 p-3 text-xs leading-relaxed text-sky-50 placeholder:text-sky-200/35 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleAnalyzeManual}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2b73ff] to-[#38bdf8] px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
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
            <div className="animate-fade-slide-up space-y-4 rounded-2xl border border-sky-200/15 bg-[#081330]/70 p-5 shadow-[0_20px_60px_rgba(2,8,28,0.55),inset_0_1px_0_rgba(186,230,253,0.12)] backdrop-blur-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-sky-200/[0.09] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="text-sm font-bold text-white">
                      {parsedResume.candidateName}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-sky-200/55">
                    {parsedResume.fileName} • {Math.max(1, Math.round(parsedResume.fileSizeBytes / 1024))} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowJson((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-200/15 bg-[#050d24]/80 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:border-sky-300/35"
                >
                  <Code2 className="h-3.5 w-3.5 text-sky-300" />
                  <span>JSON</span>
                </button>
              </div>

              {/* PII Shield */}
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>{t.resume.securityTitle}</span>
                </div>
                <p className="mt-1 text-[11px] text-emerald-100/75">{t.resume.securityDesc}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <span className="rounded-md border border-emerald-400/30 bg-[#04141d]/75 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                    {t.resume.phonesMasked}: {parsedResume.piiStats.phones}
                  </span>
                  <span className="rounded-md border border-emerald-400/30 bg-[#04141d]/75 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                    {t.resume.emailsMasked}: {parsedResume.piiStats.emails}
                  </span>
                  <span className="rounded-md border border-emerald-400/30 bg-[#04141d]/75 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                    {t.resume.addressesMasked}: {parsedResume.piiStats.addresses}
                  </span>
                </div>
              </div>

              {/* Skills */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-200/55">
                  {t.resume.skillsTitle}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedResume.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-sky-400/30 bg-sky-400/12 px-2.5 py-1 text-xs font-semibold text-sky-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Projects */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-200/55">
                  {t.resume.projectsTitle}
                </h3>
                <ul className="mt-2 space-y-2">
                  {parsedResume.projects.map((proj, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-sky-200/[0.08] bg-[#050d24]/75 px-3 py-2 text-xs leading-relaxed text-sky-100/80"
                    >
                      {proj}
                    </li>
                  ))}
                </ul>
              </div>

              {showJson ? (
                <pre className="max-h-52 overflow-auto rounded-xl border border-sky-200/15 bg-[#020616] p-3.5 font-mono text-[11px] leading-relaxed text-sky-200">
                  {JSON.stringify(
                    {
                      candidate: parsedResume.candidateName,
                      direction,
                      source: parsedResume.source,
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
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-200/55">
                    {t.resume.maskedTextTitle}
                  </h3>
                  <div className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap rounded-xl border border-sky-200/[0.1] bg-[#050d24]/80 p-3 font-mono text-[11px] leading-relaxed text-sky-100/70">
                    {parsedResume.maskedText}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onStartInterview}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-[0_12px_32px_rgba(45,148,255,0.38)] transition-all hover:brightness-110"
              >
                <span>{t.resume.startInterviewBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-sky-200/[0.12] bg-[#081330]/55 p-8 text-center backdrop-blur-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-200/15 bg-sky-400/10 text-sky-300/70">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="mt-4 max-w-sm text-sm font-medium text-sky-100/65">
                {t.resume.noResumeHint}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
