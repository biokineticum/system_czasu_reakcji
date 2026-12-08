import test from "node:test";
import assert from "node:assert/strict";

import {
  VTS_KEYS,
  CODE_TO_VTS_KEY,
  OUTCOME_LABELS_PL,
  TEST_MODES,
} from "../../src/core/keymap.js";
import { createRng, randomInt, generateTrials } from "../../src/core/prng.js";
import {
  computeNumericStats,
  computeSessionSummary,
} from "../../src/core/metrics.js";
import {
  exportResultsToCsv,
  exportResultsToJson,
} from "../../src/core/export.js";
import { ReactionTestSession } from "../../src/core/engine.js";

function round1(x) {
  return Math.round(x * 10) / 10;
}

function makeCustomTrial(overrides = {}) {
  return {
    index: 0,
    stimulusId: "yellow",
    stimulusLabel: "Żółty",
    channel: "visual",
    color: "#facc15",
    toneHz: 1000,
    expectedCode: "KeyD",
    isNoGo: false,
    foreperiodMs: 500,
    responseWindowMs: 2000,
    interTrialMs: 250,
    ...overrides,
  };
}

/**
 * Advances a ReactionTestSession from FOREPERIOD through tick + onStimulusRendered
 * to STIMULUS_ACTIVE cleanly via its public contract.
 */
function enterStimulusActive(session, startTimeMs, foreperiodMs) {
  const tickTime = startTimeMs + foreperiodMs;
  const res = session.tick(tickTime);
  assert.ok(
    res && (res.shouldShowStimulus === true || session.getState().status === "FOREPERIOD" || session.getState().status === "STIMULUS_ACTIVE"),
    "tick after foreperiod should signal stimulus readiness"
  );
  if (session.getState().status !== "STIMULUS_ACTIVE") {
    session.onStimulusRendered(tickTime);
  }
  assert.equal(session.getState().status, "STIMULUS_ACTIVE");
  return tickTime;
}

// ---------------------------------------------------------------------------
// 1. Keymap & Mode Metadata (SPEC §3, §4, §6.2)
// ---------------------------------------------------------------------------

test("keymap defines all 10 VTS keys, reverse lookup, Polish outcome labels, and 4 modes", () => {
  const expectedCodes = {
    REST: "Space",
    WHITE: "KeyS",
    YELLOW: "KeyD",
    RED: "KeyF",
    GREEN: "KeyJ",
    BLUE: "KeyK",
    TONE_LOW: "KeyR",
    TONE_HIGH: "KeyU",
    PEDAL_LEFT: "KeyV",
    PEDAL_RIGHT: "KeyN",
  };

  for (const [k, code] of Object.entries(expectedCodes)) {
    assert.ok(VTS_KEYS[k], `Missing VTS_KEYS.${k}`);
    assert.equal(VTS_KEYS[k].code, code);
    const rev = CODE_TO_VTS_KEY[code];
    assert.ok(rev, `Missing CODE_TO_VTS_KEY.${code}`);
    if (typeof rev === "string") {
      assert.equal(rev, k);
    } else {
      assert.equal(rev.code, code);
    }
  }

  assert.deepEqual(OUTCOME_LABELS_PL, {
    correct: "Poprawna",
    correct_inhibition: "Poprawne wstrzymanie",
    anticipation: "Antycypacja (za wcześnie)",
    procedure_error: "Błąd procedury",
    wrong_key: "Błędny klawisz",
    commission: "Fałszywa reakcja",
    omission: "Pominięcie",
  });

  for (const modeId of ["RT-S1", "RT-S3", "INHIB-GNG", "DT-STRESS"]) {
    const mode = TEST_MODES[modeId];
    assert.ok(mode, `Missing mode ${modeId}`);
    assert.ok(Array.isArray(mode.allowedCodes) && mode.allowedCodes.length > 0);
    assert.ok(mode.profiles?.standard);
    assert.ok(mode.profiles?.short);
  }
});

// ---------------------------------------------------------------------------
// 2. PRNG & Trial Generation Determinism + Class Coverage (SPEC §4, §6.2)
// ---------------------------------------------------------------------------

test("createRng and randomInt are deterministic and stay within bounds", () => {
  const rng1 = createRng(12345);
  const rng2 = createRng(12345);
  const seq1 = Array.from({ length: 20 }, () => rng1());
  const seq2 = Array.from({ length: 20 }, () => rng2());
  assert.deepEqual(seq1, seq2);
  for (const v of seq1) {
    assert.ok(v >= 0 && v < 1, `Value ${v} out of [0, 1)`);
  }

  const intRng = createRng(99);
  for (let i = 0; i < 100; i += 1) {
    const n = randomInt(intRng, 400, 700);
    assert.ok(Number.isInteger(n) && n >= 400 && n <= 700);
  }
});

