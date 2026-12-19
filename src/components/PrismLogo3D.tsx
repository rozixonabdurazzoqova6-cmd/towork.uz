import { useId } from 'react';

const PATH_TOP_LEFT =
  'M 46 28 H 84 C 134 28, 168 62, 168 112 V 150 C 168 161, 160 168, 149 168 H 46 C 35 168, 28 161, 28 150 V 46 C 28 35, 35 28, 46 28 Z';

const PATH_TOP_RIGHT =
  'M 210 28 H 314 C 325 28, 332 35, 332 46 V 84 C 332 134, 298 168, 248 168 H 210 C 199 168, 192 161, 192 150 V 46 C 192 35, 199 28, 210 28 Z';

const PATH_BOTTOM_LEFT =
  'M 46 192 H 150 C 161 192, 168 199, 168 210 V 314 C 168 325, 161 332, 150 332 H 46 C 35 332, 28 325, 28 314 V 210 C 28 199, 35 192, 46 192 Z';

const PATH_BOTTOM_RIGHT_STAR =
  'M 262 188 C 271 188, 275 232, 284 242 C 294 251, 336 254, 336 262 C 336 270, 294 273, 284 282 C 275 292, 271 336, 262 336 C 253 336, 249 292, 240 282 C 230 273, 188 270, 188 262 C 188 254, 230 251, 240 242 C 249 232, 253 188, 262 188 Z';

