import { useEffect, useId, useRef, useState } from 'react';

export type PetMood = 'idle' | 'shy' | 'peek' | 'happy';

interface MascotTrioProps {
  mood: PetMood;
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
    const w = r * 0.85;
    const h = r * 0.65;
    return (
      <path
        d={`M ${cx - w} ${cy + h * 0.28} Q ${cx} ${cy - h} ${cx + w} ${cy + h * 0.28}`}
        fill="none"
        stroke="#18181b"
        strokeWidth={3.8}
        strokeLinecap="round"
      />
    );
  }

  if (isClosed) {
    const w = r * 0.88;
    const dip = r * 0.5;
    return (
      <g>
        <path
          d={`M ${cx - w} ${cy - 1} Q ${cx} ${cy + dip} ${cx + w} ${cy - 1}`}
          fill="none"
          stroke="#18181b"
          strokeWidth={3.8}
          strokeLinecap="round"
        />
        <line
          x1={cx - w * 0.52}
          y1={cy + dip * 0.48}
          x2={cx - w * 0.72}
          y2={cy + dip * 0.92}
          stroke="#18181b"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <line
          x1={cx + w * 0.52}
          y1={cy + dip * 0.48}
          x2={cx + w * 0.72}
          y2={cy + dip * 0.92}
          stroke="#18181b"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (mood === 'peek' && side === 'right') {
    const peekOffsetX = Math.min(6, r * 0.34);
    const pupilRadius = r * 0.46;
    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <rect
              x={cx - r - 2}
              y={cy - r * 0.2}
              width={(r + 2) * 2}
              height={r * 1.4}
              rx={r * 0.55}
            />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <circle cx={cx} cy={cy} r={r} fill="#ffffff" />
          <circle
            cx={cx + peekOffsetX}
            cy={cy + 1.2}
            r={pupilRadius}
            fill="#18181b"
          />
        </g>
        <path
          d={`M ${cx - r * 1.02} ${cy - r * 0.16} Q ${cx} ${cy - r * 0.5} ${cx + r * 1.02} ${cy - r * 0.16}`}
          fill="none"
          stroke="#18181b"
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      </g>
    );
  }

  const pupilRadius = r * 0.47;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#ffffff" />
      <circle
        cx={cx + pupilX}
        cy={cy + pupilY}
        r={pupilRadius}
        fill="#18181b"
        style={{ transition: 'cx 75ms ease-out, cy 75ms ease-out' }}
      />
    </g>
  );
}

