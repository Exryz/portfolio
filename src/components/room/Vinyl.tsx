import { BlueMoonWeed } from "./BlueMoonWeed";

interface VinylProps {
  slug: string;
  catalogNo: string;
  labelColor: string;
  labelRingColor: string;
  showMotif?: boolean;
  isSpinning: boolean;
}

export function Vinyl({
  slug,
  catalogNo,
  labelColor,
  labelRingColor,
  showMotif = true,
  isSpinning,
}: VinylProps) {
  return (
    <div
      className="vinyl-disc-spin relative h-full w-full rounded-full shadow-[0_18px_36px_-8px_rgba(12,16,24,0.48)]"
      style={{
        animationPlayState: isSpinning ? "running" : "paused",
        background:
          "radial-gradient(circle at center, #14161c 0%, #0d0e12 52%, #191c24 70%, #0b0c10 100%)",
      }}
    >
      {/* Dual opposite specular light sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 32deg, rgba(255,255,255,0.16) 0deg, transparent 38deg, transparent 176deg, rgba(255,255,255,0.14) 198deg, transparent 236deg, transparent 360deg)",
        }}
      />
      {/* Concentric microgrooves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3%] rounded-full opacity-55"
        style={{
          background:
            "repeating-radial-gradient(circle at center, transparent 0px, transparent 2px, rgba(255,255,255,0.065) 2.5px, transparent 3.5px)",
        }}
      />
      {/* Deadwax ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[26%] rounded-full ring-1 ring-white/10"
      />

      {/* Pressed center label with brand trim ring */}
      <div
        className="absolute inset-[33%] flex flex-col items-center justify-between rounded-full p-[7%] text-center shadow-inner ring-2"
        style={{
          backgroundColor: labelColor,
          boxShadow: `inset 0 0 0 2px ${labelRingColor}`,
        }}
      >
        <div className="flex items-center gap-1">
          {showMotif ? (
            <BlueMoonWeed className="h-3 w-3" idPrefix={`vinyl-${slug}`} />
          ) : (
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: labelRingColor }}
            />
          )}
          <span className="font-mono-code text-[5.5px] font-semibold tracking-[0.14em] text-white/95 uppercase">
            {catalogNo}
          </span>
        </div>
        <span className="max-w-full truncate text-[5.5px] font-bold tracking-tight text-white uppercase">
          {slug}
        </span>
        <span
          className="font-mono-code text-[5px] font-semibold"
          style={{ color: labelRingColor }}
        >
          33⅓ RPM
        </span>
        {/* Spindle hole */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--fr-bg)] ring-1 ring-black/45" />
      </div>
    </div>
  );
}