test("generateTrials is deterministic per seed and meets trial counts & class coverage", () => {
  const expectedCounts = {
    "RT-S1": { standard: { practice: 3, test: 20 }, short: { practice: 2, test: 4 } },
    "RT-S3": { standard: { practice: 3, test: 24 }, short: { practice: 2, test: 5 } },
    "INHIB-GNG": { standard: { practice: 3, test: 30 }, short: { practice: 2, test: 6 } },
    "DT-STRESS": { standard: { practice: 4, test: 35 }, short: { practice: 2, test: 8 } },
  };

  for (const [modeId, counts] of Object.entries(expectedCounts)) {
    for (const profile of ["standard", "short"]) {
      for (const phase of ["practice", "test"]) {
        const a = generateTrials(modeId, profile, 42, phase);
        const b = generateTrials(modeId, profile, 42, phase);
        assert.deepEqual(a, b, `${modeId} ${profile} ${phase} must be deterministic`);
        assert.equal(
          a.length,
          counts[profile][phase],
          `${modeId} ${profile} ${phase} trial count mismatch`
        );
      }
    }
  }

  // Coverage across multiple seeds for multi-class modes
  for (const seed of [1, 7, 42, 1337, 99999]) {
    for (const profile of ["standard", "short"]) {
      const s3 = generateTrials("RT-S3", profile, seed, "test");
      assert.ok(s3.some((t) => t.expectedCode === "KeyD" && !t.isNoGo), "RT-S3 needs >=1 KeyD");
      assert.ok(s3.some((t) => t.expectedCode === "KeyF" && !t.isNoGo), "RT-S3 needs >=1 KeyF");
      assert.ok(s3.some((t) => t.isNoGo === true), "RT-S3 needs >=1 distractor");

      const gng = generateTrials("INHIB-GNG", profile, seed, "test");
      const goCount = gng.filter((t) => !t.isNoGo && t.expectedCode === "Space").length;
      const nogoCount = gng.filter((t) => t.isNoGo === true).length;
      assert.ok(goCount >= 3, `INHIB-GNG needs >=3 GO, got ${goCount}`);
      assert.ok(nogoCount >= 2, `INHIB-GNG needs >=2 NO-GO, got ${nogoCount}`);

      const dt = generateTrials("DT-STRESS", profile, seed, "test");
      const colorCodes = new Set(["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK"]);
      const toneCodes = new Set(["KeyR", "KeyU"]);
      const pedalCodes = new Set(["KeyV", "KeyN"]);
      assert.ok(dt.some((t) => colorCodes.has(t.expectedCode)), "DT-STRESS needs color channel");
      assert.ok(dt.some((t) => toneCodes.has(t.expectedCode)), "DT-STRESS needs tone channel");
      assert.ok(dt.some((t) => pedalCodes.has(t.expectedCode)), "DT-STRESS needs pedal channel");
      assert.ok(dt.every((t) => t.foreperiodMs === 0), "DT-STRESS foreperiodMs must be 0");
    }
  }
});

// ---------------------------------------------------------------------------
// 3. Engine: RT / MT Separation & Total = RT + MT (SPEC §5.1, §5.2)
// ---------------------------------------------------------------------------

test("RT-S1 separates RT (Space keyup) and MT (KeyD keydown) with Total = RT + MT and 0.1ms rounding", () => {
  const session = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 42,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({ index: 0, foreperiodMs: 500, responseWindowMs: 2000, interTrialMs: 250 }),
    ],
  });

  session.start(0);
  assert.equal(session.getState().status, "WAITING_REST");
  assert.equal(session.getState().subState, "READY_FOR_HOLD");

  session.handleKeyDown("Space", 100, false);
  assert.equal(session.getState().status, "FOREPERIOD");
  assert.equal(session.getState().restKeyDown, true);

  const tStim = enterStimulusActive(session, 100, 500);

  // Release Space after 234.56 ms -> RT = 234.6 ms
  session.handleKeyUp("Space", tStim + 234.56);
  assert.equal(session.getState().status, "WAIT_TARGET_PRESS");
  assert.equal(session.getState().restKeyDown, false);

  // Press KeyD after 112.34 ms -> MT = 112.3 ms
  session.handleKeyDown("KeyD", tStim + 234.56 + 112.34, false);

  const records = session.getTrialRecords();
  assert.equal(records.length, 1);
  const rec = records[0];
  assert.equal(rec.outcome, "correct");
  assert.equal(rec.expectedCode, "KeyD");
  assert.equal(rec.pressedCode, "KeyD");
  assert.equal(rec.rtMs, 234.6);
  assert.equal(rec.mtMs, 112.3);
  assert.equal(rec.totalMs, round1(234.56 + 112.34));
  assert.equal(session.getState().status, "COMPLETED");
});

