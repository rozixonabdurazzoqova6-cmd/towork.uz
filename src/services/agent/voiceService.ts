import type { Language } from '../../types/interview';

interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionResultAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionCtor {
  new (): SpeechRecognitionLike;
}

interface WindowWithVoice extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
  webkitAudioContext?: typeof AudioContext;
}

const LANG_TO_BCP47: Record<Language, string> = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-US',
};

const BAR_COUNT = 20;

export type VoiceErrorCode = 'unsupported' | 'permission_denied' | 'network' | 'language' | 'unknown';

export interface ActiveVoiceController {
  stop: (emitFinal?: boolean) => void;
}

let activeRecognition: SpeechRecognitionLike | null = null;
let activeStream: MediaStream | null = null;
let activeAudioCtx: AudioContext | null = null;
let activeRafId: number | null = null;
let activeSilenceTimer: number | null = null;

export function isSpeechRecognitionSupported(): boolean {
  const w = window as WindowWithVoice;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickBestVoice(lang: Language): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetPrefix = lang === 'uz' ? 'uz' : lang === 'ru' ? 'ru' : 'en';
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (exact) return exact;
  if (lang === 'uz') {
    return voices.find((v) => v.lang.toLowerCase().startsWith('tr')) ?? voices.find((v) => v.lang.toLowerCase().startsWith('ru')) ?? null;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

export function speakText(
  text: string,
  lang: Language,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): void {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    callbacks?.onEnd?.();
    return;
  }

  stopSpeaking();

  const sentences = text
    .replace(/\s+/g, ' ')
    .trim()
    .match(/[^.!?]+[.!?]*/g) ?? [text.trim()];

  const chunks = sentences.map((s) => s.trim()).filter(Boolean);
  if (!chunks.length) {
    callbacks?.onEnd?.();
    return;
  }

  const voice = pickBestVoice(lang);
  let idx = 0;
  let started = false;

  const speakNext = () => {
    if (idx >= chunks.length) {
      callbacks?.onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.lang = LANG_TO_BCP47[lang];
    utterance.rate = lang === 'uz' ? 0.96 : 1.0;
    utterance.pitch = 1.0;
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (!started) {
        started = true;
        callbacks?.onStart?.();
      }
    };
    utterance.onend = () => {
      idx += 1;
      speakNext();
    };
    utterance.onerror = () => {
      callbacks?.onEnd?.();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      callbacks?.onEnd?.();
    }
  };

  speakNext();
}

export function cleanupVoiceResources(): void {
  if (activeSilenceTimer !== null) {
    window.clearTimeout(activeSilenceTimer);
    activeSilenceTimer = null;
  }
  if (activeRafId !== null) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  if (activeRecognition) {
    const rec = activeRecognition;
    activeRecognition = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    try {
      rec.abort();
    } catch {
      // Ignore abort errors
    }
  }
  if (activeStream) {
    activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
  }
  if (activeAudioCtx) {
    const ctx = activeAudioCtx;
    activeAudioCtx = null;
    void ctx.close().catch(() => undefined);
  }
}

export async function startVoiceListening(options: {
  lang: Language;
  silenceMs?: number;
  onTranscript: (text: string, isFinal: boolean) => void;
  onWaveform: (bars: number[]) => void;
  onSilenceSubmit: (finalText: string) => void;
  onError: (code: VoiceErrorCode, detail?: string) => void;
  onEnd: () => void;
}): Promise<ActiveVoiceController | null> {
  // Barge-in: immediately interrupt AI TTS when candidate starts speaking
  stopSpeaking();
  cleanupVoiceResources();

  const w = window as WindowWithVoice;
  const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!RecognitionCtor) {
    options.onError('unsupported');
    options.onEnd();
    return null;
  }

  // Acquire mic stream for real Web Audio waveform (also verifies permission cleanly)
  if (navigator.mediaDevices?.getUserMedia) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStream = stream;
      const AudioCtx = window.AudioContext || w.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        activeAudioCtx = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const loop = () => {
          if (!activeAudioCtx) return;
          analyser.getByteFrequencyData(freqData);
          const bars: number[] = [];
          for (let i = 0; i < BAR_COUNT; i += 1) {
            const bin = freqData[i % freqData.length] ?? 0;
            bars.push(Math.min(1, Math.max(0.06, bin / 220)));
          }
          options.onWaveform(bars);
          activeRafId = window.requestAnimationFrame(loop);
        };
        activeRafId = window.requestAnimationFrame(loop);
      }
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      options.onError(
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'permission_denied'
          : 'unknown',
        name
      );
      cleanupVoiceResources();
      options.onEnd();
      return null;
    }
  }

  const recognition = new RecognitionCtor();
  activeRecognition = recognition;
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = LANG_TO_BCP47[options.lang];

  let finalAccumulator = '';
  let latestCombined = '';
  let stoppedManually = false;
  const silenceMs = options.silenceMs ?? 2400;

  const scheduleSilenceSubmit = () => {
    if (activeSilenceTimer !== null) {
      window.clearTimeout(activeSilenceTimer);
      activeSilenceTimer = null;
    }
    const wordCount = latestCombined.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount >= 4) {
      activeSilenceTimer = window.setTimeout(() => {
        if (!stoppedManually && latestCombined.trim()) {
          stoppedManually = true;
          const payload = latestCombined.trim();
          cleanupVoiceResources();
          options.onWaveform(Array(BAR_COUNT).fill(0.08));
          options.onSilenceSubmit(payload);
        }
      }, silenceMs);
    }
  };

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalAccumulator += `${text} `;
      } else {
        interim += text;
      }
    }
    latestCombined = `${finalAccumulator}${interim}`.replace(/\s+/g, ' ').trim();
    options.onTranscript(latestCombined, false);
    scheduleSilenceSubmit();
  };

  recognition.onerror = (event) => {
    if (stoppedManually) return;
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      options.onError('permission_denied', event.error);
    } else if (event.error === 'network') {
      options.onError('network', event.error);
    } else if (event.error === 'language-not-supported') {
      options.onError('language', event.error);
    } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
      options.onError('unknown', event.error);
    }
  };

  recognition.onend = () => {
    if (!stoppedManually) {
      cleanupVoiceResources();
      options.onWaveform(Array(BAR_COUNT).fill(0.08));
      options.onEnd();
    }
  };

  try {
    recognition.start();
  } catch (err) {
    cleanupVoiceResources();
    options.onError('unknown', err instanceof Error ? err.message : undefined);
    options.onEnd();
    return null;
  }

  return {
    stop: (emitFinal = true) => {
      stoppedManually = true;
      const finalPayload = latestCombined.trim();
      cleanupVoiceResources();
      options.onWaveform(Array(BAR_COUNT).fill(0.08));
      if (emitFinal && finalPayload) {
        options.onTranscript(finalPayload, true);
      }
      options.onEnd();
    },
  };
}
