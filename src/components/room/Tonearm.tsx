"use client";

import { motion } from "motion/react";

interface TonearmProps {
  isDropped: boolean;
  trackOffset?: number;
  onToggle?: () => void;
}

/**
 * Wall-mounted brushed hi-fi tonearm.
 * Interactive when onToggle is provided; parked at -4deg clear of vinyl lip and swept at 29-38deg.
 */
export function Tonearm({ isDropped, trackOffset = 0, onToggle }: TonearmProps) {
  const angle = isDropped ? 29 + Math.min(9, Math.max(0, trackOffset)) : -4;
  const inner = (
    <div className="relative aspect-[120/200] w-full">
        {/* Fixed brushed aluminum wall pivot hub */}
        <svg
          viewBox="0 0 120 200"
          className="absolute inset-0 h-full w-full drop-shadow-[0_10px_16px_rgba(12,16,24,0.28)]"
        >
          <defs>
            <radialGradient id="roomTonearmBase" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f6f7fb" />
              <stop offset="60%" stopColor="#c3c8d2" />
              <stop offset="100%" stopColor="#7c8498" />
            </radialGradient>
          </defs>
          <circle
            cx="80"
            cy="26"
            r="18"
            fill="url(#roomTonearmBase)"
            stroke="#5b6273"
            strokeWidth="1.2"
          />
          <circle cx="80" cy="26" r="10" fill="#222735" />
          <circle
            cx="83"
            cy="92"
            r="3.8"
            fill="#9fa6b5"
            stroke="#4c5363"
            strokeWidth="1"
          />
        </svg>

        {/* Rotating S-arm + counterweight + headshell */}
        <motion.div
          animate={{ rotate: angle }}
          transition={{ type: "spring", duration: 0.48, bounce: 0 }}
          style={{ transformOrigin: "66.67% 13%" }}
          className="absolute inset-0"
        >
          <svg
            viewBox="0 0 120 200"
            className="h-full w-full overflow-visible drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
          >
            <rect
              x="74"
              y="1"
              width="12"
              height="14"
              rx="2.5"
              fill="#2a2f3d"
              stroke="#7c8498"
              strokeWidth="0.9"
            />
            <circle cx="80" cy="26" r="5.5" fill="#dfe3eb" />
            <path
              d="M 80 32 L 80 100 C 80 120, 76 134, 72 146"
              fill="none"
              stroke="#e3e7f0"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 80 32 L 80 100 C 80 120, 76 134, 72 146"
              fill="none"
              stroke="#454c5e"
              strokeWidth="1.1"
              strokeLinecap="round"
              opacity="0.45"
            />
            <g transform="translate(72, 146) rotate(20)">
              <rect
                x="-5.2"
                y="0"
                width="10.4"
                height="21"
                rx="2"
                fill="#1d212c"
                stroke="#596176"
                strokeWidth="0.8"
              />
              <path
                d="M 5.2 6 L 12 3.5"
                stroke="#c3c8d2"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <rect
                x="-2.8"
                y="19"
                width="5.6"
                height="4.5"
                rx="1"
                fill={isDropped ? "#bf9b58" : "#7c8498"}
              />
            </g>
          </svg>
        </motion.div>
      </div>
  );

  if (onToggle) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={isDropped ? "Lift tonearm needle" : "Drop tonearm needle"}
        title={isDropped ? "Lift needle" : "Drop needle"}
        className="pointer-events-auto absolute top-[9%] left-[124%] z-20 hidden w-[42%] cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--room-focus)] md:block"
      >
        {inner}
      </button>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[9%] left-[124%] z-20 hidden w-[42%] md:block"
    >
      {inner}
    </div>
  );
}
