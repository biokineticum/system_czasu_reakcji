/**
 * Trwałe przechowywanie konfiguracji badawczej i historii zakończonych sesji
 * w localStorage (z bezpieczną obsługą błędów).
 */

const CONFIG_STORAGE_KEY = "vts_kb_config_v2";
const HISTORY_STORAGE_KEY = "vts_kb_history_v1";
const MAX_HISTORY_ITEMS = 25;

export const DEFAULT_CONFIG = Object.freeze({
  profile: "standard",
  practiceEnabled: true,
  audioEnabled: true,
  seed: null,
  participantId: "BADANY-01",
  testTrialsCount: null,
});

export function sanitizeTestTrialsCount(rawCount) {
  if (rawCount === null || rawCount === undefined) return null;
  if (typeof rawCount === "number") {
    if (!Number.isInteger(rawCount) || rawCount < 1 || rawCount > 200) return null;
    return rawCount;
  }
  const text = String(rawCount).trim();
  if (text === "") return null;
  if (!/^\d+$/.test(text)) return null;
  const parsed = Number.parseInt(text, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 200) {
    return null;
  }
  return parsed;
}

export function sanitizeSeed(rawSeed) {
  if (rawSeed === null || rawSeed === undefined) return null;
  if (typeof rawSeed === "number") {
    if (!Number.isFinite(rawSeed) || rawSeed < 0) return null;
    return Math.floor(rawSeed) >>> 0;
  }
  const text = String(rawSeed).trim();
  if (text === "") return null;
  if (!/^\d+$/.test(text)) {
    return null;
  }
  const parsed = Number.parseInt(text, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 4294967295) {
    return null;
  }
  return parsed >>> 0;
}

export function sanitizeParticipantId(rawId) {
  const trimmed = String(rawId ?? "").trim();
  return trimmed.length > 0 ? trimmed.slice(0, 64) : DEFAULT_CONFIG.participantId;
}

export function sanitizeConfig(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    profile: src.profile === "short" ? "short" : "standard",
    practiceEnabled:
      typeof src.practiceEnabled === "boolean"
        ? src.practiceEnabled
        : DEFAULT_CONFIG.practiceEnabled,
    audioEnabled:
      typeof src.audioEnabled === "boolean"
        ? src.audioEnabled
        : DEFAULT_CONFIG.audioEnabled,
    seed: sanitizeSeed(src.seed),
    participantId: sanitizeParticipantId(src.participantId),
    testTrialsCount: sanitizeTestTrialsCount(src.testTrialsCount),
  };
}

export function loadConfig() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { ...DEFAULT_CONFIG };
    }
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    return sanitizeConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(config) {
  const sanitized = sanitizeConfig(config);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
    }
  } catch {
    // Ignorujemy brak dostępu do localStorage
  }
  return sanitized;
}

export function loadSessionHistory() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendSessionHistory(entry) {
  if (!entry || typeof entry !== "object") return loadSessionHistory();
  const current = loadSessionHistory();
  const next = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignorujemy brak dostępu do localStorage
  }
  return next;
}
