"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { getListeningAlbum, LISTENING, type ListeningAlbum, type MusicTrack } from "@/data/listening";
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
      videoId?: string;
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

type YtSource =
  | { mode: "video"; videoId: string }
  | { mode: "playlist"; playlistId: string };

const YT_ENDED = 0;
const YT_PLAYING = 1;
const DEFAULT_VOLUME = 0.25;
const YT_WATCHDOG_MS = 2200;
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

function safeAudioPlay(
  el: HTMLAudioElement | null,
  onSuccess?: () => void,
  onNotAllowed?: () => void,
) {
  if (!el || typeof el.play !== "function") return;
  try {
    const p = el.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        onSuccess?.();
      }).catch((err: unknown) => {
        const name =
          err && typeof err === "object" && "name" in err
            ? String((err as { name?: unknown }).name)
            : "";
        if (name === "NotAllowedError") {
          onNotAllowed?.();
        }
      });
    } else {
      onSuccess?.();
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
  const failedYtVideosRef = useRef<Set<string>>(new Set());
  const ytAttemptBySlugRef = useRef<Map<RecordSlug, number>>(new Map());
  const activeYtKeyRef = useRef<string | null>(null);
  const playerSeqRef = useRef(0);
  const ytPlayerRef = useRef<YtPlayerInstance | null>(null);
  const ytPollRef = useRef<number | null>(null);
  const ytWatchdogRef = useRef<number | null>(null);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const streamCacheRef = useRef<Map<RecordSlug, MusicApiTrack[]>>(new Map());
  const streamPendingRef = useRef<Map<RecordSlug, Promise<MusicApiTrack[]>>>(new Map());

  const currentSong: MusicTrack = album.tracks[songIndex] ?? album.tracks[0]!;

  const updatePlayingState = useCallback((nextPlaying: boolean) => {
    isPlayingRef.current = nextPlaying;
    setIsPlaying(nextPlaying);
    onPlayStateChangeRef.current?.(nextPlaying);
  }, []);

  const fetchTrackStreams = useCallback(async (slug: RecordSlug): Promise<MusicApiTrack[]> => {
    const cached = streamCacheRef.current.get(slug);
    if (cached) return cached;
    const inflight = streamPendingRef.current.get(slug);
    if (inflight) return inflight;
    if (typeof fetch !== "function") return [];

    const req = (async () => {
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
      } finally {
        streamPendingRef.current.delete(slug);
      }
    })();

    streamPendingRef.current.set(slug, req);
    return req;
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

  const playSongAtRef = useRef<(index: number, forceAutoplay?: boolean) => void>(() => {});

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
      if (wantPlayingRef.current) {
        playSongAtRef.current(nextIdx, true);
      } else {
        songIndexRef.current = nextIdx;
        setSongIndex(nextIdx);
        setCurrentTime(0);
        setDuration(targetAlbum.tracks[nextIdx]?.durationSec ?? 0);
      }
    });
    el.addEventListener("error", () => {
      if (engineModeRef.current !== "audio" || !wantPlayingRef.current) return;
      const targetAlbum = getListeningAlbum(slugRef.current);
      const nextIdx = (songIndexRef.current + 1) % targetAlbum.tracks.length;
      if (nextIdx !== songIndexRef.current && nextIdx > 0) {
        playSongAtRef.current(nextIdx, true);
      }
    });

    htmlAudioRef.current = el;
    return el;
  }, []);

  const primeHtmlAudioUnlock = useCallback(() => {
    if (audioUnlockedRef.current) return;
    const el = ensureHtmlAudio();
    if (!el || typeof el.play !== "function") return;
    try {
      // Do not pause synchronously: letting the silent WAV finish playing keeps the
      // HTMLAudioElement gesture-unlocked for later async fallback playback.
      el.src = SILENT_WAV_DATA_URI;
      el.muted = false;
      el.volume = 0.001;
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          audioUnlockedRef.current = true;
          if (el.src === SILENT_WAV_DATA_URI) {
            el.volume = volumeRef.current;
            el.muted = isMutedRef.current || volumeRef.current <= 0;
          }
        }).catch(() => {});
      } else {
        audioUnlockedRef.current = true;
      }
    } catch {
      // Ignore in jsdom
    }
  }, [ensureHtmlAudio]);

  const playTrackViaHtmlAudio = useCallback(
    async (slug: RecordSlug, index: number, autoplay: boolean) => {
      const cached = streamCacheRef.current.get(slug);
      const tracks = cached && cached.length > 0 ? cached : await fetchTrackStreams(slug);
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
        safeAudioPlay(
          el,
          () => {
            audioUnlockedRef.current = true;
          },
          () => {
            if (slugRef.current === slug) {
              wantPlayingRef.current = false;
              updatePlayingState(false);
            }
          },
        );
      } else {
        safeAudioPause(el);
        updatePlayingState(false);
      }
    },
    [destroyActiveYoutubePlayer, ensureHtmlAudio, fetchTrackStreams, updatePlayingState],
  );

  const canUseYoutubeForTrack = useCallback((slug: RecordSlug, index: number): YtSource | null => {
    const targetAlbum = getListeningAlbum(slug);
    const track = targetAlbum.tracks[index];
    if (track?.youtubeVideoId && !failedYtVideosRef.current.has(track.youtubeVideoId)) {
      return { mode: "video", videoId: track.youtubeVideoId };
    }
    if (!failedYtSlugsRef.current.has(slug) && targetAlbum.youtubePlaylistIds.length > 0) {
      const attempt = ytAttemptBySlugRef.current.get(slug) ?? 0;
      const playlistId =
        targetAlbum.youtubePlaylistIds[attempt] ?? targetAlbum.youtubePlaylistIds[0];
      if (playlistId) {
        return { mode: "playlist", playlistId };
      }
    }
    return null;
  }, []);

  const startYtPolling = useCallback(() => {
    if (typeof window === "undefined") return;
    if (ytPollRef.current !== null) {
      window.clearInterval(ytPollRef.current);
    }
    ytPollRef.current = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player || engineModeRef.current !== "youtube") return;
      try {
        if (activeYtKeyRef.current?.includes(":playlist:")) {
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
    async (slug: RecordSlug, index: number, autoplay: boolean, source: YtSource) => {
      const targetAlbum = getListeningAlbum(slug);
      const key =
        source.mode === "video"
          ? `${slug}:video:${source.videoId}`
          : `${slug}:playlist:${source.playlistId}`;

      const existingPlayer = ytPlayerRef.current;
      if (existingPlayer && activeYtKeyRef.current === key && engineModeRef.current === "youtube") {
        applyVolumeToActiveEngines(volumeRef.current, isMutedRef.current);
        if (source.mode === "playlist") {
          const ytList = existingPlayer.getPlaylist();
          const ytLen = Array.isArray(ytList) ? ytList.length : 0;
          const ytIndex = toYoutubeIndex(slug, index, ytLen);
          if (existingPlayer.getPlaylistIndex() !== ytIndex) {
            existingPlayer.playVideoAt(ytIndex);
          } else if (autoplay) {
            existingPlayer.playVideo();
          } else {
            existingPlayer.pauseVideo();
          }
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

        const triggerFallback = () => {
          if (seq !== playerSeqRef.current || slugRef.current !== slug) return;
          if (source.mode === "video") {
            failedYtVideosRef.current.add(source.videoId);
            destroyActiveYoutubePlayer();
            if (wantPlayingRef.current) {
              void playTrackViaHtmlAudio(slug, songIndexRef.current, true);
            }
            return;
          }

          const nextAttempt = (ytAttemptBySlugRef.current.get(slug) ?? 0) + 1;
          if (nextAttempt < targetAlbum.youtubePlaylistIds.length) {
            const nextPlaylistId = targetAlbum.youtubePlaylistIds[nextAttempt];
            ytAttemptBySlugRef.current.set(slug, nextAttempt);
            destroyActiveYoutubePlayer();
            if (wantPlayingRef.current && nextPlaylistId) {
              void mountFreshYtPlayer(slug, songIndexRef.current, true, {
                mode: "playlist",
                playlistId: nextPlaylistId,
              });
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
            triggerFallback();
          }, YT_WATCHDOG_MS);
        }

        const playerVars: Record<string, string | number> =
          source.mode === "playlist"
            ? {
                listType: "playlist",
                list: source.playlistId,
                index,
                autoplay: autoplay ? 1 : 0,
                playsinline: 1,
                controls: 0,
                disablekb: 1,
                rel: 0,
              }
            : {
                autoplay: autoplay ? 1 : 0,
                playsinline: 1,
                controls: 0,
                disablekb: 1,
                rel: 0,
              };

        const player = new YT.Player(childId, {
          width: "200",
          height: "200",
          ...(source.mode === "video" ? { videoId: source.videoId } : {}),
          playerVars,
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
              } else if (ev.data === YT_ENDED && wantPlayingRef.current) {
                if (source.mode === "video") {
                  const nextIdx = (songIndexRef.current + 1) % targetAlbum.tracks.length;
                  playSongAtRef.current(nextIdx, true);
                } else if (songIndexRef.current >= targetAlbum.tracks.length - 1) {
                  songIndexRef.current = 0;
                  setSongIndex(0);
                  setCurrentTime(0);
                  ev.target.playVideoAt(0);
                }
              }
            },
            onError: () => {
              triggerFallback();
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
        updatePlayingState(true);
      }

      const cachedStreams = streamCacheRef.current.get(targetSlug);
      if (cachedStreams?.[bounded]?.isLocal) {
        void playTrackViaHtmlAudio(targetSlug, bounded, forceAutoplay);
        return;
      }

      if (!cachedStreams || cachedStreams.length === 0) {
        void fetchTrackStreams(targetSlug);
      }

      const ytSource = canUseYoutubeForTrack(targetSlug, bounded);
      if (ytSource) {
        if (forceAutoplay) {
          primeHtmlAudioUnlock();
        }
        void mountFreshYtPlayer(targetSlug, bounded, forceAutoplay, ytSource);
      } else {
        if (forceAutoplay && (!cachedStreams || cachedStreams.length === 0)) {
          primeHtmlAudioUnlock();
        }
        void playTrackViaHtmlAudio(targetSlug, bounded, forceAutoplay);
      }
    },
    [
      canUseYoutubeForTrack,
      fetchTrackStreams,
      mountFreshYtPlayer,
      playTrackViaHtmlAudio,
      primeHtmlAudioUnlock,
      updatePlayingState,
    ],
  );
  playSongAtRef.current = playSongAt;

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

  // Pre-warm stream metadata and YT API quietly on mount without autoplaying
  useEffect(() => {
    void fetchTrackStreams(slugRef.current);
    if (process.env.NODE_ENV === "test") return;

    if (typeof window !== "undefined") {
      void loadYouTubeIframeApi().catch(() => {});
      const timer = window.setTimeout(() => {
        for (const entry of LISTENING) {
          if (entry.recordSlug !== slugRef.current) {
            void fetchTrackStreams(entry.recordSlug);
          }
        }
      }, 400);
      return () => window.clearTimeout(timer);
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
