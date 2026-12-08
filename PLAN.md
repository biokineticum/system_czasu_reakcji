# Plan systemu badania czasu reakcji (VTS-Keyboard)

## 1. Cel projektu i założenia badawcze

Celem projektu jest opracowanie działającego, lokalnego prototypu systemu badania czasu reakcji przeznaczonego do celów badawczych i eksploracyjnych, wzorowanego na logice sprzętu oraz paradygmatach diagnostycznych **SCHUHFRIED Vienna Test System (VTS)** ([https://marketplace.schuhfried.com/en/hardware](https://marketplace.schuhfried.com/en/hardware)).

Kluczowe założenia konstrukcyjne:
1. **Obsługa w 100% za pomocą standardowej klawiatury QWERTY** — pełny cykl pracy (menu główne, konfiguracja parametrów, diagnostyka panelu, instrukcja, faza próbna, faza testowa, przegląd wyników oraz eksport danych) odbywa się bez użycia myszy i bez dedykowanego sprzętu VTS.
2. **Język polski** — cały interfejs użytkownika (`lang="pl"`), komunikaty błędów, etykiety klasyfikacji prób oraz dokumentacja techniczna i instrukcja użytkownika są przygotowane w języku polskim.
3. **Wierność metodologiczna wobec VTS** — rozdzielenie czasu reakcji (**RT**) i czasu motorycznego (**MT**) dzięki emulacji klucza spoczynkowego (Rest/Sensor Key), rygorystyczne zapobieganie błędom proceduralnym i antycypacjom, adaptacyjne sterowanie presją czasu w teście determinacji oraz odporne statystyki nieparametryczne (mediana, Q1, Q3, IQR) i parametryczne (średnia, odchylenie standardowe próbkowe).
4. **Powtarzalność i determinizm badań** — generowanie sekwencji bodźców z jawnym ziarnem (`seed`) przy użyciu generatora Mulberry32 oraz możliwość natychmiastowego eksportu surowych rekordów prób do CSV (UTF-8 BOM) i JSON.

---

## 2. Analiza sprzętu SCHUHFRIED VTS (`marketplace.schuhfried.com/en/hardware`)

Na podstawie oficjalnej specyfikacji sprzętowej SCHUHFRIED VTS zidentyfikowano cztery główne komponenty mające znaczenie dla pomiaru czasu reakcji i sprawności psychomotorycznej:

### 2.1 SCHUHFRIED Standard Panel
Jest to podstawowy panel reakcyjny wymagany w testach VTS takich jak `RT` (Reaction Test), `DT` (Determination Test), `INHIB` (Response Inhibition), `COG`, `SIGNAL`, `STROOP`, `SWITCH`, `VIGIL`, `WAF` oraz `ZBA`. Zawiera:
- **7 przycisków kolorowych** — fizyczne przyciski barwne (w paradygmatach czasu reakcji i determinacji wykorzystywane m.in. Biały, Żółty, Czerwony, Zielony i Niebieski).
- **10 przycisków numerycznych (`0`–`9`)** — wykorzystywanych w zadaniach selekcji numerycznej lub kategoryzacji.
- **1 klucz spoczynkowy / sensorowy (Sensor/Rest Key)** — pojemnościowy/stykowy przycisk bazowy, na którym osoba badana spoczywa palcem przed pojawieniem się bodźca. Jego obecność pozwala precyzyjnie rozdzielić dwie fazy reakcji:
  - **RT (Reaction Time / RS)** — czas od momentu prezentacji bodźca do **oderwania palca od klucza spoczynkowego** (`keyup`), odzwierciedlający szybkość percepcji, przetwarzania informacji i podjęcia decyzji.
  - **MT (Motor Time / MS)** — czas od **oderwania palca od klucza spoczynkowego** (`keyup`) do **naciśnięcia docelowego przycisku reakcji** (`keydown`), odzwierciedlający szybkość wykonania ruchu ręki.
  - **TT (Total Time / Całkowity czas reakcji)** — suma `RT + MT`.
- **Wbudowany generator dźwięku (głośnik)** oraz gniazda podłączenia pedałów nożnych i interfejsu USB.

### 2.2 SCHUHFRIED Universal Panel oraz granice zakresu prototypu
**Universal Panel** rozszerza funkcjonalność Standard Panel o **2 pokrętła sterujące**, **2 analogowe joysticki** oraz **2 prowadnice joysticków**, które są wymagane w testach ciągłej koordynacji wzrokowo-ruchowej i śledzenia dwuręcznego (`2HAND` — Two-Hand Coordination, `SMK` — Sensomotor Coordination).

**Uzasadnienie wyłączenia osi analogowych z prototypu:**
Standardowa klawiatura komputerowa jest urządzeniem wyłącznie dyskretnym (stany binarne `keydown`/`keyup`). Próba emulacji ciągłych wychyleń dwuosiowych joysticków czy płynnego obrotu pokręteł (`2HAND`/`SMK`) za pomocą klawiszy krokowych zniekształcałaby pomiar psychomotoryczny i nie odpowiadałaby paradygmatom dyskretnego czasu reakcji. W związku z tym zakres prototypu obejmuje w pełni odwzorowalne cyfrowo elementy **Standard Panel**, **Foot-operated keys** oraz **USB Headphones**, natomiast `2HAND` i `SMK` pozostają jawnie poza zakresem sprzętowym klawiatury cyfrowej.

### 2.3 Foot-operated keys (Pedały nożne)
Lewy i prawy przełącznik nożny podłączany z tyłu panelu VTS, stosowany głównie w teście `DT` (Determination Test) oraz `PP-R`. W prototypie ich rolę przejmują łatwo osiągalne kciukami klawisze w dolnym rzędzie klawiatury (`V` oraz `N`), zachowujące separację lewa/prawa strona.

### 2.4 USB Headphones (Słuchawki USB, np. Logitech H390)
Słuchawki zapewniają precyzyjne dostarczanie bodźców akustycznych (ton niski / ton wysoki) bez zakłóceń akustycznych otoczenia w testach `RT` i `DT`. W prototypie warstwę akustyczną realizuje lokalny syntezator **Web Audio API** (generujący czyste tony o zdefiniowanych częstotliwościach bez zewnętrznych plików audio).

---

## 3. Dobór zestawu testów i modułu diagnostycznego

Aby odwzorować kluczowe wymiary sprawności psychomotorycznej mierzonej w VTS, wybrano **4 komplementarne paradygmaty badawcze** oraz **narzędzie diagnostyki sprzętowej**:

1. **`RT-S1` — Prosty czas reakcji z kluczem spoczynkowym** (wzorzec: *VTS RT Form S1*):
   - Mierzy podstawową szybkość reakcji na pojedynczy, jednorodny bodziec wzrokowy (żółte koło).
   - Wykorzystuje klucz spoczynkowy `SPACJA` do rygorystycznego rozdzielenia komponentu decyzyjnego (`RT`) i ruchowego (`MT`).
2. **`RT-S3` — Czas reakcji z wyborem (wzrok + dźwięk)** (wzorzec: *VTS RT Form S3/S4*):
   - Rozszerza paradygmat o bodźce multimodalne i konieczność dyskryminacji bodźca:
     - żółte koło + ton `1000 Hz` -> reakcja `D`,
     - czerwone koło + ton `400 Hz` -> reakcja `F`,
     - dystraktor (białe koło, ~25% prób) -> obowiązek utrzymania klawisza `SPACJA` (hamowanie reakcji).
   - Pozwala ocenić czas decyzji w warunkach wyboru oraz podatność na reakcje impulsywne.
3. **`INHIB-GNG` — Test hamowania reakcji Go / No-Go** (wzorzec: *VTS INHIB Form S3/S13*):
   - Szybka prezentacja bodźców bez klucza spoczynkowego, badająca kontrolę hamowania (odporność na fałszywe alarmy przy wysokim udziale prób GO ~70% względem NO-GO ~30%).
   - Bodziec `GO` (zielone koło) -> szybkie wciśnięcie `SPACJA`; bodziec `NO-GO` (czerwony krzyż X) -> powstrzymanie reakcji.
4. **`DT-STRESS` — Złożony test reaktywności pod presją (Determinacji)** (wzorzec: *VTS DT Form S1 adaptacyjny*):
   - Wielokanałowe obciążenie uwagi i koordynacji w warunkach presji czasu (5 kolorów wzrokowych + 2 tony akustyczne + 2 sygnały pedałów nożnych).
   - Wykorzystuje algorytm adaptacyjny VTS dynamicznie dopasowujący limit czasu na bodziec do aktualnej skuteczności osoby badanej.
5. **`Diagnostyka panelu`** (odpowiednik *VTS Hardware Test*):
   - Pozwala przed badaniem zweryfikować działanie wszystkich 10 zmapowanych klawiszy na wirtualnym panelu VTS (podgląd stanu `WCIŚNIĘTY / ZWOLNIONY`, pomiar czasu przytrzymania w `ms` oraz odsłuch tonów `350 Hz` i `1100 Hz`).

---

## 4. Mapa klawiatury QWERTY (`KeyboardEvent.code`)

Wszystkie odczyty klawiatury bazują na fizycznym położeniu klawisza **`KeyboardEvent.code`**, co uniezależnia system od układu języka systemu operacyjnego, stanu `CapsLock` czy `Shift`. Zdarzenia automatycznego powtarzania przytrzymanego klawisza (`event.repeat === true`) są bezwzględnie ignorowane.

### 4.1 Mapowanie elementów VTS na klawiaturę

| Element fizyczny VTS | Rola w testach | Kod (`KeyboardEvent.code`) | Etykieta w UI (PL) | Kanał |
|---|---|---|---|---|
| **Klucz spoczynkowy (Sensor/Rest Key)** | Trzymanie przed bodźcem (`RT-S1`, `RT-S3`); przycisk `GO` w `INHIB-GNG` | `Space` | `SPACJA` | Spoczynkowy / GO |
| **Przycisk Biały** | Kolor Biały (`DT-STRESS`) | `KeyS` | `S (Biały)` | Wzrokowy |
| **Przycisk Żółty** | Cel `RT-S1`, cel A `RT-S3`, Kolor Żółty (`DT-STRESS`) | `KeyD` | `D (Żółty)` | Wzrokowy |
| **Przycisk Czerwony** | Cel B `RT-S3`, Kolor Czerwony (`DT-STRESS`) | `KeyF` | `F (Czerwony)` | Wzrokowy |
| **Przycisk Zielony** | Kolor Zielony (`DT-STRESS`) | `KeyJ` | `J (Zielony)` | Wzrokowy |
| **Przycisk Niebieski** | Kolor Niebieski (`DT-STRESS`) | `KeyK` | `K (Niebieski)` | Wzrokowy |
| **Sygnał akustyczny: Ton niski (350 Hz)** | Reakcja na ton niski (`DT-STRESS`) | `KeyR` | `R (Ton niski)` | Akustyczny |
| **Sygnał akustyczny: Ton wysoki (1100 Hz)** | Reakcja na ton wysoki (`DT-STRESS`) | `KeyU` | `U (Ton wysoki)` | Akustyczny |
| **Lewy pedał nożny** | Sygnał lewej stopy (`DT-STRESS`) | `KeyV` | `V (Lewy pedał)` | Pedał |
| **Prawy pedał nożny** | Sygnał prawej stopy (`DT-STRESS`) | `KeyN` | `N (Prawy pedał)` | Pedał |

### 4.2 Nawigacja i izolacja pól tekstowych
- **Menu główne**: `ArrowUp` / `ArrowDown` lub `Digit1`–`Digit5` (wybór pozycji), `Enter` (zatwierdzenie), `KeyC` (konfiguracja badawcza).
- **Konfiguracja**: `ArrowUp` / `ArrowDown` lub `Tab` / `Shift+Tab` (przechodzenie między 6 wierszami), `ArrowLeft` / `ArrowRight` / `Space` (zmiana opcji przełączników), `Enter` / `Escape` (zapis, walidacja i powrót do menu). Gdy fokus znajduje się wewnątrz pola tekstowego (`<input>`), globalne skróty jednoliterowe i spacja są izolowane, aby umożliwić swobodne wpisywanie ID badanego oraz ziarna `seed`.
- **Ekran instrukcji**: wyłącznie `Enter` rozpoczyna fazę próbną/testową (zapobiega przeniesieniu przytrzymanej `SPACJI` do próby 1), `Escape` wraca do menu.
- **Ekran po fazie próbnej**: `Enter` (start fazy testowej), `KeyR` (powtórzenie fazy próbnej), `Escape` (powrót do menu).
- **W trakcie testu**: aktywne są tylko klawisze przypisane do danego trybu oraz `Escape` (czyste przerwanie sesji z zatrzymaniem pętli zegara).
- **Ekran wyników**: `KeyE` (eksport CSV), `KeyJ` (eksport JSON), `KeyR` (powtórzenie testu), `Enter` / `Escape` (powrót do menu).

---

## 5. Logika pomiaru czasu, maszyna stanów i reguły pierwszeństwa

### 5.1 Precyzja zegara i synchronizacja z klatką ekranu
- W przeglądarce źródłem czasu jest `performance.now()` (rozdzielczość submilisekundowa).
- Znacznik prezentacji bodźca **`tStimulus`** jest zapisywany **wewnątrz wywołania zwrotnego `requestAnimationFrame`**, bezpośrednio po aktualizacji DOM bodźca (eliminacja błędu opóźnienia renderowania sprzed kolejnego VSync).
- W czystym silniku domenowym (`src/core/engine.js`) czas jest przekazywany jawnie jako parametr `nowMs`, bez odwołań do `window`, `document` ani `performance`.
- Wszystkie czasy przechowywane i eksportowane są zaokrąglane do **`0.1 ms`** (`Math.round(x * 10) / 10`).

### 5.2 Śledzenie stanu `restKeyDown` i zapobieganie zakleszczeniom
W trybach z kluczem spoczynkowym (`RT-S1`, `RT-S3`) silnik nieustannie monitoruje fizyczny stan spacji (`restKeyDown`) we wszystkich stanach — włącznie z `INTER_TRIAL`.
- Jeśli po zakończeniu poprzedniej próby (np. po poprawnym wstrzymaniu na białym dystraktorze w `RT-S3`) badany nadal fizycznie trzyma `SPACJĘ` (`restKeyDown === true`), wejście w `WAITING_REST` ustawia podstan **`NEED_RELEASE`** z komunikatem *„Zwolnij i przytrzymaj klawisz SPACJA, aby rozpocząć próbę”*.
- Dopiero puszczenie klawisza (`keyup Space`) zmienia podstan na **`READY_FOR_HOLD`**, a świeże naciśnięcie (`keydown Space`) rozpoczyna `FOREPERIOD`. Zapobiega to zakleszczeniu sekwencji i niekontrolowanemu wyzwoleniu kolejnej próby.

### 5.3 Klasyfikacja prób (`outcome`) i hierarchia zdarzeń
Każda próba kończy się dokładnie jednym statusem:

| Kod statusu | Etykieta PL w tabeli wyników | Warunek wyzwolenia |
|---|---|---|
| `correct` | `Poprawna` | Poprawna reakcja w oknie czasowym (`rtMs >= minValidRtMs`, domyślnie `100 ms`; w `RT-*` dodatkowo `mtMs >= 0`, `totalMs = rtMs + mtMs`) |
| `correct_inhibition` | `Poprawne wstrzymanie` | Brak reakcji przez cały czas prezentacji bodźca `NO-GO` (`INHIB-GNG`) lub białego dystraktora (`RT-S3`) |
| `anticipation` | `Antycypacja (za wcześnie)` | Oderwanie `SPACJI` w `FOREPERIOD`, wciśnięcie klawisza docelowego w `FOREPERIOD` (ma pierwszeństwo przed `procedure_error`), lub reakcja szybsza niż `minValidRtMs` |
| `procedure_error` | `Błąd procedury` | W `RT-S1`/`RT-S3` w stanie `STIMULUS_ACTIVE` (bodziec Go): wciśnięcie klawisza wyboru (`D`/`F`) przy nadal wciśniętym kluczu `SPACJA` (`restKeyDown === true`) |
| `wrong_key` | `Błędny klawisz` | Reakcja innym dozwolonym klawiszem trybu niż oczekiwany (`RT-S3` w `WAIT_TARGET_PRESS` z zachowaniem `rtMs`, `mtMs`, `totalMs`; `DT-STRESS` z zachowaniem `rtMs`, `totalMs`) |
| `commission` | `Fałszywa reakcja` | Jakakolwiek akcja podczas bodźca `NO-GO` (`INHIB-GNG`) lub dystraktora (`RT-S3`), w tym puszczenie `SPACJI` albo naciśnięcie klawisza wyboru (ma pierwszeństwo przed `procedure_error` i `wrong_key`) |
| `omission` | `Pominięcie` | Brak wymaganej reakcji przed upływem `responseWindowMs` (lub `currentItemLimitMs` w `DT-STRESS`) |

### 5.4 Profile czasowe (Standardowy vs Skrócony)

| Tryb | Próby (Standard / Skrócony) | `foreperiodMs` | `responseWindowMs` / Limit | `interTrialMs` |
|---|---|---|---|---|
| `RT-S1` | Trening: `3 / 2`, Test: `20 / 4` | `1500–3200 ms` / `400–700 ms` | `2500 ms` / `2000 ms` | `500 ms` / `250 ms` |
| `RT-S3` | Trening: `3 / 2`, Test: `24 / 5` | `1500–3200 ms` / `400–700 ms` | Go: `2500 / 2000 ms`; Dystraktor: `1800 / 900 ms` | `500 ms` / `250 ms` |
| `INHIB-GNG` | Trening: `3 / 2`, Test: `30 / 6` | `700–1200 ms` / `300–450 ms` | `1400 ms` / `1000 ms` | `300 ms` / `150 ms` |
| `DT-STRESS` | Trening: `4 / 2`, Test: `35 / 8` | `0 ms` | Start: `2000 / 1400 ms` (adaptacja `550–2800 ms`) | `120 ms` |

---

## 6. Algorytm adaptacyjny `DT-STRESS` i metryki badawcze

### 6.1 Algorytm adaptacji tempa (`DT-STRESS`)
Adaptacja działa wyłącznie w fazie właściwej (`phase === "test"`); faza próbna (`practice`) utrzymuje stały limit początkowy `initialLimitMs`:
- Po **każdych 2 kolejnych** odpowiedziach o statusie `"correct"`:
  - `currentItemLimitMs = Math.max(550, Math.round(currentItemLimitMs * 0.9))`
  - licznik kolejnych poprawnych odpowiedzi zostaje wyzerowany (`consecutiveCorrect = 0`).
- Po **dowolnym błędzie** `"wrong_key"` lub `"omission"`:
  - `consecutiveCorrect = 0`
  - `currentItemLimitMs = Math.min(2800, Math.round(currentItemLimitMs * 1.12))`
- Inny wynik niebędący `"correct"` (np. `"anticipation"`) resetuje `consecutiveCorrect = 0`.
- Pomiędzy kolejnymi bodźcami występuje krótka przerwa wygaszenia `interTrialMs = 120 ms`, w trakcie której spóźnione wciśnięcia z poprzedniego bodźca są ignorowane.
- W fazie testowej dla bodźców akustycznych (`Ton niski 350 Hz`, `Ton wysoki 1100 Hz`) na scenie bodźca nie wyświetla się podpowiedzi liter klawiszy `R`/`U`.

### 6.2 Statystyki sesji (`src/core/metrics.js`)
Wszystkie miary czasowe (`rtStats`, `mtStats`, `totalStats`) wyliczane są wyłącznie z prób fazy testowej (`phase !== "practice"`) o statusie `"correct"`:
- **Mediana, Q1, Q3** — obliczane metodą **interpolacji liniowej R-7** (`pos = p * (n - 1)` dla `p ∈ {0.25, 0.50, 0.75}`).
- **IQR** — rozstęp ćwiartkowy `round1(q3Ms - q1Ms)`.
- **Średnia arytmetyczna** oraz **próbkowe odchylenie standardowe (`SD`)** z mianownikiem `n - 1` (`0` dla `n <= 1`).
- **Trafność (%)** — `((correctCount + correctInhibitionCount) / totalTrials) * 100`.
- **Dodatkowe metryki `DT-STRESS`**:
  - `baselineLimitMs` — początkowy limit czasu na bodziec (`2000 ms` lub `1400 ms`),
  - `finalItemLimitMs` — końcowy zaadaptowany limit po ostatniej próbie,
  - `effectivePacePerMin` — tempo poprawnych reakcji na minutę (`correctCount / (totalElapsedMs / 60000)`),
  - `stressResilienceScore` — wskaźnik odporności na presję czasu: `accuracyPct * (baselineLimitMs / finalItemLimitMs)`.

---

## 7. Architektura prototypu

System został zaprojektowany modułowo w czystym standardzie **ES2022** bez zewnętrznych zależności npm ani CDN, co gwarantuje działanie w 100% offline:

```text
system czasu reakcji/
├── README.md                 # Szybki start i opis repozytorium (PL)
├── PLAN.md                   # Niniejszy dokument analizy i architektury (PL)
├── INSTRUKCJA.md             # Instrukcja użytkownika i badacza (PL)
├── package.json              # Konfiguracja ES Modules + skrypt testów jednostkowych
├── server.py                 # Lokalny serwer HTTP (Python 3.11 stdlib, 127.0.0.1, poprawne MIME)
├── index.html                # Struktura ekranów UI (lang="pl") i atrybuty data-testid
├── styles.css                # Laboratoryjny interfejs wysokiego kontrastu
├── src/
│   ├── core/                 # Warstwa domenowa wolna od DOM i przeglądarki
│   │   ├── keymap.js         # Stałe VTS_KEYS, CODE_TO_VTS_KEY, OUTCOME_LABELS_PL, TEST_MODES
│   │   ├── prng.js           # Mulberry32 (createRng, randomInt) oraz generateTrials
│   │   ├── metrics.js        # Statystyki R-7, SD, IQR oraz computeSessionSummary
│   │   ├── export.js         # Serializacja CSV (UTF-8 BOM, RFC 4180) i JSON
│   │   └── engine.js         # Maszyna stanów ReactionTestSession z jawnym czasem nowMs
│   └── app/                  # Warstwa przeglądarkowa (DOM, rAF, Web Audio, localStorage)
│       ├── audio.js          # Generator tonów Web Audio API (350/400/1000/1100 Hz)
│       ├── panelView.js      # Wizualizacja wirtualnego panelu VTS i animacji bodźców
│       ├── storage.js        # Trwałość konfiguracji i lokalnej historii sesji
│       └── main.js           # Kontroler ekranów, pętla rAF, obsługa klawiatury i eksportu
└── tests/
    ├── unit/engine.test.mjs  # Testy jednostkowe silnika, statystyk i eksportu (node --test)
    └── e2e/
        ├── conftest.py       # Konfiguracja serwera testowego i headless Edge
        └── test_vts_e2e.py   # Testy E2E obsługiwane wyłącznie klawiaturą (pytest + Selenium)
```
