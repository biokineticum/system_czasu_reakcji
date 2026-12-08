# System badania czasu reakcji (VTS-Keyboard)

Lokalny, działający w pełni offline prototypowy system badania czasu reakcji wzorowany na logice sprzętu **SCHUHFRIED Vienna Test System (VTS)** ([https://marketplace.schuhfried.com/en/hardware](https://marketplace.schuhfried.com/en/hardware)), zaprojektowany wyłącznie do obsługi za pomocą standardowej klawiatury QWERTY.

## Zaimplementowane tryby i moduły

1. **`RT-S1` — Prosty czas reakcji z kluczem spoczynkowym**: rozdzielenie czasu reakcji (**RT**, oderwanie `SPACJI`) i czasu motorycznego (**MT**, naciśnięcie `D`).
2. **`RT-S3` — Czas reakcji z wyborem (wzrok + dźwięk)**: bodźce audiowizualne (`D` / `F`) oraz białe koło dystraktora wymagające utrzymania klucza spoczynkowego.
3. **`INHIB-GNG` — Test hamowania reakcji Go / No-Go**: szybkie reagowanie `SPACJĄ` na bodziec GO i powstrzymywanie reakcji przy bodźcu NO-GO.
4. **`DT-STRESS` — Złożony test reaktywności pod presją (Determinacji)**: ciągły, adaptacyjny strumień bodźców z 3 kanałów (5 kolorów `S, D, F, J, K`, 2 tony `R, U`, 2 pedały `V, N`).
5. **`Diagnostyka panelu`**: wirtualny panel VTS do testu sprzętowego klawiszy i tonów przed badaniem.

## Szybki start

Wymagany jest **Python 3.11+** oraz współczesna przeglądarka (Edge / Chrome / Firefox).

```powershell
python server.py
```

Następnie otwórz w przeglądarce adres **`http://127.0.0.1:8765`**. Cała nawigacja i testy odbywają się wyłącznie klawiaturą (`Strzałki`, `Enter`, `Escape`, `C`, `E`, `J`, `R` oraz przypisane klawisze reakcji).

## Dokumentacja i struktura projektu

- **[`PLAN.md`](./PLAN.md)** — analiza sprzętu VTS, uzasadnienie doboru paradygmatów, pełna mapa klawiatury `KeyboardEvent.code`, maszyna stanów, algorytm adaptacyjny `DT-STRESS`, metryki R-7 i architektura systemu.
- **[`INSTRUKCJA.md`](./INSTRUKCJA.md)** — szczegółowa instrukcja uruchomienia, obsługi klawiaturą, przebiegu wszystkich 4 testów, interpretacji wyników, eksportu CSV/JSON oraz uruchamiania testów automatycznych.
- `server.py` — lokalny serwer HTTP w Python stdlib z poprawnymi nagłówkami MIME.
- `index.html`, `styles.css`, `src/app/` — polski interfejs użytkownika, wirtualny panel VTS, syntezator Web Audio API i lokalna historia sesji.
- `src/core/` — czyste moduły domenowe ES2022 (`keymap.js`, `prng.js`, `metrics.js`, `export.js`, `engine.js`) bez zależności od DOM.
- `tests/` — testy jednostkowe (`node --test tests/unit/engine.test.mjs`) oraz testy E2E (`python -m pytest tests/e2e/test_vts_e2e.py -v`).
