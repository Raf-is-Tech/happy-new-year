export type CelebrationPhase = "INTRO" | "COUNTDOWN" | "REVEAL" | "CELEBRATION" | "GREETING" | "AMBIENT";

/** Horloge active, en millisecondes. Une suspension ne consomme pas la séquence. */
export const celebrationTiming = {
  countdown: 0,
  reveal: 3_000,
  celebration: 4_800,
  greeting: 6_000,
  ambient: 11_000,
} as const;

/** Un toucher ouvre immédiatement, sans rembobiner une séquence déjà ouverte. */
export function openCurtainAt(elapsed: number): number {
  return Math.max(celebrationTiming.reveal, Number.isFinite(elapsed) ? elapsed : 0);
}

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