test("RT-S3 separates RT and MT for choice targets KeyD and KeyF", () => {
  const session = new ReactionTestSession({
    modeId: "RT-S3",
    profile: "short",
    seed: 42,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({
        index: 0,
        stimulusId: "red_choice",
        stimulusLabel: "Czerwony",
        expectedCode: "KeyF",
        foreperiodMs: 400,
        responseWindowMs: 2000,
        interTrialMs: 250,
      }),
    ],
  });

  session.start(0);
  session.handleKeyDown("Space", 50, false);
  const tStim = enterStimulusActive(session, 50, 400);

  session.handleKeyUp("Space", tStim + 250);
  assert.equal(session.getState().status, "WAIT_TARGET_PRESS");
  session.handleKeyDown("KeyF", tStim + 250 + 130, false);

  const [rec] = session.getTrialRecords();
  assert.equal(rec.outcome, "correct");
  assert.equal(rec.expectedCode, "KeyF");
  assert.equal(rec.pressedCode, "KeyF");
  assert.equal(rec.rtMs, 250);
  assert.equal(rec.mtMs, 130);
  assert.equal(rec.totalMs, 380);
});

// ---------------------------------------------------------------------------
// 4. Engine: Anticipation, Procedure Error, Wrong Key, Omission, Commission
// ---------------------------------------------------------------------------

test("detects anticipation on Space release in FOREPERIOD, target press in FOREPERIOD, and rtMs < minValidRtMs", () => {
  // Case A: premature Space release during FOREPERIOD
  const s1 = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [makeCustomTrial({ foreperiodMs: 600 })],
  });
  s1.start(0);
  s1.handleKeyDown("Space", 100, false);
  assert.equal(s1.getState().status, "FOREPERIOD");
  s1.handleKeyUp("Space", 350);
  assert.equal(s1.getTrialRecords().length, 1);
  assert.equal(s1.getTrialRecords()[0].outcome, "anticipation");
  assert.equal(s1.getState().restKeyDown, false);

  // Case B: target KeyD pressed in FOREPERIOD while Space is STILL down -> anticipation (takes precedence over procedure_error)
  const s2 = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({ index: 0, foreperiodMs: 600, interTrialMs: 250 }),
      makeCustomTrial({ index: 1, foreperiodMs: 600, interTrialMs: 250 }),
    ],
  });
  s2.start(0);
  s2.handleKeyDown("Space", 100, false);
  s2.handleKeyDown("KeyD", 300, false);
  assert.equal(s2.getTrialRecords().length, 1);
  assert.equal(s2.getTrialRecords()[0].outcome, "anticipation");
  assert.equal(s2.getState().restKeyDown, true);
  s2.tick(300 + 250);
  assert.equal(s2.getState().status, "WAITING_REST");
  assert.equal(s2.getState().subState, "NEED_RELEASE");

  // Case C: rtMs < minValidRtMs (both RT-S1 and INHIB-GNG)
  const s3 = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [makeCustomTrial({ foreperiodMs: 400 })],
  });
  s3.start(0);
  s3.handleKeyDown("Space", 100, false);
  const tStim3 = enterStimulusActive(s3, 100, 400);
  s3.handleKeyUp("Space", tStim3 + 60);
  if (s3.getTrialRecords().length === 0) {
    s3.handleKeyDown("KeyD", tStim3 + 160, false);
  }
  assert.equal(s3.getTrialRecords().length, 1);
  assert.equal(s3.getTrialRecords()[0].outcome, "anticipation");

  const s4 = new ReactionTestSession({
    modeId: "INHIB-GNG",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({
        stimulusId: "go_green",
        stimulusLabel: "Zielone koło (GO)",
        expectedCode: "Space",
        isNoGo: false,
        foreperiodMs: 350,
        responseWindowMs: 1000,
        interTrialMs: 150,
      }),
    ],
  });
  s4.start(0);
  const tStim4 = enterStimulusActive(s4, 0, 350);
  s4.handleKeyDown("Space", tStim4 + 55, false);
  assert.equal(s4.getTrialRecords().length, 1);
  assert.equal(s4.getTrialRecords()[0].outcome, "anticipation");
});

test("detects procedure_error when target key is pressed while restKeyDown is true during STIMULUS_ACTIVE", () => {
  const session = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [makeCustomTrial({ foreperiodMs: 400, responseWindowMs: 2000 })],
  });
  session.start(0);
  session.handleKeyDown("Space", 100, false);
  const tStim = enterStimulusActive(session, 100, 400);

  // Press KeyD without releasing Space first
  session.handleKeyDown("KeyD", tStim + 220, false);
  const [rec] = session.getTrialRecords();
  assert.equal(rec.outcome, "procedure_error");
  assert.equal(session.getState().restKeyDown, true);
});

