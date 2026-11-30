"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CaseStudy } from "@/data/case-studies";

interface ArchitectureExplorerProps {
  study: CaseStudy;
}

export function ArchitectureExplorer({ study }: ArchitectureExplorerProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const stageCount = study.stages.length;
  const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(stageCount - 1, 0));
  const activeStage = study.stages[safeIndex] ?? study.stages[0];

  if (!activeStage) {
    return null;
  }

  const panelClass = study.panelTheme === "sky" ? "panel--sky" : "panel--sand";
  const accentTextClass = study.accentColor === "sky" ? "text-[#7ab8d6]" : "text-[#c9a66b]";
  const activeBorderClass =
    study.accentColor === "sky"
      ? "border-[#7ab8d6]/70 bg-[#7ab8d6]/12 text-[#f3f1ea]"
      : "border-[#c9a66b]/70 bg-[#c9a66b]/15 text-[#f3f1ea]";
  const activeDotClass = study.accentColor === "sky" ? "bg-[#7ab8d6]" : "bg-[#c9a66b]";

  function handlePrev() {
    setActiveIndex((prev) => (prev <= 0 ? stageCount - 1 : prev - 1));
  }

  function handleNext() {
    setActiveIndex((prev) => (prev >= stageCount - 1 ? 0 : prev + 1));
  }

  return (
    <div
      className={`${panelClass} relative overflow-hidden rounded-[18px] border border-white/15 p-4 sm:p-6 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.8)]`}
    >
      <div className="relative z-10 ui-panel">
        <div className="ui-head flex-wrap justify-between gap-2 h-auto min-h-[42px] py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="ui-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="font-mono-code text-xs text-[#f3f1ea] truncate">
              architecture // {study.slug}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="ui-chip ui-chip--gold tabular-nums">
              Stage {activeStage.stepNumber} / {String(stageCount).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous pipeline stage"
                className="btn-press inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#14161c] text-[#f3f1ea] hover:border-white/30"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next pipeline stage"
                className="btn-press inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#14161c] text-[#f3f1ea] hover:border-white/30"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 5-Stage Interactive Pipeline Stepper */}
        <div
          className="grid grid-cols-1 sm:grid-cols-5 gap-2 p-4 sm:p-5 border-b border-white/[0.08]"
          role="group"
          aria-label="Pipeline stages"
        >
          {study.stages.map((stage, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={stage.stepNumber}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                className={`btn-press min-w-0 text-left rounded-lg border px-3 py-2.5 transition-colors ${
                  isActive
                    ? activeBorderClass
                    : "border-white/10 bg-[#111318] text-[#9498a1] hover:text-[#f3f1ea] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] tabular-nums opacity-80">
                    {stage.stepNumber}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? activeDotClass : "bg-white/15"
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1 font-mono-code text-xs font-medium truncate">
                  {stage.shortLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Synchronized Stage Inspector */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-2.5">
            <h3 className="text-base sm:text-lg font-medium text-[#f3f1ea] tracking-tight">
              <span className={`font-mono-code mr-2 tabular-nums ${accentTextClass}`}>
                {activeStage.stepNumber}
              </span>
              {activeStage.title}
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {activeStage.modules.map((modPath) => (
                <code
                  key={modPath}
                  className={`rounded-md border border-white/10 bg-[#111318] px-2.5 py-1 font-mono-code text-xs ${accentTextClass}`}
                >
                  {modPath}
                </code>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-white/10 bg-[#111318] p-3.5 space-y-1">
              <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#9498a1]">
                Input Contract
              </div>
              <p className="text-[13px] leading-relaxed text-[#f3f1ea]/90">
                {activeStage.inputContract}
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-white/10 bg-[#111318] p-3.5 space-y-1">
              <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#9498a1]">
                Output Contract
              </div>
              <p className="text-[13px] leading-relaxed text-[#f3f1ea]/90">
                {activeStage.outputContract}
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-white/10 bg-[#111318] p-3.5 space-y-1">
              <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#7ab8d6]">
                Core Mechanism
              </div>
              <p className="text-[13px] leading-relaxed text-[#f3f1ea]/90">
                {activeStage.mechanism}
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-white/10 bg-[#111318] p-3.5 space-y-1">
              <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#5fb894]">
                Failure / Safety Guard
              </div>
              <p className="text-[13px] leading-relaxed text-[#f3f1ea]/90">
                {activeStage.safetyGuard}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
