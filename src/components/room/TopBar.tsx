"use client";

import { useEffect, useState } from "react";
import { Disc3, Github, Moon, Sun } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

export type RoomTheme = "day" | "night";

interface TopBarProps {
  theme: RoomTheme;
  onToggleTheme: () => void;
  activeSection: "wall" | "shelf";
  onScrollToSection: (section: "wall" | "shelf") => void;
}

export function TopBar({
  theme,
  onToggleTheme,
  activeSection,
  onScrollToSection,
}: TopBarProps) {
  const [manilaTime, setManilaTime] = useState<string | null>(null);

  useEffect(() => {
    const formatTime = () => {
      try {
        return new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
      } catch {
        return "--:--";
      }
    };

    setManilaTime(formatTime());
    const id = window.setInterval(() => setManilaTime(formatTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="pointer-events-none relative z-30 flex items-center justify-between gap-3 px-[clamp(16px,3.2vw,42px)] pt-[clamp(12px,2vh,22px)] md:absolute md:inset-x-0 md:top-0">
      {/* Left: Owner avatar, handle, and GitHub link */}
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] py-1 pr-3 pl-1 backdrop-blur-md">
        <a
          href="#top"
          title="Exeryze — listening room"
          className="flex items-center gap-2 focus:outline-none"
        >
          <img
            src="/brand/logo.png"
            alt="Exeryze profile mark"
            width={28}
            height={28}
            className="h-7 w-7 rounded-full border border-[var(--room-chrome-border)] bg-white object-cover"
          />
          <span className="font-display text-[15px] font-medium tracking-tight text-[var(--wall-ink)]">
            {PROFILE.handle}
          </span>
        </a>

        <span
          aria-hidden="true"
          className="h-3.5 w-px bg-[var(--room-chrome-border)]"
        />

        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub profile"
          className="btn-press inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--wall-muted)] hover:text-[var(--wall-ink)]"
        >
          <Github className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Exryz</span>
        </a>
      </div>

      {/* Center: Wall | Shelf section toggle */}
      <nav
        aria-label="Portfolio view"
        className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] p-1 backdrop-blur-md"
      >
        {(["wall", "shelf"] as const).map((section) => {
          const isActive = activeSection === section;
          return (
            <button
              key={section}
              type="button"
              onClick={() => onScrollToSection(section)}
              className={`btn-press relative cursor-pointer rounded-lg px-3 py-1 text-[12px] font-semibold capitalize transition-colors ${
                isActive
                  ? "bg-[var(--wall-ink)] text-[var(--fr-bg)] shadow-xs"
                  : "text-[var(--wall-muted)] hover:text-[var(--wall-ink)]"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {section === "wall" && (
                  <Disc3 className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{section === "wall" ? "Wall" : "Shelf"}</span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* Right: Client-rendered Manila local time + Day/Night theme toggle */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] py-1 pr-1 pl-1 backdrop-blur-md sm:pl-3.5">
        <div className="hidden flex-col items-end leading-tight text-right sm:flex">
          <span
            className="font-mono-code text-[12px] font-semibold text-[var(--wall-ink)] tabular-nums"
            suppressHydrationWarning
          >
            {manilaTime ?? "\u00A0"}
          </span>
          <span className="text-[10px] font-medium text-[var(--wall-muted)]">
            Manila
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === "day"
              ? "Switch to Night of Shooting Stars theme"
              : "Switch to Silver Morning theme"
          }
          title={
            theme === "day"
              ? "Night of Shooting Stars"
              : "Silver Morning"
          }
          className="btn-press flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-full border border-[var(--room-chrome-border)] bg-[var(--fr-surface)] text-[var(--wall-ink)] hover:border-[var(--fr-accent)]"
        >
          {theme === "day" ? (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-[var(--fr-gold)]" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
