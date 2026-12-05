/**
 * Optional personal music listening selection for the room shelf.
 * Selection is pending — populated later once tracks and audio sources are chosen.
 */
export interface ListeningRecord {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly year: number;
  readonly coverSrc?: string;
  readonly audioSrc?: string;
}

export const LISTENING: readonly ListeningRecord[] = [];
