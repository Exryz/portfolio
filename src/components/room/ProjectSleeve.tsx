interface ProjectSleeveProps {
  slug: string;
  name: string;
  catalogNo: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Custom LP jacket sleeve per portfolio record:
 * - helpdesk-agent / docextract: SVG architecture covers from room tokens
 * - nu-laguna / cgi-philippines / msc-nu-laguna: branded sleeves framing official logos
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
      {slug === "nu-laguna" ? (
        <div
          className="relative flex h-full w-full flex-col justify-between bg-[#222f7b] text-white"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          {/* Collegiate yellow/gold left spine strip */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 z-10 w-[7%] bg-[#ffd100]"
          />
          {/* Inner gold/white collegiate double border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6%] left-[11%] z-10 rounded-[2px] border border-[#ffd100]/75"
          />

          {/* Top catalog header */}
          {!isMini && (
            <div className="relative z-10 flex items-center justify-between pt-[9.5%] pr-[10%] pl-[15%]">
              <span className="font-mono-code text-[9px] font-semibold tracking-[0.16em] text-[#ffd100] uppercase">
                {catalogNo} · 1900
              </span>
              <span className="font-mono-code text-[8.5px] tracking-[0.12em] text-white/75 uppercase">
                2023–2026
              </span>
            </div>
          )}

          {/* Centered NU shield crest image */}
          <div
            className={`relative z-10 mx-auto flex w-[68%] flex-1 items-center justify-center ${
              isMini ? "ml-[14%] w-[78%] py-1" : "ml-[19%] my-[3%]"
            }`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[3px] border border-[#ffd100]/65 bg-[#263485] shadow-inner">
              <img
                src="/records/nu-laguna.jpg"
                alt="National University Laguna crest"
                draggable={false}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Bottom title block */}
          {!isMini && (
            <div className="relative z-10 pb-[9%] pr-[10%] pl-[15%]">
              <div className="text-[clamp(11px,1.2vw,16px)] leading-tight font-bold tracking-tight text-white">
                {name}
              </div>
              <div className="mt-0.5 font-mono-code text-[8.5px] font-medium text-[#ffd100]">
                B.S. Computer Science
              </div>
            </div>
          )}
        </div>
      ) : slug === "cgi-philippines" ? (
        <div
          className="relative flex h-full w-full flex-col justify-between bg-white text-[#1e222b]"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          {/* CGI Crimson left editorial bar */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 z-10 w-[7%] bg-[#e11937]"
          />

          {/* Top catalog mark */}
          {!isMini && (
            <div className="relative z-10 flex items-center justify-between pt-[8%] pr-[8%] pl-[13%]">
              <span className="font-mono-code text-[9px] font-semibold tracking-[0.16em] text-[#e11937] uppercase">
                {catalogNo}
              </span>
              <span className="font-mono-code text-[8.5px] tracking-[0.12em] text-[#6b7280] uppercase">
                2025–2026
              </span>
            </div>
          )}

          {/* Centered CGI wordmark seamlessly on pure white */}
          <div
            className={`relative z-10 flex flex-1 items-center justify-center ${
              isMini ? "pl-[10%] pr-[6%]" : "pl-[13%] pr-[8%]"
            }`}
          >
            <img
              src="/records/cgi.jpg"
              alt="CGI Philippines logo"
              draggable={false}
              className="max-h-[62%] w-[78%] object-contain"
            />
          </div>

          {/* Crimson architectural bottom band */}
          <div
            className={`relative z-10 flex items-center justify-between bg-[#e11937] text-white ${
              isMini ? "h-[16%] pl-[10%]" : "py-[6%] pr-[8%] pl-[13%]"
            }`}
          >
            {!isMini && (
              <>
                <span className="text-[clamp(10px,1.1vw,14px)] font-bold tracking-tight">
                  {name}
                </span>
                <span className="font-mono-code text-[8.5px] tracking-wide text-white/90">
                  AI/ML Intern
                </span>
              </>
            )}
          </div>
        </div>
      ) : slug === "msc-nu-laguna" ? (
        <div
          className="relative flex h-full w-full flex-col justify-between bg-white text-[#1b2230]"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          {/* 4-color segmented Microsoft Student Community top ribbon */}
          <div aria-hidden="true" className="grid h-[4.5%] w-full grid-cols-4">
            <div className="bg-[#f25022]" />
            <div className="bg-[#7fba00]" />
            <div className="bg-[#00a4ef]" />
            <div className="bg-[#ffb900]" />
          </div>

          {!isMini && (
            <div className="flex items-center justify-between px-[9%] pt-[5%]">
              <span className="font-mono-code text-[9px] font-semibold tracking-[0.16em] text-[#0067b8] uppercase">
                {catalogNo}
              </span>
              <span className="font-mono-code text-[8.5px] tracking-[0.12em] text-[#5c6476] uppercase">
                2025–2026
              </span>
            </div>
          )}

          {/* Centered Microsoft Student Community NU Laguna lockup */}
          <div className="flex flex-1 items-center justify-center px-[8%]">
            <img
              src="/records/msc-nu-laguna.png"
              alt="Microsoft Student Community NU Laguna logo"
              draggable={false}
              className="max-h-[68%] w-full object-contain"
            />
          </div>

          {/* Azure footer band with gold accent line */}
          <div
            className={`border-t-2 border-[#ffb900] bg-[#0067b8] text-white ${
              isMini ? "h-[15%]" : "flex items-center justify-between px-[9%] py-[5.5%]"
            }`}
          >
            {!isMini && (
              <>
                <span className="truncate text-[clamp(10px,1.05vw,13.5px)] font-bold tracking-tight">
                  {name}
                </span>
                <span className="shrink-0 font-mono-code text-[8.5px] font-medium text-[#ffd666]">
                  AI/ML Lead
                </span>
              </>
            )}
          </div>
        </div>
      ) : slug === "helpdesk-agent" ? (
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full"
          role="img"
          aria-label={`${name} record sleeve`}
        >
          <rect width="320" height="320" fill="var(--fr-surface)" />
          <rect
            x="0"
            y="0"
            width="16"
            height="320"
            fill="var(--record-helpdesk)"
          />
          <g stroke="var(--fr-border)" strokeWidth="1">
            <line x1="40" y1="68" x2="292" y2="68" />
            <line x1="40" y1="248" x2="292" y2="248" />
          </g>

          <g fill="none" stroke="var(--fr-muted)" strokeWidth="2" opacity="0.55">
            <path d="M 64 158 C 92 158, 96 116, 134 116" />
            <path d="M 64 158 C 92 158, 96 200, 134 200" />
            <path d="M 152 116 C 180 116, 184 158, 212 158" />
            <path d="M 152 200 C 180 200, 184 158, 212 158" />
            <line
              x1="226"
              y1="158"
              x2="276"
              y2="158"
              stroke="var(--record-helpdesk)"
              strokeWidth="2.5"
            />
          </g>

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
          <rect
            x="304"
            y="0"
            width="16"
            height="320"
            fill="var(--record-docextract)"
          />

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
        </svg>
      )}

      {/* Subtle LP cardboard edge bevel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 ring-1 ring-inset ring-black/12"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 34%, rgba(0,0,0,0.08) 100%)",
        }}
      />
    </div>
  );
}
