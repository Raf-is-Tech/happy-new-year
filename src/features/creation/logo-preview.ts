import type { LocalLogoPreview } from "./model";
import { validateLogoDimensions, validateLogoFile } from "./validation";

import { inspectLogoBytes } from "./logo-format";
export { inspectLogoBytes } from "./logo-format";

function imageDimensions(src: string, signal: AbortSignal): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const cleanup = () => { image.onload = null; image.onerror = null; signal.removeEventListener("abort", abort); };
    const abort = () => { cleanup(); image.src = ""; reject(new DOMException("Lecture annulée", "AbortError")); };
    image.onload = () => { cleanup(); resolve({ width: image.naturalWidth, height: image.naturalHeight }); };
    image.onerror = () => { cleanup(); reject(new Error("Cette image ne peut pas être lue. Choisissez un autre logo.")); };
    if (signal.aborted) { abort(); return; }
    signal.addEventListener("abort", abort, { once: true });
    image.src = src;
  });
}

export type PreviewEnvironment = {
  createURL: (file: File) => string;
  revokeURL: (src: string) => void;
  dimensions: (src: string, signal: AbortSignal) => Promise<{ width: number; height: number }>;
};
const browser: PreviewEnvironment = {
  createURL: file => URL.createObjectURL(file),
  revokeURL: src => URL.revokeObjectURL(src),
  dimensions: imageDimensions,
};

export async function createLogoPreview(file: File, signal: AbortSignal, environment = browser): Promise<LocalLogoPreview> {
  const fileError = validateLogoFile(file);
  if (fileError) throw new Error(fileError);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (signal.aborted) throw new DOMException("Lecture annulée", "AbortError");
  const formatError = inspectLogoBytes(bytes);
  if (formatError) throw new Error(formatError);
  const src = environment.createURL(file);
  let released = false;
  const release = () => { if (!released) { released = true; environment.revokeURL(src); } };
  try {
    const dimensions = await environment.dimensions(src, signal);
    if (signal.aborted) throw new DOMException("Lecture annulée", "AbortError");
    const error = validateLogoDimensions(dimensions.width, dimensions.height);
    if (error) throw new Error(error);
    return { file, src, ...dimensions, release };
  } catch (error) { release(); throw error; }
}
