import confetti from 'canvas-confetti';
import audioManifestRaw from '../data/audioManifest.json';

export type VoiceGender = 'female' | 'male';
export type SfxType = 'correct' | 'wrong' | 'fanfare' | 'strokeDone' | 'badgeUnlock';

const audioManifest = audioManifestRaw as Record<string, string>;

let activeAudioEl: HTMLAudioElement | null = null;
let sequenceCancelled = false;
let audioCtx: AudioContext | null = null;

function cleanSpeechText(text: string): string {
  return (text || '')
    .replace(/\[.*?\]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\//g, ', ')
    .trim();
}

export function stopKoreanAudio(): void {
  sequenceCancelled = true;
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakKorean(
  text: string,
  opts?: {
    rate?: number;
    gender?: VoiceGender;
    onEnd?: () => void;
  },
): void {
  const clean = cleanSpeechText(text);
  const rate = opts?.rate ?? 1.0;
  const gender: VoiceGender = opts?.gender ?? 'female';
  const onEnd = opts?.onEnd;

  if (!clean) {
    onEnd?.();
    return;
  }

  stopKoreanAudio();
  sequenceCancelled = false;

  // 1. Try pre-generated native Korean neural MP3 from audioManifest.json
  const manifestUrl =
    audioManifest[`${gender}:${clean}`] || audioManifest[`female:${clean}`] || audioManifest[`male:${clean}`];

  if (manifestUrl && typeof Audio !== 'undefined') {
    const audio = new Audio(manifestUrl);
    audio.playbackRate = Math.max(0.5, Math.min(1.5, rate));
    activeAudioEl = audio;
    audio.onended = () => {
      activeAudioEl = null;
      if (!sequenceCancelled) onEnd?.();
    };
    audio.onerror = () => {
      activeAudioEl = null;
      if (!sequenceCancelled) speakWithWebSpeech(clean, rate, gender, onEnd);
    };
    audio.play().catch(() => {
      activeAudioEl = null;
      if (!sequenceCancelled) speakWithWebSpeech(clean, rate, gender, onEnd);
    });
    return;
  }

  // 2. Smooth fallback to browser Web Speech API (ko-KR)
  speakWithWebSpeech(clean, rate, gender, onEnd);
}

function speakWithWebSpeech(
  clean: string,
  rate: number,
  gender: VoiceGender,
  onEnd?: () => void,
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'ko-KR';
    utter.rate = rate;
    utter.pitch = gender === 'male' ? 0.9 : 1.05;

    const voices = window.speechSynthesis.getVoices();
    const koVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('ko'));
    const preferred =
      gender === 'male'
        ? koVoices.find((v) => /injoon|minsu|male|google/i.test(v.name)) || koVoices[0]
        : koVoices.find((v) => /sunhi|yuna|sora|heami|natural|neural|google/i.test(v.name)) || koVoices[0];

    if (preferred) utter.voice = preferred;
    utter.onend = () => {
      if (!sequenceCancelled) onEnd?.();
    };
    utter.onerror = () => {
      if (!sequenceCancelled) onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  } catch {
    onEnd?.();
  }
}

export function playDialogueSequence(
  lines: { text: string; gender: VoiceGender }[],
  rate: number,
  onLineStart?: (index: number) => void,
  onComplete?: () => void,
): void {
  stopKoreanAudio();
  sequenceCancelled = false;

  const step = (idx: number) => {
    if (sequenceCancelled || idx >= lines.length) {
      if (!sequenceCancelled) onComplete?.();
      return;
    }
    onLineStart?.(idx);
    speakKorean(lines[idx].text, {
      rate,
      gender: lines[idx].gender,
      onEnd: () => {
        if (sequenceCancelled) return;
        setTimeout(() => step(idx + 1), 360);
      },
    });
  };

  step(0);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(type: SfxType, soundOn = true): void {
  if (!soundOn) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const playNotes = (
      freqs: number[],
      wave: OscillatorType,
      stepSec: number,
      durSec: number,
      vol: number,
    ) => {
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + i * stepSec);
        gain.gain.setValueAtTime(vol, now + i * stepSec);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * stepSec + durSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * stepSec);
        osc.stop(now + i * stepSec + durSec + 0.02);
      });
    };

    if (type === 'correct') {
      playNotes([587.33, 783.99, 987.77], 'sine', 0.065, 0.18, 0.12);
    } else if (type === 'wrong') {
      playNotes([240, 190], 'triangle', 0.09, 0.18, 0.09);
    } else if (type === 'strokeDone') {
      playNotes([659.25, 880], 'sine', 0.055, 0.14, 0.1);
    } else if (type === 'badgeUnlock') {
      playNotes([523.25, 659.25, 783.99, 1046.5, 1318.5], 'sine', 0.075, 0.28, 0.13);
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#FFB8D0', '#A8DAFF', '#FFE08A', '#A8E6CF', '#CBB8FF'],
      });
    } else if (type === 'fanfare') {
      playNotes([523.25, 659.25, 783.99, 1046.5], 'sine', 0.085, 0.35, 0.15);
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#FFB8D0', '#A8DAFF', '#FFE599', '#A8E6CF', '#D5C6FF'],
      });
    }
  } catch {
    // ignore audio autoplay restrictions
  }
}

export function inferVoiceGender(speakerName: string): VoiceGender {
  return /usagi|minho|민호|기사님|의사|정하민|선생님|남|du khách|민\b/i.test(speakerName)
    ? 'male'
    : 'female';
}