test("detects wrong_key in RT-S3 and DT-STRESS while preserving reaction measurements", () => {
  const s3 = new ReactionTestSession({
    modeId: "RT-S3",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({
        stimulusId: "yellow",
        expectedCode: "KeyD",
        foreperiodMs: 400,
        responseWindowMs: 2000,
      }),
    ],
  });
  s3.start(0);
  s3.handleKeyDown("Space", 100, false);
  const tStimS3 = enterStimulusActive(s3, 100, 400);
  s3.handleKeyUp("Space", tStimS3 + 210);
  s3.handleKeyDown("KeyF", tStimS3 + 210 + 115, false);

  const [recS3] = s3.getTrialRecords();
  assert.equal(recS3.outcome, "wrong_key");
  assert.equal(recS3.expectedCode, "KeyD");
  assert.equal(recS3.pressedCode, "KeyF");
  assert.equal(recS3.rtMs, 210);
  assert.equal(recS3.mtMs, 115);
  assert.equal(recS3.totalMs, 325);

  const dt = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({
        stimulusId: "dt_white",
        stimulusLabel: "Biały",
        channel: "color",
        expectedCode: "KeyS",
        foreperiodMs: 0,
        responseWindowMs: 1400,
        interTrialMs: 120,
      }),
    ],
  });
  dt.start(0);
  const tStimDt = enterStimulusActive(dt, 0, 0);
  dt.handleKeyDown("KeyD", tStimDt + 310, false);
  const [recDt] = dt.getTrialRecords();
  assert.equal(recDt.outcome, "wrong_key");
  assert.equal(recDt.expectedCode, "KeyS");
  assert.equal(recDt.pressedCode, "KeyD");
  assert.equal(recDt.rtMs, 310);
  assert.equal(recDt.totalMs, 310);
});

test("detects omission on responseWindowMs timeout across modes", () => {
  // RT-S1 timeout without releasing Space
  const s1 = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    customTrials: [makeCustomTrial({ foreperiodMs: 400, responseWindowMs: 2000 })],
  });
  s1.start(0);
  s1.handleKeyDown("Space", 100, false);
  const tStim1 = enterStimulusActive(s1, 100, 400);
  s1.tick(tStim1 + 2000);
  assert.equal(s1.getTrialRecords()[0].outcome, "omission");

  // RT-S1 timeout in WAIT_TARGET_PRESS (Space released, KeyD never pressed)
  const s2 = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    customTrials: [makeCustomTrial({ foreperiodMs: 400, responseWindowMs: 2000 })],
  });
  s2.start(0);
  s2.handleKeyDown("Space", 100, false);
  const tStim2 = enterStimulusActive(s2, 100, 400);
  s2.handleKeyUp("Space", tStim2 + 250);
  assert.equal(s2.getState().status, "WAIT_TARGET_PRESS");
  s2.tick(tStim2 + 2000);
  assert.equal(s2.getTrialRecords()[0].outcome, "omission");

  // INHIB-GNG GO timeout
  const gng = new ReactionTestSession({
    modeId: "INHIB-GNG",
    profile: "short",
    seed: 1,
    phase: "test",
    customTrials: [
      makeCustomTrial({
        stimulusId: "go_green",
        expectedCode: "Space",
        isNoGo: false,
        foreperiodMs: 300,
        responseWindowMs: 1000,
      }),
    ],
  });
  gng.start(0);
  const tStim3 = enterStimulusActive(gng, 0, 300);
  gng.tick(tStim3 + 1000);
  assert.equal(gng.getTrialRecords()[0].outcome, "omission");
});

