/**
 * Moduł wyliczania statystyk badawczych VTS:
 * kwartyle metodą interpolacji liniowej R-7, odchylenie próbkowe SD,
 * metryki sesji oraz wskaźniki adaptacyjne DT-STRESS.
 */

import { TEST_MODES } from "./keymap.js";

export function round1(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function quantileR7(sortedValues, p) {
  const n = sortedValues.length;
  const pos = p * (n - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const frac = pos - lo;
  return sortedValues[lo] + frac * (sortedValues[hi] - sortedValues[lo]);
}

export function computeNumericStats(values) {
  const nums = (Array.isArray(values) ? values : []).filter(
    (v) => typeof v === "number" && Number.isFinite(v)
  );
  const n = nums.length;

  if (n === 0) {
    return {
      count: 0,
      medianMs: null,
      meanMs: null,
      sdMs: 0,
      q1Ms: null,
      q3Ms: null,
      iqrMs: null,
      minMs: null,
      maxMs: null,
    };
  }

  if (n === 1) {
    const v = round1(nums[0]);
    return {
      count: 1,
      medianMs: v,
      meanMs: v,
      sdMs: 0,
      q1Ms: v,
      q3Ms: v,
      iqrMs: 0,
      minMs: v,
      maxMs: v,
    };
  }

  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((acc, x) => acc + x, 0);
  const mean = sum / n;
  const sumSq = nums.reduce((acc, x) => acc + (x - mean) ** 2, 0);

  const q1Ms = round1(quantileR7(sorted, 0.25));
  const medianMs = round1(quantileR7(sorted, 0.5));
  const q3Ms = round1(quantileR7(sorted, 0.75));
  const iqrMs = round1(q3Ms - q1Ms);
  const sdMs = round1(Math.sqrt(sumSq / (n - 1)));

  return {
    count: n,
    medianMs,
    meanMs: round1(mean),
    sdMs,
    q1Ms,
    q3Ms,
    iqrMs,
    minMs: round1(sorted[0]),
    maxMs: round1(sorted[n - 1]),
  };
}

export function computeSessionSummary(modeId, trials = [], meta = {}) {
  const testTrials = (Array.isArray(trials) ? trials : []).filter(
    (t) => t && t.phase !== "practice"
  );

  let correctCount = 0;
  let correctInhibitionCount = 0;
  let wrongKeyCount = 0;
  let commissionCount = 0;
  let omissionCount = 0;
  let anticipationCount = 0;
  let procedureErrorCount = 0;

  const rtValues = [];
  const mtValues = [];
  const totalValues = [];

  for (const trial of testTrials) {
    switch (trial.outcome) {
      case "correct":
        correctCount += 1;
        if (typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs)) {
          rtValues.push(trial.rtMs);
        }
        if (typeof trial.mtMs === "number" && Number.isFinite(trial.mtMs)) {
          mtValues.push(trial.mtMs);
        }
        if (
          typeof trial.totalMs === "number" &&
          Number.isFinite(trial.totalMs)
        ) {
          totalValues.push(trial.totalMs);
        }
        break;
      case "correct_inhibition":
        correctInhibitionCount += 1;
        break;
      case "wrong_key":
        wrongKeyCount += 1;
        break;
      case "commission":
        commissionCount += 1;
        break;
      case "omission":
        omissionCount += 1;
        break;
      case "anticipation":
        anticipationCount += 1;
        break;
      case "procedure_error":
        procedureErrorCount += 1;
        break;
      default:
        break;
    }
  }

  const totalTrials = testTrials.length;
  const accuracyPct =
    totalTrials > 0
      ? round1(((correctCount + correctInhibitionCount) / totalTrials) * 100)
      : 0;

  const summary = {
    modeId,
    totalTrials,
    correctCount,
    correctInhibitionCount,
    wrongKeyCount,
    commissionCount,
    omissionCount,
    anticipationCount,
    procedureErrorCount,
    accuracyPct,
    rtStats: computeNumericStats(rtValues),
    mtStats: computeNumericStats(mtValues),
    totalStats: computeNumericStats(totalValues),
  };

  if (modeId === "DT-STRESS") {
    const profile = meta?.profile === "short" ? "short" : "standard";
    const defaultBaseline =
      TEST_MODES["DT-STRESS"].profiles[profile].initialLimitMs;
    const baselineLimitMs = round1(meta?.baselineLimitMs ?? defaultBaseline);

    let lastLimit = null;
    for (let i = testTrials.length - 1; i >= 0; i -= 1) {
      const val = testTrials[i].itemLimitMs;
      if (typeof val === "number" && Number.isFinite(val)) {
        lastLimit = val;
        break;
      }
    }

    const finalItemLimitMs = round1(
      meta?.finalItemLimitMs ?? lastLimit ?? baselineLimitMs
    );
    const totalElapsedMs =
      typeof meta?.totalElapsedMs === "number" &&
      Number.isFinite(meta.totalElapsedMs)
        ? meta.totalElapsedMs
        : 0;

    summary.baselineLimitMs = baselineLimitMs;
    summary.finalItemLimitMs = finalItemLimitMs;
    summary.effectivePacePerMin =
      totalElapsedMs > 0 ? round1(correctCount / (totalElapsedMs / 60000)) : 0;
    summary.stressResilienceScore =
      finalItemLimitMs > 0
        ? round1(accuracyPct * (baselineLimitMs / finalItemLimitMs))
        : 0;
  }

  return summary;
}
