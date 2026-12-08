/**
 * Mapowanie fizycznych elementów panelu SCHUHFRIED VTS na standardową klawiaturę QWERTY
 * oraz definicje 4 paradygmatów testów czasu reakcji.
 * Moduł wolny od zależności DOM/przeglądarki.
 */

export const VTS_KEYS = Object.freeze({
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

export const CODE_TO_VTS_KEY = Object.freeze(
  Object.fromEntries(Object.values(VTS_KEYS).map((entry) => [entry.code, entry]))
);

export const OUTCOME_LABELS_PL = Object.freeze({
  correct: "Poprawna",
  correct_inhibition: "Poprawne wstrzymanie",
  anticipation: "Antycypacja (za wcześnie)",
  procedure_error: "Błąd procedury",
  wrong_key: "Błędny klawisz",
  commission: "Fałszywa reakcja",
  omission: "Pominięcie",
});

export const TEST_MODES = Object.freeze({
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