export function PrismLogo3D() {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="relative flex w-[275px] flex-col items-center select-none sm:w-[315px] lg:w-[336px]">
      {/* Ambient crystal halo */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(244,114,182,0.28),transparent_48%),radial-gradient(circle_at_72%_42%,rgba(56,189,248,0.34),transparent_52%),radial-gradient(circle_at_38%_75%,rgba(79,70,229,0.38),transparent_55%)] blur-2xl"
        aria-hidden="true"
      />

      <div className="prism-float relative z-10 w-full">
        <svg
          viewBox="0 0 360 360"
          className="h-auto w-full drop-shadow-[0_18px_38px_rgba(37,99,235,0.4)]"
          role="img"
          aria-label="3D glowing glass prism emblem"
        >
          <defs>
            {/* 1. Top-left: vibrant pink -> violet -> electric blue */}
            <linearGradient id={`${uid}-tl`} x1="12%" y1="92%" x2="92%" y2="8%">
              <stop offset="0%" stopColor="#ff6ec7" />
              <stop offset="48%" stopColor="#b07eff" />
              <stop offset="100%" stopColor="#4386ff" />
            </linearGradient>

            {/* 2. Top-right: sky-blue -> cyan -> luminous mint green */}
            <linearGradient id={`${uid}-tr`} x1="10%" y1="15%" x2="90%" y2="92%">
              <stop offset="0%" stopColor="#32b7ff" />
              <stop offset="52%" stopColor="#2de2e6" />
              <stop offset="100%" stopColor="#65f298" />
            </linearGradient>

            {/* 3. Bottom-left: orchid -> royal indigo -> deep cobalt */}
            <linearGradient id={`${uid}-bl`} x1="12%" y1="6%" x2="88%" y2="94%">
              <stop offset="0%" stopColor="#f087ff" />
              <stop offset="46%" stopColor="#5843ff" />
              <stop offset="100%" stopColor="#1423c7" />
            </linearGradient>

            {/* 4. Bottom-right star: mint-cyan -> azure -> deep blue */}
            <linearGradient id={`${uid}-br`} x1="18%" y1="12%" x2="85%" y2="88%">
              <stop offset="0%" stopColor="#5df2d6" />
              <stop offset="52%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#1b39b8" />
            </linearGradient>

            {/* Glass rim & glossy highlight gradients */}
            <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="35%" stopColor="#bae6fd" stopOpacity="0.72" />
              <stop offset="70%" stopColor="#60a5fa" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.78" />
            </linearGradient>

            <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* ---- Piece 1: Top-Left Quarter Arch ---- */}
          <g>
            {/* 3D crystal thickness rim */}
            <path
              d={PATH_TOP_LEFT}
              transform="translate(-4, 4)"
              fill="#1e3a8a"
              fillOpacity="0.45"
              stroke="#93c5fd"
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />
            <path
              d={PATH_TOP_LEFT}
              fill={`url(#${uid}-tl)`}
              stroke={`url(#${uid}-rim)`}
              strokeWidth="2.5"
            />
            <path d={PATH_TOP_LEFT} fill={`url(#${uid}-sheen)`} />
          </g>

          {/* ---- Piece 2: Top-Right Quarter Arch ---- */}
          <g>
            <path
              d={PATH_TOP_RIGHT}
              transform="translate(4, 4)"
              fill="#0f3d5e"
              fillOpacity="0.45"
              stroke="#a5f3fc"
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />
            <path
              d={PATH_TOP_RIGHT}
              fill={`url(#${uid}-tr)`}
              stroke={`url(#${uid}-rim)`}
              strokeWidth="2.5"
            />
            <path d={PATH_TOP_RIGHT} fill={`url(#${uid}-sheen)`} />
          </g>

          {/* ---- Piece 3: Bottom-Left Rounded Square ---- */}
          <g>
            <path
              d={PATH_BOTTOM_LEFT}
              transform="translate(-4, 5)"
              fill="#1e1b4b"
              fillOpacity="0.55"
              stroke="#93c5fd"
              strokeOpacity="0.5"
              strokeWidth="2.5"
            />
            <path
              d={PATH_BOTTOM_LEFT}
              fill={`url(#${uid}-bl)`}
              stroke={`url(#${uid}-rim)`}
              strokeWidth="2.5"
            />
            <path d={PATH_BOTTOM_LEFT} fill={`url(#${uid}-sheen)`} />
          </g>

          {/* ---- Piece 4: Bottom-Right 4-Point Crystal Star ---- */}
          <g>
            <path
              d={PATH_BOTTOM_RIGHT_STAR}
              transform="translate(3, 5)"
              fill="#0f172a"
              fillOpacity="0.5"
              stroke="#7dd3fc"
              strokeOpacity="0.5"
              strokeWidth="2.2"
            />
            <path
              d={PATH_BOTTOM_RIGHT_STAR}
              fill={`url(#${uid}-br)`}
              stroke={`url(#${uid}-rim)`}
              strokeWidth="2.4"
            />
            <path d={PATH_BOTTOM_RIGHT_STAR} fill={`url(#${uid}-sheen)`} />
          </g>
        </svg>
      </div>

      {/* Luminous cyan-blue tabletop reflection directly under the prism */}
      <div className="relative -mt-4 flex w-full flex-col items-center" aria-hidden="true">
        <div className="h-[2px] w-[88%] rounded-full bg-gradient-to-r from-transparent via-sky-400/80 to-transparent blur-[1px]" />
        <div className="h-9 w-[82%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.45)_0%,rgba(37,99,235,0.24)_45%,transparent_75%)] blur-md" />
        <div className="-mt-7 flex w-[76%] justify-between px-4 opacity-35 blur-[4px]">
          <div className="h-5 w-[44%] rounded-full bg-gradient-to-r from-indigo-500 to-blue-400" />
          <div className="h-4 w-[32%] rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />
        </div>
      </div>
    </div>
  );
}

export function PrismMiniIcon() {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 360 360"
      className="h-11 w-11 shrink-0 drop-shadow-[0_4px_14px_rgba(56,189,248,0.35)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-mtl`} x1="10%" y1="90%" x2="90%" y2="10%">
          <stop offset="0%" stopColor="#ff6ec7" />
          <stop offset="50%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id={`${uid}-mtr`} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#65f298" />
        </linearGradient>
        <linearGradient id={`${uid}-mbl`} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={`${uid}-mbr`} x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#5df2d6" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path d={PATH_TOP_LEFT} fill={`url(#${uid}-mtl)`} />
      <path d={PATH_TOP_RIGHT} fill={`url(#${uid}-mtr)`} />
      <path d={PATH_BOTTOM_LEFT} fill={`url(#${uid}-mbl)`} />
      <path d={PATH_BOTTOM_RIGHT_STAR} fill={`url(#${uid}-mbr)`} />
    </svg>
  );
}
