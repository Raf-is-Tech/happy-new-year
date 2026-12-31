import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GreetingExperience } from "@/features/greetings/components/greeting-experience";
import { GreetingUnavailable } from "@/features/greetings/components/greeting-unavailable";
import { getPublicGreeting, publicGreetingMetadata } from "@/features/greetings/server/public-greeting";
import styles from "./page.module.css";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { token } = await params;
    return publicGreetingMetadata(getPublicGreeting(token), token);
  } catch { return publicGreetingMetadata({ state: "unavailable" }, ""); }
}

export default async function GreetingPage({ params }: Props) {
  const resolved = await params.catch(() => null);
  if (!resolved) return <GreetingUnavailable kind="unavailable" />;
  const result = getPublicGreeting(resolved.token);
  if (result.state === "invalid") notFound();
  if (result.state !== "ready") return <GreetingUnavailable kind={result.state} />;
  return <main id="contenu" tabIndex={-1} className={styles.page}><GreetingExperience {...result.greeting} /></main>;
}
