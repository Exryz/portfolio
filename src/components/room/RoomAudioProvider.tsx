"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ListeningAlbum, MusicTrack } from "@/data/listening";
import type { RecordSlug } from "@/data/records";
import { useAlbumAudio } from "./useAlbumAudio";

export interface RoomAudioContextValue {
  activeSlug: RecordSlug;
  isWelcomeOpen: boolean;
  isSpinning: boolean;
  album: ListeningAlbum;
  songIndex: number;
  currentSong: MusicTrack;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  hasActivated: boolean;
  syncRecordFromUrl: (slug: RecordSlug) => void;
  selectRecord: (slug: RecordSlug) => void;
  dropNeedleFromWelcome: () => void;
  browseQuietly: () => void;
  toggleMusic: () => void;
  toggleSpin: () => void;
  selectSong: (index: number) => void;
  nextSong: () => void;
  prevSong: () => void;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  seekToFraction: (fraction: number) => void;
  pauseAudio: () => void;
}

const RoomAudioContext = createContext<RoomAudioContextValue | null>(null);

export function RoomAudioProvider({
  initialSlug = "helpdesk-agent",
  children,
}: {
  initialSlug?: RecordSlug;
  children: ReactNode;
}) {
  const [activeSlug, setActiveSlug] = useState<RecordSlug>(initialSlug);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);
  const [userSpinPreference, setUserSpinPreference] = useState(false);

  const audio = useAlbumAudio({
    recordSlug: activeSlug,
    onPlayStateChange: (playing) => {
      if (!playing) {
        setUserSpinPreference(false);
      }
    },
  });

  const syncRecordFromUrl = useCallback(
    (slug: RecordSlug) => {
      setActiveSlug((prev) => (prev === slug ? prev : slug));
      if (audio.hasActivated) {
        setIsWelcomeOpen(false);
      }
    },
    [audio.hasActivated],
  );

  const selectRecord = useCallback(
    (slug: RecordSlug) => {
      setIsWelcomeOpen(false);
      setActiveSlug(slug);
      setUserSpinPreference(audio.isPlaying);
    },
    [audio.isPlaying],
  );

  const dropNeedleFromWelcome = useCallback(() => {
    setIsWelcomeOpen(false);
    setUserSpinPreference(true);
    audio.playFromStart();
  }, [audio]);

  const browseQuietly = useCallback(() => {
    setIsWelcomeOpen(false);
  }, []);

  const toggleMusic = useCallback(() => {
    setIsWelcomeOpen(false);
    if (!audio.isPlaying) {
      setUserSpinPreference(true);
      audio.togglePlay();
    } else {
      setUserSpinPreference(false);
      audio.togglePlay();
    }
  }, [audio]);

  const toggleSpin = useCallback(() => {
    setIsWelcomeOpen(false);
    if (!userSpinPreference && !audio.isPlaying) {
      setUserSpinPreference(true);
      audio.togglePlay();
    } else {
      setUserSpinPreference(false);
      audio.pauseAudio();
    }
  }, [audio, userSpinPreference]);

  const selectSong = useCallback(
    (index: number) => {
      setIsWelcomeOpen(false);
      setUserSpinPreference(true);
      audio.playSongAt(index);
    },
    [audio],
  );

  const nextSong = useCallback(() => {
    setIsWelcomeOpen(false);
    setUserSpinPreference(true);
    audio.nextSong();
  }, [audio]);

  const prevSong = useCallback(() => {
    setIsWelcomeOpen(false);
    setUserSpinPreference(true);
    audio.prevSong();
  }, [audio]);

  const value = useMemo<RoomAudioContextValue>(
    () => ({
      activeSlug,
      isWelcomeOpen,
      isSpinning: userSpinPreference || audio.isPlaying,
      album: audio.album,
      songIndex: audio.songIndex,
      currentSong: audio.currentSong,
      isPlaying: audio.isPlaying,
      isMuted: audio.isMuted,
      volume: audio.volume,
      currentTime: audio.currentTime,
      duration: audio.duration,
      hasActivated: audio.hasActivated,
      syncRecordFromUrl,
      selectRecord,
      dropNeedleFromWelcome,
      browseQuietly,
      toggleMusic,
      toggleSpin,
      selectSong,
      nextSong,
      prevSong,
      toggleMute: audio.toggleMute,
      setVolume: audio.setVolume,
      seekToFraction: audio.seekToFraction,
      pauseAudio: audio.pauseAudio,
    }),
    [
      activeSlug,
      audio.album,
      audio.currentSong,
      audio.currentTime,
      audio.duration,
      audio.hasActivated,
      audio.isMuted,
      audio.isPlaying,
      audio.pauseAudio,
      audio.seekToFraction,
      audio.setVolume,
      audio.songIndex,
      audio.toggleMute,
      audio.volume,
      browseQuietly,
      dropNeedleFromWelcome,
      isWelcomeOpen,
      nextSong,
      prevSong,
      selectRecord,
      selectSong,
      syncRecordFromUrl,
      toggleMusic,
      toggleSpin,
      userSpinPreference,
    ],
  );

  return (
    <RoomAudioContext.Provider value={value}>
      {children}
      {/* Persistent off-plane 200x200 YouTube iframe host shared across all routes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-2 bottom-2 -z-10 h-[200px] w-[200px] overflow-hidden opacity-[0.005]"
      >
        <div id={audio.ytContainerId} className="h-full w-full" />
      </div>
    </RoomAudioContext.Provider>
  );
}

export function useOptionalRoomAudio(): RoomAudioContextValue | null {
  return useContext(RoomAudioContext);
}

export function useRoomAudio(): RoomAudioContextValue {
  const ctx = useContext(RoomAudioContext);
  if (!ctx) {
    throw new Error("useRoomAudio must be used inside <RoomAudioProvider>.");
  }
  return ctx;
}
