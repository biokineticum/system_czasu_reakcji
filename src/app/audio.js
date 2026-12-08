/**
 * Syntezator Web Audio API dla bodźców akustycznych i informacji zwrotnej VTS.
 * Odporny na brak wsparcia AudioContext lub tryb wyciszony / headless.
 */

export function createAudioEngine({ enabled = true } = {}) {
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
