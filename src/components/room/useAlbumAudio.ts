"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { getListeningAlbum, type ListeningAlbum, type MusicTrack } from "@/data/listening";
import type { RecordSlug } from "@/data/records";

interface YtPlayerInstance {
  loadPlaylist: (opts: {
    listType: "playlist";
    list: string;
    index?: number;
    startSeconds?: number;
  }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  playVideoAt: (index: number) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlaylist: () => string[] | undefined;
  getPlaylistIndex: () => number;
  destroy: () => void;
}

interface YtNamespace {
  Player: new (
    elementId: string,
    options: {
      width: string;
      height: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YtPlayerInstance }) => void;
        onStateChange?: (event: { target: YtPlayerInstance; data: number }) => void;
        onError?: (event: { target: YtPlayerInstance; data: number }) => void;
      };
    },
  ) => YtPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface MusicApiTrack {
  index: number;
  previewUrl: string | null;
}

interface MusicApiResponse {
  tracks?: MusicApiTrack[];
}

interface UseAlbumAudioOptions {
  recordSlug: RecordSlug;
  onPlayStateChange?: (playing: boolean) => void;
}

const YT_ENDED = 0;
const YT_PLAYING = 1;
const YT_PAUSED = 2;

let sharedYtPromise: Promise<YtNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YtNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube API unavailable on server"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (sharedYtPromise) {
    return sharedYtPromise;
  }

  sharedYtPromise = new Promise<YtNamespace>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      sharedYtPromise = null;
      reject(new Error("Timed out loading YouTube IFrame API"));
    }, 4500);

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (typeof prevReady === "function") prevReady();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        sharedYtPromise = null;
        reject(new Error("YouTube namespace missing after load"));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        sharedYtPromise = null;
        reject(new Error("Failed to load YouTube IFrame script"));
      };
      document.head.appendChild(script);
    }
  });

  return sharedYtPromise;
}

function toYoutubeIndex(slug: RecordSlug, uiIndex: number, playlistLength: number): number {
  if (slug === "helpdesk-agent" && playlistLength === 11) {
    return uiIndex >= 8 ? uiIndex + 1 : uiIndex;
  }
  return uiIndex;
}

function fromYoutubeIndex(
  slug: RecordSlug,
  ytIndex: number,
  playlistLength: number,
  maxTracks: number,
): number {
  if (ytIndex < 0 || maxTracks <= 0) return 0;
  if (slug === "helpdesk-agent" && playlistLength === 11) {
    if (ytIndex === 8) return 8;
    const mapped = ytIndex > 8 ? ytIndex - 1 : ytIndex;
    return Math.max(0, Math.min(maxTracks - 1, mapped));
  }
  return Math.max(0, Math.min(maxTracks - 1, ytIndex));
}

function safeAudioPlay(el: HTMLAudioElement | null) {
  if (!el || typeof el.play !== "function") return;
  try {
    const p = el.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  } catch {
    // Ignore autoplay or jsdom not-implemented errors
  }
}

function safeAudioPause(el: HTMLAudioElement | null) {
  if (!el || typeof el.pause !== "function") return;
  try {
    el.pause();
  } catch {
    // Ignore jsdom errors
  }
}

