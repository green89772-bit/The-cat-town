import React from "react";
import type { CatBreed, GrammarVisual } from "../data/questData";
import { GAME_IMAGES } from "../data/questData";

interface CatAvatarProps {
  cat: CatBreed;
  size?: number;
  mood?: "worried" | "happy" | "purr";
  className?: string;
}

/** Expressive hand-crafted storybook SVG cat with unique colors, stripes, and accessories */
export const CatAvatar: React.FC<CatAvatarProps> = ({
  cat,
  size = 64,
  mood = "happy",
  className = "",
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-label={cat.name}
    >
      {/* Cute curving tail */}
      <path
        d="M78 72 C92 68 95 50 86 44"
        stroke={cat.bodyColor}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M78 72 C92 68 95 50 86 44"
        stroke="#473328"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* Plump sitting body */}
      <ellipse cx="50" cy="73" rx="27" ry="20" fill={cat.bodyColor} stroke="#473328" strokeWidth="3" />
      <ellipse cx="50" cy="76" rx="16" ry="12" fill={cat.bellyColor} />

      {/* Little front paws */}
      <ellipse cx="38" cy="88" rx="7.5" ry="5.5" fill={cat.bellyColor} stroke="#473328" strokeWidth="2.5" />
      <ellipse cx="62" cy="88" rx="7.5" ry="5.5" fill={cat.bellyColor} stroke="#473328" strokeWidth="2.5" />

      {/* Left & Right Ears */}
      <path d="M24 38 L21 15 L41 26 Z" fill={cat.bodyColor} stroke="#473328" strokeWidth="3" strokeLinejoin="round" />
      <path d="M26 34 L25 21 L37 28 Z" fill={cat.earInner} />
      <path d="M76 38 L79 15 L59 26 Z" fill={cat.bodyColor} stroke="#473328" strokeWidth="3" strokeLinejoin="round" />
      <path d="M74 34 L75 21 L63 28 Z" fill={cat.earInner} />

      {/* Head */}
      <ellipse cx="50" cy="46" rx="28" ry="23" fill={cat.bodyColor} stroke="#473328" strokeWidth="3" />

      {/* Forehead tabby stripes */}
      <path d="M50 24 V32" stroke={cat.stripeColor} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M42 26 L44 33" stroke={cat.stripeColor} strokeWidth="3" strokeLinecap="round" />
      <path d="M58 26 L56 33" stroke={cat.stripeColor} strokeWidth="3" strokeLinecap="round" />

      {/* Rosy cheeks */}
      <ellipse cx="30" cy="52" rx="5.5" ry="3.2" fill={cat.cheekColor} opacity="0.85" />
      <ellipse cx="70" cy="52" rx="5.5" ry="3.2" fill={cat.cheekColor} opacity="0.85" />

      {/* Eyes based on mood */}
      {mood === "purr" ? (
        <>
          <path d="M33 46 Q38 40 43 46" stroke="#33221A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M57 46 Q62 40 67 46" stroke="#33221A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "worried" ? (
        <>
          <circle cx="38" cy="45" r="5" fill="#33221A" />
          <circle cx="36.5" cy="43.5" r="2" fill="#FFFFFF" />
          <circle cx="62" cy="45" r="5" fill="#33221A" />
          <circle cx="60.5" cy="43.5" r="2" fill="#FFFFFF" />
          {/* Little worried eyebrows */}
          <path d="M32 37 L42 39" stroke="#473328" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M68 37 L58 39" stroke="#473328" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="38" cy="45" r="4.8" fill="#33221A" />
          <circle cx="36.5" cy="43.2" r="1.9" fill="#FFFFFF" />
          <circle cx="62" cy="45" r="4.8" fill="#33221A" />
          <circle cx="60.5" cy="43.2" r="1.9" fill="#FFFFFF" />
        </>
      )}

      {/* Nose & Mouth */}
      <polygon points="47,50 53,50 50,53.5" fill="#F472B6" />
      {mood === "worried" ? (
        <ellipse cx="50" cy="58" rx="3.2" ry="3.6" fill="#FB7185" stroke="#473328" strokeWidth="2" />
      ) : (
        <path
          d="M44 55.5 Q47 59.5 50 55.5 Q53 59.5 56 55.5"
          stroke="#473328"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Whiskers */}
      <path d="M25 49 L15 47 M25 53 L15 55" stroke="#473328" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <path d="M75 49 L85 47 M75 53 L85 55" stroke="#473328" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

      {/* Accessories */}
      {cat.accessory === "crown" && (
        <g transform="translate(31, 4)">
          <path
            d="M4 20 L2 6 L12 13 L19 2 L26 13 L36 6 L34 20 Z"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="14" r="2.8" fill="#EF4444" />
          <circle cx="9" cy="15" r="2" fill="#38BDF8" />
          <circle cx="29" cy="15" r="2" fill="#38BDF8" />
        </g>
      )}

      {cat.accessory === "ribbon" && (
        <g transform="translate(59, 17) rotate(14)">
          <ellipse cx="4" cy="6" rx="5.5" ry="4" fill="#FB7185" stroke="#881337" strokeWidth="2" />
          <ellipse cx="14" cy="6" rx="5.5" ry="4" fill="#FB7185" stroke="#881337" strokeWidth="2" />
          <circle cx="9" cy="6" r="2.6" fill="#FFE4E6" stroke="#881337" strokeWidth="1.5" />
        </g>
      )}

      {cat.accessory === "scarf" && (
        <g>
          <path
            d="M30 63 Q50 71 70 63 L68 70 Q50 77 32 70 Z"
            fill="#EF4444"
            stroke="#7F1D1D"
            strokeWidth="2"
          />
          <path d="M56 68 L62 81 L54 81 L50 69 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
        </g>
      )}

      {cat.accessory === "glasses" && (
        <g>
          <circle cx="38" cy="45" r="8.2" stroke="#1E3A8A" strokeWidth="2.4" fill="rgba(255,255,255,0.22)" />
          <circle cx="62" cy="45" r="8.2" stroke="#1E3A8A" strokeWidth="2.4" fill="rgba(255,255,255,0.22)" />
          <line x1="46.2" y1="45" x2="53.8" y2="45" stroke="#1E3A8A" strokeWidth="2.4" />
        </g>
      )}

      {cat.accessory === "star" && (
        <path
          d="M68 18 L70.2 22.8 L75.5 23.3 L71.5 26.8 L72.7 32 L68 29.2 L63.3 32 L64.5 26.8 L60.5 23.3 L65.8 22.8 Z"
          fill="#FDE047"
          stroke="#B45309"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}

      {cat.accessory === "cap" && (
        <g transform="translate(27, 13)">
          <path d="M4 16 C6 5 38 5 40 16 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2.4" />
          <path d="M2 16 Q22 12 46 18 Q28 21 2 16 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

interface CrystalCageCatProps {
  cat: CatBreed;
  broken?: boolean;
  size?: number;
  showHelpBadge?: boolean;
}

/** Transparent sparkling Crystal Cage around a wiggling kitten; shatters cleanly when broken=true */
export const CrystalCageCat: React.FC<CrystalCageCatProps> = ({
  cat,
  broken = false,
  size = 86,
  showHelpBadge = true,
}) => {
  return (
    <div className="relative inline-flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Help speech tag while locked */}
      {!broken && showHelpBadge && (
        <div className="absolute -top-3 -right-2 z-20 px-2 py-0.5 rounded-lg bg-rose-500 text-white font-display font-bold text-[10px] tracking-wide shadow-sm border-2 border-white animate-bounce">
          HELP!
        </div>
      )}

      {/* Cat inside cage */}
      <div
        className={`relative z-10 transition-transform duration-500 ${
          broken ? "-translate-y-4 scale-110" : "animate-wiggle-cage"
        }`}
      >
        <CatAvatar cat={cat} size={Math.round(size * 0.78)} mood={broken ? "purr" : "worried"} />
      </div>

      {/* Sparkling transparent crystal dome & bars */}
      {!broken && (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute inset-0 z-10 pointer-events-none"
          aria-hidden="true"
        >
          {/* Crystal translucent dome */}
          <path
            d="M14 88 V44 C14 19 30 8 50 8 C70 8 86 19 86 44 V88 Z"
            fill="rgba(186, 230, 253, 0.34)"
            stroke="#38BDF8"
            strokeWidth="3.5"
          />
          {/* Crystal facets / bars */}
          <line x1="34" y1="14" x2="34" y2="88" stroke="#7DD3FC" strokeWidth="2.5" opacity="0.85" />
          <line x1="50" y1="9" x2="50" y2="88" stroke="#BAE6FD" strokeWidth="2.5" opacity="0.9" />
          <line x1="66" y1="14" x2="66" y2="88" stroke="#7DD3FC" strokeWidth="2.5" opacity="0.85" />
          {/* Glossy highlight */}
          <path d="M23 36 C25 24 33 17 42 15" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
          {/* Top ring & base */}
          <circle cx="50" cy="6" r="4" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
          <rect x="10" y="85" width="80" height="9" rx="4.5" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" />
        </svg>
      )}

      {/* Shattering crystal shards on breakout */}
      {broken && (
        <div className="absolute inset-0 z-20 pointer-events-none" aria-hidden="true">
          <svg width={size} height={size} viewBox="0 0 100 100" className="overflow-visible">
            <polygon points="15,35 28,22 25,42" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.5" className="animate-ping" />
            <polygon points="82,28 96,18 90,42" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" className="animate-ping" />
            <polygon points="12,72 24,62 20,82" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" className="animate-ping" />
            <polygon points="78,70 94,65 86,86" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" className="animate-ping" />
          </svg>
        </div>
      )}
    </div>
  );
};

/** Illustrated character cards for Part C (Grammar & Articles) */
export const GrammarVisualCard: React.FC<{ visual: GrammarVisual }> = ({ visual }) => {
  if (visual === "zookeeper_img") {
    return (
      <img
        src={GAME_IMAGES.zookeeper}
        alt="Zookeeper feeding a baby elephant"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }
  if (visual === "astronomer_img") {
    return (
      <img
        src={GAME_IMAGES.astronomer}
        alt="Astronomer looking through a telescope"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  if (visual === "dad") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-sky-100 to-amber-50 p-3">
        <svg viewBox="0 0 140 120" className="w-28 h-24 sm:w-32 sm:h-28" aria-label="Smiling father portrait">
          {/* Shoulders & blue collared shirt */}
          <path d="M24 118 C24 88 116 88 116 118 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3.5" />
          <polygon points="70,92 60,118 80,118" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <polygon points="56,90 70,100 62,107" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
          <polygon points="84,90 70,100 78,107" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
          {/* Neck */}
          <rect x="61" y="75" width="18" height="17" rx="6" fill="#FDBA8C" stroke="#7C2D12" strokeWidth="2.5" />
          {/* Head */}
          <circle cx="70" cy="52" r="28" fill="#FDBA8C" stroke="#7C2D12" strokeWidth="3" />
          {/* Hair */}
          <path d="M42 50 C40 26 60 18 74 20 C90 21 100 32 98 50 C92 38 80 34 68 35 C56 36 48 40 42 50 Z" fill="#573926" stroke="#362014" strokeWidth="2.5" />
          {/* Glasses & Friendly Eyes */}
          <circle cx="59" cy="52" r="4" fill="#291D16" />
          <circle cx="81" cy="52" r="4" fill="#291D16" />
          <circle cx="59" cy="52" r="8.5" stroke="#1E293B" strokeWidth="2.4" fill="none" />
          <circle cx="81" cy="52" r="8.5" stroke="#1E293B" strokeWidth="2.4" fill="none" />
          <line x1="67.5" y1="52" x2="72.5" y2="52" stroke="#1E293B" strokeWidth="2.4" />
          {/* Mustache & Big Warm Smile */}
          <path d="M58 63 Q70 59 82 63" stroke="#573926" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M60 66 Q70 75 80 66" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" fill="#FFFFFF" />
        </svg>
        <span className="font-display font-bold text-sm text-sky-900 mt-1">DAD</span>
      </div>
    );
  }

  if (visual === "chef") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-amber-50 to-orange-100 p-3">
        <svg viewBox="0 0 140 120" className="w-28 h-24 sm:w-32 sm:h-28" aria-label="Smiling male chef">
          {/* Chef white jacket */}
          <path d="M24 118 C24 89 116 89 116 118 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="3.5" />
          <path d="M54 94 L70 105 L86 94" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="62" cy="110" r="2.5" fill="#475569" />
          <circle cx="78" cy="110" r="2.5" fill="#475569" />
          {/* Head */}
          <circle cx="70" cy="60" r="24" fill="#FDBA8C" stroke="#7C2D12" strokeWidth="3" />
          {/* Tall Puffy White Chef Hat */}
          <path d="M46 44 C38 30 48 16 60 20 C65 10 82 10 86 21 C98 18 104 32 94 44 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="3" />
          <rect x="47" y="38" width="46" height="9" rx="3" fill="#F1F5F9" stroke="#475569" strokeWidth="2.5" />
          {/* Eyes & Big Mustache Smile */}
          <circle cx="61" cy="59" r="3.6" fill="#291D16" />
          <circle cx="79" cy="59" r="3.6" fill="#291D16" />
          <ellipse cx="53" cy="65" rx="4" ry="2.4" fill="#FDA4AF" />
          <ellipse cx="87" cy="65" rx="4" ry="2.4" fill="#FDA4AF" />
          <path d="M56 69 Q63 64 70 68 Q77 64 84 69" stroke="#573926" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M62 72 Q70 79 78 72" stroke="#7C2D12" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Wooden spoon */}
          <line x1="108" y1="68" x2="102" y2="112" stroke="#B45309" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="109" cy="63" rx="7" ry="10" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
        </svg>
        <span className="font-display font-bold text-sm text-amber-900 mt-1">CHEF</span>
      </div>
    );
  }

  // office_worker
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-indigo-50 to-sky-100 p-3">
      <svg viewBox="0 0 140 120" className="w-28 h-24 sm:w-32 sm:h-28" aria-label="Smiling mother office worker with laptop">
        {/* Hair behind */}
        <path d="M40 50 C36 74 44 92 52 94 H88 C96 92 104 74 100 50 Z" fill="#6D4C41" stroke="#3E2723" strokeWidth="2.5" />
        {/* Blazer */}
        <path d="M28 118 C28 90 112 90 112 118 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="3.2" />
        <polygon points="70,92 58,118 82,118" fill="#FFFFFF" />
        {/* Head */}
        <circle cx="70" cy="54" r="24" fill="#FDBA8C" stroke="#7C2D12" strokeWidth="3" />
        {/* Hair bangs */}
        <path d="M46 52 C46 28 62 24 72 24 C86 24 94 34 94 52 C86 40 76 38 66 39 C56 40 50 44 46 52 Z" fill="#6D4C41" stroke="#3E2723" strokeWidth="2.5" />
        {/* Eyes & Smile */}
        <circle cx="61" cy="55" r="3.4" fill="#291D16" />
        <circle cx="79" cy="55" r="3.4" fill="#291D16" />
        <ellipse cx="53" cy="61" rx="4" ry="2.2" fill="#FDA4AF" />
        <ellipse cx="87" cy="61" rx="4" ry="2.2" fill="#FDA4AF" />
        <path d="M62 64 Q70 72 78 64" stroke="#7C2D12" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        {/* Laptop on desk */}
        <rect x="44" y="92" width="52" height="24" rx="4" fill="#CBD5E1" stroke="#334155" strokeWidth="2.8" />
        <circle cx="70" cy="104" r="4" fill="#38BDF8" />
      </svg>
      <span className="font-display font-bold text-sm text-indigo-900 mt-1">OFFICE WORKER</span>
    </div>
  );
};
