interface BlueMoonWeedProps {
  className?: string;
  idPrefix?: string;
}

/** Blue Moon Weed motif adapted from frieren-fox/chrome/frieren/logo.svg. */
export function BlueMoonWeed({
  className = "h-5 w-5",
  idPrefix = "bmw",
}: BlueMoonWeedProps) {
  const petalId = `${idPrefix}-petal`;
  const coreId = `${idPrefix}-core`;
  const pathId = `${idPrefix}-p`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={petalId} cx="50%" cy="85%" r="85%">
          <stop offset="0%" stopColor="#e8f0ff" />
          <stop offset="45%" stopColor="#8fb0f5" />
          <stop offset="100%" stopColor="#4a6fd0" />
        </radialGradient>
        <radialGradient id={coreId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6d8" />
          <stop offset="100%" stopColor="#d4ae62" />
        </radialGradient>
        <path
          id={pathId}
          d="M32 32 C24 24 23 11 32 5 C41 11 40 24 32 32 Z"
        />
      </defs>
      <g
        fill={`url(#${petalId})`}
        stroke="#3a5bb4"
        strokeOpacity="0.35"
        strokeWidth="0.8"
      >
        <use href={`#${pathId}`} />
        <use href={`#${pathId}`} transform="rotate(72 32 32)" />
        <use href={`#${pathId}`} transform="rotate(144 32 32)" />
        <use href={`#${pathId}`} transform="rotate(216 32 32)" />
        <use href={`#${pathId}`} transform="rotate(288 32 32)" />
      </g>
      <g
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinecap="round"
      >
        <path d="M32 29 L32 12" />
        <path d="M32 29 L32 12" transform="rotate(72 32 32)" />
        <path d="M32 29 L32 12" transform="rotate(144 32 32)" />
        <path d="M32 29 L32 12" transform="rotate(216 32 32)" />
        <path d="M32 29 L32 12" transform="rotate(288 32 32)" />
      </g>
      <circle cx="32" cy="32" r="5" fill={`url(#${coreId})`} />
      <circle cx="32" cy="32" r="1.6" fill="#b8434f" />
    </svg>
  );
}
