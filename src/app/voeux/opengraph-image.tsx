import { ImageResponse } from "next/og";
import { greetingContent } from "@/features/greetings/content";

export const alt = "Happy New Year — Merci pour votre confiance, 2027";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Image commune sans paramètre, identité, jeton, secret ou requête vers un tiers. */
export default function CampaignPreview() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, background: "#080b12", color: "#f5f0e8", border: "12px solid #e6c88f" }}>
      <div style={{ display: "flex", fontSize: 32, color: "#e6c88f", letterSpacing: 6 }}>HAPPY NEW YEAR</div>
      <div style={{ display: "flex", fontSize: 170, color: "#e6c88f" }}>{greetingContent.year}</div>
      <div style={{ display: "flex", fontSize: 44 }}>{greetingContent.title}</div>
    </div>, size,
  );
}