export function useAlbumAudio({ recordSlug, onPlayStateChange }: UseAlbumAudioOptions) {
  const reactId = useId();
  const ytMountId = `yt-album-player-${reactId.replace(/:/g, "")}`;
  const album: ListeningAlbum = getListeningAlbum(recordSlug);

  const [songIndex, setSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(album.tracks[0]?.durationSec ?? 0);
  const [hasActivated, setHasActivated] = useState(false);

  const slugRef = useRef<RecordSlug>(recordSlug);
  const songIndexRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const hasActivatedRef = useRef(false);
  const onPlayStateChangeRef = useRef(onPlayStateChange);
  onPlayStateChangeRef.current = onPlayStateChange;

  const engineModeRef = useRef<"youtube" | "audio">("youtube");
  const failedYtSlugsRef = useRef<Set<RecordSlug>>(new Set());
  const ytAttemptBySlugRef = useRef<Map<RecordSlug, number>>(new Map());
  const loadedYtSlugRef = useRef<string | null>(null);
  const ytPlayerRef = useRef<YtPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const ytPollRef = useRef<number | null>(null);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewCacheRef = useRef<Map<RecordSlug, (string | null)[]>>(new Map());
  const pendingTrackRef = useRef<{ slug: RecordSlug; index: number; autoplay: boolean }>({
    slug: recordSlug,
    index: 0,
    autoplay: false,
  });

  const currentSong: MusicTrack = album.tracks[songIndex] ?? album.tracks[0]!;

  const updatePlayingState = useCallback((nextPlaying: boolean) => {
    isPlayingRef.current = nextPlaying;
    setIsPlaying(nextPlaying);
    onPlayStateChangeRef.current?.(nextPlaying);
  }, []);

  const fetchPreviewUrls = useCallback(async (slug: RecordSlug): Promise<(string | null)[]> => {
    const cached = previewCacheRef.current.get(slug);
    if (cached) return cached;
    try {
      const res = await fetch(`/api/music?slug=${encodeURIComponent(slug)}`);
      if (!res.ok) return [];
      const data = (await res.json()) as MusicApiResponse;
      const urls = (data.tracks ?? []).map((t) => t.previewUrl ?? null);
      previewCacheRef.current.set(slug, urls);
      return urls;
    } catch {
      return [];
    }
  }, []);

  const stopYtPolling = useCallback(() => {
    if (ytPollRef.current !== null && typeof window !== "undefined") {
      window.clearInterval(ytPollRef.current);
      ytPollRef.current = null;
    }
  }, []);

  const playTrackViaHtmlAudioRef = useRef<
    (slug: RecordSlug, index: number, autoplay: boolean) => Promise<void>
  >(async () => {});

  const ensureHtmlAudio = useCallback(() => {
    if (htmlAudioRef.current || typeof Audio === "undefined") {
      return htmlAudioRef.current;
    }
    const el = new Audio();
    el.preload = "auto";
    el.muted = isMutedRef.current;

    el.addEventListener("timeupdate", () => {
      setCurrentTime(Number.isFinite(el.currentTime) ? el.currentTime : 0);
    });
    el.addEventListener("loadedmetadata", () => {
      const targetAlbum = getListeningAlbum(slugRef.current);
      const fallbackDur = targetAlbum.tracks[songIndexRef.current]?.durationSec ?? 0;
      setDuration(Number.isFinite(el.duration) && el.duration > 0 ? el.duration : fallbackDur);
    });
    el.addEventListener("ended", () => {
      const targetAlbum = getListeningAlbum(slugRef.current);
      const nextIdx = (songIndexRef.current + 1) % targetAlbum.tracks.length;
      songIndexRef.current = nextIdx;
      setSongIndex(nextIdx);
      setCurrentTime(0);
      setDuration(targetAlbum.tracks[nextIdx]?.durationSec ?? 0);
      if (isPlayingRef.current) {
        void playTrackViaHtmlAudioRef.current(slugRef.current, nextIdx, true);
      }
    });
    el.addEventListener("error", () => {
      if (!isPlayingRef.current) return;
      const targetAlbum = getListeningAlbum(slugRef.current);
      const nextIdx = (songIndexRef.current + 1) % targetAlbum.tracks.length;
      if (nextIdx !== songIndexRef.current && nextIdx > 0) {
        songIndexRef.current = nextIdx;
        setSongIndex(nextIdx);
        void playTrackViaHtmlAudioRef.current(slugRef.current, nextIdx, true);
      }
    });

    htmlAudioRef.current = el;
    return el;
  }, []);

  const playTrackViaHtmlAudio = useCallback(
    async (slug: RecordSlug, index: number, autoplay: boolean) => {
      const urls = await fetchPreviewUrls(slug);
      if (slugRef.current !== slug) return;

      const el = ensureHtmlAudio();
      if (!el) return;

      const targetAlbum = getListeningAlbum(slug);
      const safeIndex = Math.max(0, Math.min(targetAlbum.tracks.length - 1, index));
      let url = urls[safeIndex] ?? null;
      if (!url) {
        url = urls.find((u): u is string => Boolean(u)) ?? null;
      }

      if (!url) {
        updatePlayingState(autoplay);
        return;
      }

      try {
        ytPlayerRef.current?.pauseVideo();
      } catch {
        // Ignore if YT player is not active
      }
      stopYtPolling();

      el.muted = isMutedRef.current;
      if (el.src !== url) {
        el.src = url;
      }
      el.currentTime = 0;

      if (autoplay) {
        updatePlayingState(true);
        safeAudioPlay(el);
      } else {
        safeAudioPause(el);
        updatePlayingState(false);
      }
    },
    [ensureHtmlAudio, fetchPreviewUrls, stopYtPolling, updatePlayingState],
  );
  playTrackViaHtmlAudioRef.current = playTrackViaHtmlAudio;

  const startYtPolling = useCallback(() => {
    if (typeof window === "undefined") return;
    stopYtPolling();
    ytPollRef.current = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player || engineModeRef.current !== "youtube") return;
      try {
        const ytIdx = player.getPlaylistIndex();
        const ytList = player.getPlaylist();
        const ytLen = Array.isArray(ytList) ? ytList.length : 0;
        const targetAlbum = getListeningAlbum(slugRef.current);
        if (typeof ytIdx === "number" && ytIdx >= 0) {
          const uiIdx = fromYoutubeIndex(
            slugRef.current,
            ytIdx,
            ytLen,
            targetAlbum.tracks.length,
          );
          if (uiIdx !== songIndexRef.current) {
            songIndexRef.current = uiIdx;
            setSongIndex(uiIdx);
            setDuration(targetAlbum.tracks[uiIdx]?.durationSec ?? 0);
          }
        }
        const cur = player.getCurrentTime();
        const dur = player.getDuration();
        if (Number.isFinite(cur) && cur >= 0) setCurrentTime(cur);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // Ignore transient YT player reads during playlist load
      }
    }, 500);
  }, [stopYtPolling]);

  const loadSongInYouTube = useCallback(
    (slug: RecordSlug, index: number, autoplay: boolean) => {
      const player = ytPlayerRef.current;
      if (!player || !ytReadyRef.current) {
        pendingTrackRef.current = { slug, index, autoplay };
        return;
      }
      const targetAlbum = getListeningAlbum(slug);
      const attempt = ytAttemptBySlugRef.current.get(slug) ?? 0;
      const playlistId =
        targetAlbum.youtubePlaylistIds[attempt] ?? targetAlbum.youtubePlaylistIds[0];
      if (!playlistId) {
        failedYtSlugsRef.current.add(slug);
        engineModeRef.current = "audio";
        void playTrackViaHtmlAudio(slug, index, autoplay);
        return;
      }

      const key = `${slug}:${playlistId}`;
      const ytList = player.getPlaylist();
      const ytLen = Array.isArray(ytList) ? ytList.length : 0;
      const ytIndex = toYoutubeIndex(slug, index, ytLen);

      if (loadedYtSlugRef.current === key && Array.isArray(ytList) && ytList.length > 0) {
        if (player.getPlaylistIndex() !== ytIndex) {
          player.playVideoAt(ytIndex);
        } else if (autoplay) {
          player.playVideo();
        } else {
          player.pauseVideo();
        }
      } else {
        loadedYtSlugRef.current = key;
        player.loadPlaylist({
          listType: "playlist",
          list: playlistId,
          index: ytIndex,
          startSeconds: 0,
        });
        if (!autoplay) {
          player.pauseVideo();
        }
      }

      if (isMutedRef.current) {
        player.mute();
      } else {
        player.unMute();
      }
      updatePlayingState(autoplay);
      if (autoplay) {
        startYtPolling();
      }
    },
    [playTrackViaHtmlAudio, startYtPolling, updatePlayingState],
  );

  const ensureYtPlayer = useCallback(
    async (slug: RecordSlug, index: number, autoplay: boolean) => {
      pendingTrackRef.current = { slug, index, autoplay };
      if (ytPlayerRef.current) {
        loadSongInYouTube(slug, index, autoplay);
        return;
      }

      try {
        const YT = await loadYouTubeIframeApi();
        if (ytPlayerRef.current) {
          loadSongInYouTube(
            pendingTrackRef.current.slug,
            pendingTrackRef.current.index,
            pendingTrackRef.current.autoplay,
          );
          return;
        }
        const mountEl = document.getElementById(ytMountId);
        if (!mountEl) {
          throw new Error("Missing YouTube mount element");
        }

        const player = new YT.Player(ytMountId, {
          width: "1",
          height: "1",
          playerVars: {
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            rel: 0,
          },
          events: {
            onReady: (ev) => {
              ytPlayerRef.current = ev.target;
              ytReadyRef.current = true;
              const pending = pendingTrackRef.current;
              if (failedYtSlugsRef.current.has(pending.slug)) {
                engineModeRef.current = "audio";
                void playTrackViaHtmlAudio(pending.slug, pending.index, pending.autoplay);
                return;
              }
              engineModeRef.current = "youtube";
              loadSongInYouTube(pending.slug, pending.index, pending.autoplay);
            },
            onStateChange: (ev) => {
              if (engineModeRef.current !== "youtube") return;
              if (ev.data === YT_PLAYING) {
                updatePlayingState(true);
                startYtPolling();
              } else if (ev.data === YT_PAUSED) {
                updatePlayingState(false);
                stopYtPolling();
              } else if (ev.data === YT_ENDED) {
                const targetAlbum = getListeningAlbum(slugRef.current);
                if (songIndexRef.current >= targetAlbum.tracks.length - 1) {
                  songIndexRef.current = 0;
                  setSongIndex(0);
                  setCurrentTime(0);
                  loadSongInYouTube(slugRef.current, 0, true);
                }
              }
            },
            onError: () => {
              const activeSlug = slugRef.current;
              const targetAlbum = getListeningAlbum(activeSlug);
              const attempt = ytAttemptBySlugRef.current.get(activeSlug) ?? 0;
              if (attempt + 1 < targetAlbum.youtubePlaylistIds.length) {
                ytAttemptBySlugRef.current.set(activeSlug, attempt + 1);
                loadedYtSlugRef.current = null;
                loadSongInYouTube(activeSlug, songIndexRef.current, isPlayingRef.current);
                return;
              }
              failedYtSlugsRef.current.add(activeSlug);
              engineModeRef.current = "audio";
              void playTrackViaHtmlAudio(
                activeSlug,
                songIndexRef.current,
                isPlayingRef.current,
              );
            },
          },
        });
        ytPlayerRef.current = player;
      } catch {
        engineModeRef.current = "audio";
        void playTrackViaHtmlAudio(
          pendingTrackRef.current.slug,
          pendingTrackRef.current.index,
          pendingTrackRef.current.autoplay,
        );
      }
    },
    [
      loadSongInYouTube,
      playTrackViaHtmlAudio,
      startYtPolling,
      stopYtPolling,
      updatePlayingState,
      ytMountId,
    ],
  );

  const playSongAt = useCallback(
    (index: number, forceAutoplay = true) => {
      const targetAlbum = getListeningAlbum(slugRef.current);
      const bounded = Math.max(0, Math.min(targetAlbum.tracks.length - 1, index));
      songIndexRef.current = bounded;
      setSongIndex(bounded);
      setCurrentTime(0);
      setDuration(targetAlbum.tracks[bounded]?.durationSec ?? 0);

      if (!hasActivatedRef.current) {
        hasActivatedRef.current = true;
        setHasActivated(true);
      }
      void fetchPreviewUrls(slugRef.current);

      if (failedYtSlugsRef.current.has(slugRef.current) || engineModeRef.current === "audio") {
        engineModeRef.current = "audio";
        void playTrackViaHtmlAudio(slugRef.current, bounded, forceAutoplay);
      } else {
        void ensureYtPlayer(slugRef.current, bounded, forceAutoplay);
      }
    },
    [ensureYtPlayer, fetchPreviewUrls, playTrackViaHtmlAudio],
  );

  const togglePlay = useCallback(() => {
    if (!hasActivatedRef.current) {
      playSongAt(songIndexRef.current, true);
      return;
    }

    if (isPlayingRef.current) {
      updatePlayingState(false);
      stopYtPolling();
      try {
        ytPlayerRef.current?.pauseVideo();
      } catch {
        // Ignore if YT player is idle
      }
      safeAudioPause(htmlAudioRef.current);
    } else {
      playSongAt(songIndexRef.current, true);
    }
  }, [playSongAt, stopYtPolling, updatePlayingState]);

  const setExternalPaused = useCallback(
    (paused: boolean) => {
      if (!hasActivatedRef.current) return;
      if (paused && isPlayingRef.current) {
        togglePlay();
      } else if (!paused && !isPlayingRef.current) {
        togglePlay();
      }
    },
    [togglePlay],
  );

  const nextSong = useCallback(() => {
    const targetAlbum = getListeningAlbum(slugRef.current);
    const nextIdx = (songIndexRef.current + 1) % targetAlbum.tracks.length;
    playSongAt(nextIdx, true);
  }, [playSongAt]);

  const prevSong = useCallback(() => {
    const targetAlbum = getListeningAlbum(slugRef.current);
    const prevIdx =
      (songIndexRef.current - 1 + targetAlbum.tracks.length) % targetAlbum.tracks.length;
    playSongAt(prevIdx, true);
  }, [playSongAt]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.muted = nextMuted;
    }
    try {
      if (nextMuted) {
        ytPlayerRef.current?.mute();
      } else {
        ytPlayerRef.current?.unMute();
      }
    } catch {
      // Ignore if YT player not mounted
    }
  }, []);

  const seekToFraction = useCallback((fraction: number) => {
    const clamped = Math.max(0, Math.min(1, fraction));
    const targetAlbum = getListeningAlbum(slugRef.current);
    const fallbackDur = targetAlbum.tracks[songIndexRef.current]?.durationSec ?? 0;

    if (engineModeRef.current === "audio" && htmlAudioRef.current) {
      const el = htmlAudioRef.current;
      const targetDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : fallbackDur;
      if (targetDur > 0) {
        const nextSec = clamped * targetDur;
        el.currentTime = nextSec;
        setCurrentTime(nextSec);
      }
      return;
    }

    try {
      const player = ytPlayerRef.current;
      if (player) {
        const ytDur = player.getDuration();
        const targetDur = Number.isFinite(ytDur) && ytDur > 0 ? ytDur : fallbackDur;
        if (targetDur > 0) {
          const nextSec = clamped * targetDur;
          player.seekTo(nextSec, true);
          setCurrentTime(nextSec);
        }
      }
    } catch {
      // Ignore if YT player unavailable
    }
  }, []);

  useEffect(() => {
    if (slugRef.current === recordSlug) return;
    slugRef.current = recordSlug;
    const nextAlbum = getListeningAlbum(recordSlug);
    songIndexRef.current = 0;
    setSongIndex(0);
    setCurrentTime(0);
    setDuration(nextAlbum.tracks[0]?.durationSec ?? 0);

    if (hasActivatedRef.current && isPlayingRef.current) {
      if (failedYtSlugsRef.current.has(recordSlug)) {
        engineModeRef.current = "audio";
        void playTrackViaHtmlAudio(recordSlug, 0, true);
      } else {
        engineModeRef.current = sharedYtPromise || ytPlayerRef.current ? "youtube" : engineModeRef.current;
        if (engineModeRef.current === "audio") {
          void playTrackViaHtmlAudio(recordSlug, 0, true);
        } else {
          void ensureYtPlayer(recordSlug, 0, true);
        }
      }
    } else {
      safeAudioPause(htmlAudioRef.current);
      try {
        ytPlayerRef.current?.pauseVideo();
      } catch {
        // Ignore
      }
    }
  }, [recordSlug, ensureYtPlayer, playTrackViaHtmlAudio]);

  useEffect(() => {
    return () => {
      stopYtPolling();
      safeAudioPause(htmlAudioRef.current);
      htmlAudioRef.current = null;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore
      }
      ytPlayerRef.current = null;
    };
  }, [stopYtPolling]);

  return {
    album,
    songIndex,
    currentSong,
    isPlaying,
    isMuted,
    currentTime,
    duration,
    hasActivated,
    togglePlay,
    playSongAt,
    nextSong,
    prevSong,
    toggleMute,
    seekToFraction,
    setExternalPaused,
    ytMountId,
  };
}
