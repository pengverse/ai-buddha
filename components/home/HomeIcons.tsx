export function LotusIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M16 4c-2 4-5 6-8 7 2 1 4 1 6 0-1 3-1 6 1 9 1-2 3-3 5-3s4 1 5 3c2-3 2-6 1-9 2 1 4 1 6 0-3-1-6-3-8-7z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M16 20v8M12 26h8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TopViewLotusIcon({ className = "h-5 w-5" }: { className?: string }) {
  const outerPetal =
    "M12 10.6 C11.05 9.95 10.15 7.05 12 4.55 C13.85 7.05 12.95 9.95 12 10.6 Z";
  const innerPetal =
    "M12 11.15 C11.45 10.75 11.15 9.15 12 8.25 C12.85 9.15 12.55 10.75 12 11.15 Z";

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.05" strokeLinejoin="round">
        <path d={outerPetal} transform="rotate(0 12 12)" />
        <path d={outerPetal} transform="rotate(45 12 12)" />
        <path d={outerPetal} transform="rotate(90 12 12)" />
        <path d={outerPetal} transform="rotate(135 12 12)" />
        <path d={outerPetal} transform="rotate(180 12 12)" />
        <path d={outerPetal} transform="rotate(225 12 12)" />
        <path d={outerPetal} transform="rotate(270 12 12)" />
        <path d={outerPetal} transform="rotate(315 12 12)" />
      </g>
      <g fill="currentColor" fillOpacity="0.42" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
        <path d={innerPetal} transform="rotate(22.5 12 12)" />
        <path d={innerPetal} transform="rotate(67.5 12 12)" />
        <path d={innerPetal} transform="rotate(112.5 12 12)" />
        <path d={innerPetal} transform="rotate(157.5 12 12)" />
        <path d={innerPetal} transform="rotate(202.5 12 12)" />
        <path d={innerPetal} transform="rotate(247.5 12 12)" />
        <path d={innerPetal} transform="rotate(292.5 12 12)" />
        <path d={innerPetal} transform="rotate(337.5 12 12)" />
      </g>
      <circle
        cx="12"
        cy="12"
        r="2.75"
        fill="currentColor"
        fillOpacity="0.35"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <circle cx="11.1" cy="11.1" r="0.38" fill="currentColor" />
      <circle cx="12" cy="11.1" r="0.38" fill="currentColor" />
      <circle cx="12.9" cy="11.1" r="0.38" fill="currentColor" />
      <circle cx="10.55" cy="12" r="0.38" fill="currentColor" />
      <circle cx="11.55" cy="12" r="0.38" fill="currentColor" />
      <circle cx="12.45" cy="12" r="0.38" fill="currentColor" />
      <circle cx="13.45" cy="12" r="0.38" fill="currentColor" />
      <circle cx="11.1" cy="12.9" r="0.38" fill="currentColor" />
      <circle cx="12" cy="12.9" r="0.38" fill="currentColor" />
      <circle cx="12.9" cy="12.9" r="0.38" fill="currentColor" />
    </svg>
  );
}

export function WoodenFishIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <ellipse
        cx="12"
        cy="13"
        rx="8"
        ry="5.5"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M6 13c0-3 2.5-5.5 6-5.5s6 2.5 6 5.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M12 7.5V5M9 6l-1.5-1M15 6l1.5-1"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChatBubbleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
    >
      <path
        d="M4 4h12a2 2 0 012 2v6a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V6a2 2 0 012-2z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
    >
      <path
        d="M4 4h5a2 2 0 012 2v10H6a2 2 0 01-2-2V4zm7 2h5v10h-5V6z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FeatureIcon({
  type,
  className = "h-5 w-5",
}: {
  type: "mentor" | "library" | "companion";
  className?: string;
}) {
  if (type === "mentor") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === "library") {
    return <BookIcon className={className} />;
  }

  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 4c-2 2-4 3-6 3 1.5 1 3 1 4.5 0-.5 2-.5 4 0 6-1-1.5-2.5-3-4.5-4.5-2 1-4 2-6 3 1.5 1 3 1 4.5 0-.5 2-.5 4 0 6"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
