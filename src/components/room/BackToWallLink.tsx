"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { RecordSlug } from "@/data/records";
import { useOptionalRoomAudio } from "./RoomAudioProvider";

interface BackToWallLinkProps {
  fallbackSlug?: RecordSlug;
  className?: string;
  children: ReactNode;
}

export function BackToWallLink({
  fallbackSlug,
  className,
  children,
}: BackToWallLinkProps) {
  const room = useOptionalRoomAudio();
  const targetSlug = room?.hasActivated ? room.activeSlug : fallbackSlug;
  const href = targetSlug ? `/?record=${targetSlug}` : "/";

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
