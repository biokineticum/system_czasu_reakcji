/**
 * Widok wirtualnego panelu VTS (odpowiednik SCHUHFRIED Standard Panel + pedały nożne).
 */

export const VTS_PANEL_KEYS = Object.freeze([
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

export function createVirtualPanelView(containerEl) {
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
