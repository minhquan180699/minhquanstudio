import { useId } from 'react';

export function DentelleDivider({ light = false }: { light?: boolean }) {
  const stroke = light ? 'rgba(248, 240, 232, 0.45)' : 'rgba(110, 22, 38, 0.35)';
  const dot = light ? 'rgba(248, 240, 232, 0.7)' : 'var(--primary)';
  return (
    <div className="flex items-center justify-center gap-2 my-2.5" aria-hidden="true">
      <span className="h-px w-14" style={{ background: stroke }} />
      <svg width="34" height="12" viewBox="0 0 34 12" fill="none">
        <circle cx="3" cy="6" r="1.2" fill={dot} />
        <path
          d="M7 8 C10 2.5, 14 2.5, 17 6 C20 2.5, 24 2.5, 27 8"
          stroke={dot}
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="17" cy="9.5" r="1.1" fill={dot} />
        <circle cx="31" cy="6" r="1.2" fill={dot} />
      </svg>
      <span className="h-px w-14" style={{ background: stroke }} />
    </div>
  );
}

export function SatinRibbonBow({
  className = '',
  size = 64,
}: {
  className?: string;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size * 0.85}
      viewBox="0 0 100 85"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bowL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8d1d34" />
          <stop offset="50%" stopColor="#5e0d1e" />
          <stop offset="100%" stopColor="#3c0612" />
        </linearGradient>
        <linearGradient id={`bowH-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b9334d" />
          <stop offset="60%" stopColor="#6c1124" />
          <stop offset="100%" stopColor="#3f0814" />
        </linearGradient>
      </defs>
      {/* Tails */}
      <path
        d="M46 36 C38 52, 26 68, 22 81 L35 76 C40 62, 46 48, 50 38 Z"
        fill={`url(#bowL-${uid})`}
      />
      <path
        d="M54 36 C62 52, 74 68, 80 80 L67 75 C61 62, 55 48, 51 38 Z"
        fill={`url(#bowL-${uid})`}
      />
      {/* Left loop */}
      <path
        d="M48 33 C34 10, 8 12, 10 30 C12 46, 34 45, 48 36 Z"
        fill={`url(#bowH-${uid})`}
      />
      <path
        d="M44 33 C33 21, 18 22, 18 30 C19 37, 33 37, 44 35 Z"
        fill="#390510"
        opacity="0.45"
      />
      {/* Right loop */}
      <path
        d="M52 33 C66 10, 92 12, 90 30 C88 46, 66 45, 52 36 Z"
        fill={`url(#bowH-${uid})`}
      />
      <path
        d="M56 33 C67 21, 82 22, 82 30 C81 37, 67 37, 56 35 Z"
        fill="#390510"
        opacity="0.45"
      />
      {/* Center knot */}
      <rect x="44" y="27" width="12" height="14" rx="5" fill={`url(#bowH-${uid})`} />
    </svg>
  );
}

export function RoseWaxSeal({ size = 66 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`wax-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#9d2236" />
          <stop offset="48%" stopColor="#650d1c" />
          <stop offset="85%" stopColor="#3d0510" />
          <stop offset="100%" stopColor="#270209" />
        </radialGradient>
        <radialGradient id={`waxRim-${uid}`} cx="30%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#c44559" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#5a0c19" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#210207" stopOpacity="0.8" />
        </radialGradient>
      </defs>
      {/* Organic wax outer blob */}
      <path
        d="M40 4 C54 3, 66 10, 72 22 C78 34, 77 49, 70 61 C62 72, 48 77, 35 75 C21 74, 9 65, 6 51 C2 37, 6 21, 17 12 C24 6, 32 4, 40 4 Z"
        fill={`url(#wax-${uid})`}
      />
      {/* Inner recessed rim */}
      <circle
        cx="40"
        cy="40"
        r="27"
        fill="none"
        stroke={`url(#waxRim-${uid})`}
        strokeWidth="3.5"
      />
      <circle
        cx="40"
        cy="40"
        r="24.5"
        fill="none"
        stroke="rgba(255,215,215,0.2)"
        strokeWidth="0.9"
      />
      {/* Embossed rose relief */}
      <g stroke="rgba(255,218,220,0.45)" strokeWidth="1.5" fill="none" strokeLinecap="round">
        <path d="M40 31 C45 31, 48 35, 47 40 C46 45, 41 48, 36 46 C32 44, 31 38, 34 34 C37 31, 42 32, 43 36 C44 39, 41 42, 38 41" />
        <path d="M31 29 C36 24, 46 24, 51 30 C56 36, 55 46, 48 51 C41 56, 31 54, 27 47 C23 40, 25 32, 31 29" />
        <path d="M26 39 C26 48, 34 55, 43 54 C52 53, 57 44, 54 35" opacity="0.65" />
        <path d="M33 53 C30 56, 26 57, 24 55" />
        <path d="M47 53 C51 56, 55 57, 57 54" />
      </g>
      {/* Glossy highlight */}
      <ellipse
        cx="29"
        cy="24"
        rx="8"
        ry="4"
        transform="rotate(-28 29 24)"
        fill="rgba(255,255,255,0.22)"
      />
    </svg>
  );
}

export function LaceDoilyOvalFrame({
  src,
  alt,
  className = '',
  grayscale = true,
}: {
  src: string;
  alt: string;
  className?: string;
  grayscale?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  // 28 radial scallops around an ellipse
  const scallops = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const cx = 110 + Math.cos(a) * 95;
    const cy = 135 + Math.sin(a) * 119;
    return { cx, cy, angle: (a * 180) / Math.PI + 90 };
  });

  const innerEyelets = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const cx = 110 + Math.cos(a) * 79;
    const cy = 135 + Math.sin(a) * 102;
    return { cx, cy, angle: (a * 180) / Math.PI + 90 };
  });

  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 220 270"
        className="w-full h-auto block drop-shadow-[0_10px_22px_rgba(0,0,0,0.32)]"
        role="img"
        aria-label={alt}
      >
        <defs>
          <clipPath id={`ovalClip-${uid}`}>
            <ellipse cx="110" cy="135" rx="63" ry="84" />
          </clipPath>
          <mask id={`laceMask-${uid}`}>
            <rect width="220" height="270" fill="black" />
            <ellipse cx="110" cy="135" rx="95" ry="119" fill="white" />
            {scallops.map((s, idx) => (
              <circle key={`s-${idx}`} cx={s.cx} cy={s.cy} r="10.5" fill="white" />
            ))}
            {/* Crochet eyelet cutouts */}
            {scallops.map((s, idx) => (
              <circle key={`h-${idx}`} cx={s.cx} cy={s.cy} r="4.2" fill="black" />
            ))}
            {innerEyelets.map((e, idx) => (
              <ellipse
                key={`e-${idx}`}
                cx={e.cx}
                cy={e.cy}
                rx="4.2"
                ry="6.8"
                transform={`rotate(${e.angle} ${e.cx} ${e.cy})`}
                fill="black"
              />
            ))}
            <ellipse cx="110" cy="135" rx="64" ry="85" fill="black" />
          </mask>
        </defs>

        {/* White crochet doily body */}
        <rect
          width="220"
          height="270"
          fill="#f6f2eb"
          mask={`url(#laceMask-${uid})`}
        />

        {/* Delicate embroidered lace rings */}
        <ellipse
          cx="110"
          cy="135"
          rx="89"
          ry="113"
          fill="none"
          stroke="#dcd3c7"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <ellipse
          cx="110"
          cy="135"
          rx="71"
          ry="93"
          fill="none"
          stroke="#e5ddd2"
          strokeWidth="2.2"
        />
        <ellipse
          cx="110"
          cy="135"
          rx="65"
          ry="86"
          fill="none"
          stroke="#cfc5b8"
          strokeWidth="1"
        />

        {/* Inner oval photo */}
        <g clipPath={`url(#ovalClip-${uid})`}>
          <rect x="44" y="48" width="132" height="174" fill="#e9e2d8" />
          <image
            href={src}
            x="44"
            y="48"
            width="132"
            height="174"
            preserveAspectRatio="xMidYMid slice"
            style={grayscale ? { filter: 'grayscale(100%) contrast(1.06)' } : undefined}
          />
        </g>

        {/* Subtle inner bevel */}
        <ellipse
          cx="110"
          cy="135"
          rx="63"
          ry="84"
          fill="none"
          stroke="rgba(45,25,20,0.18)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