test("detects commission and correct_inhibition, and prevents restKeyDown deadlock via NEED_RELEASE -> READY_FOR_HOLD", () => {
  // RT-S3 distractor: releasing Space -> commission
  const s3Release = new ReactionTestSession({
    modeId: "RT-S3",
    profile: "short",
    seed: 1,
    phase: "test",
    customTrials: [
      makeCustomTrial({
        stimulusId: "distractor_white",
        stimulusLabel: "Białe koło (Dystraktor)",
        expectedCode: null,
        isNoGo: true,
        foreperiodMs: 400,
        responseWindowMs: 900,
      }),
    ],
  });
  s3Release.start(0);
  s3Release.handleKeyDown("Space", 50, false);
  const tStimRel = enterStimulusActive(s3Release, 50, 400);
  s3Release.handleKeyUp("Space", tStimRel + 250);
  assert.equal(s3Release.getTrialRecords()[0].outcome, "commission");

  // RT-S3 distractor: pressing KeyD while Space held -> commission (takes precedence over procedure_error)
  const s3Press = new ReactionTestSession({
    modeId: "RT-S3",
    profile: "short",
    seed: 1,
    phase: "test",
    customTrials: [
      makeCustomTrial({
        stimulusId: "distractor_white",
        expectedCode: null,
        isNoGo: true,
        foreperiodMs: 400,
        responseWindowMs: 900,
      }),
    ],
  });
  s3Press.start(0);
  s3Press.handleKeyDown("Space", 50, false);
  const tStimPr = enterStimulusActive(s3Press, 50, 400);
  s3Press.handleKeyDown("KeyD", tStimPr + 250, false);
  assert.equal(s3Press.getTrialRecords()[0].outcome, "commission");

  // RT-S3 distractor correct_inhibition -> carry-over restKeyDown === true -> NEED_RELEASE -> READY_FOR_HOLD
  const s3Hold = new ReactionTestSession({
    modeId: "RT-S3",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({
        index: 0,
        stimulusId: "distractor_white",
        expectedCode: null,
        isNoGo: true,
        foreperiodMs: 400,
        responseWindowMs: 900,
        interTrialMs: 250,
      }),
      makeCustomTrial({
        index: 1,
        stimulusId: "yellow",
        expectedCode: "KeyD",
        isNoGo: false,
        foreperiodMs: 400,
        responseWindowMs: 2000,
        interTrialMs: 250,
      }),
    ],
  });
  s3Hold.start(0);
  s3Hold.handleKeyDown("Space", 50, false);
  const tStim0 = enterStimulusActive(s3Hold, 50, 400);
  // Hold Space past distractor window
  s3Hold.tick(tStim0 + 900);
  assert.equal(s3Hold.getTrialRecords()[0].outcome, "correct_inhibition");
  assert.equal(s3Hold.getState().restKeyDown, true);

  // Advance past INTER_TRIAL
  s3Hold.tick(tStim0 + 900 + 250);
  assert.equal(s3Hold.getState().status, "WAITING_REST");
  assert.equal(s3Hold.getState().subState, "NEED_RELEASE");

  // Repeated Space keydown or fresh Space keydown while NEED_RELEASE must NOT enter FOREPERIOD
  s3Hold.handleKeyDown("Space", tStim0 + 1200, true);
  assert.equal(s3Hold.getState().status, "WAITING_REST");
  s3Hold.handleKeyDown("Space", tStim0 + 1210, false);
  assert.equal(s3Hold.getState().status, "WAITING_REST");

  // Release Space -> READY_FOR_HOLD
  s3Hold.handleKeyUp("Space", tStim0 + 1250);
  assert.equal(s3Hold.getState().status, "WAITING_REST");
  assert.equal(s3Hold.getState().subState, "READY_FOR_HOLD");
  assert.equal(s3Hold.getState().restKeyDown, false);

  // Fresh Space press -> FOREPERIOD on trial 2
  s3Hold.handleKeyDown("Space", tStim0 + 1300, false);
  assert.equal(s3Hold.getState().status, "FOREPERIOD");
  const tStim1 = enterStimulusActive(s3Hold, tStim0 + 1300, 400);
  s3Hold.handleKeyUp("Space", tStim1 + 220);
  s3Hold.handleKeyDown("KeyD", tStim1 + 320, false);
  assert.equal(s3Hold.getTrialRecords()[1].outcome, "correct");

  // INHIB-GNG No-Go correct_inhibition and commission
  const gngNoGo = new ReactionTestSession({
    modeId: "INHIB-GNG",
    profile: "short",
    seed: 1,
    phase: "test",
    customTrials: [
      makeCustomTrial({
        index: 0,
        stimulusId: "nogo_red",
        expectedCode: null,
        isNoGo: true,
        foreperiodMs: 300,
        responseWindowMs: 1000,
        interTrialMs: 150,
      }),
      makeCustomTrial({
        index: 1,
        stimulusId: "nogo_red",
        expectedCode: null,
        isNoGo: true,
        foreperiodMs: 300,
        responseWindowMs: 1000,
        interTrialMs: 150,
      }),
    ],
  });
  gngNoGo.start(0);
  const g0 = enterStimulusActive(gngNoGo, 0, 300);
  gngNoGo.tick(g0 + 1000);
  assert.equal(gngNoGo.getTrialRecords()[0].outcome, "correct_inhibition");
  gngNoGo.tick(g0 + 1000 + 150);
  const g1 = enterStimulusActive(gngNoGo, g0 + 1150, 300);
  gngNoGo.handleKeyDown("Space", g1 + 200, false);
  assert.equal(gngNoGo.getTrialRecords()[1].outcome, "commission");
});

// ---------------------------------------------------------------------------
// 5. Engine: Key Filtering (isRepeat, unmapped, INTER_TRIAL, Space in WAIT_TARGET_PRESS)
// ---------------------------------------------------------------------------

