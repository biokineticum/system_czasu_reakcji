/**
 * Deterministyczny generator liczb pseudolosowych (Mulberry32)
 * oraz generator sekwencji prób dla 4 trybów VTS.
 */

import { TEST_MODES } from "./keymap.js";

export function createRng(seed = 42) {
  const numericSeed = Number(seed);
  let state = (Number.isFinite(numericSeed) ? numericSeed : 42) >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInt(rng, min, max) {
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

export function generateTrials(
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
