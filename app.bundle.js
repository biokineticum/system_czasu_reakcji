/* Wygenerowano automatycznie przez build_standalone.mjs — nie edytuj ręcznie. */
(function () {
  "use strict";

// === src/core/keymap.js ===
/**
 * Mapowanie fizycznych elementów panelu SCHUHFRIED VTS na standardową klawiaturę QWERTY
 * oraz definicje 4 paradygmatów testów czasu reakcji.
 * Moduł wolny od zależności DOM/przeglądarki.
 */
const VTS_KEYS = Object.freeze({
  REST: Object.freeze({
    id: "REST",
    code: "Space",
    label: "SPACJA",
    colorHex: "#94a3b8",
    channel: "rest",
    vtsName: "Klucz spoczynkowy (Sensor/Rest Key)",
  }),
  WHITE: Object.freeze({
    id: "WHITE",
    code: "KeyS",
    label: "S (Biały)",
    colorHex: "#f8fafc",
    channel: "visual",
    vtsName: "Przycisk Biały",
  }),
  YELLOW: Object.freeze({
    id: "YELLOW",
    code: "KeyD",
    label: "D (Żółty)",
    colorHex: "#facc15",
    channel: "visual",
    vtsName: "Przycisk Żółty",
  }),
  RED: Object.freeze({
    id: "RED",
    code: "KeyF",
    label: "F (Czerwony)",
    colorHex: "#ef4444",
    channel: "visual",
    vtsName: "Przycisk Czerwony",
  }),
  GREEN: Object.freeze({
    id: "GREEN",
    code: "KeyJ",
    label: "J (Zielony)",
    colorHex: "#22c55e",
    channel: "visual",
    vtsName: "Przycisk Zielony",
  }),
  BLUE: Object.freeze({
    id: "BLUE",
    code: "KeyK",
    label: "K (Niebieski)",
    colorHex: "#3b82f6",
    channel: "visual",
    vtsName: "Przycisk Niebieski",
  }),
  TONE_LOW: Object.freeze({
    id: "TONE_LOW",
    code: "KeyR",
    label: "R (Ton niski)",
    colorHex: "#a855f7",
    channel: "audio",
    vtsName: "Sygnał akustyczny: Ton niski (350 Hz)",
  }),
  TONE_HIGH: Object.freeze({
    id: "TONE_HIGH",
    code: "KeyU",
    label: "U (Ton wysoki)",
    colorHex: "#ec4899",
    channel: "audio",
    vtsName: "Sygnał akustyczny: Ton wysoki (1100 Hz)",
  }),
  PEDAL_LEFT: Object.freeze({
    id: "PEDAL_LEFT",
    code: "KeyV",
    label: "V (Lewy pedał)",
    colorHex: "#14b8a6",
    channel: "pedal",
    vtsName: "Lewy pedał nożny",
  }),
  PEDAL_RIGHT: Object.freeze({
    id: "PEDAL_RIGHT",
    code: "KeyN",
    label: "N (Prawy pedał)",
    colorHex: "#f97316",
    channel: "pedal",
    vtsName: "Prawy pedał nożny",
  }),
});
const CODE_TO_VTS_KEY = Object.freeze(
  Object.fromEntries(Object.values(VTS_KEYS).map((entry) => [entry.code, entry]))
);
const OUTCOME_LABELS_PL = Object.freeze({
  correct: "Poprawna",
  correct_inhibition: "Poprawne wstrzymanie",
  anticipation: "Antycypacja (za wcześnie)",
  procedure_error: "Błąd procedury",
  wrong_key: "Błędny klawisz",
  commission: "Fałszywa reakcja",
  omission: "Pominięcie",
});
const TEST_MODES = Object.freeze({
  "RT-S1": Object.freeze({
    id: "RT-S1",
    name: "Prosty czas reakcji z kluczem spoczynkowym",
    vtsRef: "VTS RT Form S1",
    description:
      "Pomiar prostego czasu reakcji (RT) i czasu motorycznego (MT) przy użyciu klucza spoczynkowego SPACJA oraz przycisku celu D (Żółty).",
    usesRestKey: true,
    allowedCodes: Object.freeze(["Space", "KeyD"]),
    profiles: Object.freeze({
      standard: Object.freeze({
        practiceTrials: 3,
        testTrials: 20,
        foreperiodMinMs: 1500,
        foreperiodMaxMs: 3200,
        responseWindowMs: 2500,
        interTrialMs: 500,
      }),
      short: Object.freeze({
        practiceTrials: 2,
        testTrials: 4,
        foreperiodMinMs: 400,
        foreperiodMaxMs: 700,
        responseWindowMs: 2000,
        interTrialMs: 250,
      }),
    }),
  }),
  "RT-S3": Object.freeze({
    id: "RT-S3",
    name: "Czas reakcji z wyborem (wzrok + dźwięk)",
    vtsRef: "VTS RT Form S3/S4",
    description:
      "Pomiar czasu reakcji z wyborem i hamowaniem dystraktorów: przytrzymaj SPACJĘ, reaguj klawiszem D (żółty + ton 1000 Hz) lub F (czerwony + ton 400 Hz), wstrzymaj się przy białym kole.",
    usesRestKey: true,
    allowedCodes: Object.freeze(["Space", "KeyD", "KeyF"]),
    profiles: Object.freeze({
      standard: Object.freeze({
        practiceTrials: 3,
        testTrials: 24,
        foreperiodMinMs: 1500,
        foreperiodMaxMs: 3200,
        responseWindowMs: 2500,
        distractorWindowMs: 1800,
        interTrialMs: 500,
      }),
      short: Object.freeze({
        practiceTrials: 2,
        testTrials: 5,
        foreperiodMinMs: 400,
        foreperiodMaxMs: 700,
        responseWindowMs: 2000,
        distractorWindowMs: 900,
        interTrialMs: 250,
      }),
    }),
  }),
  "INHIB-GNG": Object.freeze({
    id: "INHIB-GNG",
    name: "Test hamowania reakcji Go / No-Go",
    vtsRef: "VTS INHIB Form S3/S13",
    description:
      "Szybka prezentacja bodźców bez klucza spoczynkowego: reaguj SPACJĄ na zielone koło (GO) i wstrzymaj reakcję na czerwony krzyż X (NO-GO).",
    usesRestKey: false,
    allowedCodes: Object.freeze(["Space"]),
    profiles: Object.freeze({
      standard: Object.freeze({
        practiceTrials: 3,
        testTrials: 30,
        foreperiodMinMs: 700,
        foreperiodMaxMs: 1200,
        responseWindowMs: 1400,
        interTrialMs: 300,
      }),
      short: Object.freeze({
        practiceTrials: 2,
        testTrials: 6,
        foreperiodMinMs: 300,
        foreperiodMaxMs: 450,
        responseWindowMs: 1000,
        interTrialMs: 150,
      }),
    }),
  }),
  "DT-STRESS": Object.freeze({
    id: "DT-STRESS",
    name: "Złożony test reaktywności pod presją (Determinacji)",
    vtsRef: "VTS DT Form S1 (adaptacyjny)",
    description:
      "Ciągły adaptacyjny strumień bodźców z 3 kanałów: 5 kolorów (S, D, F, J, K), 2 tony akustyczne (R — ton niski 350 Hz, U — ton wysoki 1100 Hz) oraz 2 pedały nożne (V — lewy, N — prawy).",
    usesRestKey: false,
    allowedCodes: Object.freeze([
      "KeyS",
      "KeyD",
      "KeyF",
      "KeyJ",
      "KeyK",
      "KeyR",
      "KeyU",
      "KeyV",
      "KeyN",
    ]),
    profiles: Object.freeze({
      standard: Object.freeze({
        practiceTrials: 4,
        testTrials: 35,
        foreperiodMinMs: 0,
        foreperiodMaxMs: 0,
        initialLimitMs: 2000,
        minLimitMs: 550,
        maxLimitMs: 2800,
        interTrialMs: 120,
      }),
      short: Object.freeze({
        practiceTrials: 2,
        testTrials: 8,
        foreperiodMinMs: 0,
        foreperiodMaxMs: 0,
        initialLimitMs: 1400,
        minLimitMs: 550,
        maxLimitMs: 2800,
        interTrialMs: 120,
      }),
    }),
  }),
});

// === src/core/prng.js ===
/**
 * Deterministyczny generator liczb pseudolosowych (Mulberry32)
 * oraz generator sekwencji prób dla 4 trybów VTS.
 */
function createRng(seed = 42) {
  const numericSeed = Number(seed);
  let state = (Number.isFinite(numericSeed) ? numericSeed : 42) >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function randomInt(rng, min, max) {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (hi <= lo) {
    return lo;
  }
  return Math.floor(rng() * (hi - lo + 1)) + lo;
}

function shuffleInPlace(array, rng) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

const DT_STIMULI = {
  visual: [
    {
      stimulusId: "dt_white",
      stimulusLabel: "Kolor Biały",
      channel: "visual",
      color: "#f8fafc",
      toneHz: null,
      expectedCode: "KeyS",
    },
    {
      stimulusId: "dt_yellow",
      stimulusLabel: "Kolor Żółty",
      channel: "visual",
      color: "#facc15",
      toneHz: null,
      expectedCode: "KeyD",
    },
    {
      stimulusId: "dt_red",
      stimulusLabel: "Kolor Czerwony",
      channel: "visual",
      color: "#ef4444",
      toneHz: null,
      expectedCode: "KeyF",
    },
    {
      stimulusId: "dt_green",
      stimulusLabel: "Kolor Zielony",
      channel: "visual",
      color: "#22c55e",
      toneHz: null,
      expectedCode: "KeyJ",
    },
    {
      stimulusId: "dt_blue",
      stimulusLabel: "Kolor Niebieski",
      channel: "visual",
      color: "#3b82f6",
      toneHz: null,
      expectedCode: "KeyK",
    },
  ],
  audio: [
    {
      stimulusId: "dt_tone_low",
      stimulusLabel: "Ton niski (350 Hz)",
      channel: "audio",
      color: "#a855f7",
      toneHz: 350,
      expectedCode: "KeyR",
    },
    {
      stimulusId: "dt_tone_high",
      stimulusLabel: "Ton wysoki (1100 Hz)",
      channel: "audio",
      color: "#ec4899",
      toneHz: 1100,
      expectedCode: "KeyU",
    },
  ],
  pedal: [
    {
      stimulusId: "dt_pedal_left",
      stimulusLabel: "Lewy pedał nożny",
      channel: "pedal",
      color: "#14b8a6",
      toneHz: null,
      expectedCode: "KeyV",
    },
    {
      stimulusId: "dt_pedal_right",
      stimulusLabel: "Prawy pedał nożny",
      channel: "pedal",
      color: "#f97316",
      toneHz: null,
      expectedCode: "KeyN",
    },
  ],
};

function buildRtS1Trials(cfg, count, rng) {
  const trials = [];
  for (let i = 0; i < count; i += 1) {
    trials.push({
      index: i,
      stimulusId: "yellow",
      stimulusLabel: "Żółte koło",
      channel: "visual",
      color: "#facc15",
      toneHz: null,
      expectedCode: "KeyD",
      isNoGo: false,
      foreperiodMs: randomInt(rng, cfg.foreperiodMinMs, cfg.foreperiodMaxMs),
      responseWindowMs: cfg.responseWindowMs,
      interTrialMs: cfg.interTrialMs,
    });
  }
  return trials;
}

function buildRtS3Trials(cfg, count, phase, rng) {
  const templates = {
    A: {
      stimulusId: "yellow",
      stimulusLabel: "Żółte koło + ton 1000 Hz",
      channel: "audiovisual",
      color: "#facc15",
      toneHz: 1000,
      expectedCode: "KeyD",
      isNoGo: false,
      responseWindowMs: cfg.responseWindowMs,
    },
    B: {
      stimulusId: "red_choice",
      stimulusLabel: "Czerwone koło + ton 400 Hz",
      channel: "audiovisual",
      color: "#ef4444",
      toneHz: 400,
      expectedCode: "KeyF",
      isNoGo: false,
      responseWindowMs: cfg.responseWindowMs,
    },
    C: {
      stimulusId: "distractor_white",
      stimulusLabel: "Białe koło (dystraktor)",
      channel: "visual",
      color: "#f8fafc",
      toneHz: null,
      expectedCode: null,
      isNoGo: true,
      responseWindowMs: cfg.distractorWindowMs,
    },
  };

  const chosen = [];
  if (phase === "practice") {
    if (count >= 3) {
      chosen.push(templates.A, templates.B, templates.C);
    } else if (count === 2) {
      chosen.push(templates.A, templates.C);
    } else if (count === 1) {
      chosen.push(templates.A);
    }
    while (chosen.length < count) {
      const r = rng();
      chosen.push(r < 0.375 ? templates.A : r < 0.75 ? templates.B : templates.C);
    }
  } else {
    if (count >= 3) {
      chosen.push(templates.A, templates.B, templates.C);
    }
    while (chosen.length < count) {
      const r = rng();
      chosen.push(r < 0.375 ? templates.A : r < 0.75 ? templates.B : templates.C);
    }
  }

  shuffleInPlace(chosen, rng);

  return chosen.map((tpl, index) => ({
    index,
    stimulusId: tpl.stimulusId,
    stimulusLabel: tpl.stimulusLabel,
    channel: tpl.channel,
    color: tpl.color,
    toneHz: tpl.toneHz,
    expectedCode: tpl.expectedCode,
    isNoGo: tpl.isNoGo,
    foreperiodMs: randomInt(rng, cfg.foreperiodMinMs, cfg.foreperiodMaxMs),
    responseWindowMs: tpl.responseWindowMs,
    interTrialMs: cfg.interTrialMs,
  }));
}

function buildInhibGngTrials(cfg, count, phase, rng) {
  const goTpl = {
    stimulusId: "go_green",
    stimulusLabel: "Zielone koło (GO)",
    channel: "visual",
    color: "#22c55e",
    toneHz: null,
    expectedCode: "Space",
    isNoGo: false,
  };
  const noGoTpl = {
    stimulusId: "nogo_red",
    stimulusLabel: "Czerwony krzyż X (NO-GO)",
    channel: "visual",
    color: "#ef4444",
    toneHz: null,
    expectedCode: null,
    isNoGo: true,
  };

  const chosen = [];
  if (phase === "practice") {
    const noGoCount = count >= 2 ? 1 : 0;
    const goCount = count - noGoCount;
    for (let i = 0; i < goCount; i += 1) chosen.push(goTpl);
    for (let i = 0; i < noGoCount; i += 1) chosen.push(noGoTpl);
  } else {
    const minGo = Math.min(3, count);
    const minNoGo = Math.min(2, Math.max(0, count - minGo));
    for (let i = 0; i < minGo; i += 1) chosen.push(goTpl);
    for (let i = 0; i < minNoGo; i += 1) chosen.push(noGoTpl);
    while (chosen.length < count) {
      chosen.push(rng() < 0.7 ? goTpl : noGoTpl);
    }
  }

  shuffleInPlace(chosen, rng);

  return chosen.map((tpl, index) => ({
    index,
    stimulusId: tpl.stimulusId,
    stimulusLabel: tpl.stimulusLabel,
    channel: tpl.channel,
    color: tpl.color,
    toneHz: tpl.toneHz,
    expectedCode: tpl.expectedCode,
    isNoGo: tpl.isNoGo,
    foreperiodMs: randomInt(rng, cfg.foreperiodMinMs, cfg.foreperiodMaxMs),
    responseWindowMs: cfg.responseWindowMs,
    interTrialMs: cfg.interTrialMs,
  }));
}

function pickDtStimulus(rng) {
  const r = rng();
  if (r < 0.56) {
    const list = DT_STIMULI.visual;
    return list[randomInt(rng, 0, list.length - 1)];
  }
  if (r < 0.78) {
    const list = DT_STIMULI.audio;
    return list[randomInt(rng, 0, list.length - 1)];
  }
  const list = DT_STIMULI.pedal;
  return list[randomInt(rng, 0, list.length - 1)];
}

function buildDtStressTrials(cfg, count, phase, rng) {
  const chosen = [];
  const all9 = [
    ...DT_STIMULI.visual,
    ...DT_STIMULI.audio,
    ...DT_STIMULI.pedal,
  ];

  if (phase === "test" && count >= 9) {
    // Gwarancja obecności wszystkich 9 bodźców z 3 kanałów w profilu standardowym
    for (const item of all9) {
      chosen.push(item);
    }
  } else if (count >= 3) {
    // Gwarancja obecności wszystkich 3 kanałów (wzrok, dźwięk, pedał)
    chosen.push(
      DT_STIMULI.visual[randomInt(rng, 0, DT_STIMULI.visual.length - 1)],
      DT_STIMULI.audio[randomInt(rng, 0, DT_STIMULI.audio.length - 1)],
      DT_STIMULI.pedal[randomInt(rng, 0, DT_STIMULI.pedal.length - 1)]
    );
  }

  while (chosen.length < count) {
    chosen.push(pickDtStimulus(rng));
  }

  shuffleInPlace(chosen, rng);

  // Delikatne rozdzielenie dwóch identycznych kolejnych bodźców bez zmiany składu
  for (let i = 1; i < chosen.length; i += 1) {
    if (chosen[i].stimulusId === chosen[i - 1].stimulusId) {
      const swapIdx = chosen.findIndex(
        (item, idx) => idx > i && item.stimulusId !== chosen[i - 1].stimulusId
      );
      if (swapIdx !== -1) {
        [chosen[i], chosen[swapIdx]] = [chosen[swapIdx], chosen[i]];
      }
    }
  }

  return chosen.map((tpl, index) => ({
    index,
    stimulusId: tpl.stimulusId,
    stimulusLabel: tpl.stimulusLabel,
    channel: tpl.channel,
    color: tpl.color,
    toneHz: tpl.toneHz,
    expectedCode: tpl.expectedCode,
    isNoGo: false,
    foreperiodMs: 0,
    responseWindowMs: cfg.initialLimitMs,
    interTrialMs: cfg.interTrialMs,
  }));
}
function generateTrials(
  modeId,
  profile = "standard",
  seed = 42,
  phase = "test",
  customCount = null
) {
  const mode = TEST_MODES[modeId];
  if (!mode) {
    throw new Error(`Nieznany tryb testowy: ${modeId}`);
  }
  const cfg = mode.profiles[profile] || mode.profiles.standard;
  const hasCustomTestCount =
    phase === "test" &&
    typeof customCount === "number" &&
    Number.isInteger(customCount) &&
    customCount >= 1;
  const count =
    phase === "practice"
      ? cfg.practiceTrials
      : hasCustomTestCount
        ? Math.min(200, customCount)
        : cfg.testTrials;

  const baseSeed = (Number.isFinite(Number(seed)) ? Number(seed) : 42) >>> 0;
  const phaseSalt = phase === "practice" ? 0x9e3779b9 : 0;
  const rng = createRng((baseSeed ^ phaseSalt) >>> 0);

  switch (modeId) {
    case "RT-S1":
      return buildRtS1Trials(cfg, count, rng);
    case "RT-S3":
      return buildRtS3Trials(cfg, count, phase, rng);
    case "INHIB-GNG":
      return buildInhibGngTrials(cfg, count, phase, rng);
    case "DT-STRESS":
      return buildDtStressTrials(cfg, count, phase, rng);
    default:
      throw new Error(`Nieobsługiwany tryb testowy: ${modeId}`);
  }
}

// === src/core/metrics.js ===
/**
 * Moduł wyliczania statystyk badawczych VTS:
 * kwartyle metodą interpolacji liniowej R-7, odchylenie próbkowe SD,
 * metryki sesji oraz wskaźniki adaptacyjne DT-STRESS.
 */
function round1(value) {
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
function computeNumericStats(values) {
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
function computeSessionSummary(modeId, trials = [], meta = {}) {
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

// === src/core/export.js ===
/**
 * Moduł eksportu wyników sesji badawczych do CSV (UTF-8 BOM, RFC 4180) oraz JSON.
 */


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
function exportResultsToCsv(sessionPayload = {}) {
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
function exportResultsToJson(sessionPayload = {}) {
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

// === src/core/engine.js ===
/**
 * Czysty, deterministyczny silnik maszyny stanów testów czasu reakcji VTS.
 * Brak zależności od DOM, window, document ani performance — cały czas
 * dostarczany jawnie przez argument `nowMs`.
 */
class ReactionTestSession {
  constructor({
    modeId,
    profile = "standard",
    seed = 42,
    phase = "test",
    minValidRtMs = 100,
    customTrials = null,
    testTrialsCount = null,
  } = {}) {
    const mode = TEST_MODES[modeId];
    if (!mode) {
      throw new Error(`Nieznany tryb testowy: ${modeId}`);
    }

    this.modeId = modeId;
    this.mode = mode;
    this.profile = profile === "short" ? "short" : "standard";
    this.profileConfig = mode.profiles[this.profile] || mode.profiles.standard;
    this.seed = seed;
    this.phase = phase === "practice" ? "practice" : "test";

    const parsedMinRt = Number(minValidRtMs);
    this.minValidRtMs =
      Number.isFinite(parsedMinRt) && parsedMinRt >= 0
        ? Math.min(150, parsedMinRt)
        : 100;

    this.trials = Array.isArray(customTrials)
      ? customTrials.map((trial, idx) => ({
          ...trial,
          index: trial.index ?? idx,
        }))
      : generateTrials(this.modeId, this.profile, this.seed, this.phase, testTrialsCount);

    this.status = "IDLE";
    this.subState = null;
    this.restKeyDown = false;
    this.trialIndex = 0;
    this.currentItemLimitMs =
      this.modeId === "DT-STRESS" ? this.profileConfig.initialLimitMs : null;
    this.consecutiveCorrect = 0;

    this.records = [];
    this.lastFeedback = null;

    this.sessionStartMs = null;
    this.sessionEndMs = null;
    this.lastNowMs = null;
    this.foreperiodStartMs = null;
    this.tStimulus = null;
    this.tRelease = null;
    this.interTrialStartMs = null;
    this.awaitingStimulusRender = false;
  }

  _getCurrentTrial() {
    if (this.trialIndex < 0 || this.trialIndex >= this.trials.length) {
      return null;
    }
    return this.trials[this.trialIndex];
  }

  _beginTrial(nowMs) {
    this.tStimulus = null;
    this.tRelease = null;

    if (this.trialIndex >= this.trials.length) {
      this.status = "COMPLETED";
      this.subState = null;
      this.awaitingStimulusRender = false;
      this.sessionEndMs = nowMs;
      return {
        status: this.status,
        shouldShowStimulus: false,
      };
    }

    if (this.mode.usesRestKey) {
      this.status = "WAITING_REST";
      this.subState = this.restKeyDown ? "NEED_RELEASE" : "READY_FOR_HOLD";
      this.awaitingStimulusRender = false;
      return {
        status: this.status,
        shouldShowStimulus: false,
      };
    }

    const trial = this._getCurrentTrial();
    this.status = "FOREPERIOD";
    this.subState = null;
    this.foreperiodStartMs = nowMs;

    if (this.modeId === "DT-STRESS" || (trial.foreperiodMs ?? 0) <= 0) {
      this.awaitingStimulusRender = true;
      return {
        status: this.status,
        shouldShowStimulus: true,
      };
    }

    this.awaitingStimulusRender = false;
    return {
      status: this.status,
      shouldShowStimulus: false,
    };
  }

  _getActiveTrialLimitMs(trial) {
    if (this.modeId === "DT-STRESS") {
      return this.currentItemLimitMs ?? trial.responseWindowMs;
    }
    return trial.responseWindowMs;
  }

  _recordOutcome(nowMs, { outcome, pressedCode = null, rtMs = null, mtMs = null, totalMs = null }) {
    const trial = this._getCurrentTrial();
    if (!trial) {
      return null;
    }

    const itemLimitMs =
      this.modeId === "DT-STRESS"
        ? round1(this._getActiveTrialLimitMs(trial))
        : null;

    const record = {
      trialIndex: trial.index ?? this.trialIndex,
      phase: this.phase,
      stimulusId: trial.stimulusId,
      stimulusLabel: trial.stimulusLabel,
      channel: trial.channel,
      expectedCode: trial.expectedCode ?? null,
      pressedCode: pressedCode ?? null,
      outcome,
      outcomeLabel: OUTCOME_LABELS_PL[outcome] ?? outcome,
      rtMs: round1(rtMs),
      mtMs: round1(mtMs),
      totalMs: round1(totalMs),
      itemLimitMs,
    };

    this.records.push(record);
    this.lastFeedback = {
      trialIndex: record.trialIndex,
      outcome: record.outcome,
      outcomeLabel: record.outcomeLabel,
      rtMs: record.rtMs,
      mtMs: record.mtMs,
      totalMs: record.totalMs,
    };

    if (this.modeId === "DT-STRESS" && this.phase === "test") {
      const minLimit = this.profileConfig.minLimitMs ?? 550;
      const maxLimit = this.profileConfig.maxLimitMs ?? 2800;

      if (outcome === "correct") {
        this.consecutiveCorrect += 1;
        if (this.consecutiveCorrect >= 2) {
          this.currentItemLimitMs = Math.max(
            minLimit,
            Math.round(this.currentItemLimitMs * 0.9)
          );
          this.consecutiveCorrect = 0;
        }
      } else if (outcome === "wrong_key" || outcome === "omission") {
        this.consecutiveCorrect = 0;
        this.currentItemLimitMs = Math.min(
          maxLimit,
          Math.round(this.currentItemLimitMs * 1.12)
        );
      } else {
        this.consecutiveCorrect = 0;
      }
    }

    this.tStimulus = null;
    this.tRelease = null;
    this.awaitingStimulusRender = false;

    const isLastTrial = this.trialIndex >= this.trials.length - 1;
    if (isLastTrial) {
      this.trialIndex += 1;
      this.status = "COMPLETED";
      this.subState = null;
      this.sessionEndMs = nowMs;
    } else {
      this.status = "INTER_TRIAL";
      this.subState = null;
      this.interTrialStartMs = nowMs;
    }

    return record;
  }

  start(nowMs = 0) {
    this.lastNowMs = nowMs;
    this.sessionStartMs = nowMs;
    this.sessionEndMs = null;
    this.trialIndex = 0;
    this.records = [];
    this.lastFeedback = null;
    this.consecutiveCorrect = 0;
    this.currentItemLimitMs =
      this.modeId === "DT-STRESS" ? this.profileConfig.initialLimitMs : null;

    if (this.trials.length === 0) {
      this.status = "COMPLETED";
      this.subState = null;
      this.sessionEndMs = nowMs;
      return {
        status: this.status,
        shouldShowStimulus: false,
      };
    }

    return this._beginTrial(nowMs);
  }

  onStimulusRendered(nowMs) {
    this.lastNowMs = nowMs;
    if (this.status !== "FOREPERIOD") {
      return { status: this.status };
    }
    this.tStimulus = nowMs;
    this.tRelease = null;
    this.status = "STIMULUS_ACTIVE";
    this.awaitingStimulusRender = false;
    return {
      status: this.status,
      tStimulus: this.tStimulus,
      trial: this._getCurrentTrial(),
    };
  }

  handleKeyDown(code, nowMs, isRepeat = false) {
    this.lastNowMs = nowMs;

    if (isRepeat === true) {
      return { ignored: true, reason: "repeat", status: this.status };
    }

    if (code === "Space") {
      this.restKeyDown = true;
    }

    if (this.status === "IDLE" || this.status === "COMPLETED") {
      return { ignored: true, reason: "inactive_session", status: this.status };
    }

    if (!this.mode.allowedCodes.includes(code)) {
      return { ignored: true, reason: "disallowed_key", status: this.status };
    }

    if (this.status === "INTER_TRIAL") {
      return { ignored: true, reason: "inter_trial", status: this.status };
    }

    const trial = this._getCurrentTrial();
    if (!trial) {
      return { ignored: true, reason: "no_trial", status: this.status };
    }

    if (this.status === "WAITING_REST") {
      if (code === "Space" && this.subState === "READY_FOR_HOLD") {
        this.status = "FOREPERIOD";
        this.subState = null;
        this.foreperiodStartMs = nowMs;
        this.awaitingStimulusRender = false;
        return {
          status: this.status,
          foreperiodStarted: true,
        };
      }
      return { ignored: true, reason: "waiting_rest", status: this.status };
    }

    if (this.status === "FOREPERIOD") {
      if (this.mode.usesRestKey) {
        if (code !== "Space") {
          const record = this._recordOutcome(nowMs, {
            outcome: "anticipation",
            pressedCode: code,
            rtMs: null,
            mtMs: null,
            totalMs: null,
          });
          return { status: this.status, record };
        }
        return { ignored: true, reason: "holding_rest", status: this.status };
      }

      if (this.modeId === "INHIB-GNG" && code === "Space") {
        const record = this._recordOutcome(nowMs, {
          outcome: "anticipation",
          pressedCode: "Space",
          rtMs: null,
          mtMs: null,
          totalMs: null,
        });
        return { status: this.status, record };
      }

      return { ignored: true, reason: "foreperiod", status: this.status };
    }

    if (this.status === "STIMULUS_ACTIVE") {
      if (this.mode.usesRestKey) {
        if (trial.isNoGo) {
          if (code !== "Space") {
            const elapsed = nowMs - this.tStimulus;
            const record = this._recordOutcome(nowMs, {
              outcome: "commission",
              pressedCode: code,
              rtMs: elapsed,
              mtMs: null,
              totalMs: elapsed,
            });
            return { status: this.status, record };
          }
          return { ignored: true, reason: "holding_rest", status: this.status };
        }

        // Go trial in RT-S1 / RT-S3 while restKeyDown === true
        if (code !== "Space") {
          const record = this._recordOutcome(nowMs, {
            outcome: "procedure_error",
            pressedCode: code,
            rtMs: null,
            mtMs: null,
            totalMs: null,
          });
          return { status: this.status, record };
        }
        return { ignored: true, reason: "rest_already_active", status: this.status };
      }

      if (this.modeId === "INHIB-GNG") {
        if (code !== "Space") {
          return { ignored: true, reason: "disallowed_key", status: this.status };
        }
        const elapsed = nowMs - this.tStimulus;
        if (trial.isNoGo) {
          const record = this._recordOutcome(nowMs, {
            outcome: "commission",
            pressedCode: "Space",
            rtMs: elapsed,
            mtMs: null,
            totalMs: elapsed,
          });
          return { status: this.status, record };
        }
        if (elapsed + 1e-9 < this.minValidRtMs) {
          const record = this._recordOutcome(nowMs, {
            outcome: "anticipation",
            pressedCode: "Space",
            rtMs: elapsed,
            mtMs: null,
            totalMs: null,
          });
          return { status: this.status, record };
        }
        const record = this._recordOutcome(nowMs, {
          outcome: "correct",
          pressedCode: "Space",
          rtMs: elapsed,
          mtMs: null,
          totalMs: elapsed,
        });
        return { status: this.status, record };
      }

      if (this.modeId === "DT-STRESS") {
        const elapsed = nowMs - this.tStimulus;
        if (elapsed + 1e-9 < this.minValidRtMs) {
          const record = this._recordOutcome(nowMs, {
            outcome: "anticipation",
            pressedCode: code,
            rtMs: elapsed,
            mtMs: null,
            totalMs: null,
          });
          return { status: this.status, record };
        }
        const isCorrect = code === trial.expectedCode;
        const record = this._recordOutcome(nowMs, {
          outcome: isCorrect ? "correct" : "wrong_key",
          pressedCode: code,
          rtMs: elapsed,
          mtMs: null,
          totalMs: elapsed,
        });
        return { status: this.status, record };
      }
    }

    if (this.status === "WAIT_TARGET_PRESS") {
      if (code === "Space") {
        return { ignored: true, reason: "space_ignored_in_wait_target", status: this.status };
      }
      const rtMs = this.tRelease - this.tStimulus;
      const mtMs = Math.max(0, nowMs - this.tRelease);
      const totalMs = rtMs + mtMs;
      const isCorrect = code === trial.expectedCode;
      const record = this._recordOutcome(nowMs, {
        outcome: isCorrect ? "correct" : "wrong_key",
        pressedCode: code,
        rtMs,
        mtMs,
        totalMs,
      });
      return { status: this.status, record };
    }

    return { ignored: true, status: this.status };
  }

  handleKeyUp(code, nowMs) {
    this.lastNowMs = nowMs;

    if (code === "Space") {
      this.restKeyDown = false;
    } else {
      return { ignored: true, reason: "non_rest_keyup", status: this.status };
    }

    if (this.status === "WAITING_REST") {
      if (this.subState === "NEED_RELEASE") {
        this.subState = "READY_FOR_HOLD";
        return {
          status: this.status,
          subState: this.subState,
        };
      }
      return { ignored: true, status: this.status };
    }

    if (!this.mode.usesRestKey) {
      return { ignored: true, status: this.status };
    }

    if (this.status === "FOREPERIOD") {
      const record = this._recordOutcome(nowMs, {
        outcome: "anticipation",
        pressedCode: "Space",
        rtMs: null,
        mtMs: null,
        totalMs: null,
      });
      return { status: this.status, record };
    }

    if (this.status === "STIMULUS_ACTIVE") {
      const trial = this._getCurrentTrial();
      if (!trial) {
        return { ignored: true, status: this.status };
      }

      const elapsed = nowMs - this.tStimulus;
      if (trial.isNoGo) {
        const record = this._recordOutcome(nowMs, {
          outcome: "commission",
          pressedCode: "Space",
          rtMs: elapsed,
          mtMs: null,
          totalMs: elapsed,
        });
        return { status: this.status, record };
      }

      if (elapsed + 1e-9 < this.minValidRtMs) {
        const record = this._recordOutcome(nowMs, {
          outcome: "anticipation",
          pressedCode: "Space",
          rtMs: elapsed,
          mtMs: null,
          totalMs: null,
        });
        return { status: this.status, record };
      }

      this.tRelease = nowMs;
      this.status = "WAIT_TARGET_PRESS";
      return {
        status: this.status,
        rtMs: round1(elapsed),
      };
    }

    return { ignored: true, status: this.status };
  }

  tick(nowMs) {
    this.lastNowMs = nowMs;
    const trial = this._getCurrentTrial();

    if (this.status === "FOREPERIOD" && trial) {
      const foreperiodMs = trial.foreperiodMs ?? 0;
      if (nowMs - this.foreperiodStartMs >= foreperiodMs) {
        this.awaitingStimulusRender = true;
        return {
          status: this.status,
          shouldShowStimulus: true,
        };
      }
      return {
        status: this.status,
        shouldShowStimulus: false,
      };
    }

    if (
      (this.status === "STIMULUS_ACTIVE" ||
        this.status === "WAIT_TARGET_PRESS") &&
      trial
    ) {
      const limitMs = this._getActiveTrialLimitMs(trial);
      if (nowMs - this.tStimulus >= limitMs) {
        const outcome = trial.isNoGo ? "correct_inhibition" : "omission";
        const record = this._recordOutcome(nowMs, {
          outcome,
          pressedCode: null,
          rtMs: null,
          mtMs: null,
          totalMs: null,
        });
        return {
          status: this.status,
          shouldShowStimulus: false,
          record,
        };
      }
      return {
        status: this.status,
        shouldShowStimulus: false,
      };
    }

    if (this.status === "INTER_TRIAL" && trial) {
      const interTrialMs = trial.interTrialMs ?? 0;
      if (nowMs - this.interTrialStartMs >= interTrialMs) {
        this.trialIndex += 1;
        return this._beginTrial(nowMs);
      }
      return {
        status: this.status,
        shouldShowStimulus: false,
      };
    }

    return {
      status: this.status,
      shouldShowStimulus: false,
    };
  }

  getState() {
    return {
      status: this.status,
      phase: this.phase,
      trialIndex: this.trialIndex,
      totalTrials: this.trials.length,
      currentTrial: this._getCurrentTrial(),
      subState: this.subState,
      restKeyDown: this.restKeyDown,
      currentItemLimitMs: this.currentItemLimitMs,
      lastFeedback: this.lastFeedback,
      summary: this.status === "COMPLETED" ? this.getSummary() : null,
    };
  }

  getTrialRecords() {
    return [...this.records];
  }

  getSummary() {
    const endMs = this.sessionEndMs ?? this.lastNowMs ?? this.sessionStartMs ?? 0;
    const startMs = this.sessionStartMs ?? 0;
    const totalElapsedMs = Math.max(0, endMs - startMs);

    const meta = {
      profile: this.profile,
      totalElapsedMs,
    };

    if (this.modeId === "DT-STRESS") {
      meta.baselineLimitMs = this.profileConfig.initialLimitMs;
      meta.finalItemLimitMs = this.currentItemLimitMs;
    }

    return computeSessionSummary(this.modeId, this.records, meta);
  }
}

// === src/app/audio.js ===
/**
 * Syntezator Web Audio API dla bodźców akustycznych i informacji zwrotnej VTS.
 * Odporny na brak wsparcia AudioContext lub tryb wyciszony / headless.
 */
function createAudioEngine({ enabled = true } = {}) {
  let audioEnabled = Boolean(enabled);
  let ctx = null;

  function ensureContext() {
    if (!audioEnabled) return null;
    if (ctx) {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        try {
          ctx.resume().catch(() => {});
        } catch {
          // Ignorujemy ograniczenia autoplay
        }
      }
      return ctx;
    }
    try {
      const AudioCtx =
        typeof window !== "undefined"
          ? window.AudioContext || window.webkitAudioContext
          : null;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      ctx = null;
      return null;
    }
  }

  function setEnabled(nextEnabled) {
    audioEnabled = Boolean(nextEnabled);
  }

  function isEnabled() {
    return audioEnabled;
  }

  function playTone(freqHz, durationMs = 180, type = "sine", peakGain = 0.16) {
    if (!audioEnabled || !Number.isFinite(freqHz) || freqHz <= 0) {
      return false;
    }
    const audioCtx = ensureContext();
    if (!audioCtx) return false;

    try {
      const now = audioCtx.currentTime;
      const durationSec = Math.max(0.03, durationMs / 1000);
      const attackSec = Math.min(0.012, durationSec * 0.2);
      const releaseSec = Math.min(0.03, durationSec * 0.35);

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqHz, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + attackSec);
      gain.gain.setValueAtTime(peakGain, Math.max(now + attackSec, now + durationSec - releaseSec));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.01);
      return true;
    } catch {
      return false;
    }
  }

  function playStimulusTone(freqHz) {
    if (freqHz === 1000) {
      return playTone(1000, 220, "sine", 0.18);
    }
    if (freqHz === 400) {
      return playTone(400, 220, "triangle", 0.2);
    }
    if (freqHz === 350) {
      return playTone(350, 260, "triangle", 0.22);
    }
    if (freqHz === 1100) {
      return playTone(1100, 260, "sine", 0.18);
    }
    return playTone(freqHz, 200, "sine", 0.16);
  }

  function playFeedbackTone(outcome) {
    if (!audioEnabled) return false;
    if (outcome === "correct" || outcome === "correct_inhibition") {
      return playTone(880, 90, "sine", 0.1);
    }
    return playTone(220, 180, "sawtooth", 0.1);
  }

  function playTestKeyTone(code) {
    if (code === "KeyR") {
      return playStimulusTone(350);
    }
    if (code === "KeyU") {
      return playStimulusTone(1100);
    }
    return false;
  }

  return {
    ensureContext,
    setEnabled,
    isEnabled,
    playTone,
    playStimulusTone,
    playFeedbackTone,
    playTestKeyTone,
  };
}

// === src/app/panelView.js ===
/**
 * Widok wirtualnego panelu VTS (odpowiednik SCHUHFRIED Standard Panel + pedały nożne).
 */
const VTS_PANEL_KEYS = Object.freeze([
  {
    code: "KeyS",
    keyLabel: "S",
    namePl: "Biały",
    rolePl: "Przycisk biały",
    group: "colors",
    swatchClass: "swatch-white",
  },
  {
    code: "KeyD",
    keyLabel: "D",
    namePl: "Żółty",
    rolePl: "Przycisk żółty",
    group: "colors",
    swatchClass: "swatch-yellow",
  },
  {
    code: "KeyF",
    keyLabel: "F",
    namePl: "Czerwony",
    rolePl: "Przycisk czerwony",
    group: "colors",
    swatchClass: "swatch-red",
  },
  {
    code: "KeyJ",
    keyLabel: "J",
    namePl: "Zielony",
    rolePl: "Przycisk zielony",
    group: "colors",
    swatchClass: "swatch-green",
  },
  {
    code: "KeyK",
    keyLabel: "K",
    namePl: "Niebieski",
    rolePl: "Przycisk niebieski",
    group: "colors",
    swatchClass: "swatch-blue",
  },
  {
    code: "KeyR",
    keyLabel: "R",
    namePl: "Ton niski (350 Hz)",
    rolePl: "Sygnał akustyczny niski",
    group: "audio",
    swatchClass: "swatch-tone-low",
  },
  {
    code: "KeyU",
    keyLabel: "U",
    namePl: "Ton wysoki (1100 Hz)",
    rolePl: "Sygnał akustyczny wysoki",
    group: "audio",
    swatchClass: "swatch-tone-high",
  },
  {
    code: "Space",
    keyLabel: "SPACJA",
    namePl: "Klucz spoczynkowy",
    rolePl: "Klucz spoczynkowy / GO",
    group: "rest",
    swatchClass: "swatch-rest",
  },
  {
    code: "KeyV",
    keyLabel: "V",
    namePl: "Lewy pedał",
    rolePl: "Pedał nożny lewy",
    group: "pedals",
    swatchClass: "swatch-pedal",
  },
  {
    code: "KeyN",
    keyLabel: "N",
    namePl: "Prawy pedał",
    rolePl: "Pedał nożny prawy",
    group: "pedals",
    swatchClass: "swatch-pedal",
  },
]);
function createVirtualPanelView(containerEl) {
  const keyElements = new Map();

  function buildKeyButton(item) {
    const el = document.createElement("div");
    el.className = `vts-key-card ${item.swatchClass}`;
    el.setAttribute("data-testid", `vts-key-${item.code}`);
    el.setAttribute("data-code", item.code);
    el.setAttribute("data-pressed", "false");
    el.setAttribute("role", "status");

    const topRow = document.createElement("div");
    topRow.className = "vts-key-top";

    const kbd = document.createElement("span");
    kbd.className = "vts-key-cap";
    kbd.textContent = item.keyLabel;

    const dot = document.createElement("span");
    dot.className = "vts-key-dot";
    dot.setAttribute("aria-hidden", "true");

    topRow.appendChild(kbd);
    topRow.appendChild(dot);

    const label = document.createElement("div");
    label.className = "vts-key-name";
    label.textContent = item.namePl;

    const status = document.createElement("div");
    status.className = "vts-key-state";
    status.textContent = "ZWOLNIONY";

    el.appendChild(topRow);
    el.appendChild(label);
    el.appendChild(status);

    keyElements.set(item.code, { el, status });
    return el;
  }

  function render() {
    containerEl.innerHTML = "";

    const colorsSection = document.createElement("div");
    colorsSection.className = "vts-panel-section";
    const colorsTitle = document.createElement("div");
    colorsTitle.className = "vts-panel-section-title";
    colorsTitle.textContent = "Przyciski kolorowe panelu VTS";
    const colorsRow = document.createElement("div");
    colorsRow.className = "vts-panel-row vts-panel-colors";
    for (const item of VTS_PANEL_KEYS.filter((k) => k.group === "colors")) {
      colorsRow.appendChild(buildKeyButton(item));
    }
    colorsSection.appendChild(colorsTitle);
    colorsSection.appendChild(colorsRow);

    const audioSection = document.createElement("div");
    audioSection.className = "vts-panel-section";
    const audioTitle = document.createElement("div");
    audioTitle.className = "vts-panel-section-title";
    audioTitle.textContent = "Kanał bodźców akustycznych";
    const audioRow = document.createElement("div");
    audioRow.className = "vts-panel-row vts-panel-audio";
    for (const item of VTS_PANEL_KEYS.filter((k) => k.group === "audio")) {
      audioRow.appendChild(buildKeyButton(item));
    }
    audioSection.appendChild(audioTitle);
    audioSection.appendChild(audioRow);

    const restSection = document.createElement("div");
    restSection.className = "vts-panel-section";
    const restTitle = document.createElement("div");
    restTitle.className = "vts-panel-section-title";
    restTitle.textContent = "Klucz spoczynkowy / przycisk główny";
    const restRow = document.createElement("div");
    restRow.className = "vts-panel-row vts-panel-rest";
    for (const item of VTS_PANEL_KEYS.filter((k) => k.group === "rest")) {
      restRow.appendChild(buildKeyButton(item));
    }
    restSection.appendChild(restTitle);
    restSection.appendChild(restRow);

    const pedalsSection = document.createElement("div");
    pedalsSection.className = "vts-panel-section";
    const pedalsTitle = document.createElement("div");
    pedalsTitle.className = "vts-panel-section-title";
    pedalsTitle.textContent = "Pedały nożne";
    const pedalsRow = document.createElement("div");
    pedalsRow.className = "vts-panel-row vts-panel-pedals";
    for (const item of VTS_PANEL_KEYS.filter((k) => k.group === "pedals")) {
      pedalsRow.appendChild(buildKeyButton(item));
    }
    pedalsSection.appendChild(pedalsTitle);
    pedalsSection.appendChild(pedalsRow);

    containerEl.appendChild(colorsSection);
    containerEl.appendChild(audioSection);
    containerEl.appendChild(restSection);
    containerEl.appendChild(pedalsSection);
  }

  function setKeyPressed(code, isPressed, holdMs = null) {
    const entry = keyElements.get(code);
    if (!entry) return;
    const pressedStr = isPressed ? "true" : "false";
    entry.el.setAttribute("data-pressed", pressedStr);
    entry.el.classList.toggle("is-pressed", Boolean(isPressed));
    if (isPressed) {
      entry.status.textContent = "WCIŚNIĘTY";
    } else if (typeof holdMs === "number" && Number.isFinite(holdMs)) {
      const rounded = Math.round(holdMs * 10) / 10;
      entry.status.textContent = `ZWOLNIONY (${rounded.toFixed(1)} ms)`;
    } else {
      entry.status.textContent = "ZWOLNIONY";
    }
  }

  function resetAll() {
    for (const code of keyElements.keys()) {
      setKeyPressed(code, false, null);
    }
  }

  render();

  return {
    setKeyPressed,
    resetAll,
  };
}

// === src/app/storage.js ===
/**
 * Trwałe przechowywanie konfiguracji badawczej i historii zakończonych sesji
 * w localStorage (z bezpieczną obsługą błędów).
 */

const CONFIG_STORAGE_KEY = "vts_kb_config_v2";
const HISTORY_STORAGE_KEY = "vts_kb_history_v1";
const MAX_HISTORY_ITEMS = 25;
const DEFAULT_CONFIG = Object.freeze({
  profile: "standard",
  practiceEnabled: true,
  audioEnabled: true,
  seed: null,
  participantId: "BADANY-01",
  testTrialsCount: null,
});
function sanitizeTestTrialsCount(rawCount) {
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
function sanitizeSeed(rawSeed) {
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
function sanitizeParticipantId(rawId) {
  const trimmed = String(rawId ?? "").trim();
  return trimmed.length > 0 ? trimmed.slice(0, 64) : DEFAULT_CONFIG.participantId;
}
function sanitizeConfig(raw) {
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
function loadConfig() {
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
function saveConfig(config) {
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
function loadSessionHistory() {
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
function appendSessionHistory(entry) {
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

// === src/app/main.js ===
/**
 * Główny kontroler interfejsu UI, nawigacji klawiaturą, pętli czasu rzeczywistego
 * (performance.now + requestAnimationFrame) oraz eksportu danych.
 */







const MENU_ITEMS = [
  "RT-S1",
  "RT-S3",
  "INHIB-GNG",
  "DT-STRESS",
  "DIAGNOSTICS",
];

const MODE_INSTRUCTIONS = {
  "RT-S1": {
    paragraphs: [
      "Połóż palec na kluczu spoczynkowym SPACJA i przytrzymaj go, aby rozpocząć każdą próbę.",
      "Gdy na ekranie pojawi się żółte koło, jak najszybciej oderwij palec od SPACJI (czas reakcji RT), a następnie naciśnij klawisz D (czas motoryczny MT).",
      "Nie odrywaj palca przed pojawieniem się bodźca ani nie naciskaj D bez wcześniejszego zwolnienia SPACJI.",
    ],
    keymap: [
      { key: "SPACJA", desc: "Klucz spoczynkowy (przytrzymaj przed bodźcem)" },
      { key: "D", desc: "Przycisk Żółty — reakcja na żółte koło" },
    ],
  },
  "RT-S3": {
    paragraphs: [
      "Przytrzymaj klucz spoczynkowy SPACJA przed każdą próbą i obserwuj środek ekranu.",
      "Żółte koło + ton 1000 Hz: zwolnij SPACJĘ i naciśnij D. Czerwone koło + ton 400 Hz: zwolnij SPACJĘ i naciśnij F.",
      "Białe koło (dystraktor): NIE puszczaj SPACJI i nie naciskaj żadnego klawisza przez czas prezentacji.",
    ],
    keymap: [
      { key: "SPACJA", desc: "Klucz spoczynkowy (utrzymuj przy dystraktorze)" },
      { key: "D", desc: "Żółte koło + ton 1000 Hz" },
      { key: "F", desc: "Czerwone koło + ton 400 Hz" },
    ],
  },
  "INHIB-GNG": {
    paragraphs: [
      "Test szybkiej reakcji i hamowania bez użycia klucza spoczynkowego.",
      "Gdy pojawi się zielone koło (GO), naciśnij jak najszybciej klawisz SPACJA.",
      "Gdy pojawi się czerwony krzyż X (NO-GO), całkowicie wstrzymaj reakcję i nie naciskaj żadnego klawisza.",
    ],
    keymap: [
      { key: "SPACJA", desc: "Reakcja na zielone koło (GO)" },
      { key: "Brak ruchu", desc: "Wstrzymanie reakcji na czerwony krzyż X (NO-GO)" },
    ],
  },
  "DT-STRESS": {
    paragraphs: [
      "Adaptacyjny test wielokanałowy pod presją czasu. Tempo prezentacji przyspiesza po dwóch kolejnych poprawnych odpowiedziach i zwalnia po błędzie lub pominięciu.",
      "Reaguj odpowiednim klawiszem na 5 kolorów (S, D, F, J, K), 2 sygnały dźwiękowe (R — ton niski 350 Hz, U — ton wysoki 1100 Hz) oraz 2 pedały nożne (V — lewy, N — prawy).",
      "W fazie testowej podpowiedzi literowe nie są wyświetlane — zapamiętaj układ przed rozpoczęciem.",
    ],
    keymap: [
      { key: "S / D / F / J / K", desc: "Biały / Żółty / Czerwony / Zielony / Niebieski" },
      { key: "R / U", desc: "Ton niski (350 Hz) / Ton wysoki (1100 Hz)" },
      { key: "V / N", desc: "Lewy pedał nożny / Prawy pedał nożny" },
    ],
  },
};

function formatMs(val) {
  if (typeof val !== "number" || !Number.isFinite(val)) return "—";
  return `${val.toFixed(1)} ms`;
}

function isTextInputFocused() {
  const active = document.activeElement;
  if (!active) return false;
  const tag = active.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function triggerFileDownload(filename, content, mimeType) {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

function buildStimulusMarkup(trial, phase, usesRestKey = false) {
  if (!trial) return "";
  const isPractice = phase === "practice";
  const keyInfo = trial.expectedCode ? CODE_TO_VTS_KEY[trial.expectedCode] : null;
  const hintHtml =
    isPractice && keyInfo
      ? `<div class="stim-hint-pill">${
          usesRestKey
            ? `Podpowiedź treningowa: ZWOLNIJ SPACJĘ, a potem naciśnij ${keyInfo.label}`
            : `Podpowiedź treningowa: naciśnij ${keyInfo.label}`
        }</div>`
      : isPractice && trial.isNoGo
        ? `<div class="stim-hint-pill">Podpowiedź treningowa: wstrzymaj reakcję</div>`
        : "";

  switch (trial.stimulusId) {
    case "yellow":
    case "dt_yellow":
      return `<div class="stim-circle color-yellow" aria-label="Żółte koło"></div>${hintHtml}`;
    case "red_choice":
    case "dt_red":
      return `<div class="stim-circle color-red" aria-label="Czerwone koło"></div>${hintHtml}`;
    case "distractor_white":
    case "dt_white":
      return `<div class="stim-circle color-white" aria-label="Białe koło"></div>${hintHtml}`;
    case "go_green":
    case "dt_green":
      return `<div class="stim-circle color-green" aria-label="Zielone koło"></div>${hintHtml}`;
    case "dt_blue":
      return `<div class="stim-circle color-blue" aria-label="Niebieskie koło"></div>${hintHtml}`;
    case "nogo_red":
      return `<div class="stim-cross" aria-label="Czerwony krzyż X"></div>${hintHtml}`;
    case "dt_tone_low":
      return `
        <div class="stim-audio-card tone-low">
          <div class="stim-card-title">Ton niski (350 Hz)</div>
          <div class="stim-card-sub">Sygnał akustyczny o niskiej częstotliwości</div>
        </div>
        ${hintHtml}
      `;
    case "dt_tone_high":
      return `
        <div class="stim-audio-card tone-high">
          <div class="stim-card-title">Ton wysoki (1100 Hz)</div>
          <div class="stim-card-sub">Sygnał akustyczny o wysokiej częstotliwości</div>
        </div>
        ${hintHtml}
      `;
    case "dt_pedal_left":
      return `
        <div class="stim-pedal-card">
          <div class="stim-pedal-visual">
            <div class="pedal-foot is-active">LEWY</div>
            <div class="pedal-foot">PRAWY</div>
          </div>
          <div class="stim-card-sub">Sygnał lewego pedału nożnego</div>
        </div>
        ${hintHtml}
      `;
    case "dt_pedal_right":
      return `
        <div class="stim-pedal-card">
          <div class="stim-pedal-visual">
            <div class="pedal-foot">LEWY</div>
            <div class="pedal-foot is-active">PRAWY</div>
          </div>
          <div class="stim-card-sub">Sygnał prawego pedału nożnego</div>
        </div>
        ${hintHtml}
      `;
    default:
      return `<div class="stim-fixation">+</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const appRoot = document.querySelector('[data-testid="app-root"]');
  const screens = {
    menu: document.getElementById("screen-menu"),
    config: document.getElementById("screen-config"),
    diagnostics: document.getElementById("screen-diagnostics"),
    instructions: document.getElementById("screen-instructions"),
    runner: document.getElementById("screen-runner"),
    practice_done: document.getElementById("screen-practice-done"),
    results: document.getElementById("screen-results"),
  };

  // Nagłówek
  const profileBadge = document.querySelector('[data-testid="profile-badge"]');
  const participantBadge = document.querySelector('[data-testid="participant-badge"]');
  const audioBadge = document.querySelector('[data-testid="audio-badge"]');

  // Menu
  const menuList = document.querySelector('[data-testid="menu-list"]');
  const menuItemEls = MENU_ITEMS.map((id) =>
    menuList.querySelector(`[data-item-id="${id}"]`)
  );
  const historyPanel = document.getElementById("history-panel");
  const historyList = document.getElementById("history-list");

  // Konfiguracja
  const configRows = Array.from(document.querySelectorAll("#screen-config .config-row"));
  const configControls = [
    document.querySelector('[data-testid="config-profile-toggle"]'),
    document.querySelector('[data-testid="config-practice-toggle"]'),
    document.querySelector('[data-testid="config-audio-toggle"]'),
    document.querySelector('[data-testid="config-seed-input"]'),
    document.querySelector('[data-testid="config-participant-input"]'),
    document.querySelector('[data-testid="config-trials-input"]'),
    document.querySelector('[data-testid="config-back-btn"]'),
  ];

  // Diagnostyka
  const virtualPanelContainer = document.querySelector('[data-testid="virtual-vts-panel"]');
  const diagnosticsLog = document.querySelector('[data-testid="diagnostics-log"]');
  const panelView = createVirtualPanelView(virtualPanelContainer);

  // Instrukcje
  const instructionsTitle = document.querySelector('[data-testid="instructions-title"]');
  const instructionsBody = document.querySelector('[data-testid="instructions-body"]');
  const instructionsKeymap = document.querySelector('[data-testid="instructions-keymap"]');

  // Runner
  const runnerModeName = document.getElementById("runner-mode-name");
  const runnerPhaseBadge = document.getElementById("runner-phase-badge");
  const trialCounterEl = document.querySelector('[data-testid="trial-counter"]');
  const trialPromptEl = document.querySelector('[data-testid="trial-prompt"]');
  const stimulusStageEl = document.querySelector('[data-testid="stimulus-stage"]');
  const stimulusVisualEl = document.getElementById("stimulus-visual");
  const practiceFeedbackEl = document.querySelector('[data-testid="practice-feedback"]');

  // Practice done
  const practiceDoneStatsEl = document.getElementById("practice-done-stats");

  // Results
  const resultsTitleEl = document.getElementById("results-title");
  const resultsSubtitleEl = document.getElementById("results-subtitle");
  const resultsSummaryEl = document.querySelector('[data-testid="results-summary"]');
  const resultsTableBodyEl = document.getElementById("results-table-body");
  const exportCsvBtn = document.querySelector('[data-testid="export-csv-btn"]');
  const exportJsonBtn = document.querySelector('[data-testid="export-json-btn"]');
  const exportStatusEl = document.querySelector('[data-testid="export-status"]');

  let config = loadConfig();
  const audio = createAudioEngine({ enabled: config.audioEnabled });

  let currentScreen = "menu";
  let menuIndex = 0;
  let configIndex = 0;
  let selectedModeId = "RT-S1";

  let session = null;
  let activeSessionSeed = null;
  let sessionStartedAtIso = null;
  let lastSessionPayload = null;
  let tickRafId = null;
  let stimulusRafId = null;
  let stimulusScheduledTrialKey = null;
  let lastFeedbackTimestampSeen = null;

  const diagPressedAt = new Map();

  function updateHeaderBadges() {
    profileBadge.textContent =
      config.profile === "short"
        ? "Skrócony (eksploracyjny)"
        : "Standardowy (badawczy)";
    participantBadge.textContent = `Badany: ${config.participantId}`;
    audioBadge.textContent = `Dźwięk: ${config.audioEnabled ? "Włączony" : "Wyciszony"}`;
  }

  function renderHistory() {
    const items = loadSessionHistory();
    historyList.textContent = "";
    if (!items.length) {
      historyPanel.hidden = true;
      return;
    }
    historyPanel.hidden = false;
    const fragment = document.createDocumentFragment();
    for (const item of items.slice(0, 6)) {
      const med =
        typeof item.medianRtMs === "number"
          ? `${item.medianRtMs.toFixed(1)} ms`
          : "—";
      const prof = item.profile === "short" ? "Skrócony" : "Standardowy";
      const acc =
        typeof item.accuracyPct === "number" ? `${item.accuracyPct}%` : "—";

      const row = document.createElement("div");
      row.className = "history-entry";

      const left = document.createElement("span");
      const modeStrong = document.createElement("strong");
      modeStrong.textContent = String(item.modeId ?? "");
      left.appendChild(modeStrong);
      left.appendChild(
        document.createTextNode(` (${prof}) — ${String(item.participantId ?? "")}`)
      );

      const right = document.createElement("span");
      right.textContent = `Trafność: ${acc} | Mediana RT: ${med}`;

      row.appendChild(left);
      row.appendChild(right);
      fragment.appendChild(row);
    }
    historyList.appendChild(fragment);
  }

  function setScreen(nextScreen) {
    currentScreen = nextScreen;
    appRoot.setAttribute("data-screen", nextScreen);

    for (const [key, section] of Object.entries(screens)) {
      if (key === "runner") {
        section.hidden = nextScreen !== "practice" && nextScreen !== "test";
      } else {
        section.hidden = key !== nextScreen;
      }
    }

    if (nextScreen !== "config" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  function updateMenuSelection() {
    menuItemEls.forEach((el, idx) => {
      if (!el) return;
      el.setAttribute("aria-selected", idx === menuIndex ? "true" : "false");
    });
  }

  function renderConfigControls() {
    const profileCtrl = configControls[0];
    profileCtrl.setAttribute("data-value", config.profile);
    profileCtrl.textContent =
      config.profile === "short"
        ? "Skrócony (eksploracyjny)"
        : "Standardowy (badawczy)";

    const practiceCtrl = configControls[1];
    practiceCtrl.setAttribute("data-value", config.practiceEnabled ? "on" : "off");
    practiceCtrl.textContent = config.practiceEnabled ? "Włączona" : "Pominięta";

    const audioCtrl = configControls[2];
    audioCtrl.setAttribute("data-value", config.audioEnabled ? "on" : "off");
    audioCtrl.textContent = config.audioEnabled ? "Włączony" : "Wyciszony";

    configControls[3].value = typeof config.seed === "number" ? String(config.seed) : "";
    configControls[4].value = config.participantId;
    configControls[5].value =
      typeof config.testTrialsCount === "number" ? String(config.testTrialsCount) : "";
  }

  function setConfigFocus(index, moveDomFocus = true) {
    configIndex = ((index % configRows.length) + configRows.length) % configRows.length;
    configRows.forEach((row, idx) => {
      const focused = idx === configIndex ? "true" : "false";
      row.setAttribute("data-focused", focused);
      configControls[idx].setAttribute("data-focused", focused);
    });
    if (moveDomFocus && configControls[configIndex]) {
      configControls[configIndex].focus();
    }
  }

  function openConfig() {
    renderConfigControls();
    setScreen("config");
    setConfigFocus(0, true);
  }

  function commitConfigAndReturnToMenu() {
    config = saveConfig({
      profile: config.profile,
      practiceEnabled: config.practiceEnabled,
      audioEnabled: config.audioEnabled,
      seed: sanitizeSeed(configControls[3].value),
      participantId: sanitizeParticipantId(configControls[4].value),
      testTrialsCount: sanitizeTestTrialsCount(configControls[5].value),
    });
    audio.setEnabled(config.audioEnabled);
    updateHeaderBadges();
    renderHistory();
    setScreen("menu");
  }

  function toggleConfigRow(idx) {
    if (idx === 0) {
      config.profile = config.profile === "standard" ? "short" : "standard";
      renderConfigControls();
    } else if (idx === 1) {
      config.practiceEnabled = !config.practiceEnabled;
      renderConfigControls();
    } else if (idx === 2) {
      config.audioEnabled = !config.audioEnabled;
      audio.setEnabled(config.audioEnabled);
      renderConfigControls();
    } else if (idx === 6) {
      commitConfigAndReturnToMenu();
    }
  }

  function openDiagnostics() {
    diagPressedAt.clear();
    panelView.resetAll();
    diagnosticsLog.textContent = "Oczekiwanie na naciśnięcie klawisza panelu VTS...";
    setScreen("diagnostics");
  }

  function openInstructions(modeId) {
    const mode = TEST_MODES[modeId];
    if (!mode) return;
    selectedModeId = modeId;
    const spec = MODE_INSTRUCTIONS[modeId];
    const profileCfg = mode.profiles[config.profile] || mode.profiles.standard;
    const effectiveTestTrials =
      typeof config.testTrialsCount === "number"
        ? config.testTrialsCount
        : profileCfg.testTrials;

    instructionsTitle.textContent = `${mode.name} (${mode.id})`;
    instructionsBody.innerHTML = [
      `<p><strong>Wzorzec sprzętowy:</strong> ${mode.vtsRef} | <strong>Profil:</strong> ${
        config.profile === "short" ? "Skrócony (eksploracyjny)" : "Standardowy (badawczy)"
      } (${effectiveTestTrials} prób właściwych)</p>`,
      ...spec.paragraphs.map((p) => `<p>${p}</p>`),
    ].join("");

    instructionsKeymap.innerHTML = spec.keymap
      .map(
        (item) => `
          <div class="keymap-pill">
            <kbd>${item.key}</kbd>
            <span>${item.desc}</span>
          </div>
        `
      )
      .join("");

    setScreen("instructions");
  }

  function stopSessionLoops() {
    if (tickRafId !== null) {
      cancelAnimationFrame(tickRafId);
      tickRafId = null;
    }
    if (stimulusRafId !== null) {
      cancelAnimationFrame(stimulusRafId);
      stimulusRafId = null;
    }
    stimulusScheduledTrialKey = null;
  }

  function cancelActiveSessionToMenu() {
    stopSessionLoops();
    session = null;
    setScreen("menu");
  }

  function syncRunnerUi() {
    if (!session) return;
    const state = session.getState();
    const total = Math.max(1, state.totalTrials);
    const displayNum = Math.min(state.trialIndex + 1, total);

    trialCounterEl.textContent = `Próba ${displayNum} / ${total}`;
    stimulusStageEl.setAttribute("data-phase", state.status);

    if (state.status === "WAITING_REST") {
      trialPromptEl.textContent =
        state.subState === "NEED_RELEASE"
          ? "Zwolnij i przytrzymaj klawisz SPACJA, aby rozpocząć próbę"
          : "Przytrzymaj klawisz SPACJA, aby rozpocząć próbę";
      stimulusStageEl.setAttribute("data-stimulus-id", "none");
      stimulusStageEl.setAttribute("data-expected-code", "");
      stimulusVisualEl.innerHTML = `<div class="stim-fixation">+</div>`;
    } else if (state.status === "FOREPERIOD") {
      trialPromptEl.textContent =
        session.mode.usesRestKey
          ? "Utrzymuj SPACJĘ — oczekuj na bodziec..."
          : "Obserwuj środek ekranu — oczekuj na bodziec...";
      stimulusStageEl.setAttribute("data-stimulus-id", "none");
      stimulusStageEl.setAttribute("data-expected-code", "");
      stimulusVisualEl.innerHTML = `<div class="stim-fixation">+</div>`;
    } else if (
      state.status === "STIMULUS_ACTIVE" ||
      state.status === "WAIT_TARGET_PRESS"
    ) {
      const trial = state.currentTrial;
      if (state.status === "WAIT_TARGET_PRESS") {
        trialPromptEl.textContent = "Naciśnij przycisk docelowy!";
      } else if (session.modeId === "DT-STRESS") {
        const limitText =
          typeof state.currentItemLimitMs === "number"
            ? ` (limit: ${Math.round(state.currentItemLimitMs)} ms)`
            : "";
        trialPromptEl.textContent =
          state.phase === "practice"
            ? `Reaguj na bodziec${limitText}`
            : "Reaguj na wyświetlany lub dźwiękowy bodziec";
      } else if (session.mode.usesRestKey) {
        if (trial?.isNoGo) {
          trialPromptEl.textContent = "Dystraktor — NIE puszczaj SPACJI!";
        } else if (session.modeId === "RT-S1") {
          trialPromptEl.textContent = "Zwolnij SPACJĘ, a potem naciśnij D!";
        } else {
          trialPromptEl.textContent = "Zwolnij SPACJĘ i naciśnij właściwy przycisk!";
        }
      } else {
        trialPromptEl.textContent = "Bodziec aktywny!";
      }

      if (trial) {
        stimulusStageEl.setAttribute("data-stimulus-id", trial.stimulusId);
        stimulusStageEl.setAttribute("data-expected-code", trial.expectedCode ?? "");
      }
    } else if (state.status === "INTER_TRIAL") {
      trialPromptEl.textContent = "Przerwa między próbami...";
      stimulusStageEl.setAttribute("data-stimulus-id", "none");
      stimulusStageEl.setAttribute("data-expected-code", "");
      stimulusVisualEl.innerHTML = "";
    }

    if (state.phase === "practice") {
      practiceFeedbackEl.hidden = false;
      if (state.lastFeedback) {
        const fb = state.lastFeedback;
        const isGood =
          fb.outcome === "correct" || fb.outcome === "correct_inhibition";
        practiceFeedbackEl.className = `practice-feedback ${isGood ? "is-good" : "is-bad"}`;
        const outcomeText =
          fb.outcome === "procedure_error"
            ? `${fb.outcomeLabel} (najpierw zwolnij SPACJĘ, potem naciśnij cel)`
            : fb.outcomeLabel;
        const parts = [`Próba ${fb.trialIndex + 1}: ${outcomeText}`];
        if (typeof fb.rtMs === "number") parts.push(`RT: ${fb.rtMs.toFixed(1)} ms`);
        if (typeof fb.mtMs === "number") parts.push(`MT: ${fb.mtMs.toFixed(1)} ms`);
        if (typeof fb.totalMs === "number") parts.push(`Łącznie: ${fb.totalMs.toFixed(1)} ms`);
        practiceFeedbackEl.textContent = parts.join(" | ");

        if (lastFeedbackTimestampSeen !== `${fb.trialIndex}:${fb.outcome}`) {
          lastFeedbackTimestampSeen = `${fb.trialIndex}:${fb.outcome}`;
          audio.playFeedbackTone(fb.outcome);
        }
      } else {
        practiceFeedbackEl.className = "practice-feedback";
        practiceFeedbackEl.textContent = "Informacja zwrotna po próbie pojawi się tutaj.";
      }
    } else {
      practiceFeedbackEl.hidden = true;
      practiceFeedbackEl.textContent = "";
    }
  }

  function scheduleStimulusRenderIfNeeded(tickResult) {
    if (!session || !tickResult || !tickResult.shouldShowStimulus) return;
    const state = session.getState();
    const trial = state.currentTrial;
    if (!trial) return;

    const trialKey = `${state.phase}:${state.trialIndex}`;
    if (stimulusScheduledTrialKey === trialKey) return;
    stimulusScheduledTrialKey = trialKey;

    if (stimulusRafId !== null) {
      cancelAnimationFrame(stimulusRafId);
    }

    stimulusRafId = requestAnimationFrame(() => {
      stimulusRafId = null;
      if (!session) return;
      const curState = session.getState();
      if (curState.status !== "FOREPERIOD" || !curState.currentTrial) return;

      const activeTrial = curState.currentTrial;
      stimulusVisualEl.innerHTML = buildStimulusMarkup(
        activeTrial,
        curState.phase,
        session.mode.usesRestKey
      );
      stimulusStageEl.setAttribute("data-stimulus-id", activeTrial.stimulusId);
      stimulusStageEl.setAttribute("data-expected-code", activeTrial.expectedCode ?? "");

      const renderedAt = performance.now();
      session.onStimulusRendered(renderedAt);
      stimulusStageEl.setAttribute("data-phase", "STIMULUS_ACTIVE");

      if (typeof activeTrial.toneHz === "number" && activeTrial.toneHz > 0) {
        audio.playStimulusTone(activeTrial.toneHz);
      }

      syncRunnerUi();
    });
  }

  function handleSessionCompletion() {
    if (!session) return;
    const state = session.getState();
    if (state.status !== "COMPLETED") return;

    stopSessionLoops();

    if (state.phase === "practice") {
      const records = session.getTrialRecords();
      const summary = computeSessionSummary(
        session.modeId,
        records.map((r) => ({ ...r, phase: "test" })),
        { profile: session.profile }
      );
      const medRt =
        summary.rtStats.medianMs !== null
          ? `${summary.rtStats.medianMs.toFixed(1)} ms`
          : "—";
      practiceDoneStatsEl.innerHTML = `
        <div class="results-summary">
          <div class="stat-card">
            <div class="stat-label">Próby treningowe</div>
            <div class="stat-value">${summary.totalTrials}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Trafność w treningu</div>
            <div class="stat-value">${summary.accuracyPct.toFixed(1)}%</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Mediana RT (trening)</div>
            <div class="stat-value">${medRt}</div>
          </div>
        </div>
      `;
      session = null;
      setScreen("practice_done");
      return;
    }

    // Faza właściwa (test) zakończona
    const mode = TEST_MODES[session.modeId];
    const trials = session.getTrialRecords();
    const summary = session.getSummary();
    const finishedAtIso = new Date().toISOString();

    lastSessionPayload = {
      session: {
        modeId: session.modeId,
        modeName: mode.name,
        profile: session.profile,
        participantId: config.participantId,
        seed: activeSessionSeed ?? session.seed,
        startedAt: sessionStartedAtIso,
        finishedAt: finishedAtIso,
      },
      summary,
      trials,
    };

    appendSessionHistory({
      modeId: session.modeId,
      profile: session.profile,
      participantId: config.participantId,
      accuracyPct: summary.accuracyPct,
      medianRtMs: summary.rtStats.medianMs,
      finishedAt: finishedAtIso,
    });

    renderResultsScreen(lastSessionPayload);
    session = null;
    setScreen("results");
  }

  function renderResultsScreen(payload) {
    const { session: meta, summary, trials } = payload;
    const mode = TEST_MODES[meta.modeId];
    const profLabel =
      meta.profile === "short" ? "Skrócony (eksploracyjny)" : "Standardowy (badawczy)";

    resultsTitleEl.textContent = `Wyniki badania — ${mode?.name ?? meta.modeId}`;
    resultsSubtitleEl.textContent = `Badany: ${meta.participantId} | Profil: ${profLabel} | Ziarno: ${meta.seed}`;
    exportStatusEl.textContent = "";

    const cards = [
      { label: "Liczba prób", value: String(summary.totalTrials) },
      { label: "Trafność", value: `${summary.accuracyPct.toFixed(1)}%` },
      { label: "Poprawne reakcje", value: String(summary.correctCount) },
      { label: "Poprawne wstrzymania", value: String(summary.correctInhibitionCount) },
      { label: "Mediana RT", value: formatMs(summary.rtStats.medianMs) },
      { label: "Średnia RT", value: formatMs(summary.rtStats.meanMs) },
      { label: "Odchylenie SD (RT)", value: formatMs(summary.rtStats.sdMs) },
      { label: "Rozstęp IQR (RT)", value: formatMs(summary.rtStats.iqrMs) },
    ];

    if (mode?.usesRestKey) {
      cards.push(
        { label: "Mediana MT", value: formatMs(summary.mtStats.medianMs) },
        { label: "Średnia MT", value: formatMs(summary.mtStats.meanMs) },
        { label: "Mediana całkowita (TT)", value: formatMs(summary.totalStats.medianMs) }
      );
    }

    if (meta.modeId === "DT-STRESS") {
      cards.push(
        { label: "Limit początkowy", value: formatMs(summary.baselineLimitMs) },
        { label: "Limit końcowy", value: formatMs(summary.finalItemLimitMs) },
        { label: "Tempo skuteczne", value: `${summary.effectivePacePerMin.toFixed(1)} / min` },
        { label: "Wskaźnik odporności", value: summary.stressResilienceScore.toFixed(1) }
      );
    }

    cards.push(
      { label: "Błędny klawisz", value: String(summary.wrongKeyCount) },
      { label: "Fałszywa reakcja", value: String(summary.commissionCount) },
      { label: "Pominięcie", value: String(summary.omissionCount) },
      { label: "Antycypacja", value: String(summary.anticipationCount) },
      { label: "Błąd procedury", value: String(summary.procedureErrorCount) }
    );

    resultsSummaryEl.innerHTML = cards
      .map(
        (c) => `
          <div class="stat-card">
            <div class="stat-label">${c.label}</div>
            <div class="stat-value">${c.value}</div>
          </div>
        `
      )
      .join("");

    resultsTableBodyEl.innerHTML = trials
      .map((t) => {
        const expectedLabel = t.expectedCode
          ? CODE_TO_VTS_KEY[t.expectedCode]?.label ?? t.expectedCode
          : "Wstrzymanie";
        const pressedLabel = t.pressedCode
          ? CODE_TO_VTS_KEY[t.pressedCode]?.label ?? t.pressedCode
          : "Brak";
        const outcomeLabel = OUTCOME_LABELS_PL[t.outcome] ?? t.outcomeLabel ?? t.outcome;
        return `
          <tr>
            <td>${t.trialIndex + 1}</td>
            <td>${t.stimulusLabel}</td>
            <td>${expectedLabel}</td>
            <td>${pressedLabel}</td>
            <td><span class="outcome-badge outcome-${t.outcome}">${outcomeLabel}</span></td>
            <td>${formatMs(t.rtMs)}</td>
            <td>${formatMs(t.mtMs)}</td>
            <td>${formatMs(t.totalMs)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function startSession(modeId, phase) {
    stopSessionLoops();
    const mode = TEST_MODES[modeId];
    if (!mode) return;

    selectedModeId = modeId;
    lastFeedbackTimestampSeen = null;
    sessionStartedAtIso = new Date().toISOString();

    if (typeof config.seed === "number") {
      activeSessionSeed = config.seed;
    } else if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      activeSessionSeed = buf[0];
    } else {
      activeSessionSeed = Math.floor(Math.random() * 4294967296) >>> 0;
    }

    session = new ReactionTestSession({
      modeId,
      profile: config.profile,
      seed: activeSessionSeed,
      phase,
      testTrialsCount: config.testTrialsCount,
    });

    runnerModeName.textContent = `${mode.name} (${mode.id})`;
    runnerPhaseBadge.textContent =
      phase === "practice" ? "Faza próbna (trening)" : "Faza testowa (właściwa)";

    setScreen(phase);
    const startResult = session.start(performance.now());
    syncRunnerUi();
    scheduleStimulusRenderIfNeeded(startResult);

    if (session.getState().status === "COMPLETED") {
      handleSessionCompletion();
      return;
    }

    const loop = () => {
      if (!session) return;
      const tickRes = session.tick(performance.now());
      scheduleStimulusRenderIfNeeded(tickRes);
      syncRunnerUi();

      if (session.getState().status === "COMPLETED") {
        handleSessionCompletion();
        return;
      }
      tickRafId = requestAnimationFrame(loop);
    };
    tickRafId = requestAnimationFrame(loop);
  }

  function exportCsv() {
    if (!lastSessionPayload) return;
    const csv = exportResultsToCsv(lastSessionPayload);
    const safeId = lastSessionPayload.session.participantId.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `vts_${lastSessionPayload.session.modeId}_${safeId}.csv`;
    triggerFileDownload(filename, csv, "text/csv;charset=utf-8");
    exportStatusEl.textContent = `Wyeksportowano wyniki do pliku CSV (${filename}).`;
  }

  function exportJson() {
    if (!lastSessionPayload) return;
    const json = exportResultsToJson(lastSessionPayload);
    const safeId = lastSessionPayload.session.participantId.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `vts_${lastSessionPayload.session.modeId}_${safeId}.json`;
    triggerFileDownload(filename, json, "application/json;charset=utf-8");
    exportStatusEl.textContent = `Wyeksportowano wyniki do pliku JSON (${filename}).`;
  }

  // Obsługa fokusu w konfiguracji dla Tab / Shift+Tab
  configControls.forEach((ctrl, idx) => {
    ctrl.addEventListener("focusin", () => {
      if (currentScreen === "config") {
        setConfigFocus(idx, false);
      }
    });
    if (idx <= 2 || idx === 6) {
      ctrl.addEventListener("click", () => {
        if (currentScreen === "config") {
          setConfigFocus(idx, false);
          toggleConfigRow(idx);
        }
      });
    }
  });

  // Obsługa myszy tylko pomocniczo w menu i wynikach (nie w runnerze)
  menuItemEls.forEach((el, idx) => {
    if (!el) return;
    el.addEventListener("click", () => {
      if (currentScreen !== "menu") return;
      menuIndex = idx;
      updateMenuSelection();
      const chosen = MENU_ITEMS[menuIndex];
      if (chosen === "DIAGNOSTICS") openDiagnostics();
      else openInstructions(chosen);
    });
  });

  exportCsvBtn.addEventListener("click", exportCsv);
  exportJsonBtn.addEventListener("click", exportJson);

  // Główny handler klawiatury (100% obsługa klawiaturą)
  window.addEventListener("keydown", (event) => {
    const code = event.code;

    // Izolacja pól tekstowych (<input>, <textarea>, <select>)
    if (isTextInputFocused()) {
      if (currentScreen === "config") {
        if (code === "Escape" || code === "Enter" || code === "NumpadEnter") {
          event.preventDefault();
          commitConfigAndReturnToMenu();
        }
      }
      return;
    }

    if (event.repeat) {
      if (currentScreen === "practice" || currentScreen === "test" || currentScreen === "diagnostics") {
        event.preventDefault();
      }
      return;
    }

    if (currentScreen === "menu") {
      if (code === "ArrowDown") {
        event.preventDefault();
        menuIndex = (menuIndex + 1) % MENU_ITEMS.length;
        updateMenuSelection();
      } else if (code === "ArrowUp") {
        event.preventDefault();
        menuIndex = (menuIndex - 1 + MENU_ITEMS.length) % MENU_ITEMS.length;
        updateMenuSelection();
      } else if (code >= "Digit1" && code <= "Digit5") {
        event.preventDefault();
        menuIndex = Number(code.replace("Digit", "")) - 1;
        updateMenuSelection();
      } else if (code === "Enter" || code === "NumpadEnter") {
        event.preventDefault();
        const chosen = MENU_ITEMS[menuIndex];
        if (chosen === "DIAGNOSTICS") openDiagnostics();
        else openInstructions(chosen);
      } else if (code === "KeyC") {
        event.preventDefault();
        openConfig();
      } else if (code === "Space") {
        event.preventDefault();
      }
      return;
    }

    if (currentScreen === "config") {
      if (code === "ArrowDown") {
        event.preventDefault();
        setConfigFocus(configIndex + 1, true);
      } else if (code === "ArrowUp") {
        event.preventDefault();
        setConfigFocus(configIndex - 1, true);
      } else if (code === "ArrowLeft" || code === "ArrowRight" || code === "Space") {
        event.preventDefault();
        toggleConfigRow(configIndex);
      } else if (code === "Enter" || code === "NumpadEnter" || code === "Escape") {
        event.preventDefault();
        commitConfigAndReturnToMenu();
      }
      return;
    }

    if (currentScreen === "diagnostics") {
      if (code === "Escape") {
        event.preventDefault();
        diagPressedAt.clear();
        panelView.resetAll();
        setScreen("menu");
        return;
      }
      const keyInfo = CODE_TO_VTS_KEY[code];
      if (keyInfo) {
        event.preventDefault();
        const now = performance.now();
        diagPressedAt.set(code, now);
        panelView.setKeyPressed(code, true);
        audio.playTestKeyTone(code);
        diagnosticsLog.textContent = `[WCIŚNIĘTY] ${keyInfo.label} — ${keyInfo.vtsName} (${code})`;
      } else if (code === "Space") {
        event.preventDefault();
      }
      return;
    }

    if (currentScreen === "instructions") {
      if (code === "Enter" || code === "NumpadEnter") {
        event.preventDefault();
        audio.ensureContext();
        const initialPhase = config.practiceEnabled ? "practice" : "test";
        startSession(selectedModeId, initialPhase);
      } else if (code === "Escape") {
        event.preventDefault();
        setScreen("menu");
      } else if (code === "Space") {
        event.preventDefault();
      }
      return;
    }

    if (currentScreen === "practice" || currentScreen === "test") {
      if (code === "Escape") {
        event.preventDefault();
        cancelActiveSessionToMenu();
        return;
      }
      if (!session) return;
      if (code === "Space" || CODE_TO_VTS_KEY[code]) {
        event.preventDefault();
      }
      const res = session.handleKeyDown(code, performance.now(), event.repeat);
      scheduleStimulusRenderIfNeeded(res);
      syncRunnerUi();
      if (session.getState().status === "COMPLETED") {
        handleSessionCompletion();
      }
      return;
    }

    if (currentScreen === "practice_done") {
      if (code === "Enter" || code === "NumpadEnter") {
        event.preventDefault();
        startSession(selectedModeId, "test");
      } else if (code === "KeyR") {
        event.preventDefault();
        startSession(selectedModeId, "practice");
      } else if (code === "Escape") {
        event.preventDefault();
        setScreen("menu");
      } else if (code === "Space") {
        event.preventDefault();
      }
      return;
    }

    if (currentScreen === "results") {
      if (code === "KeyE") {
        event.preventDefault();
        exportCsv();
      } else if (code === "KeyJ") {
        event.preventDefault();
        exportJson();
      } else if (code === "KeyR") {
        event.preventDefault();
        const initialPhase = config.practiceEnabled ? "practice" : "test";
        startSession(selectedModeId, initialPhase);
      } else if (code === "Enter" || code === "NumpadEnter" || code === "Escape") {
        event.preventDefault();
        renderHistory();
        setScreen("menu");
      } else if (code === "Space") {
        event.preventDefault();
      }
    }
  });

  window.addEventListener("keyup", (event) => {
    const code = event.code;

    if (currentScreen === "diagnostics") {
      const keyInfo = CODE_TO_VTS_KEY[code];
      if (keyInfo) {
        const started = diagPressedAt.get(code);
        diagPressedAt.delete(code);
        const holdMs = typeof started === "number" ? performance.now() - started : null;
        panelView.setKeyPressed(code, false, holdMs);
        const holdStr =
          typeof holdMs === "number" ? ` — czas przytrzymania: ${holdMs.toFixed(1)} ms` : "";
        diagnosticsLog.textContent = `[ZWOLNIONY] ${keyInfo.label} (${code})${holdStr}`;
      }
      return;
    }

    if ((currentScreen === "practice" || currentScreen === "test") && session) {
      const res = session.handleKeyUp(code, performance.now());
      scheduleStimulusRenderIfNeeded(res);
      syncRunnerUi();
      if (session.getState().status === "COMPLETED") {
        handleSessionCompletion();
      }
    }
  });

  // Inicjalizacja widoku początkowego
  updateHeaderBadges();
  updateMenuSelection();
  renderConfigControls();
  renderHistory();
  setScreen("menu");
});
})();