export function MascotTrio({ mood }: MascotTrioProps) {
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
        const centerY = rect.top + rect.height * 0.48;
        const dx = (event.clientX - centerX) / Math.max(rect.width * 0.65, 180);
        const dy = (event.clientY - centerY) / Math.max(rect.height * 0.65, 160);

        const clampedX = Math.max(-1, Math.min(1, dx)) * 5.8;
        const clampedY = Math.max(-1, Math.min(1, dy)) * 4.4;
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
  const cheekOpacity = mood === 'shy' || mood === 'peek' ? 0.85 : 0.45;

  return (
    <div
      ref={containerRef}
      className="flex w-full max-w-[520px] items-end justify-center select-none"
    >
      <div
        className={`w-full ${isFrozen ? 'mascot-frozen' : ''} ${
          isHappy ? 'mascot-happy' : ''
        }`}
      >
        <svg
          viewBox="0 0 560 430"
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Minimalist cat, dog, and hamster characters"
        >
          {/* ================= 1. DOG (Back-Right Tall Blush-Pink Arch) ================= */}
          <g className="mascot-float-delayed">
            {/* Wagging flat tail */}
            <g
              className="mascot-tail-wag"
              style={{ transformOrigin: '454px 368px' }}
            >
              <path
                d="M 450 374 C 488 360, 504 322, 486 306 C 474 296, 464 318, 464 338 C 464 352, 456 360, 446 365 Z"
                fill="#f46b8a"
              />
            </g>

            {/* Tall blush-pink arch silhouette flush on y=430 */}
            <path
              d="M 244 430 L 244 202 C 244 134, 292 94, 351 94 C 410 94, 458 134, 458 202 L 458 430 Z"
              fill="#f7bfd2"
            />

            {/* Warm coral floppy pill ears */}
            <rect x="224" y="156" width="34" height="92" rx="17" fill="#f46b8a" />
            <rect x="444" y="156" width="34" height="92" rx="17" fill="#f46b8a" />

            {/* Minimalist cobalt-blue collar & circular tag */}
            <rect x="244" y="294" width="214" height="20" fill="#2563eb" />
            <circle cx="351" cy="318" r="11" fill="#ffffff" />

            {/* Soft flat cheeks */}
            <ellipse
              cx="306"
              cy="222"
              rx="14"
              ry="8"
              fill="#f472b6"
              opacity={cheekOpacity}
            />
            <ellipse
              cx="396"
              cy="222"
              rx="14"
              ry="8"
              fill="#f472b6"
              opacity={cheekOpacity}
            />

            {/* Oversized crisp flat eyes */}
            <MascotEye
              cx={320}
              cy={188}
              r={21}
              mood={mood}
              side="left"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />
            <MascotEye
              cx={382}
              cy={188}
              r={21}
              mood={mood}
              side="right"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />

            {/* Nose & expression */}
            <ellipse cx="351" cy="219" rx="11.5" ry="7.5" fill="#18181b" />
            {mood === 'peek' ? (
              <ellipse cx="351" cy="242" rx="8" ry="10" fill="#18181b" />
            ) : (
              <path
                d="M 336 236 Q 351 250 366 236"
                fill="none"
                stroke="#18181b"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* ================= 2. CAT (Mid-Left Mint-Teal Silhouette) ================= */}
          <g className="mascot-float">
            {/* Swaying flat ribbon tail */}
            <g
              className="mascot-tail-sway"
              style={{ transformOrigin: '86px 365px' }}
            >
              <path
                d="M 88 372 C 42 362, 32 296, 62 272 C 74 262, 82 280, 68 294 C 52 310, 60 344, 88 352 Z"
                fill="#5ec2ba"
              />
            </g>

            {/* Pointed geometric cat ears */}
            <g
              className="mascot-ear-twitch"
              style={{ transformOrigin: '112px 190px' }}
            >
              <path d="M 80 226 L 80 156 C 80 146, 91 142, 99 150 L 144 198 Z" fill="#7cd3cc" />
              <path d="M 90 212 L 90 166 L 128 198 Z" fill="#e6fffa" />
            </g>
            <path d="M 244 226 L 244 156 C 244 146, 233 142, 225 150 L 180 198 Z" fill="#7cd3cc" />
            <path d="M 234 212 L 234 166 L 196 198 Z" fill="#e6fffa" />

            {/* Tall mint-teal rounded body flush on y=430 */}
            <path
              d="M 78 430 L 78 258 C 78 206, 114 178, 162 178 C 210 178, 246 206, 246 258 L 246 430 Z"
              fill="#7cd3cc"
            />

            {/* Soft cheeks */}
            <ellipse
              cx="114"
              cy="280"
              rx="12"
              ry="7"
              fill="#fb7185"
              opacity={cheekOpacity}
            />
            <ellipse
              cx="210"
              cy="280"
              rx="12"
              ry="7"
              fill="#fb7185"
              opacity={cheekOpacity}
            />

            {/* Oversized crisp flat eyes */}
            <MascotEye
              cx={134}
              cy={252}
              r={18.5}
              mood={mood}
              side="left"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />
            <MascotEye
              cx={190}
              cy={252}
              r={18.5}
              mood={mood}
              side="right"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />

            {/* Coral triangle nose & w-mouth */}
            <path d="M 155 271 L 169 271 L 162 280 Z" fill="#f45d7e" />
            <path
              d="M 149 286 Q 155.5 294 162 285 Q 168.5 294 175 286"
              fill="none"
              stroke="#18181b"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Clean minimalist whiskers */}
            <g stroke="#0f766e" strokeWidth="2.6" strokeLinecap="round" opacity="0.55">
              <line x1="68" y1="268" x2="94" y2="272" />
              <line x1="66" y1="282" x2="94" y2="282" />
              <line x1="230" y1="272" x2="256" y2="268" />
              <line x1="230" y1="282" x2="258" y2="282" />
            </g>
          </g>

          {/* ================= 3. HAMSTER (Front-Center Golden-Amber Dome) ================= */}
          <g className="mascot-hamster-bob">
            {/* Stubby flat feet flush on y=430 */}
            <rect x="220" y="394" width="28" height="36" rx="14" fill="#f59e0b" />
            <rect x="288" y="394" width="28" height="36" rx="14" fill="#f59e0b" />

            {/* Round flat ears */}
            <circle cx="222" cy="274" r="21" fill="#fbbf24" />
            <circle cx="222" cy="274" r="11" fill="#fda4af" />
            <circle cx="314" cy="274" r="21" fill="#fbbf24" />
            <circle cx="314" cy="274" r="11" fill="#fda4af" />

            {/* Chubby round golden-amber body */}
            <ellipse cx="268" cy="340" rx="82" ry="76" fill="#fbbf24" />

            {/* Warm cream belly dome */}
            <ellipse cx="268" cy="370" rx="52" ry="44" fill="#fef3c7" />

            {/* Rosy flat cheeks */}
            <circle cx="218" cy="342" r="14" fill="#fb7185" opacity={cheekOpacity + 0.12} />
            <circle cx="318" cy="342" r="14" fill="#fb7185" opacity={cheekOpacity + 0.12} />

            {/* Oversized crisp flat eyes */}
            <MascotEye
              cx={242}
              cy={318}
              r={16.5}
              mood={mood}
              side="left"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />
            <MascotEye
              cx={294}
              cy={318}
              r={16.5}
              mood={mood}
              side="right"
              pupilX={pupilOffset.x}
              pupilY={pupilOffset.y}
              isBlinking={isBlinking}
            />

            {/* Tiny oval nose & cute mouth */}
            <ellipse cx="268" cy="336" rx="6" ry="4" fill="#f43f5e" />
            <path
              d="M 258 344 Q 263 350 268 343 Q 273 350 278 344"
              fill="none"
              stroke="#18181b"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Tiny flat tucked paws */}
            <ellipse cx="234" cy="372" rx="11" ry="8" fill="#fde68a" />
            <ellipse cx="302" cy="372" rx="11" ry="8" fill="#fde68a" />
          </g>
        </svg>
      </div>
    </div>
  );
}
