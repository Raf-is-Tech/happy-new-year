import "server-only";
import type { FieldErrors } from "../contract";

export class ProcessingError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string, public readonly fields?: FieldErrors) { super(message); }
}
export function logoError(message: string, code = "LOGO_INVALID") { return new ProcessingError(422, code, message, { logo: message }); }
