"use client";

import { useEffect, useRef, useState } from "react";
import type { RoomTheme } from "./TopBar";

interface RoomBackdropProps {
  theme: RoomTheme;
  reducedMotion: boolean;
}

const ROOM_THEMES: readonly RoomTheme[] = ["day", "night"];

function safePlay(video: HTMLVideoElement | null) {
  if (!video || typeof video.play !== "function") return;
  try {
    const result = video.play();
    if (result && typeof result.catch === "function") {
      result.catch(() => {});
    }
  } catch {
    // Ignore autoplay restrictions or unimplemented media APIs in test environments
  }
}

function safePause(video: HTMLVideoElement | null) {
  if (!video || typeof video.pause !== "function") return;
  try {
    video.pause();
  } catch {
    // Ignore unimplemented media APIs in test environments
  }
}

export function RoomBackdrop({ theme, reducedMotion }: RoomBackdropProps) {
  const dayRef = useRef<HTMLVideoElement | null>(null);
  const nightRef = useRef<HTMLVideoElement | null>(null);
  const [loadedThemes, setLoadedThemes] = useState<Record<RoomTheme, boolean>>({
    day: true,
    night: false,
  });

  useEffect(() => {
    setLoadedThemes((prev) => (prev[theme] ? prev : { ...prev, [theme]: true }));
  }, [theme]);

  useEffect(() => {
    const dayVideo = dayRef.current;
    const nightVideo = nightRef.current;

    if (reducedMotion) {
      safePause(dayVideo);
      safePause(nightVideo);
      return;
    }

    const activeVideo = theme === "day" ? dayVideo : nightVideo;
    const inactiveVideo = theme === "day" ? nightVideo : dayVideo;

    safePause(inactiveVideo);
    if (loadedThemes[theme] && typeof document !== "undefined" && !document.hidden) {
      safePlay(activeVideo);
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        safePause(activeVideo);
      } else if (loadedThemes[theme]) {
        safePlay(activeVideo);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [theme, reducedMotion, loadedThemes]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
    >
      {ROOM_THEMES.map((mode) => {
        const isActive = theme === mode;
        const isArmed = loadedThemes[mode];
        const videoRef = mode === "day" ? dayRef : nightRef;
        const posterSrc = `/room/room-${mode}.jpg`;

        return (
          <div
            key={mode}
            className={`absolute inset-0 transition-opacity duration-500 ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          >
            {reducedMotion ? (
              <img
                src={posterSrc}
                alt=""
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <video
                key={`${mode}-${isArmed ? "armed" : "idle"}`}
                ref={videoRef}
                muted
                loop
                playsInline
                disablePictureInPicture
                autoPlay={isActive && isArmed}
                preload={isArmed ? "auto" : "none"}
                poster={posterSrc}
                aria-hidden="true"
                tabIndex={-1}
                className="h-full w-full object-cover object-center"
              >
                {isArmed && (
                  <>
                    <source src={`/room/room-${mode}.webm`} type="video/webm" />
                    <source src={`/room/room-${mode}.mp4`} type="video/mp4" />
                  </>
                )}
              </video>
            )}
          </div>
        );
      })}

      {/* Subtle perimeter vignette to keep floating room chrome grounded */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(10,14,22,0.22)_100%)]" />
    </div>
  );
}
