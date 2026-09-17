export function FeatureLotusIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M12 2C12 2 10.5 4.5 10.5 6.5C10.5 8.5 12 10 12 10C12 10 13.5 8.5 13.5 6.5C13.5 4.5 12 2 12 2Z"
        fill="#D4B583"
      />
      <path
        d="M12 10C11 10 8.5 11.5 8.5 14.5C8.5 17.5 11 18.5 12 18.5C13 18.5 15.5 17.5 15.5 14.5C15.5 11.5 13 10 12 10Z"
        fill="#D4B583"
      />
      <path
        d="M12 18.5C12 18.5 10 19.5 10 21.5C10 22.5 11 23 12 23C13 23 14 22.5 14 21.5C14 19.5 12 18.5 12 18.5Z"
        fill="#D4B583"
      />
    </svg>
  );
}

export function SimpleLotusIcon({ className = "h-5 w-5" }: { className?: string }) {
  const petal =
    "M12 4.5 C10.2 8.2 10.2 11.8 12 15 C13.8 11.8 13.8 8.2 12 4.5";

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={petal} />
        <path d={petal} transform="rotate(120 12 12)" />
        <path d={petal} transform="rotate(240 12 12)" />
        <circle cx="12" cy="11.5" r="1.2" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export function LotusIcon({ className = "h-7 w-7" }: { className?: string }) {
  const outerPetal =
    "M12 10.4 C11.05 8.2 11.35 5.6 12 4 C12.65 5.6 12.95 8.2 12 10.4 Z";
  const innerPetal =
    "M12 11.2 C11.45 10.1 11.55 8.8 12 8 C12.45 8.8 12.55 10.1 12 11.2 Z";

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      preserveAspectRatio="xMidYMid meet"
    >
      <g
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={outerPetal} transform="rotate(0 12 12)" />
        <path d={outerPetal} transform="rotate(45 12 12)" />
        <path d={outerPetal} transform="rotate(90 12 12)" />
        <path d={outerPetal} transform="rotate(135 12 12)" />
        <path d={outerPetal} transform="rotate(180 12 12)" />
        <path d={outerPetal} transform="rotate(225 12 12)" />
        <path d={outerPetal} transform="rotate(270 12 12)" />
        <path d={outerPetal} transform="rotate(315 12 12)" />
        <path d={innerPetal} transform="rotate(22.5 12 12)" />
        <path d={innerPetal} transform="rotate(67.5 12 12)" />
        <path d={innerPetal} transform="rotate(112.5 12 12)" />
        <path d={innerPetal} transform="rotate(157.5 12 12)" />
        <path d={innerPetal} transform="rotate(202.5 12 12)" />
        <path d={innerPetal} transform="rotate(247.5 12 12)" />
        <path d={innerPetal} transform="rotate(292.5 12 12)" />
        <path d={innerPetal} transform="rotate(337.5 12 12)" />
        <circle cx="12" cy="12" r="2.3" />
        <circle cx="11.2" cy="11.4" r="0.35" fill="currentColor" stroke="none" />
        <circle cx="12.8" cy="11.4" r="0.35" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12.8" r="0.35" fill="currentColor" stroke="none" />
      </g>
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
      <g fill="#D4B583" fillOpacity="0.45" stroke="#D4B583" strokeWidth="1.05" strokeLinejoin="round">
        <path d={outerPetal} transform="rotate(0 12 12)" />
        <path d={outerPetal} transform="rotate(45 12 12)" />
        <path d={outerPetal} transform="rotate(90 12 12)" />
        <path d={outerPetal} transform="rotate(135 12 12)" />
        <path d={outerPetal} transform="rotate(180 12 12)" />
        <path d={outerPetal} transform="rotate(225 12 12)" />
        <path d={outerPetal} transform="rotate(270 12 12)" />
        <path d={outerPetal} transform="rotate(315 12 12)" />
      </g>
      <g fill="#D4B583" fillOpacity="0.7" stroke="#D4B583" strokeWidth="1" strokeLinejoin="round">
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
        fill="#D4B583"
        fillOpacity="0.55"
        stroke="#D4B583"
        strokeWidth="1.1"
      />
      <circle cx="11.1" cy="11.1" r="0.38" fill="#D4B583" />
      <circle cx="12" cy="11.1" r="0.38" fill="#D4B583" />
      <circle cx="12.9" cy="11.1" r="0.38" fill="#D4B583" />
      <circle cx="10.55" cy="12" r="0.38" fill="#D4B583" />
      <circle cx="11.55" cy="12" r="0.38" fill="#D4B583" />
      <circle cx="12.45" cy="12" r="0.38" fill="#D4B583" />
      <circle cx="13.45" cy="12" r="0.38" fill="#D4B583" />
      <circle cx="11.1" cy="12.9" r="0.38" fill="#D4B583" />
      <circle cx="12" cy="12.9" r="0.38" fill="#D4B583" />
      <circle cx="12.9" cy="12.9" r="0.38" fill="#D4B583" />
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
