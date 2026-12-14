import { useEffect, useId, useRef, useState } from 'react';

export type PetMood = 'idle' | 'shy' | 'peek' | 'happy';

interface MascotTrioProps {
  mood: PetMood;
  statusLabel: string;
}

interface MascotEyeProps {
  cx: number;
  cy: number;
  r: number;
  mood: PetMood;
  side: 'left' | 'right';
  pupilX: number;
  pupilY: number;
  isBlinking: boolean;
}

function MascotEye({
  cx,
  cy,
  r,
  mood,
  side,
  pupilX,
  pupilY,
  isBlinking,
}: MascotEyeProps) {
  const clipId = useId();
  const isClosed =
    mood === 'shy' ||
    (mood === 'peek' && side === 'left') ||
    (mood === 'idle' && isBlinking);

  if (mood === 'happy') {
    const w = r * 0.92;
    const h = r * 0.68;
    return (
      <path
        d={`M ${cx - w} ${cy + h * 0.25} Q ${cx} ${cy - h} ${cx + w} ${cy + h * 0.25}`}
        fill="none"
        stroke="#0f172a"
        strokeWidth={Math.max(2.6, r * 0.28)}
        strokeLinecap="round"
      />
    );
  }

  if (isClosed) {
    const w = r * 0.95;
    const dip = r * 0.52;
    return (
      <g>
        <path
          d={`M ${cx - w} ${cy - 1} Q ${cx} ${cy + dip} ${cx + w} ${cy - 1}`}
          fill="none"
          stroke="#0f172a"
          strokeWidth={Math.max(2.5, r * 0.26)}
          strokeLinecap="round"
        />
        <line
          x1={cx - w * 0.55}
          y1={cy + dip * 0.45}
          x2={cx - w * 0.72}
          y2={cy + dip * 0.85}
          stroke="#0f172a"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <line
          x1={cx + w * 0.55}
          y1={cy + dip * 0.45}
          x2={cx + w * 0.72}
          y2={cy + dip * 0.85}
          stroke="#0f172a"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (mood === 'peek' && side === 'right') {
    const peekOffsetX = Math.min(4.2, r * 0.36);
    const pupilRadius = r * 0.5;
    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <rect
              x={cx - r - 2}
              y={cy - r * 0.25}
              width={(r + 2) * 2}
              height={r * 1.45}
              rx={r * 0.55}
            />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth={2}
          />
          <circle
            cx={cx + peekOffsetX}
            cy={cy + 0.8}
            r={pupilRadius}
            fill="#0f172a"
          />
          <circle
            cx={cx + peekOffsetX + pupilRadius * 0.3}
            cy={cy - pupilRadius * 0.15}
            r={Math.max(1.5, pupilRadius * 0.3)}
            fill="#ffffff"
          />
        </g>
        <path
          d={`M ${cx - r * 1.05} ${cy - r * 0.22} Q ${cx} ${cy - r * 0.55} ${cx + r * 1.05} ${cy - r * 0.22}`}
          fill="none"
          stroke="#0f172a"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </g>
    );
  }

  const pupilRadius = r * 0.55;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth={2}
      />
      <circle
        cx={cx + pupilX}
        cy={cy + pupilY}
        r={pupilRadius}
        fill="#0f172a"
        style={{ transition: 'cx 75ms ease-out, cy 75ms ease-out' }}
      />
      <circle
        cx={cx + pupilX + pupilRadius * 0.32}
        cy={cy + pupilY - pupilRadius * 0.32}
        r={Math.max(1.6, pupilRadius * 0.32)}
        fill="#ffffff"
        style={{ transition: 'cx 75ms ease-out, cy 75ms ease-out' }}
      />
    </g>
  );
}

const MOOD_DOT_CLASS: Record<PetMood, string> = {
  idle: 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.85)]',
  shy: 'bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.85)]',
  peek: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]',
  happy: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]',
};

