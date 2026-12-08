import test from "node:test";
import assert from "node:assert/strict";

import { ReactionTestSession } from "../../src/core/engine.js";
import { computeNumericStats, computeSessionSummary } from "../../src/core/metrics.js";
import { exportResultsToCsv, exportResultsToJson } from "../../src/core/export.js";

function enterStimulusActive(session, startMs, foreperiodMs) {
  const t = startMs + foreperiodMs;
  const res = session.tick(t);
  if (session.getState().status !== "STIMULUS_ACTIVE") {
    assert.equal(res.shouldShowStimulus, true);
    session.onStimulusRendered(t);
  }
  assert.equal(session.getState().status, "STIMULUS_ACTIVE");
  return t;
}

test("minValidRtMs tight boundary: 99.9ms is anticipation while 100.0ms is valid across RT-S1, INHIB-GNG, DT-STRESS", () => {
  const s1Low = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [{ index: 0, stimulusId: "yellow", expectedCode: "KeyD", isNoGo: false, foreperiodMs: 400, responseWindowMs: 2000, interTrialMs: 250 }],
  });
  s1Low.start(0);
  s1Low.handleKeyDown("Space", 0, false);
  const t1a = enterStimulusActive(s1Low, 0, 400);
  s1Low.handleKeyUp("Space", t1a + 99.9);
  assert.equal(s1Low.getTrialRecords()[0].outcome, "anticipation");

  const s1Ok = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [{ index: 0, stimulusId: "yellow", expectedCode: "KeyD", isNoGo: false, foreperiodMs: 400, responseWindowMs: 2000, interTrialMs: 250 }],
  });
  s1Ok.start(0);
  s1Ok.handleKeyDown("Space", 0, false);
  const t1b = enterStimulusActive(s1Ok, 0, 400);
  s1Ok.handleKeyUp("Space", t1b + 100.0);
  assert.equal(s1Ok.getState().status, "WAIT_TARGET_PRESS");
  s1Ok.handleKeyDown("KeyD", t1b + 150.0, false);
  assert.equal(s1Ok.getTrialRecords()[0].outcome, "correct");
  assert.equal(s1Ok.getTrialRecords()[0].rtMs, 100);

  const gng = new ReactionTestSession({
    modeId: "INHIB-GNG",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "go_green", expectedCode: "Space", isNoGo: false, foreperiodMs: 300, responseWindowMs: 1000, interTrialMs: 150 },
      { index: 1, stimulusId: "go_green", expectedCode: "Space", isNoGo: false, foreperiodMs: 300, responseWindowMs: 1000, interTrialMs: 150 },
    ],
  });
  gng.start(0);
  const tg0 = enterStimulusActive(gng, 0, 300);
  gng.handleKeyDown("Space", tg0 + 99.9, false);
  assert.equal(gng.getTrialRecords()[0].outcome, "anticipation");
  gng.tick(tg0 + 99.9 + 150);
  const tg1 = enterStimulusActive(gng, tg0 + 249.9, 300);
  gng.handleKeyDown("Space", tg1 + 100.0, false);
  assert.equal(gng.getTrialRecords()[1].outcome, "correct");

  const dt = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "dt_white", expectedCode: "KeyS", isNoGo: false, foreperiodMs: 0, responseWindowMs: 1400, interTrialMs: 120 },
      { index: 1, stimulusId: "dt_white", expectedCode: "KeyS", isNoGo: false, foreperiodMs: 0, responseWindowMs: 1400, interTrialMs: 120 },
    ],
  });
  dt.start(0);
  const td0 = enterStimulusActive(dt, 0, 0);
  dt.handleKeyDown("KeyS", td0 + 99.9, false);
  assert.equal(dt.getTrialRecords()[0].outcome, "anticipation");
  dt.tick(td0 + 99.9 + 120);
  const td1 = enterStimulusActive(dt, 220, 0);
  dt.handleKeyDown("KeyS", td1 + 100.0, false);
  assert.equal(dt.getTrialRecords()[1].outcome, "correct");
});

