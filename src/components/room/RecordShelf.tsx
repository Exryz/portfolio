"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SHELF_SLOTS, type ProjectRecord } from "@/data/records";
import type { CaseStudySlug } from "@/data/case-studies";

interface RecordShelfProps {
  records: readonly ProjectRecord[];
  mountedSlug: CaseStudySlug;
  onSelectRecord: (slug: CaseStudySlug) => void;
}

export function RecordShelf({
  records,
  mountedSlug,
  onSelectRecord,
}: RecordShelfProps) {
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const hoveredIndex =
    hoveredSlotId !== null
      ? SHELF_SLOTS.findIndex((slot) => slot.id === hoveredSlotId)
      : -1;

  const hoveredSlot = hoveredIndex >= 0 ? SHELF_SLOTS[hoveredIndex] : null;
  const hoveredRecord =
    hoveredSlot?.kind === "project" &&
    hoveredSlot.slug &&
    hoveredSlot.slug !== mountedSlug
      ? records.find((r) => r.slug === hoveredSlot.slug) ?? null
      : null;

  const projectSlugs = records.map((r) => r.slug);

  function handleSpineKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    currentSlug: CaseStudySlug,
  ) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();

    const idx = projectSlugs.indexOf(currentSlug);
    if (idx < 0 || projectSlugs.length === 0) return;

    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (idx + delta + projectSlugs.length) % projectSlugs.length;
    const nextSlug = projectSlugs[nextIdx];
    if (!nextSlug) return;

    onSelectRecord(nextSlug);
    buttonRefs.current[nextSlug]?.focus();
  }

  return (
    <section
      aria-label="Record shelf"
      className="pointer-events-none relative z-20 mt-auto flex w-full flex-col items-center px-3 pb-4 md:absolute md:inset-x-0 md:bottom-[clamp(38px,7.5vh,76px)] md:px-4 md:pb-0"
    >
      <div className="pointer-events-auto relative flex max-w-full flex-col items-center">
        {/* Hover tooltip above lifted project spine (desktop only) */}
        <div className="pointer-events-none relative z-40 hidden h-10 w-full md:block">
          <AnimatePresence>
            {hoveredRecord && (
              <motion.div
                key={hoveredRecord.slug}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--room-chrome-border)] bg-[var(--wall-ink)] px-3.5 py-1 whitespace-nowrap text-[var(--fr-bg)] shadow-lg"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: hoveredRecord.accentCss }}
                />
                <span className="text-[11px] font-semibold tracking-tight">
                  {hoveredRecord.project.name}
                </span>
                <span className="font-mono-code text-[10px] opacity-70">
                  {hoveredRecord.catalogNo}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Spines row: horizontal scroll-snap on mobile, centered shelf on md+ */}
        <div
          onPointerLeave={() => setHoveredSlotId(null)}
          className="relative z-10 flex max-w-full snap-x snap-mandatory items-end gap-[3px] overflow-x-auto overflow-y-hidden px-4 pt-7 pb-0 md:justify-center md:overflow-visible md:px-7 md:pt-0"
        >
          {SHELF_SLOTS.map((slot, index) => {
            const isHovered = hoveredIndex === index;
            const isNeighbor =
              hoveredIndex >= 0 && Math.abs(hoveredIndex - index) === 1;

            const neighborTilt = isNeighbor
              ? index < hoveredIndex
                ? -1.4
                : 1.4
              : 0;

            if (slot.kind === "blank") {
              const blankHeight = 104 + slot.heightOffsetPx;
              const toneVar =
                slot.blankTone === 1
                  ? "var(--test-pressing-1)"
                  : slot.blankTone === 2
                    ? "var(--test-pressing-2)"
                    : "var(--test-pressing-3)";

              return (
                <motion.div
                  key={slot.id}
                  aria-hidden="true"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") {
                      setHoveredSlotId(slot.id);
                    }
                  }}
                  animate={{
                    y: isHovered ? -14 : isNeighbor ? -4 : 0,
                    rotate: isHovered ? 0 : neighborTilt,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 430,
                    damping: 28,
                  }}
                  style={{
                    width: `${slot.widthPx}px`,
                    height: `${blankHeight}px`,
                    backgroundColor: toneVar,
                    borderColor: "var(--test-pressing-border)",
                    boxShadow:
                      "inset 2px 0 0 rgba(255,255,255,0.2), inset -2px 0 3px rgba(0,0,0,0.12)",
                  }}
                  className="relative shrink-0 snap-center rounded-t-[2px] border-x border-t"
                />
              );
            }

            const record = records.find((r) => r.slug === slot.slug);
            if (!record) return null;

            const isMounted = record.slug === mountedSlug;
            const spineHeight = 108 + slot.heightOffsetPx;
            const liftY = isMounted ? 3 : isHovered ? -26 : isNeighbor ? -6 : 0;

            return (
              <motion.button
                key={slot.id}
                ref={(el) => {
                  buttonRefs.current[record.slug] = el;
                }}
                type="button"
                onClick={() => {
                  setHoveredSlotId(null);
                  onSelectRecord(record.slug);
                }}
                onKeyDown={(e) => handleSpineKeyDown(e, record.slug)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch" && !isMounted) {
                    setHoveredSlotId(slot.id);
                  }
                }}
                aria-pressed={isMounted}
                aria-label={`${record.project.name} (${record.catalogNo})`}
                animate={{
                  y: liftY,
                  rotate: isMounted || isHovered ? 0 : neighborTilt,
                  scale: isHovered && !isMounted ? 1.03 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 430,
                  damping: 28,
                }}
                style={{
                  width: `${slot.widthPx}px`,
                  height: `${spineHeight}px`,
                  backgroundColor: record.spineBg,
                  color: record.spineInk,
                  zIndex: isHovered ? 30 : isNeighbor ? 20 : 10,
                  boxShadow:
                    isHovered && !isMounted
                      ? "0 14px 24px -6px rgba(18,14,10,0.34), inset 2px 0 0 rgba(255,255,255,0.28), inset -2px 0 3px rgba(0,0,0,0.24)"
                      : "inset 2px 0 0 rgba(255,255,255,0.22), inset -2px 0 3px rgba(0,0,0,0.22)",
                }}
                className={`relative flex shrink-0 snap-center cursor-pointer flex-col items-center justify-between rounded-t-[2px] py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--room-focus)] ${
                  isMounted ? "opacity-35" : "opacity-100"
                }`}
              >
                <span className="h-[3px] w-[5px] rounded-full bg-current opacity-35" />
                <span className="spine-text-vertical max-h-[76px] overflow-hidden text-[7.5px] font-bold tracking-[0.07em] uppercase">
                  {record.project.name}
                </span>
                <span className="h-[4px] w-[55%] rounded-[1px] bg-current opacity-30" />

                {isMounted && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white shadow-xs md:-bottom-2.5 md:bg-[var(--fr-accent)]"
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Architectural floating ledge */}
        <div
          aria-hidden="true"
          className="relative z-0 h-[16px] w-full min-w-[270px] rounded-[2px] border-t"
          style={{
            borderColor: "var(--shelf-top)",
            background:
              "linear-gradient(180deg, var(--shelf-top) 0%, var(--shelf-front) 72%, var(--shelf-edge) 100%)",
            boxShadow: "var(--shelf-shadow)",
          }}
        />
      </div>
    </section>
  );
}
