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
  setVolume: (volume: number) => void;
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
  isLocal?: boolean;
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
const DEFAULT_VOLUME = 0.25;
const YT_WATCHDOG_MS = 2500;
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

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
  const ytContainerId = `yt-album-stage-${reactId.replace(/:/g, "")}`;
  const album: ListeningAlbum = getListeningAlbum(recordSlug);

  const [songIndex, setSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(album.tracks[0]?.durationSec ?? 0);
  const [hasActivated, setHasActivated] = useState(false);

  const slugRef = useRef<RecordSlug>(recordSlug);
  const songIndexRef = useRef(0);
  const wantPlayingRef = useRef(false);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const volumeRef = useRef(DEFAULT_VOLUME);
  const hasActivatedRef = useRef(false);
  const audioUnlockedRef = useRef(false);
  const onPlayStateChangeRef = useRef(onPlayStateChange);
  onPlayStateChangeRef.current = onPlayStateChange;

  const engineModeRef = useRef<"youtube" | "audio">("youtube");
  const failedYtSlugsRef = useRef<Set<RecordSlug>>(new Set());
  const ytAttemptBySlugRef = useRef<Map<RecordSlug, number>>(new Map());
  const activeYtKeyRef = useRef<string | null>(null);
  const playerSeqRef = useRef(0);
  const ytPlayerRef = useRef<YtPlayerInstance | null>(null);
  const ytPollRef = useRef<number | null>(null);
  const ytWatchdogRef = useRef<number | null>(null);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const streamCacheRef = useRef<Map<RecordSlug, MusicApiTrack[]>>(new Map());

  const currentSong: MusicTrack = album.tracks[songIndex] ?? album.tracks[0]!;

  const updatePlayingState = useCallback((nextPlaying: boolean) => {
    isPlayingRef.current = nextPlaying;
    setIsPlaying(nextPlaying);
    onPlayStateChangeRef.current?.(nextPlaying);
  }, []);

  const fetchTrackStreams = useCallback(async (slug: RecordSlug): Promise<MusicApiTrack[]> => {
    const cached = streamCacheRef.current.get(slug);
    if (cached) return cached;
    try {
      const res = await fetch(`/api/music?slug=${encodeURIComponent(slug)}`);
      if (!res.ok) return [];
      const data = (await res.json()) as MusicApiResponse;
      const tracks = Array.isArray(data.tracks) ? data.tracks : [];
      if (tracks.length > 0) {
        streamCacheRef.current.set(slug, tracks);
      }
      return tracks;
    } catch {
      return [];
    }
  }, []);

  const stopYtTimers = useCallback(() => {
    if (typeof window === "undefined") return;
    if (ytPollRef.current !== null) {
      window.clearInterval(ytPollRef.current);
      ytPollRef.current = null;
    }
    if (ytWatchdogRef.current !== null) {
      window.clearTimeout(ytWatchdogRef.current);
      ytWatchdogRef.current = null;
    }
  }, []);

  const destroyActiveYoutubePlayer = useCallback(() => {
    playerSeqRef.current += 1;
    stopYtTimers();
    activeYtKeyRef.current = null;
    const player = ytPlayerRef.current;
    ytPlayerRef.current = null;
    if (player) {
      try {
        player.stopVideo();
      } catch {
        // Ignore teardown errors
      }
      try {
        player.destroy();
      } catch {
        // Ignore teardown errors
      }
    }
    if (typeof document !== "undefined") {
      document.getElementById(ytContainerId)?.replaceChildren();
    }
  }, [stopYtTimers, ytContainerId]);

  const applyVolumeToActiveEngines = useCallback((vol: number, muted: boolean) => {
    const effectiveMuted = muted || vol <= 0;
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = vol;
      htmlAudioRef.current.muted = effectiveMuted;
    }
    try {
      const player = ytPlayerRef.current;
      if (player) {
        player.setVolume(Math.round(vol * 100));
        if (effectiveMuted) {
          player.mute();
        } else {
          player.unMute();
        }
      }
    } catch {
      // Ignore if YT player is still initializing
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
    el.volume = volumeRef.current;
    el.muted = isMutedRef.current || volumeRef.current <= 0;

    el.addEventListener("timeupdate", () => {
      if (engineModeRef.current !== "audio") return;
      setCurrentTime(Number.isFinite(el.currentTime) ? el.currentTime : 0);
    });
    el.addEventListener("loadedmetadata", () => {
      if (engineModeRef.current !== "audio") return;
      const targetAlbum = getListeningAlbum(slugRef.current);
      const fallbackDur = targetAlbum.tracks[songIndexRef.current]?.durationSec ?? 0;
      setDuration(Number.isFinite(el.duration) && el.duration > 0 ? el.duration : fallbackDur);
    });
    el.addEventListener("ended", () => {
      if (engineModeRef.current !== "audio") return;
      const targetAlbum = getListeningAlbum(slugRef.current);
      const nextIdx = (songIndexRef.current + 1) % targetAlbum.tracks.length;
      songIndexRef.current = nextIdx;
      setSongIndex(nextIdx);
      setCurrentTime(0);
      setDuration(targetAlbum.tracks[nextIdx]?.durationSec ?? 0);
      if (wantPlayingRef.current) {
        void playTrackViaHtmlAudioRef.current(slugRef.current, nextIdx, true);
      }
    });
    el.addEventListener("error", () => {
      if (engineModeRef.current !== "audio" || !wantPlayingRef.current) return;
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

  const primeHtmlAudioUnlock = useCallback(() => {
    if (audioUnlockedRef.current) return;
    const el = ensureHtmlAudio();
    if (!el) return;
    audioUnlockedRef.current = true;
    try {
      el.src = SILENT_WAV_DATA_URI;
      el.volume = 0;
      safeAudioPlay(el);
      safeAudioPause(el);
      el.removeAttribute("src");
      el.volume = volumeRef.current;
      el.muted = isMutedRef.current || volumeRef.current <= 0;
    } catch {
      // Ignore in jsdom
    }
  }, [ensureHtmlAudio]);

  const playTrackViaHtmlAudio = useCallback(
    async (slug: RecordSlug, index: number, autoplay: boolean) => {
      const tracks = await fetchTrackStreams(slug);
      if (slugRef.current !== slug) return;

      const el = ensureHtmlAudio();
      if (!el) return;

      const targetAlbum = getListeningAlbum(slug);
      const safeIndex = Math.max(0, Math.min(targetAlbum.tracks.length - 1, index));
      let url = tracks[safeIndex]?.previewUrl ?? null;
      if (!url) {
        url = tracks.find((t) => Boolean(t.previewUrl))?.previewUrl ?? null;
      }

      if (!url) {
        updatePlayingState(autoplay);
        return;
      }

      destroyActiveYoutubePlayer();
      engineModeRef.current = "audio";

      el.volume = volumeRef.current;
      el.muted = isMutedRef.current || volumeRef.current <= 0;
      if (el.src !== url) {
        el.src = url;
      }
      el.currentTime = 0;

      if (autoplay && wantPlayingRef.current) {
        updatePlayingState(true);
        safeAudioPlay(el);
      } else {
        safeAudioPause(el);
        updatePlayingState(false);
      }
    },
    [destroyActiveYoutubePlayer, ensureHtmlAudio, fetchTrackStreams, updatePlayingState],
  );
  playTrackViaHtmlAudioRef.current = playTrackViaHtmlAudio;

  const startYtPolling = useCallback(() => {
    if (typeof window === "undefined") return;
    if (ytPollRef.current !== null) {
      window.clearInterval(ytPollRef.current);
    }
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
        // Ignore transient YT reads
      }
    }, 500);
  }, []);

  const mountFreshYtPlayer = useCallback(
    async (slug: RecordSlug, index: number, autoplay: boolean) => {
      const targetAlbum = getListeningAlbum(slug);
      const attempt = ytAttemptBySlugRef.current.get(slug) ?? 0;
      const playlistId =
        targetAlbum.youtubePlaylistIds[attempt] ?? targetAlbum.youtubePlaylistIds[0];

      if (!playlistId) {
        failedYtSlugsRef.current.add(slug);
        void playTrackViaHtmlAudio(slug, index, autoplay);
        return;
      }

      const key = `${slug}:${playlistId}`;
      const existingPlayer = ytPlayerRef.current;
      if (existingPlayer && activeYtKeyRef.current === key && engineModeRef.current === "youtube") {
        const ytList = existingPlayer.getPlaylist();
        const ytLen = Array.isArray(ytList) ? ytList.length : 0;
        const ytIndex = toYoutubeIndex(slug, index, ytLen);
        applyVolumeToActiveEngines(volumeRef.current, isMutedRef.current);
        if (existingPlayer.getPlaylistIndex() !== ytIndex) {
          existingPlayer.playVideoAt(ytIndex);
        } else if (autoplay) {
          existingPlayer.playVideo();
        } else {
          existingPlayer.pauseVideo();
        }
        updatePlayingState(autoplay);
        if (autoplay) startYtPolling();
        return;
      }

      try {
        const YT = await loadYouTubeIframeApi();
        if (slugRef.current !== slug || !wantPlayingRef.current) return;

        destroyActiveYoutubePlayer();
        const container = document.getElementById(ytContainerId);
        if (!container) {
          throw new Error("Missing YouTube stage container");
        }

        const seq = ++playerSeqRef.current;
        const childId = `${ytContainerId}-p-${seq}`;
        const childEl = document.createElement("div");
        childEl.id = childId;
        container.appendChild(childEl);

        engineModeRef.current = "youtube";
        activeYtKeyRef.current = key;
        safeAudioPause(htmlAudioRef.current);

        const triggerPlaylistFallback = () => {
          if (seq !== playerSeqRef.current || slugRef.current !== slug) return;
          const nextAttempt = (ytAttemptBySlugRef.current.get(slug) ?? 0) + 1;
          if (nextAttempt < targetAlbum.youtubePlaylistIds.length) {
            ytAttemptBySlugRef.current.set(slug, nextAttempt);
            destroyActiveYoutubePlayer();
            if (wantPlayingRef.current) {
              void mountFreshYtPlayer(slug, songIndexRef.current, true);
            }
            return;
          }
          failedYtSlugsRef.current.add(slug);
          destroyActiveYoutubePlayer();
          if (wantPlayingRef.current) {
            void playTrackViaHtmlAudio(slug, songIndexRef.current, true);
          }
        };

        if (typeof window !== "undefined") {
          ytWatchdogRef.current = window.setTimeout(() => {
            triggerPlaylistFallback();
          }, YT_WATCHDOG_MS);
        }

        const player = new YT.Player(childId, {
          width: "200",
          height: "200",
          playerVars: {
            listType: "playlist",
            list: playlistId,
            index,
            autoplay: autoplay ? 1 : 0,
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            rel: 0,
          },
          events: {
            onReady: (ev) => {
              if (seq !== playerSeqRef.current || slugRef.current !== slug) {
                try {
                  ev.target.stopVideo();
                  ev.target.destroy();
                } catch {
                  // Ignore stale cleanup
                }
                return;
              }
              ytPlayerRef.current = ev.target;
              ev.target.setVolume(Math.round(volumeRef.current * 100));
              if (isMutedRef.current || volumeRef.current <= 0) {
                ev.target.mute();
              } else {
                ev.target.unMute();
              }
              if (wantPlayingRef.current) {
                ev.target.playVideo();
                startYtPolling();
              }
            },
            onStateChange: (ev) => {
              if (seq !== playerSeqRef.current || slugRef.current !== slug) return;
              if (ev.data === YT_PLAYING) {
                if (ytWatchdogRef.current !== null && typeof window !== "undefined") {
                  window.clearTimeout(ytWatchdogRef.current);
                  ytWatchdogRef.current = null;
                }
                ev.target.setVolume(Math.round(volumeRef.current * 100));
                if (isMutedRef.current || volumeRef.current <= 0) {
                  ev.target.mute();
                } else {
                  ev.target.unMute();
                }
                updatePlayingState(true);
                startYtPolling();
              } else if (ev.data === YT_ENDED) {
                if (songIndexRef.current >= targetAlbum.tracks.length - 1 && wantPlayingRef.current) {
                  songIndexRef.current = 0;
                  setSongIndex(0);
                  setCurrentTime(0);
                  ev.target.playVideoAt(0);
                }
              }
            },
            onError: () => {
              triggerPlaylistFallback();
            },
          },
        });
        ytPlayerRef.current = player;
      } catch {
        if (slugRef.current === slug && wantPlayingRef.current) {
          void playTrackViaHtmlAudio(slug, index, true);
        }
      }
    },
    [
      applyVolumeToActiveEngines,
      destroyActiveYoutubePlayer,
      playTrackViaHtmlAudio,
      startYtPolling,
      updatePlayingState,
      ytContainerId,
    ],
  );

  const playSongAt = useCallback(
    (index: number, forceAutoplay = true) => {
      const targetSlug = slugRef.current;
      const targetAlbum = getListeningAlbum(targetSlug);
      const bounded = Math.max(0, Math.min(targetAlbum.tracks.length - 1, index));
      songIndexRef.current = bounded;
      setSongIndex(bounded);
      setCurrentTime(0);
      setDuration(targetAlbum.tracks[bounded]?.durationSec ?? 0);

      wantPlayingRef.current = forceAutoplay;
      if (!hasActivatedRef.current) {
        hasActivatedRef.current = true;
        setHasActivated(true);
      }

      if (forceAutoplay) {
        primeHtmlAudioUnlock();
        updatePlayingState(true);
      }

      const cachedStreams = streamCacheRef.current.get(targetSlug);
      if (cachedStreams?.[bounded]?.isLocal) {
        engineModeRef.current = "audio";
        void playTrackViaHtmlAudio(targetSlug, bounded, forceAutoplay);
        return;
      }

      void fetchTrackStreams(targetSlug);

      if (failedYtSlugsRef.current.has(targetSlug) || engineModeRef.current === "audio") {
        void playTrackViaHtmlAudio(targetSlug, bounded, forceAutoplay);
      } else {
        void mountFreshYtPlayer(targetSlug, bounded, forceAutoplay);
      }
    },
    [
      fetchTrackStreams,
      mountFreshYtPlayer,
      playTrackViaHtmlAudio,
      primeHtmlAudioUnlock,
      updatePlayingState,
    ],
  );

  const pauseAudio = useCallback(() => {
    wantPlayingRef.current = false;
    updatePlayingState(false);
    if (ytPollRef.current !== null && typeof window !== "undefined") {
      window.clearInterval(ytPollRef.current);
      ytPollRef.current = null;
    }
    try {
      ytPlayerRef.current?.pauseVideo();
    } catch {
      // Ignore if YT player is idle
    }
    safeAudioPause(htmlAudioRef.current);
  }, [updatePlayingState]);

  const togglePlay = useCallback(() => {
    if (wantPlayingRef.current) {
      pauseAudio();
    } else {
      playSongAt(songIndexRef.current, true);
    }
  }, [pauseAudio, playSongAt]);

  const playFromStart = useCallback(() => {
    playSongAt(0, true);
  }, [playSongAt]);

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

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      volumeRef.current = clamped;
      setVolumeState(clamped);
      if (clamped > 0 && isMutedRef.current) {
        isMutedRef.current = false;
        setIsMuted(false);
      }
      applyVolumeToActiveEngines(clamped, isMutedRef.current);
    },
    [applyVolumeToActiveEngines],
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volumeRef.current <= 0) {
      volumeRef.current = DEFAULT_VOLUME;
      setVolumeState(DEFAULT_VOLUME);
    }
    applyVolumeToActiveEngines(volumeRef.current, nextMuted);
  }, [applyVolumeToActiveEngines]);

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

  // Pre-warm YT API and stream metadata quietly on mount without autoplaying
  useEffect(() => {
    void fetchTrackStreams(slugRef.current);
    if (typeof window !== "undefined" && navigator.webdriver !== true) {
      void loadYouTubeIframeApi().catch(() => {});
    }
  }, [fetchTrackStreams]);

  // Hard per-album teardown on every record switch (prevents previous album audio bleed)
  useEffect(() => {
    if (slugRef.current === recordSlug) return;
    slugRef.current = recordSlug;
    destroyActiveYoutubePlayer();
    safeAudioPause(htmlAudioRef.current);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.removeAttribute("src");
    }
    if (!failedYtSlugsRef.current.has(recordSlug)) {
      engineModeRef.current = "youtube";
    }

    const nextAlbum = getListeningAlbum(recordSlug);
    songIndexRef.current = 0;
    setSongIndex(0);
    setCurrentTime(0);
    setDuration(nextAlbum.tracks[0]?.durationSec ?? 0);
    void fetchTrackStreams(recordSlug);

    if (wantPlayingRef.current) {
      playSongAt(0, true);
    } else {
      updatePlayingState(false);
    }
  }, [
    recordSlug,
    destroyActiveYoutubePlayer,
    fetchTrackStreams,
    playSongAt,
    updatePlayingState,
  ]);

  useEffect(() => {
    return () => {
      destroyActiveYoutubePlayer();
      safeAudioPause(htmlAudioRef.current);
      htmlAudioRef.current = null;
    };
  }, [destroyActiveYoutubePlayer]);

  return {
    album,
    songIndex,
    currentSong,
    isPlaying,
    isMuted,
    volume,
    currentTime,
    duration,
    hasActivated,
    playFromStart,
    togglePlay,
    playSongAt,
    nextSong,
    prevSong,
    toggleMute,
    setVolume,
    seekToFraction,
    pauseAudio,
    ytContainerId,
  };
}