export function MascotTrio({ mood, statusLabel }: MascotTrioProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (mood !== 'idle') {
      setPupilOffset({ x: 0, y: 0 });
      return;
    }

    let rafId = 0;

    const handleMouseMove = (event: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height * 0.45;
        const dx = (event.clientX - centerX) / Math.max(rect.width * 0.65, 180);
        const dy = (event.clientY - centerY) / Math.max(rect.height * 0.65, 160);

        const clampedX = Math.max(-1, Math.min(1, dx)) * 4.2;
        const clampedY = Math.max(-1, Math.min(1, dy)) * 3.0;
        setPupilOffset({ x: clampedX, y: clampedY });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mood]);

  useEffect(() => {
    if (mood !== 'idle') {
      setIsBlinking(false);
      return;
    }

    let blinkResetTimeout: number | undefined;
    const intervalId = window.setInterval(() => {
      setIsBlinking(true);
      blinkResetTimeout = window.setTimeout(() => {
        setIsBlinking(false);
      }, 150);
    }, 3800);

    return () => {
      window.clearInterval(intervalId);
      if (blinkResetTimeout) window.clearTimeout(blinkResetTimeout);
    };
  }, [mood]);

  const isFrozen = mood === 'shy' || mood === 'peek';
  const isHappy = mood === 'happy';
  const cheekOpacity = mood === 'shy' || mood === 'peek' ? 0.78 : 0.42;

  return (
    <div
      ref={containerRef}
      className="flex w-full max-w-[540px] flex-col items-center select-none"
    >
      <div
        className={`relative w-full ${isFrozen ? 'mascot-frozen' : ''} ${
          isHappy ? 'mascot-happy' : ''
        }`}
      >
        <svg
          viewBox="0 0 600 325"
          className="h-auto w-full drop-shadow-[0_24px_45px_rgba(12,74,170,0.38)]"
          role="img"
          aria-label="Minimalist 2D cat, dog, and hamster mascots"
        >
          <defs>
            <radialGradient id="stageGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#2563eb" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#030816" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="catCoat" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0e7ff" />
              <stop offset="55%" stopColor="#c7d2fe" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>

            <linearGradient id="catBelly" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#eef2ff" />
              <stop offset="100%" stopColor="#c7d2fe" />
            </linearGradient>

            <linearGradient id="dogCoat" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>

            <linearGradient id="dogEar" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            <linearGradient id="hamsterCoat" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="58%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>

            <linearGradient id="hamsterBelly" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="100%" stopColor="#fef3c7" />
            </linearGradient>
          </defs>

          {/* Cosmic ground glow */}
          <ellipse cx="300" cy="285" rx="255" ry="26" fill="url(#stageGlow)" />
          <ellipse cx="136" cy="282" rx="64" ry="11" fill="#020617" opacity="0.58" />
          <ellipse cx="304" cy="286" rx="80" ry="13" fill="#020617" opacity="0.64" />
          <ellipse cx="470" cy="283" rx="58" ry="10" fill="#020617" opacity="0.56" />

          {/* ================= 1. MINIMALIST CAT (Left) ================= */}
          <g className="mascot-float">
            {/* Swaying tail */}
            <g
              className="mascot-tail-sway"
              style={{ transformOrigin: '86px 258px' }}
            >
              <path
                d="M 88 258 C 44 252, 34 202, 58 182 C 70 172, 74 188, 63 198 C 49 210, 56 238, 88 244 Z"
                fill="url(#catCoat)"
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
            </g>

            {/* Body */}
            <path
              d="M 86 274 C 84 216, 102 188, 136 188 C 170 188, 188 216, 186 274 C 186 280, 178 282, 136 282 C 94 282, 86 280, 86 274 Z"
              fill="url(#catCoat)"
              stroke="#38bdf8"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
            <ellipse cx="136" cy="240" rx="26" ry="34" fill="url(#catBelly)" opacity="0.72" />

            {/* Ears */}
            <g
              className="mascot-ear-twitch"
              style={{ transformOrigin: '104px 125px' }}
            >
              <path
                d="M 92 142 L 86 92 C 85 84, 93 82, 99 87 L 126 114 Z"
                fill="url(#catCoat)"
                stroke="#38bdf8"
                strokeOpacity="0.4"
                strokeWidth="1.5"
              />
              <path d="M 95 132 L 92 98 L 116 116 Z" fill="#f9a8d4" opacity="0.6" />
            </g>
            <path
              d="M 180 142 L 186 92 C 187 84, 179 82, 173 87 L 146 114 Z"
              fill="url(#catCoat)"
              stroke="#38bdf8"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
            <path d="M 177 132 L 180 98 L 156 116 Z" fill="#f9a8d4" opacity="0.6" />

            {/* Head */}
            <ellipse
              cx="136"
              cy="154"
              rx="50"
              ry="43"
              fill="url(#catCoat)"
              stroke="#38bdf8"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />

            {/* Forehead stripes */}
            <path
              d="M 136 114 L 136 124 M 126 116 L 128 124 M 146 116 L 144 124"
              stroke="#6366f1"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.55"
            />

            {/* Cheeks */}
            <ellipse cx="103" cy="166" rx="8.5" ry="5" fill="#fb7185" opacity={cheekOpacity} />
            <ellipse cx="169" cy="166" rx="8.5" ry="5" fill="#fb7185" opacity={cheekOpacity} />

            {/* Eyes */}
            <MascotEye
              cx={117}
              cy={152}
              r={10.5}
              mood={mood}
              side="left"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />
            <MascotEye
              cx={155}
              cy={152}
              r={10.5}
              mood={mood}
              side="right"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />

            {/* Nose & Mouth */}
            <path d="M 132 163 L 140 163 L 136 168 Z" fill="#f472b6" />
            <path
              d="M 127 171 Q 131.5 176 136 170 Q 140.5 176 145 171"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.1"
              strokeLinecap="round"
            />

            {/* Whiskers */}
            <g stroke="#334155" strokeWidth="1.6" strokeLinecap="round" opacity="0.65">
              <line x1="78" y1="158" x2="96" y2="161" />
              <line x1="76" y1="167" x2="95" y2="167" />
              <line x1="176" y1="161" x2="194" y2="158" />
              <line x1="177" y1="167" x2="196" y2="167" />
            </g>

            {/* Paws */}
            <ellipse cx="116" cy="276" rx="13" ry="7" fill="#eef2ff" stroke="#818cf8" strokeWidth="1.2" />
            <ellipse cx="156" cy="276" rx="13" ry="7" fill="#eef2ff" stroke="#818cf8" strokeWidth="1.2" />
          </g>

          {/* ================= 2. MINIMALIST DOG (Center Hero) ================= */}
          <g className="mascot-float-delayed">
            {/* Wagging tail */}
            <g
              className="mascot-tail-wag"
              style={{ transformOrigin: '366px 254px' }}
            >
              <path
                d="M 364 256 C 392 246, 408 216, 396 202 C 386 192, 376 208, 376 226 C 376 238, 366 244, 358 248 Z"
                fill="url(#dogCoat)"
                stroke="#38bdf8"
                strokeOpacity="0.5"
                strokeWidth="1.5"
              />
            </g>

            {/* Body */}
            <path
              d="M 244 276 C 244 205, 265 174, 304 174 C 343 174, 364 205, 364 276 C 364 283, 354 285, 304 285 C 254 285, 244 283, 244 276 Z"
              fill="url(#dogCoat)"
              stroke="#38bdf8"
              strokeOpacity="0.45"
              strokeWidth="1.6"
            />
            <ellipse cx="304" cy="242" rx="34" ry="38" fill="#ffffff" opacity="0.65" />

            {/* Cyan Collar + Tag */}
            <path
              d="M 262 187 Q 304 201 346 187"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle cx="304" cy="201" r="7.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />

            {/* Floppy Ears */}
            <path
              d="M 255 112 C 232 115, 224 156, 236 176 C 245 188, 258 176, 260 152 Z"
              fill="url(#dogEar)"
            />
            <path
              d="M 353 112 C 376 115, 384 156, 372 176 C 363 188, 350 176, 348 152 Z"
              fill="url(#dogEar)"
            />

            {/* Head */}
            <rect
              x="248"
              y="84"
              width="112"
              height="98"
              rx="48"
              fill="url(#dogCoat)"
              stroke="#38bdf8"
              strokeOpacity="0.5"
              strokeWidth="1.6"
            />

            {/* Subtle eye patch */}
            <ellipse cx="282" cy="130" rx="20" ry="18" fill="#cbd5e1" opacity="0.45" />

            {/* Cheeks */}
            <ellipse cx="268" cy="148" rx="9" ry="5.5" fill="#fb7185" opacity={cheekOpacity} />
            <ellipse cx="340" cy="148" rx="9" ry="5.5" fill="#fb7185" opacity={cheekOpacity} />

            {/* Eyes */}
            <MascotEye
              cx={282}
              cy={130}
              r={12}
              mood={mood}
              side="left"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />
            <MascotEye
              cx={326}
              cy={130}
              r={12}
              mood={mood}
              side="right"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />

            {/* Snout */}
            <ellipse cx="304" cy="154" rx="24" ry="17" fill="#ffffff" />
            <ellipse cx="304" cy="147" rx="8.5" ry="5.5" fill="#0f172a" />
            <ellipse cx="301.5" cy="145.5" rx="2.3" ry="1.2" fill="#94a3b8" />
            <path
              d="M 294 158 Q 304 167 314 158"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.3"
              strokeLinecap="round"
            />

            {/* Paws */}
            <ellipse cx="277" cy="279" rx="16" ry="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.3" />
            <ellipse cx="331" cy="279" rx="16" ry="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.3" />
          </g>

          {/* ================= 3. MINIMALIST HAMSTER (Right) ================= */}
          <g className="mascot-hamster-bob">
            {/* Round Ears */}
            <circle cx="436" cy="166" r="15" fill="url(#hamsterCoat)" stroke="#fde68a" strokeWidth="1.4" />
            <circle cx="436" cy="166" r="8" fill="#fda4af" opacity="0.7" />
            <circle cx="504" cy="166" r="15" fill="url(#hamsterCoat)" stroke="#fde68a" strokeWidth="1.4" />
            <circle cx="504" cy="166" r="8" fill="#fda4af" opacity="0.7" />

            {/* Chubby Egg Body */}
            <ellipse
              cx="470"
              cy="222"
              rx="50"
              ry="58"
              fill="url(#hamsterCoat)"
              stroke="#fde68a"
              strokeOpacity="0.65"
              strokeWidth="1.6"
            />

            {/* Belly */}
            <ellipse cx="470" cy="240" rx="34" ry="37" fill="url(#hamsterBelly)" />

            {/* Puffy Cheeks */}
            <ellipse cx="437" cy="212" rx="12" ry="8.5" fill="#fda4af" opacity={cheekOpacity + 0.12} />
            <ellipse cx="503" cy="212" rx="12" ry="8.5" fill="#fda4af" opacity={cheekOpacity + 0.12} />

            {/* Eyes */}
            <MascotEye
              cx={451}
              cy={198}
              r={9.5}
              mood={mood}
              side="left"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />
            <MascotEye
              cx={489}
              cy={198}
              r={9.5}
              mood={mood}
              side="right"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />

            {/* Nose & Mouth */}
            <ellipse cx="470" cy="208" rx="4.2" ry="3" fill="#f472b6" />
            <path
              d="M 463 214 Q 466.5 218 470 213 Q 473.5 218 477 214"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Tiny Paws */}
            <ellipse cx="448" cy="242" rx="8" ry="6" fill="#fffbeb" stroke="#f59e0b" strokeOpacity="0.5" strokeWidth="1.2" />
            <ellipse cx="492" cy="242" rx="8" ry="6" fill="#fffbeb" stroke="#f59e0b" strokeOpacity="0.5" strokeWidth="1.2" />

            {/* Little Feet */}
            <ellipse cx="451" cy="278" rx="12" ry="6" fill="#fffbeb" stroke="#f59e0b" strokeOpacity="0.5" strokeWidth="1.2" />
            <ellipse cx="489" cy="278" rx="12" ry="6" fill="#fffbeb" stroke="#f59e0b" strokeOpacity="0.5" strokeWidth="1.2" />
          </g>
        </svg>
      </div>

      {/* Live mascot state pill */}
      <div className="mt-1 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md shadow-[0_6px_24px_rgba(2,8,28,0.45)]">
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-200 ${MOOD_DOT_CLASS[mood]}`}
          aria-hidden="true"
        />
        <span>{statusLabel}</span>
      </div>
    </div>
  );
}
