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