test("DT-STRESS practice phase does not adapt item limit and is excluded from summary and exports", () => {
  const trials = Array.from({ length: 4 }, (_, index) => ({
    index,
    stimulusId: "dt_white",
    expectedCode: "KeyS",
    isNoGo: false,
    foreperiodMs: 0,
    responseWindowMs: 1400,
    interTrialMs: 120,
  }));
  const dtPractice = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short",
    phase: "practice",
    minValidRtMs: 100,
    customTrials: trials,
  });
  let t = 0;
  dtPractice.start(t);
  for (let i = 0; i < 4; i += 1) {
    t = enterStimulusActive(dtPractice, t, 0);
    dtPractice.handleKeyDown("KeyS", t + 200, false);
    assert.equal(dtPractice.getState().currentItemLimitMs, 1400);
    if (i < 3) {
      dtPractice.tick(t + 320);
      t += 320;
    }
  }
  const records = dtPractice.getTrialRecords();
  assert.equal(computeSessionSummary("DT-STRESS", records, { profile: "short" }).totalTrials, 0);
  const csvLines = exportResultsToCsv({ session: { modeId: "DT-STRESS", profile: "short" }, trials: records })
    .slice(1)
    .trimEnd()
    .split(/\r?\n/);
  assert.equal(csvLines.length, 1);
  const jsonParsed = JSON.parse(exportResultsToJson({ session: { modeId: "DT-STRESS", profile: "short" }, trials: records }));
  assert.equal(jsonParsed.trials.length, 0);
});

test("computeNumericStats matches R-7 quantiles and sample SD for n=2, n=5, n=6", () => {
  assert.deepEqual(computeNumericStats([300.14, 150.26]), {
    count: 2,
    medianMs: 225.2,
    meanMs: 225.2,
    sdMs: 106,
    q1Ms: 187.7,
    q3Ms: 262.7,
    iqrMs: 75,
    minMs: 150.3,
    maxMs: 300.1,
  });

  assert.deepEqual(computeNumericStats([210.4, 180.2, 350.9, 240.1, 195.7]), {
    count: 5,
    medianMs: 210.4,
    meanMs: 235.5,
    sdMs: 68.2,
    q1Ms: 195.7,
    q3Ms: 240.1,
    iqrMs: 44.4,
    minMs: 180.2,
    maxMs: 350.9,
  });

  assert.deepEqual(computeNumericStats([412.8, 198.3, 255.0, 310.6, 224.9, 289.2]), {
    count: 6,
    medianMs: 272.1,
    meanMs: 281.8,
    sdMs: 76.1,
    q1Ms: 232.4,
    q3Ms: 305.3,
    iqrMs: 72.9,
    minMs: 198.3,
    maxMs: 412.8,
  });
});

test('exportResultsToCsv RFC 4180 quotes participantId containing commas and double quotes (BADANY, "A")', () => {
  const csv = exportResultsToCsv({
    session: { modeId: "RT-S1", profile: "short", participantId: 'BADANY, "A"', seed: 42 },
    trials: [
      {
        trialIndex: 0,
        phase: "test",
        stimulusId: "yellow",
        stimulusLabel: "Żółte koło",
        expectedCode: "KeyD",
        pressedCode: "KeyD",
        outcome: "correct",
        rtMs: 200,
        mtMs: 100,
        totalMs: 300,
        itemLimitMs: null,
      },
    ],
  });
  const lines = csv.slice(1).split("\r\n");
  assert.equal(lines.length, 2);
  assert.ok(lines[1].startsWith('"BADANY, ""A""",RT-S1,short,42,0,test,'));
});