test("ignores isRepeat === true, unmapped keys, Space in WAIT_TARGET_PRESS, and INTER_TRIAL presses", () => {
  const session = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      makeCustomTrial({ index: 0, foreperiodMs: 400, responseWindowMs: 2000, interTrialMs: 250 }),
      makeCustomTrial({ index: 1, foreperiodMs: 400, responseWindowMs: 2000, interTrialMs: 250 }),
    ],
  });

  session.start(0);
  // Repeat Space in WAITING_REST ignored
  session.handleKeyDown("Space", 50, true);
  assert.equal(session.getState().status, "WAITING_REST");

  // Unmapped key in WAITING_REST ignored
  session.handleKeyDown("KeyK", 60, false);
  assert.equal(session.getState().status, "WAITING_REST");

  // Valid hold -> FOREPERIOD
  session.handleKeyDown("Space", 100, false);
  assert.equal(session.getState().status, "FOREPERIOD");

  // Repeat Space and unmapped KeyK in FOREPERIOD ignored
  session.handleKeyDown("Space", 150, true);
  session.handleKeyDown("KeyK", 160, false);
  assert.equal(session.getState().status, "FOREPERIOD");

  const tStim = enterStimulusActive(session, 100, 400);

  // Unmapped key in STIMULUS_ACTIVE ignored
  session.handleKeyDown("KeyK", tStim + 150, false);
  assert.equal(session.getState().status, "STIMULUS_ACTIVE");

  // Release Space -> WAIT_TARGET_PRESS
  session.handleKeyUp("Space", tStim + 200);
  assert.equal(session.getState().status, "WAIT_TARGET_PRESS");

  // Pressing Space again in WAIT_TARGET_PRESS must be ignored (only updates restKeyDown)
  session.handleKeyDown("Space", tStim + 230, false);
  assert.equal(session.getState().status, "WAIT_TARGET_PRESS");
  assert.equal(session.getState().restKeyDown, true);
  session.handleKeyUp("Space", tStim + 240);
  assert.equal(session.getState().restKeyDown, false);

  // Repeat KeyD ignored, real KeyD completes trial -> INTER_TRIAL
  session.handleKeyDown("KeyD", tStim + 260, true);
  assert.equal(session.getState().status, "WAIT_TARGET_PRESS");
  session.handleKeyDown("KeyD", tStim + 300, false);
  assert.equal(session.getState().status, "INTER_TRIAL");
  assert.equal(session.getTrialRecords().length, 1);
  assert.equal(session.getTrialRecords()[0].outcome, "correct");

  // Presses during INTER_TRIAL ignored, but Space updates restKeyDown
  session.handleKeyDown("KeyD", tStim + 350, false);
  session.handleKeyDown("Space", tStim + 360, false);
  assert.equal(session.getState().restKeyDown, true);
  assert.equal(session.getTrialRecords().length, 1);
});

// ---------------------------------------------------------------------------
// 6. DT-STRESS Adaptive Pacing & Bounds (SPEC §4, §5.3)
// ---------------------------------------------------------------------------

test("DT-STRESS adapts item limit (-10% per 2 consecutive correct with counter reset, +12% on error/omission, clamped [550, 2800])", () => {
  const trials = Array.from({ length: 6 }, (_, index) =>
    makeCustomTrial({
      index,
      stimulusId: "dt_white",
      stimulusLabel: "Biały",
      channel: "color",
      expectedCode: "KeyS",
      foreperiodMs: 0,
      responseWindowMs: 1400,
      interTrialMs: 120,
    })
  );

  const dt = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short", // initialLimitMs = 1400
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: trials,
  });

  let t = 0;
  dt.start(t);
  assert.equal(dt.getState().currentItemLimitMs, 1400);

  // Trial 0: correct -> stays 1400
  t = enterStimulusActive(dt, t, 0);
  dt.handleKeyDown("KeyS", t + 250, false);
  assert.equal(dt.getState().currentItemLimitMs, 1400);
  dt.tick(t + 250 + 120);
  t += 370;

  // Trial 1: 2nd consecutive correct -> Math.round(1400 * 0.9) = 1260, counter resets
  t = enterStimulusActive(dt, t, 0);
  dt.handleKeyDown("KeyS", t + 250, false);
  assert.equal(dt.getState().currentItemLimitMs, 1260);
  dt.tick(t + 250 + 120);
  t += 370;

  // Trial 2: 3rd correct -> counter was reset, so stays 1260
  t = enterStimulusActive(dt, t, 0);
  dt.handleKeyDown("KeyS", t + 250, false);
  assert.equal(dt.getState().currentItemLimitMs, 1260);
  dt.tick(t + 250 + 120);
  t += 370;

  // Trial 3: wrong_key -> Math.round(1260 * 1.12) = 1411, counter resets
  t = enterStimulusActive(dt, t, 0);
  dt.handleKeyDown("KeyD", t + 300, false);
  assert.equal(dt.getState().currentItemLimitMs, 1411);
  dt.tick(t + 300 + 120);
  t += 420;

  // Trial 4: omission -> Math.round(1411 * 1.12) = 1580
  t = enterStimulusActive(dt, t, 0);
  dt.tick(t + 1411);
  assert.equal(dt.getTrialRecords()[4].outcome, "omission");
  assert.equal(dt.getState().currentItemLimitMs, 1580);
  dt.tick(t + 1411 + 120);
  t += 1531;

  // Trial 5: correct -> stays 1580
  t = enterStimulusActive(dt, t, 0);
  dt.handleKeyDown("KeyS", t + 250, false);
  assert.equal(dt.getState().status, "COMPLETED");
  assert.equal(dt.getState().currentItemLimitMs, 1580);

  const summary = dt.getSummary();
  assert.equal(summary.baselineLimitMs, 1400);
  assert.equal(summary.finalItemLimitMs, 1580);
  assert.ok(summary.effectivePacePerMin > 0);
  assert.ok(summary.stressResilienceScore > 0);

  // Lower bound 550 ms
  const lowTrials = Array.from({ length: 20 }, (_, index) =>
    makeCustomTrial({
      index,
      stimulusId: "dt_white",
      expectedCode: "KeyS",
      foreperiodMs: 0,
      responseWindowMs: 1400,
      interTrialMs: 50,
    })
  );
  const dtLow = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short",
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: lowTrials,
  });
  let tl = 0;
  dtLow.start(tl);
  for (let i = 0; i < 20; i += 1) {
    tl = enterStimulusActive(dtLow, tl, 0);
    dtLow.handleKeyDown("KeyS", tl + 200, false);
    if (i < 19) {
      dtLow.tick(tl + 250);
      tl += 250;
    }
  }
  assert.equal(dtLow.getState().currentItemLimitMs, 550);

  // Upper bound 2800 ms
  const highTrials = Array.from({ length: 10 }, (_, index) =>
    makeCustomTrial({
      index,
      stimulusId: "dt_white",
      expectedCode: "KeyS",
      foreperiodMs: 0,
      responseWindowMs: 2000,
      interTrialMs: 50,
    })
  );
  const dtHigh = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "standard", // initialLimitMs = 2000
    seed: 1,
    phase: "test",
    minValidRtMs: 100,
    customTrials: highTrials,
  });
  let th = 0;
  dtHigh.start(th);
  for (let i = 0; i < 10; i += 1) {
    th = enterStimulusActive(dtHigh, th, 0);
    dtHigh.handleKeyDown("KeyD", th + 200, false); // wrong_key
    if (i < 9) {
      dtHigh.tick(th + 250);
      th += 250;
    }
  }
  assert.equal(dtHigh.getState().currentItemLimitMs, 2800);
});