export function DoubleHeartLocket({
  groomSrc,
  brideSrc,
  groomName,
  brideName,
}: {
  groomSrc: string;
  brideSrc: string;
  groomName: string;
  brideName: string;
}) {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="relative w-[178px] select-none">
      {/* Thin silver necklace chain */}
      <svg
        viewBox="0 0 180 148"
        className="w-full h-auto block drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
        role="img"
        aria-label={`Mặt dây chuyền trái tim ${groomName} và ${brideName}`}
      >
        <defs>
          <linearGradient id={`silver-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ede7dc" />
            <stop offset="45%" stopColor="#bdb4a4" />
            <stop offset="100%" stopColor="#776e60" />
          </linearGradient>
          <clipPath id={`heartL-${uid}`}>
            <path d="M55 96 C55 96, 26 78, 26 59 C26 49, 34 43, 43 45 C49 46, 53 50, 55 55 C57 50, 61 46, 67 45 C76 43, 84 49, 84 59 C84 78, 55 96, 55 96 Z" />
          </clipPath>
          <clipPath id={`heartR-${uid}`}>
            <path d="M125 96 C125 96, 96 78, 96 59 C96 49, 104 43, 113 45 C119 46, 123 50, 125 55 C127 50, 131 46, 137 45 C146 43, 154 49, 154 59 C154 78, 125 96, 125 96 Z" />
          </clipPath>
        </defs>

        {/* Silver chain */}
        <path
          d="M2 14 Q48 34 86 30 M178 14 Q132 34 94 30"
          stroke="#c9c2b5"
          strokeWidth="1.5"
          strokeDasharray="2.5 2"
          fill="none"
        />

        {/* Ribbon tails behind hearts */}
        <path d="M84 36 L44 136 L62 128 L88 46 Z" fill="#5e0d1e" />
        <path d="M96 36 L136 136 L118 128 L92 46 Z" fill="#4f0a19" />

        {/* Left heart frame */}
        <path
          d="M55 104 C55 104, 18 82, 18 58 C18 44, 30 36, 42 38 C49 40, 53 45, 55 50 C57 45, 61 40, 68 38 C80 36, 92 44, 92 58 C92 82, 55 104, 55 104 Z"
          fill={`url(#silver-${uid})`}
          stroke="#f5efe6"
          strokeWidth="1"
        />
        <g clipPath={`url(#heartL-${uid})`}>
          <image
            href={groomSrc}
            x="22"
            y="40"
            width="66"
            height="60"
            preserveAspectRatio="xMidYMid slice"
            style={{ filter: 'grayscale(100%) contrast(1.08)' }}
          />
        </g>

        {/* Right heart frame */}
        <path
          d="M125 104 C125 104, 88 82, 88 58 C88 44, 100 36, 112 38 C119 40, 123 45, 125 50 C127 45, 131 40, 138 38 C150 36, 162 44, 162 58 C162 82, 125 104, 125 104 Z"
          fill={`url(#silver-${uid})`}
          stroke="#f5efe6"
          strokeWidth="1"
        />
        <g clipPath={`url(#heartR-${uid})`}>
          <image
            href={brideSrc}
            x="92"
            y="40"
            width="66"
            height="60"
            preserveAspectRatio="xMidYMid slice"
            style={{ filter: 'grayscale(100%) contrast(1.08)' }}
          />
        </g>

        {/* Satin bow top */}
        <path
          d="M88 28 C72 6, 46 10, 48 27 C50 40, 74 38, 88 31 Z"
          fill="#791529"
        />
        <path
          d="M92 28 C108 6, 134 10, 132 27 C130 40, 106 38, 92 31 Z"
          fill="#681022"
        />
        <rect x="84" y="23" width="12" height="12" rx="4" fill="#8b1b32" />
      </svg>
    </div>
  );
}

export function SpinningVinyl({
  initials,
  playing,
}: {
  initials: { g: string; b: string };
  playing: boolean;
}) {
  return (
    <div
      className={`relative w-[132px] h-[132px] rounded-full shadow-[0_14px_26px_rgba(0,0,0,0.55)] ${
        playing ? 'de-vinyl-spin' : ''
      }`}
      style={{
        background:
          'repeating-radial-gradient(circle at center, #111 0px, #111 2px, #1c1c1e 3px, #0d0d0f 4px)',
      }}
    >
      {/* Subtle light reflection wedge */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background:
            'conic-gradient(from 25deg, transparent 0deg, rgba(255,255,255,0.11) 35deg, transparent 70deg, transparent 180deg, rgba(255,255,255,0.08) 215deg, transparent 255deg)',
        }}
      />
      {/* Burgundy center label */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[54px] h-[54px] rounded-full flex items-center justify-center border border-[#e7d6c8]/75 shadow-inner"
        style={{ background: 'var(--primary)' }}
      >
        <div
          className="text-[13px] tracking-wide text-[#f9f3eb] select-none"
          style={{ fontFamily: 'var(--font-script)' }}
        >
          {initials.g} <span className="text-[10px] opacity-80">&amp;</span> {initials.b}
        </div>
        <span className="absolute w-1.5 h-1.5 rounded-full bg-[#151213] opacity-70" />
      </div>
    </div>
  );
}

export function ScallopedLaceEdge({ position }: { position: 'top' | 'bottom' }) {
  const count = 22;
  const r = 8;
  const w = count * r * 2;
  return (
    <svg
      viewBox={`0 0 ${w} ${r}`}
      preserveAspectRatio="none"
      className="w-full h-[9px] block"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          cx={r + i * r * 2}
          cy={position === 'top' ? r : 0}
          r={r}
          fill="#f9f5ee"
        />
      ))}
    </svg>
  );
}
