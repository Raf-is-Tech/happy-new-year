export type CelebrationPhase = "INTRO" | "COUNTDOWN" | "REVEAL" | "CELEBRATION" | "GREETING" | "AMBIENT";

/** Horloge active, en millisecondes. Une suspension ne consomme pas la séquence. */
export const celebrationTiming = {
  countdown: 3_000,
  reveal: 6_000,
  celebration: 8_400,
  greeting: 13_200,
  ambient: 16_800,
} as const;

export function celebrationAt(elapsed: number): { phase: CelebrationPhase; count: number | null } {
  if (elapsed < celebrationTiming.countdown) return { phase: "INTRO", count: null };
  if (elapsed < celebrationTiming.reveal) {
    return { phase: "COUNTDOWN", count: 3 - Math.floor((elapsed - celebrationTiming.countdown) / 1_000) };
  }
  if (elapsed < celebrationTiming.celebration) return { phase: "REVEAL", count: null };
  if (elapsed < celebrationTiming.greeting) return { phase: "CELEBRATION", count: null };
  if (elapsed < celebrationTiming.ambient) return { phase: "GREETING", count: null };
  return { phase: "AMBIENT", count: null };
}
