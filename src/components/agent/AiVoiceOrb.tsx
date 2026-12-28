import {
  Keyboard,
  Mic,
  MicOff,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AgentVoiceStatus, ConversationStageId } from '../../types/agent';
import type { AgentI18nDict } from '../../data/agentI18n';

interface AiVoiceOrbProps {
  status: AgentVoiceStatus;
  waveform: number[];
  dict: AgentI18nDict;
  stage: ConversationStageId;
  aiAcknowledgment?: string;
  aiQuestion: string;
  adaptationReason?: string;
  voiceMode: boolean;
  ttsEnabled: boolean;
  isPaused: boolean;
  isDisabled: boolean;
  onToggleMic: () => void;
  onToggleVoiceMode: () => void;
  onToggleTts: () => void;
  onTogglePause: () => void;
}

export function AiVoiceOrb({
  status,
  waveform,
  dict,
  stage,
  aiAcknowledgment,
  aiQuestion,
  adaptationReason,
  voiceMode,
  ttsEnabled,
  isPaused,
  isDisabled,
  onToggleMic,
  onToggleVoiceMode,
  onToggleTts,
  onTogglePause,
}: AiVoiceOrbProps) {
  const statusLabel =
    status === 'ai_speaking'
      ? dict.voiceStatus.aiSpeaking
      : status === 'listening'
        ? dict.voiceStatus.listening
        : status === 'analyzing'
          ? dict.voiceStatus.analyzing
          : status === 'paused'
            ? dict.voiceStatus.paused
            : dict.voiceStatus.idle;

  const orbCoreClass =
    status === 'listening'
      ? 'from-[#35D5E8] via-[#3185FF] to-[#8768FF] shadow-[0_0_55px_rgba(53,213,232,0.55)] scale-105'
      : status === 'ai_speaking'
        ? 'from-[#8768FF] via-[#3185FF] to-[#35D5E8] shadow-[0_0_55px_rgba(135,104,255,0.55)] scale-105'
        : status === 'analyzing'
          ? 'from-[#3185FF] via-[#8768FF] to-[#35D5E8] shadow-[0_0_45px_rgba(49,133,255,0.45)] animate-pulse'
          : status === 'paused'
            ? 'from-slate-600 via-slate-700 to-slate-800 shadow-none opacity-75'
            : 'from-[#3185FF] via-[#35D5E8] to-[#8768FF] shadow-[0_0_38px_rgba(49,133,255,0.35)]';

  const statusPillClass =
    status === 'listening'
      ? 'border-[#35D5E8]/45 bg-[#35D5E8]/15 text-[#67e8f9]'
      : status === 'ai_speaking'
        ? 'border-[#8768FF]/45 bg-[#8768FF]/20 text-[#c4b5fd]'
        : status === 'analyzing'
          ? 'border-[#3185FF]/45 bg-[#3185FF]/20 text-sky-200'
          : status === 'paused'
            ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
            : 'border-white/15 bg-white/[0.06] text-[#9BAAC5]';

  const bars = waveform.length === 20 ? waveform : Array(20).fill(0.08);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0B1530]/80 p-5 shadow-[0_24px_70px_rgba(2,8,28,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:p-6">
      <div
        className="pointer-events-none absolute inset-x-0 -top-24 h-56 opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 40%, rgba(49,133,255,0.38) 0%, rgba(135,104,255,0.22) 55%, transparent 80%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Top Metadata */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#35D5E8]/30 bg-[#3185FF]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#35D5E8]">
              <Sparkles className="h-3 w-3" />
              {dict.interview.aiIdentityTag}
            </span>
            <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-[#9BAAC5]">
              {dict.stages[stage]}
            </span>
          </div>

          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${statusPillClass}`}>
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'listening'
                  ? 'animate-ping bg-[#35D5E8]'
                  : status === 'ai_speaking'
                    ? 'animate-pulse bg-[#8768FF]'
                    : status === 'analyzing'
                      ? 'animate-pulse bg-[#3185FF]'
                      : status === 'paused'
                        ? 'bg-amber-300'
                        : 'bg-emerald-400'
              }`}
            />
            <span>{statusLabel}</span>
          </span>
        </div>

        {/* Glowing Orb */}
        <div className="relative mt-6 flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
          <div
            className={`absolute inset-0 rounded-full border border-[#35D5E8]/25 transition-transform duration-500 ${
              status === 'listening' || status === 'ai_speaking' ? 'scale-125 animate-pulse' : 'scale-105'
            }`}
          />
          <div
            className={`absolute inset-2 rounded-full border border-[#8768FF]/30 transition-transform duration-700 ${
              status === 'ai_speaking' ? 'scale-110 opacity-90' : 'opacity-50'
            }`}
          />
          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br transition-all duration-300 sm:h-24 sm:w-24 ${orbCoreClass}`}
          >
            <div className="h-12 w-12 rounded-full bg-white/20 blur-md" />
            <Sparkles className="absolute h-7 w-7 text-white drop-shadow" />
          </div>
        </div>

        {/* Real-Time Audio Waveform */}
        <div
          className="mt-4 flex h-9 items-center justify-center gap-1"
          aria-label="Audio waveform"
        >
          {bars.map((amp, i) => {
            const activeAmp =
              status === 'listening'
                ? Math.max(0.14, amp)
                : status === 'ai_speaking'
                  ? 0.22 + ((Math.sin(Date.now() / 180 + i) + 1) / 2) * 0.45
                  : status === 'analyzing'
                    ? 0.16 + ((i % 3) * 0.08)
                    : 0.1;
            return (
              <span
                key={i}
                className={`w-1 rounded-full transition-all duration-100 ${
                  status === 'listening'
                    ? 'bg-[#35D5E8]'
                    : status === 'ai_speaking'
                      ? 'bg-[#8768FF]'
                      : 'bg-white/25'
                }`}
                style={{ height: `${Math.round(activeAmp * 32)}px` }}
              />
            );
          })}
        </div>

        {/* Current AI Prompt Card */}
        <div className="mt-5 w-full rounded-2xl border border-white/10 bg-[#050B1C]/80 p-4 text-left sm:p-5">
          {adaptationReason && (
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#8768FF]/30 bg-[#8768FF]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#c4b5fd]">
              <Sparkles className="h-2.5 w-2.5" />
              <span>{dict.interview.adaptationBadge}: {adaptationReason}</span>
            </div>
          )}
          {aiAcknowledgment && (
            <p className="mb-1.5 text-xs font-medium text-[#35D5E8]/90">{aiAcknowledgment}</p>
          )}
          <p className="text-sm font-medium leading-relaxed text-[#F5F7FF] sm:text-base">
            {aiQuestion}
          </p>
        </div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={isDisabled || isPaused}
            onClick={onToggleMic}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
              status === 'listening'
                ? 'bg-rose-500 text-white shadow-[0_0_24px_rgba(244,63,94,0.45)] hover:bg-rose-400'
                : 'bg-gradient-to-r from-[#3185FF] to-[#35D5E8] text-[#050B1C] shadow-[0_8px_26px_rgba(49,133,255,0.35)] hover:brightness-110'
            }`}
          >
            {status === 'listening' ? (
              <>
                <MicOff className="h-4 w-4" />
                <span>{dict.interview.micStop}</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                <span>{dict.interview.micStart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleVoiceMode}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#F5F7FF] hover:border-[#35D5E8]/40"
          >
            <Keyboard className="h-3.5 w-3.5 text-[#35D5E8]" />
            <span>{voiceMode ? dict.interview.textMode : dict.interview.voiceMode}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTts}
            title={ttsEnabled ? dict.interview.ttsMute : dict.interview.ttsUnmute}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[#F5F7FF] hover:border-[#35D5E8]/40"
          >
            {ttsEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#35D5E8]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#9BAAC5]" />
            )}
            <span className="hidden sm:inline">
              {ttsEnabled ? dict.interview.ttsMute : dict.interview.ttsUnmute}
            </span>
          </button>

          <button
            type="button"
            disabled={isDisabled}
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[#F5F7FF] hover:border-amber-300/40 disabled:opacity-45"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-300" />
                <span>{dict.interview.resumeBtn}</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-amber-300" />
                <span>{dict.interview.pauseBtn}</span>
              </>
            )}
          </button>
        </div>

        {status === 'listening' && (
          <p className="mt-2.5 text-[11px] text-[#35D5E8]/80">{dict.interview.silenceHint}</p>
        )}
      </div>
    </div>
  );
}
