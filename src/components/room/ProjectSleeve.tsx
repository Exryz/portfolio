interface ProjectSleeveProps {
  slug: string;
  name: string;
  catalogNo: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Pure SVG typographic sleeve keyed by project slug, drawing each system's
 * architecture diagram strictly from palette tokens without extra cover copy.
 */
export function ProjectSleeve({
  slug,
  name,
  catalogNo,
  size = "lg",
  className = "",
}: ProjectSleeveProps) {
  const isMini = size === "sm";

  return (
    <div
      className={`relative overflow-hidden select-none bg-[var(--fr-surface)] text-[var(--fr-text)] ${className}`}
    >
      {slug === "helpdesk-agent" ? (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          <rect width="320" height="320" fill="var(--fr-surface)" />
          {/* Left vertical accent bar */}
          <rect
            x="0"
            y="0"
            width="16"
            height="320"
            fill="var(--record-helpdesk)"
          />
          {/* Subtle architectural grid lines */}
          <g stroke="var(--fr-border)" strokeWidth="1">
            <line x1="40" y1="68" x2="292" y2="68" />
            <line x1="40" y1="248" x2="292" y2="248" />
          </g>

          {/* BM25 -> Dense -> RRF -> Rerank node graph */}
          <g fill="none" stroke="var(--fr-muted)" strokeWidth="2" opacity="0.55">
            <path d="M 64 158 C 92 158, 96 116, 134 116" />
            <path d="M 64 158 C 92 158, 96 200, 134 200" />
            <path d="M 152 116 C 180 116, 184 158, 212 158" />
            <path d="M 152 200 C 180 200, 184 158, 212 158" />
            <line x1="226" y1="158" x2="276" y2="158" stroke="var(--record-helpdesk)" strokeWidth="2.5" />
          </g>

          {/* Pipeline nodes */}
          <circle cx="58" cy="158" r="9" fill="var(--fr-text)" />
          <circle cx="143" cy="116" r="9" fill="var(--record-helpdesk)" />
          <circle cx="143" cy="200" r="9" fill="var(--fr-accent)" opacity="0.72" />
          <rect
            x="208"
            y="146"
            width="24"
            height="24"
            rx="6"
            fill="var(--record-helpdesk)"
          />
          <circle cx="280" cy="158" r="8" fill="var(--fr-gold)" />

          {!isMini && (
            <>
              <text
                x="40"
                y="48"
                fill="var(--fr-muted)"
                fontSize="12"
                fontFamily="monospace"
                letterSpacing="2"
              >
                {catalogNo}
              </text>
              <text
                x="40"
                y="286"
                fill="var(--fr-text)"
                fontSize="22"
                fontWeight="700"
                letterSpacing="-0.5"
              >
                {name}
              </text>
            </>
          )}
        </svg>
      ) : slug === "docextract" ? (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          <rect width="320" height="320" fill="var(--fr-surface)" />
          {/* Right vertical gold archive stripe */}
          <rect
            x="304"
            y="0"
            width="16"
            height="320"
            fill="var(--record-docextract)"
          />

          {/* Invoice sheet outline with [0,1] bounding-box rects */}
          <rect
            x="64"
            y="62"
            width="164"
            height="196"
            rx="6"
            fill="var(--fr-bg)"
            stroke="var(--fr-border)"
            strokeWidth="1.5"
          />
          {/* Bbox highlights */}
          <rect
            x="80"
            y="82"
            width="84"
            height="20"
            rx="2"
            fill="none"
            stroke="var(--record-docextract)"
            strokeWidth="2"
          />
          <rect
            x="80"
            y="122"
            width="132"
            height="14"
            rx="2"
            fill="var(--fr-accent-soft)"
            stroke="var(--fr-accent)"
            strokeWidth="1.5"
          />
          <rect
            x="80"
            y="148"
            width="132"
            height="14"
            rx="2"
            fill="var(--fr-accent-soft)"
            stroke="var(--fr-accent)"
            strokeWidth="1.5"
          />
          <rect
            x="148"
            y="198"
            width="64"
            height="26"
            rx="3"
            fill="none"
            stroke="var(--fr-ruby)"
            strokeWidth="2"
          />

          {/* Pass 1 -> Pass 2 deterministic repair arrow */}
          <path
            d="M 216 211 C 258 211, 266 132, 224 129"
            fill="none"
            stroke="var(--record-docextract)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <polygon
            points="220,129 231,123 230,135"
            fill="var(--record-docextract)"
          />

          {!isMini && (
            <>
              <text
                x="64"
                y="42"
                fill="var(--fr-muted)"
                fontSize="12"
                fontFamily="monospace"
                letterSpacing="2"
              >
                {catalogNo}
              </text>
              <text
                x="64"
                y="290"
                fill="var(--fr-text)"
                fontSize="22"
                fontWeight="700"
                letterSpacing="-0.5"
              >
                {name}
              </text>
            </>
          )}
        </svg>
      ) : (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          <rect width="320" height="320" fill="var(--fr-surface)" />
          <circle
            cx="160"
            cy="152"
            r="68"
            fill="none"
            stroke="var(--fr-accent)"
            strokeWidth="2"
          />
          <circle cx="160" cy="152" r="24" fill="var(--fr-gold)" opacity="0.8" />
          {!isMini && (
            <>
              <text
                x="32"
                y="42"
                fill="var(--fr-muted)"
                fontSize="12"
                fontFamily="monospace"
              >
                {catalogNo}
              </text>
              <text
                x="32"
                y="286"
                fill="var(--fr-text)"
                fontSize="22"
                fontWeight="700"
              >
                {name}
              </text>
            </>
          )}
        </svg>
      )}

      {/* Subtle LP cardboard edge bevel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/12"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 34%, rgba(0,0,0,0.08) 100%)",
        }}
      />
    </div>
  );
}
