/** Décision A04 confirmée : borne inclusive, comparaisons en UTC à la milliseconde. */
export const greetingCampaign = {
  id: "2026-2027",
  version: 1,
  representativeVersion: 2,
  timeZone: "Africa/Porto-Novo",
  expiresAt: "2027-02-28T22:59:59Z",
} as const;

export const campaignDeadline = Date.parse(greetingCampaign.expiresAt);

export function isCampaignExpired(now: number): boolean {
  return !Number.isFinite(now) || now > campaignDeadline;
}
