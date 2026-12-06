declare global {
  // Filled only by the single-file HTML build, where images are inlined.
  var __ASSETS__: Record<string, string> | undefined;
}

export const asset = (path: string) => globalThis.__ASSETS__?.[path] ?? path;
