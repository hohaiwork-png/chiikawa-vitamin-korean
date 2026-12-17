import React from 'react';
import { ExternalLink, Volume2 } from 'lucide-react';
import { analyzeKoreanPron, naverDictUrl } from '../engines/pronunciationEngine';
import { speakKorean, type VoiceGender } from '../services/audioService';

interface PronunciationBadgeProps {
  text: string;
  gender?: VoiceGender;
  rate?: number;
  compact?: boolean;
  showControls?: boolean;
  showNaver?: boolean;
}

export const PronunciationBadge: React.FC<PronunciationBadgeProps> = ({
  text,
  gender = 'female',
  rate = 1.0,
  compact = false,
  showControls = false,
  showNaver = false,
}) => {
  const analysis = analyzeKoreanPron(text);
  if (!analysis.pron) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'mt-0.5' : 'mt-1.5'}`}>
      <span className="inline-flex items-center gap-0.5 font-kr font-bold text-xs text-[#6A4C93] bg-[#F5F0FF] border border-[#DDD2FF] px-2 py-0.5 rounded-lg">
        <span className="text-[10px] mr-0.5">📖</span>
        <span>[</span>
        {analysis.segments.map((seg, i) =>
          seg.pronounced === ' ' ? (
            <span key={i} className="inline-block w-1.5" aria-hidden="true">
              {' '}
            </span>
          ) : (
            <span
              key={i}
              title={seg.rule ? `${seg.original} → ${seg.pronounced} (${seg.rule})` : undefined}
              className={
                seg.changed
                  ? 'px-0.5 rounded bg-[#EAE2FF] text-[#5B2E91] underline decoration-[#CBB8FF] decoration-2 underline-offset-2'
                  : ''
              }
            >
              {seg.pronounced}
            </span>
          ),
        )}
        <span>]</span>
      </span>

      {analysis.rules.slice(0, compact ? 1 : 3).map((rule) => (
        <span
          key={rule}
          className="px-2 py-0.5 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-[10px] font-black"
        >
          ✨ {rule}
        </span>
      ))}

      {showControls && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakKorean(text, { rate, gender });
            }}
            className="px-2 py-0.5 rounded-lg bg-[#DCF0FF] hover:bg-[#C2E5FF] text-[#355C7D] text-[11px] font-black inline-flex items-center gap-1 transition"
            title="Nghe phát âm chuẩn"
          >
            <Volume2 className="w-3 h-3" /> 1.0x
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakKorean(text, { rate: 0.7, gender });
            }}
            className="px-2 py-0.5 rounded-lg bg-[#EAE2FF] hover:bg-[#DDD2FF] text-[#5B4485] text-[11px] font-black transition"
            title="Nghe chậm 0.7x"
          >
            🐢 0.7x
          </button>
        </>
      )}

      {showNaver && (
        <a
          href={naverDictUrl(text)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="px-2 py-0.5 rounded-lg bg-[#D6F5E7] hover:bg-[#BCECD7] text-[#2F6F55] text-[11px] font-black inline-flex items-center gap-0.5 transition"
        >
          Naver <ExternalLink className="w-2.5 h-2.5" />
        </a>
      )}
    </div>
  );
};
