/**
 * Moduł eksportu wyników sesji badawczych do CSV (UTF-8 BOM, RFC 4180) oraz JSON.
 */

import { TEST_MODES } from "./keymap.js";
import { computeSessionSummary, round1 } from "./metrics.js";

const CSV_HEADER = [
  "participantId",
  "modeId",
  "profile",
  "seed",
  "trialIndex",
  "phase",
  "stimulusId",
  "stimulusLabel",
  "expectedKey",
  "pressedKey",
  "outcome",
  "rtMs",
  "mtMs",
  "totalMs",
  "itemLimitMs",
];

function escapeCsvField(value) {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  if (
    str.includes(",") ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatCsvMs(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "";
  }
  return String(round1(value));
}

function formatJsonMs(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return round1(value);
}

export function exportResultsToCsv(sessionPayload = {}) {
  const session = sessionPayload.session ?? {};
  const trials = (Array.isArray(sessionPayload.trials)
    ? sessionPayload.trials
    : []
  ).filter((t) => t && t.phase === "test");

  const lines = [CSV_HEADER.join(",")];

  for (const trial of trials) {
    const row = [
      session.participantId ?? "",
      session.modeId ?? "",
      session.profile ?? "",
      session.seed ?? "",
      trial.trialIndex ?? trial.index ?? "",
      trial.phase ?? "test",
      trial.stimulusId ?? "",
      trial.stimulusLabel ?? "",
      trial.expectedCode ?? "",
      trial.pressedCode ?? "",
      trial.outcome ?? "",
      formatCsvMs(trial.rtMs),
      formatCsvMs(trial.mtMs),
      formatCsvMs(trial.totalMs),
      formatCsvMs(trial.itemLimitMs),
    ];
    lines.push(row.map(escapeCsvField).join(","));
  }

  return `\uFEFF${lines.join("\r\n")}`;
}

export function exportResultsToJson(sessionPayload = {}) {
  const session = sessionPayload.session ?? {};
  const modeId = session.modeId ?? "";
  const testTrials = (Array.isArray(sessionPayload.trials)
    ? sessionPayload.trials
    : []
  ).filter((t) => t && t.phase === "test");

  const normalizedTrials = testTrials.map((trial) => ({
    trialIndex: trial.trialIndex ?? trial.index ?? 0,
    phase: trial.phase ?? "test",
    stimulusId: trial.stimulusId ?? "",
    stimulusLabel: trial.stimulusLabel ?? "",
    channel: trial.channel ?? null,
    expectedCode: trial.expectedCode ?? null,
    pressedCode: trial.pressedCode ?? null,
    outcome: trial.outcome ?? "",
    rtMs: formatJsonMs(trial.rtMs),
    mtMs: formatJsonMs(trial.mtMs),
    totalMs: formatJsonMs(trial.totalMs),
    itemLimitMs: formatJsonMs(trial.itemLimitMs),
  }));

  const summary =
    sessionPayload.summary ??
    (modeId
      ? computeSessionSummary(
          modeId,
          normalizedTrials,
          sessionPayload.meta ?? { profile: session.profile ?? "standard" }
        )
      : null);

  const payload = {
    schemaVersion: "1.0.0",
    exportedAt: sessionPayload.exportedAt ?? new Date().toISOString(),
    session: {
      modeId,
      modeName: session.modeName ?? TEST_MODES[modeId]?.name ?? "",
      profile: session.profile ?? "standard",
      participantId: session.participantId ?? "BADANY-01",
      seed: session.seed ?? 42,
      startedAt: session.startedAt ?? null,
      finishedAt: session.finishedAt ?? null,
    },
    summary,
    trials: normalizedTrials,
  };

  return JSON.stringify(payload, null, 2);
}