// ---------------------------------------------------------------------------
// 7. Metrics: computeNumericStats & computeSessionSummary (SPEC §5.3)
// ---------------------------------------------------------------------------

test("computeNumericStats implements R-7 quartiles, IQR, sample SD, n=0, n=1, and 0.1ms rounding", () => {
  assert.deepEqual(computeNumericStats([]), {
    count: 0,
    medianMs: null,
    meanMs: null,
    sdMs: 0,
    q1Ms: null,
    q3Ms: null,
    iqrMs: null,
    minMs: null,
    maxMs: null,
  });

  assert.deepEqual(computeNumericStats([215.46]), {
    count: 1,
    medianMs: 215.5,
    meanMs: 215.5,
    sdMs: 0,
    q1Ms: 215.5,
    q3Ms: 215.5,
    iqrMs: 0,
    minMs: 215.5,
    maxMs: 215.5,
  });

  // Unsorted input [400, 100, 300, 200] -> sorted [100, 200, 300, 400]
  // R-7: q1 pos=0.75 -> 175.0, median pos=1.5 -> 250.0, q3 pos=2.25 -> 325.0, iqr=150.0, sd=sqrt(50000/3)=129.1
  assert.deepEqual(computeNumericStats([400, 100, 300, 200]), {
    count: 4,
    medianMs: 250,
    meanMs: 250,
    sdMs: 129.1,
    q1Ms: 175,
    q3Ms: 325,
    iqrMs: 150,
    minMs: 100,
    maxMs: 400,
  });
});

test("computeSessionSummary excludes practice trials and excludes error RTs from rtStats", () => {
  const trials = [
    { phase: "practice", outcome: "correct", rtMs: 999, mtMs: 999, totalMs: 1998 },
    { phase: "test", outcome: "correct", rtMs: 200, mtMs: 100, totalMs: 300 },
    { phase: "test", outcome: "correct", rtMs: 300, mtMs: 150, totalMs: 450 },
    { phase: "test", outcome: "wrong_key", rtMs: 500, mtMs: 200, totalMs: 700 },
    { phase: "test", outcome: "correct_inhibition", rtMs: null, mtMs: null, totalMs: null },
    { phase: "test", outcome: "omission", rtMs: null, mtMs: null, totalMs: null },
  ];

  const summary = computeSessionSummary("RT-S3", trials, { profile: "short" });
  assert.equal(summary.totalTrials, 5);
  assert.equal(summary.correctCount, 2);
  assert.equal(summary.correctInhibitionCount, 1);
  assert.equal(summary.wrongKeyCount, 1);
  assert.equal(summary.omissionCount, 1);
  assert.equal(summary.commissionCount, 0);
  assert.equal(summary.anticipationCount, 0);
  assert.equal(summary.procedureErrorCount, 0);
  assert.equal(summary.accuracyPct, 60); // (2 + 1) / 5 * 100
  assert.equal(summary.rtStats.count, 2);
  assert.equal(summary.rtStats.meanMs, 250);
  assert.equal(summary.mtStats.meanMs, 125);
  assert.equal(summary.totalStats.meanMs, 375);
});

