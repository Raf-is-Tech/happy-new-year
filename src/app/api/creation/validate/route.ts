import { createValidationHandler } from "@/features/creation/server/validate";

export const runtime = "nodejs";
export const maxDuration = 60;
export const POST = createValidationHandler();
