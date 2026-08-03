export default function PageTextureBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <radialGradient id="mist-glow" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#D8CBB5" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FBF9F6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#mist-glow)" />
        <rect width="1440" height="900" filter="url(#paper-grain)" opacity="0.45" />

        <path
          d="M0 640 C180 590 320 610 520 560 C720 510 920 540 1140 500 C1280 470 1380 490 1440 480 V900 H0 Z"
          fill="#A89882"
          opacity="0.55"
        />
        <path
          d="M0 720 C240 660 420 690 640 650 C860 610 1080 640 1240 610 C1340 595 1400 600 1440 595 V900 H0 Z"
          fill="#8E8070"
          opacity="0.65"
        />
        <path
          d="M0 790 C320 730 560 760 820 735 C1020 718 1220 745 1440 725 V900 H0 Z"
          fill="#7A6E60"
          opacity="0.5"
        />

        <ellipse cx="280" cy="210" rx="190" ry="48" fill="#C9BCA8" opacity="0.45" />
        <ellipse cx="420" cy="198" rx="140" ry="36" fill="#D4C9B6" opacity="0.35" />
        <ellipse cx="980" cy="160" rx="220" ry="52" fill="#C4B7A3" opacity="0.4" />
        <ellipse cx="1120" cy="175" rx="160" ry="40" fill="#D0C4B0" opacity="0.32" />

        <path
          d="M180 320 C260 280 340 300 420 270 C500 240 580 260 660 245"
          fill="none"
          stroke="#B5A590"
          strokeWidth="1.2"
          opacity="0.35"
          strokeLinecap="round"
        />
        <path
          d="M860 250 C940 215 1020 235 1100 210 C1180 185 1260 205 1320 195"
          fill="none"
          stroke="#B5A590"
          strokeWidth="1.2"
          opacity="0.3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