// ---------------------------------------------------------------------------
// 8. Export: CSV (UTF-8 BOM, RFC 4180) and JSON (SPEC §5.4)
// ---------------------------------------------------------------------------

test("exportResultsToCsv outputs UTF-8 BOM, exact columns, RFC 4180 escaping, empty numeric values, and excludes practice", () => {
  const trials = [
    {
      trialIndex: 0,
      phase: "practice",
      stimulusId: "yellow",
      stimulusLabel: "Żółty",
      expectedCode: "KeyD",
      pressedCode: "KeyD",
      outcome: "correct",
      rtMs: 200,
      mtMs: 100,
      totalMs: 300,
      itemLimitMs: 2000,
    },
    {
      trialIndex: 0,
      phase: "test",
      stimulusId: "yellow",
      stimulusLabel: 'Żółty, "cel"',
      expectedCode: "KeyD",
      pressedCode: "KeyD",
      outcome: "correct",
      rtMs: 215.46,
      mtMs: 104.24,
      totalMs: 319.7,
      itemLimitMs: 2000,
    },
    {
      trialIndex: 1,
      phase: "test",
      stimulusId: "distractor_white",
      stimulusLabel: "Białe koło",
      expectedCode: null,
      pressedCode: null,
      outcome: "correct_inhibition",
      rtMs: null,
      mtMs: null,
      totalMs: null,
      itemLimitMs: 900,
    },
  ];

  const payload = {
    session: {
      modeId: "RT-S3",
      modeName: "Czas reakcji z wyborem (wzrok + dźwięk)",
      profile: "short",
      participantId: "BADANY, 01",
      seed: 42,
      startedAt: "2026-12-01T16:00:00.000Z",
      finishedAt: "2026-12-01T16:01:00.000Z",
    },
    summary: computeSessionSummary("RT-S3", trials, { profile: "short" }),
    trials,
  };

  const csv = exportResultsToCsv(payload);
  assert.ok(csv.startsWith("\uFEFF"), "CSV must start with UTF-8 BOM");
  const lines = csv.slice(1).trimEnd().split(/\r?\n/);
  assert.equal(
    lines[0],
    "participantId,modeId,profile,seed,trialIndex,phase,stimulusId,stimulusLabel,expectedKey,pressedKey,outcome,rtMs,mtMs,totalMs,itemLimitMs"
  );
  assert.equal(lines.length, 3, "Practice trial must be excluded from CSV");

  // Row 1: RFC 4180 quotes around participantId and stimulusLabel, 0.1ms rounding
  assert.ok(lines[1].startsWith('"BADANY, 01",RT-S3,short,42,0,test,yellow,"Żółty, ""cel""",KeyD,KeyD,correct,215.5,104.2,319.7,2000'));
  // Row 2: null expectedCode/pressedCode/numeric times serialized as empty string ""
  assert.equal(
    lines[2],
    '"BADANY, 01",RT-S3,short,42,1,test,distractor_white,Białe koło,,,correct_inhibition,,,,900'
  );
});

test("exportResultsToJson outputs schemaVersion 1.0.0, session, summary, and only test trials", () => {
  const trials = [
    { trialIndex: 0, phase: "practice", stimulusId: "yellow", outcome: "correct", rtMs: 180, mtMs: 90, totalMs: 270 },
    { trialIndex: 0, phase: "test", stimulusId: "yellow", expectedCode: "KeyD", pressedCode: "KeyD", outcome: "correct", rtMs: 220, mtMs: 110, totalMs: 330 },
  ];

  const payload = {
    session: {
      modeId: "RT-S1",
      modeName: "Prosty czas reakcji z kluczem spoczynkowym",
      profile: "short",
      participantId: "BADANY-01",
      seed: 42,
      startedAt: "2026-12-01T16:00:00.000Z",
      finishedAt: "2026-12-01T16:01:00.000Z",
    },
    summary: computeSessionSummary("RT-S1", trials, { profile: "short" }),
    trials,
  };

  const jsonStr = exportResultsToJson(payload);
  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.schemaVersion, "1.0.0");
  assert.ok(typeof parsed.exportedAt === "string" && parsed.exportedAt.length > 0);
  assert.equal(parsed.session.modeId, "RT-S1");
  assert.equal(parsed.summary.totalTrials, 1);
  assert.equal(parsed.trials.length, 1);
  assert.equal(parsed.trials[0].phase, "test");
});
