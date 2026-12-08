/**
 * Główny kontroler interfejsu UI, nawigacji klawiaturą, pętli czasu rzeczywistego
 * (performance.now + requestAnimationFrame) oraz eksportu danych.
 */

import { CODE_TO_VTS_KEY, OUTCOME_LABELS_PL, TEST_MODES } from "../core/keymap.js";
import { ReactionTestSession } from "../core/engine.js";
import { exportResultsToCsv, exportResultsToJson } from "../core/export.js";
import { computeSessionSummary } from "../core/metrics.js";
import { createAudioEngine } from "./audio.js";
import { createVirtualPanelView } from "./panelView.js";
import {
  appendSessionHistory,
  loadConfig,
  loadSessionHistory,
  sanitizeParticipantId,
  sanitizeSeed,
  sanitizeTestTrialsCount,
  saveConfig,
} from "./storage.js";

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
