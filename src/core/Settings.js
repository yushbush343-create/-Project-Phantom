export const SETTINGS = Object.freeze({
  appName: "Project Phantom",
  version: "0.1.0",
  // Conservative defaults for mid-range Android hardware.
  pixelRatioCap: 1.5,
  maxDeltaSeconds: 0.05,
  backgroundColor: 0x080b0e,
  fogColor: 0x10171b,
  fogNear: 10,
  fogFar: 48,
  shadowMapEnabled: false,
  antialias: false
});

// Profiles change real renderer settings without rebuilding the WebGL context.
export const GRAPHICS_PRESETS = Object.freeze({
  performance: Object.freeze({ label: "PERFORMANCE", pixelRatioCap: 1, exposure: 1.28, fogFar: 44 }),
  balanced: Object.freeze({ label: "BALANCED", pixelRatioCap: 1.35, exposure: 1.32, fogFar: 48 }),
  quality: Object.freeze({ label: "QUALITY", pixelRatioCap: 1.75, exposure: 1.38, fogFar: 58 })
});

export const DEFAULT_GRAPHICS_PRESET = "balanced";
const GRAPHICS_STORAGE_KEY = "phantom-graphics";

export function resolveGraphicsPreset(value) {
  return Object.hasOwn(GRAPHICS_PRESETS, value) ? value : DEFAULT_GRAPHICS_PRESET;
}

export function loadGraphicsPreset() {
  try {
    return resolveGraphicsPreset(localStorage.getItem(GRAPHICS_STORAGE_KEY));
  } catch {
    return DEFAULT_GRAPHICS_PRESET;
  }
}

export function saveGraphicsPreset(value) {
  const preset = resolveGraphicsPreset(value);
  try {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, preset);
  } catch {
    // The current session still uses the selected profile if storage is unavailable.
  }
  return preset;
}