test("IEEE-754 minValidRtMs boundary: tStimulus=219.9, nowMs=319.9 (99.99999999999997) is valid 100.0ms while 319.8 is anticipation", () => {
  // Verify exact IEEE-754 case: 319.9 - 219.9 === 99.99999999999997
  assert.ok(319.9 - 219.9 < 100);

  // DT-STRESS: 319.8 -> anticipation, 319.9 -> correct (100.0 ms)
  const dt = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "dt_white", expectedCode: "KeyS", isNoGo: false, foreperiodMs: 0, responseWindowMs: 1400, interTrialMs: 100 },
      { index: 1, stimulusId: "dt_white", expectedCode: "KeyS", isNoGo: false, foreperiodMs: 0, responseWindowMs: 1400, interTrialMs: 100 },
    ],
  });
  dt.start(219.9);
  dt.tick(219.9);
  dt.onStimulusRendered(219.9);
  dt.handleKeyDown("KeyS", 319.8, false);
  assert.equal(dt.getTrialRecords()[0].outcome, "anticipation");

  dt.tick(419.8);
  dt.tick(219.9 + 200); // ensure clean transition if needed
  // Use fresh session at exact tStimulus = 219.9 for 319.9 valid check
  const dtValid = new ReactionTestSession({
    modeId: "DT-STRESS",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "dt_white", expectedCode: "KeyS", isNoGo: false, foreperiodMs: 0, responseWindowMs: 1400, interTrialMs: 100 },
    ],
  });
  dtValid.start(219.9);
  dtValid.tick(219.9);
  dtValid.onStimulusRendered(219.9);
  dtValid.handleKeyDown("KeyS", 319.9, false);
  assert.equal(dtValid.getTrialRecords()[0].outcome, "correct");
  assert.equal(dtValid.getTrialRecords()[0].rtMs, 100);

  // INHIB-GNG: tStimulus=219.9, nowMs=319.9 -> correct, 319.8 -> anticipation
  const gngOk = new ReactionTestSession({
    modeId: "INHIB-GNG",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "go_green", expectedCode: "Space", isNoGo: false, foreperiodMs: 100, responseWindowMs: 1000, interTrialMs: 100 },
    ],
  });
  gngOk.start(119.9);
  gngOk.tick(219.9);
  gngOk.onStimulusRendered(219.9);
  gngOk.handleKeyDown("Space", 319.9, false);
  assert.equal(gngOk.getTrialRecords()[0].outcome, "correct");
  assert.equal(gngOk.getTrialRecords()[0].rtMs, 100);

  const gngEarly = new ReactionTestSession({
    modeId: "INHIB-GNG",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "go_green", expectedCode: "Space", isNoGo: false, foreperiodMs: 100, responseWindowMs: 1000, interTrialMs: 100 },
    ],
  });
  gngEarly.start(119.9);
  gngEarly.tick(219.9);
  gngEarly.onStimulusRendered(219.9);
  gngEarly.handleKeyDown("Space", 319.8, false);
  assert.equal(gngEarly.getTrialRecords()[0].outcome, "anticipation");

  // RT-S1: tStimulus=219.9, keyup Space at 319.9 -> WAIT_TARGET_PRESS -> correct; 319.8 -> anticipation
  const rtOk = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "yellow", expectedCode: "KeyD", isNoGo: false, foreperiodMs: 100, responseWindowMs: 2000, interTrialMs: 100 },
    ],
  });
  rtOk.start(0);
  rtOk.handleKeyDown("Space", 119.9, false);
  rtOk.tick(219.9);
  rtOk.onStimulusRendered(219.9);
  rtOk.handleKeyUp("Space", 319.9);
  assert.equal(rtOk.getState().status, "WAIT_TARGET_PRESS");
  rtOk.handleKeyDown("KeyD", 400, false);
  assert.equal(rtOk.getTrialRecords()[0].outcome, "correct");
  assert.equal(rtOk.getTrialRecords()[0].rtMs, 100);

  const rtEarly = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "short",
    phase: "test",
    minValidRtMs: 100,
    customTrials: [
      { index: 0, stimulusId: "yellow", expectedCode: "KeyD", isNoGo: false, foreperiodMs: 100, responseWindowMs: 2000, interTrialMs: 100 },
    ],
  });
  rtEarly.start(0);
  rtEarly.handleKeyDown("Space", 119.9, false);
  rtEarly.tick(219.9);
  rtEarly.onStimulusRendered(219.9);
  rtEarly.handleKeyUp("Space", 319.8);
  assert.equal(rtEarly.getTrialRecords()[0].outcome, "anticipation");
});

test("custom testTrialsCount overrides test trial count while keeping practice trials unchanged", () => {
  const testSession = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "standard",
    seed: 42,
    phase: "test",
    testTrialsCount: 7,
  });
  assert.equal(testSession.trials.length, 7);

  const practiceSession = new ReactionTestSession({
    modeId: "RT-S1",
    profile: "standard",
    seed: 42,
    phase: "practice",
    testTrialsCount: 7,
  });
  assert.equal(practiceSession.trials.length, 3);
});
