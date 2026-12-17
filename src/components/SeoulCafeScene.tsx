import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { CafeRpgState } from '../types/curriculum';
import type { CafeTier } from '../data/cafeCatalog';
import { CAFE_RECIPES } from '../data/cafeCatalog';
import { speakKorean } from '../services/audioService';
import { Mascot } from './Mascot';

interface SeoulCafeSceneProps {
  rpg: CafeRpgState;
  tier: CafeTier;
  level: number;
  ttsRate: number;
}

const CAFE_GREETINGS = [
  { ko: '어서 오세요! 오늘도 한국어 공부 화이팅!', vi: 'Chào mừng quý khách! Hôm nay học tiếng Hàn cố lên nhé!' },
  { ko: '달콤한 딸기 케이크랑 아메리카노 준비됐어요!', vi: 'Bánh kem dâu ngọt ngào và Americano đã sẵn sàng!' },
  { ko: '조금씩 매일 공부하면 꼭 잘할 수 있어요!', vi: 'Học mỗi ngày một chút nhất định sẽ giỏi thôi!' },
  { ko: '오늘의 추천 메뉴는 눈꽃 딸기 빙수예요!', vi: 'Món gợi ý hôm nay là Bingsu Tuyết Dâu Tây!' },
];

export const SeoulCafeScene: React.FC<SeoulCafeSceneProps> = ({
  rpg,
  tier,
  level,
  ttsRate,
}) => {
  const [greetIdx, setGreetIdx] = useState(0);
  const [wiggle, setWiggle] = useState(false);

  const hasDecor = (id: string) => rpg.equippedDecor.includes(id);
  const greeting = CAFE_GREETINGS[greetIdx % CAFE_GREETINGS.length];
  const featuredRecipes = CAFE_RECIPES.filter((r) => rpg.unlockedRecipes.includes(r.id)).slice(0, 5);

  const handleTapMascot = () => {
    const next = (greetIdx + 1) % CAFE_GREETINGS.length;
    setGreetIdx(next);
    setWiggle(true);
    speakKorean(CAFE_GREETINGS[next].ko, { rate: ttsRate });
    window.setTimeout(() => setWiggle(false), 500);
  };

  return (
    <div className="relative rounded-3xl border-2 border-[#564238] shadow-[0_6px_0_#564238] overflow-hidden bg-[#FFF9F2]">
      {/* Layered Seoul Cafe SVG */}
      <svg viewBox="0 0 640 310" className="w-full h-auto block" role="img" aria-label={`Quán cà phê ${tier.viName}`}>
        <defs>
          <linearGradient id="cafeSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tier.skyTop} />
            <stop offset="100%" stopColor={tier.skyBottom} />
          </linearGradient>
        </defs>

        {/* Sky & Window Backdrop */}
        <rect x="0" y="0" width="640" height="310" fill={tier.wallColor} />

        {/* Big Cafe Window */}
        <rect x="44" y="34" width="235" height="142" rx="18" fill="url(#cafeSky)" stroke="#564238" strokeWidth="3.5" />

        {/* Seoul Skyline through window (grows richer by tier) */}
        <rect x="64" y="122" width="28" height="52" rx="4" fill="#F2D7DF" />
        <rect x="98" y="106" width="32" height="68" rx="4" fill="#D5E8FA" />
        <rect x="140" y="118" width="26" height="56" rx="4" fill="#F5DFC2" />
        <rect x="214" y="114" width="38" height="60" rx="4" fill="#E3D7FA" />

        {/* Tier 5: Namsan Seoul Tower in the window! */}
        {tier.tier >= 5 && (
          <g>
            <path d="M170 174 Q190 120 212 174 Z" fill="#B8E0C8" />
            <rect x="188" y="88" width="4" height="54" fill="#564238" />
            <rect x="181" y="76" width="18" height="13" rx="4" fill="#FF9BB8" stroke="#564238" strokeWidth="2" />
            <line x1="190" y1="54" x2="190" y2="76" stroke="#564238" strokeWidth="2.5" />
            <circle cx="190" cy="52" r="3" fill="#FFD452" />
          </g>
        )}

        {/* Window mullions */}
        <line x1="162" y1="34" x2="162" y2="176" stroke="#564238" strokeWidth="2.5" opacity="0.65" />
        <line x1="44" y1="110" x2="279" y2="110" stroke="#564238" strokeWidth="2.5" opacity="0.65" />

        {/* Tier 4+: Hanok Curved Roof Trim */}
        {tier.tier >= 4 && (
          <path
            d="M0 24 Q160 6 320 24 Q480 6 640 24 L640 0 L0 0 Z"
            fill="#6E5644"
            stroke="#564238"
            strokeWidth="2.5"
          />
        )}

        {/* Awning Stripes (Tier 1-3) */}
        {tier.tier < 4 && (
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <path
                key={i}
                d={`M${i * 80} 0 H${(i + 1) * 80} V22 Q${i * 80 + 40} 34 ${i * 80} 22 Z`}
                fill={i % 2 === 0 ? tier.accentColor : '#FFFFFF'}
                stroke="#564238"
                strokeWidth="2"
              />
            ))}
          </g>
        )}

        {/* Decor: Hanok Painting Screen */}
        {hasDecor('decor-hanok-screen') && (
          <g transform="translate(310, 44)">
            <rect x="0" y="0" width="96" height="66" rx="10" fill="#FFF8E7" stroke="#564238" strokeWidth="2.5" />
            <path d="M12 52 Q36 20 62 42 Q76 28 88 52 Z" fill="#A3E4C8" />
            <circle cx="72" cy="18" r="8" fill="#FFD452" />
            <path d="M18 46 Q48 34 78 46" fill="none" stroke="#564238" strokeWidth="2" />
          </g>
        )}

        {/* Decor: Neon Sign "서울 카페" */}
        {hasDecor('decor-neon-sign') ? (
          <g transform="translate(432, 42)">
            <rect x="0" y="0" width="166" height="46" rx="16" fill="#3B2B25" stroke="#FF9BB8" strokeWidth="3" />
            <text
              x="83"
              y="29"
              textAnchor="middle"
              fontSize="19"
              fontWeight="900"
              fill="#FFB8D0"
              fontFamily="Noto Sans KR, sans-serif"
            >
              ✦ 서울 카페 ✦
            </text>
          </g>
        ) : (
          <g transform="translate(438, 44)">
            <rect x="0" y="0" width="154" height="42" rx="14" fill="#FFFFFF" stroke="#564238" strokeWidth="2.5" />
            <text
              x="77"
              y="26"
              textAnchor="middle"
              fontSize="14"
              fontWeight="900"
              fill="#564238"
              fontFamily="Noto Sans KR, sans-serif"
            >
              ☕ {tier.koName}
            </text>
          </g>
        )}

        {/* Decor: Hangul Cheongsachorong Lanterns */}
        {hasDecor('decor-hangul-lantern') && (
          <g>
            {[336, 386].map((lx, idx) => (
              <g key={lx} transform={`translate(${lx}, 20)`}>
                <line x1="0" y1="0" x2="0" y2="18" stroke="#564238" strokeWidth="2" />
                <rect x="-12" y="18" width="24" height="14" rx="4" fill="#FF8AA8" stroke="#564238" strokeWidth="2" />
                <rect x="-12" y="32" width="24" height="14" rx="4" fill="#85C7FF" stroke="#564238" strokeWidth="2" />
                <text x="0" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">
                  {idx === 0 ? '한' : '글'}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* Wooden Wall Shelf + Decor: Vinyl Player */}
        <rect x="430" y="114" width="170" height="10" rx="5" fill="#D9A77A" stroke="#564238" strokeWidth="2.2" />
        {hasDecor('decor-vinyl-player') ? (
          <g transform="translate(465, 86)">
            <rect x="0" y="6" width="54" height="22" rx="5" fill="#FFE08A" stroke="#564238" strokeWidth="2" />
            <circle cx="22" cy="17" r="8" fill="#3B2B25" />
            <circle cx="22" cy="17" r="2.5" fill="#FF9BB8" />
            <text x="64" y="18" fontSize="14">🎵</text>
          </g>
        ) : (
          <g>
            <rect x="448" y="92" width="18" height="22" rx="4" fill="#FFB8D0" stroke="#564238" strokeWidth="2" />
            <rect x="472" y="96" width="18" height="18" rx="4" fill="#A8DAFF" stroke="#564238" strokeWidth="2" />
            <rect x="496" y="90" width="18" height="24" rx="4" fill="#A3E4C8" stroke="#564238" strokeWidth="2" />
          </g>
        )}

        {/* Decor: Sakura Tree Pot */}
        {hasDecor('decor-sakura-tree') && (
          <g transform="translate(36, 152)">
            <rect x="18" y="64" width="32" height="28" rx="6" fill="#E8A27A" stroke="#564238" strokeWidth="2.5" />
            <path d="M34 64 V32 M34 44 L18 32 M34 40 L50 28" stroke="#6E4E3B" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="22" cy="24" r="14" fill="#FFD1E0" stroke="#564238" strokeWidth="2" />
            <circle cx="44" cy="22" r="15" fill="#FFB8D0" stroke="#564238" strokeWidth="2" />
            <circle cx="33" cy="12" r="13" fill="#FFE4EE" stroke="#564238" strokeWidth="2" />
          </g>
        )}

        {/* Cafe Floor */}
        <rect x="0" y="232" width="640" height="78" fill="#F6E5D3" />
        <line x1="0" y1="232" x2="640" y2="232" stroke="#564238" strokeWidth="3" />

        {/* Main Wooden Cafe Counter */}
        <rect x="136" y="188" width="462" height="82" rx="16" fill="#E9BC92" stroke="#564238" strokeWidth="3.5" />
        <rect x="128" y="178" width="478" height="18" rx="9" fill="#FFF4E6" stroke="#564238" strokeWidth="3" />

        {/* Decor: Espresso Machine on Counter */}
        {hasDecor('decor-espresso') && (
          <g transform="translate(154, 134)">
            <rect x="0" y="0" width="54" height="44" rx="8" fill="#A8DAFF" stroke="#564238" strokeWidth="2.5" />
            <rect x="10" y="14" width="34" height="20" rx="4" fill="#FFFFFF" stroke="#564238" strokeWidth="2" />
            <rect x="20" y="24" width="14" height="10" rx="2" fill="#FFF2CC" stroke="#564238" strokeWidth="1.8" />
            <circle cx="14" cy="7" r="3" fill="#FF9BB8" />
            <circle cx="24" cy="7" r="3" fill="#FFE08A" />
          </g>
        )}

        {/* Decor: Strawberry Cake Showcase */}
        {hasDecor('decor-strawberry-case') && (
          <g transform="translate(468, 128)">
            <rect x="0" y="0" width="108" height="50" rx="10" fill="#EBF8FF" stroke="#564238" strokeWidth="2.5" />
            <line x1="0" y1="26" x2="108" y2="26" stroke="#564238" strokeWidth="1.8" opacity="0.5" />
            <text x="16" y="20" fontSize="15">🍰</text>
            <text x="48" y="20" fontSize="15">🍓</text>
            <text x="80" y="20" fontSize="15">🍧</text>
            <text x="20" y="44" fontSize="15">🍮</text>
            <text x="54" y="44" fontSize="15">🥞</text>
            <text x="84" y="44" fontSize="15">🐟</text>
          </g>
        )}

        {/* Decor: Cat Cushion Stool */}
        {hasDecor('decor-cat-cushion') && (
          <g transform="translate(52, 238)">
            <ellipse cx="32" cy="24" rx="28" ry="14" fill="#A8DAFF" stroke="#564238" strokeWidth="2.5" />
            <text x="22" y="29" fontSize="16">🐱</text>
          </g>
        )}

        {/* Counter Front Emblem */}
        <rect x="280" y="208" width="174" height="44" rx="14" fill="#FFFBF7" stroke="#564238" strokeWidth="2.5" />
        <text x="367" y="227" textAnchor="middle" fontSize="12" fontWeight="900" fill="#D95B87">
          CHIIKAWA SEOUL CAFE
        </text>
        <text x="367" y="243" textAnchor="middle" fontSize="11" fontWeight="800" fill="#564238">
          Lv.{level} • {tier.viName}
        </text>
      </svg>

      {/* Interactive Mascot Barista standing behind the counter */}
      <button
        type="button"
        onClick={handleTapMascot}
        className={`absolute left-[43%] sm:left-[45%] top-[28%] sm:top-[30%] -translate-x-1/2 flex flex-col items-center group focus:outline-none ${
          wiggle ? 'mascot-wiggle' : ''
        }`}
        title="Chạm để nghe chủ quán chào bằng tiếng Hàn!"
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md group-hover:scale-105 transition">
          <Mascot
            who={rpg.companion}
            mood={wiggle ? 'cheer' : 'happy'}
            outfitId={rpg.equippedOutfit}
            className="w-full h-full"
          />
        </div>
      </button>

      {/* Speech Bubble + Featured Unlocked Recipes Bar */}
      <div className="p-3.5 sm:p-4 bg-[#FFFDFB] border-t-2 border-[#F4E1E6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleTapMascot}
          className="text-left flex items-start gap-2.5 group flex-1 min-w-0"
        >
          <span className="p-2 rounded-xl bg-[#FFE0EB] group-hover:bg-[#FFB8D0] text-[#564238] shrink-0">
            <Volume2 className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="font-kr text-xs sm:text-sm font-black text-[#564238] truncate">
              “{greeting.ko}”
            </div>
            <div className="text-[11px] font-bold text-[#8C7360] truncate">{greeting.vi}</div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <span className="text-[10px] font-black text-[#8C7360] uppercase">Menu đang bán:</span>
          {featuredRecipes.map((r) => (
            <span
              key={r.id}
              title={`${r.viName} (+${r.bonusPct}% 🍓)`}
              className="px-2 py-0.5 rounded-full bg-[#FFF2CC] border border-[#FFE08A] text-xs font-black text-[#564238]"
            >
              {r.emoji}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
