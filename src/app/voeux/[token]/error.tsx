"use client";

import { GreetingUnavailable } from "@/features/greetings/components/greeting-unavailable";

/** Aucun objet Error, digest ou détail interne n’est affiché ou journalisé. */
export default function GreetingErrorPage() { return <GreetingUnavailable kind="unavailable" />; }
