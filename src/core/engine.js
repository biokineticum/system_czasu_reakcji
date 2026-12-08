/**
 * Czysty, deterministyczny silnik maszyny stanów testów czasu reakcji VTS.
 * Brak zależności od DOM, window, document ani performance — cały czas
 * dostarczany jawnie przez argument `nowMs`.
 */

import { OUTCOME_LABELS_PL, TEST_MODES } from "./keymap.js";
import { generateTrials } from "./prng.js";
import { computeSessionSummary, round1 } from "./metrics.js";

export class ReactionTestSession {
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
