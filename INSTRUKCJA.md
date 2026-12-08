# Instrukcja uruchomienia i obsługi systemu badania czasu reakcji (VTS-Keyboard)

## 1. Wymagania wstępne

System działa w 100% lokalnie (offline), bez połączenia z internetem i bez instalowania paczek zewnętrznych dla aplikacji.

- **System operacyjny**: Windows 10/11 (lub Linux/macOS).
- **Python**: wersja **3.11 lub nowsza** (do uruchomienia lokalnego serwera HTTP).
- **Przeglądarka internetowa**: Microsoft Edge, Google Chrome lub Mozilla Firefox (z obsługą modułów ES2022 i Web Audio API).
- **Klawiatura**: standardowa klawiatura QWERTY (mysz nie jest wymagana podczas żadnego etapu badania).
- *(Opcjonalnie do testów automatycznych)*: **Node.js v22+** oraz pakiety Pythona `pytest` i `selenium`.

---

## 2. Uruchomienie lokalnego serwera i otwarcie aplikacji

1. Otwórz terminal (PowerShell lub Wiersz polecenia) w katalogu projektu:
   ```powershell
   cd "c:\Users\Lenovo\Documents\system czasu reakcji"
   ```
2. Uruchom lokalny serwer HTTP:
   ```powershell
   python server.py
   ```
   Serwer nasłuchuje wyłącznie lokalnie pod adresem **`http://127.0.0.1:8765`** (możesz podać inny port przez `python server.py --port 8080`).
3. Otwórz przeglądarkę internetową i przejdź pod adres:
   ```text
   http://127.0.0.1:8765
   ```
4. Aby zatrzymać serwer po zakończeniu pracy, naciśnij `Ctrl + C` w oknie terminala.

---

## 3. Nawigacja i obsługa wyłącznie klawiaturą

Cały interfejs zaprojektowano do **obsługi bez użycia myszy**. Poniżej znajduje się zestawienie skrótów na poszczególnych ekranach:

### 3.1 Menu główne
- `Strzałka w górę` / `Strzałka w dół` (lub klawisze cyfrowe `1`–`5`): wybór jednego z 4 trybów testowych albo pozycji **Diagnostyka panelu**.
- `Enter`: otwarcie wybranego trybu (ekran instrukcji) lub diagnostyki.
- `C`: przejście do ekranu **Konfiguracja badawcza**.

### 3.2 Konfiguracja badawcza (`C` z menu głównego)
Ekran zawiera 6 wierszy ustawień:
1. **Profil badania**: `Standardowy (badawczy)` (pełna liczba prób i dłuższe okna czasowe) lub `Skrócony (eksploracyjny)` (krótki wariant do szybkiej demonstracji i weryfikacji).
2. **Faza próbna**: `Włączona` lub `Pominięta`.
3. **Dźwięk (Web Audio)**: `Włączony` lub `Wyciszony`.
4. **Ziarno (Seed)**: liczba całkowita determinująca kolejność bodźców (domyślnie `42`).
5. **ID badanego**: identyfikator osoby badanej zapisywany w wynikach i eksportach (domyślnie `BADANY-01`).
6. **Zapisz i wróć do menu**.

Sterowanie w konfiguracji:
- `Strzałka w górę` / `Strzałka w dół` lub `Tab` / `Shift + Tab`: zmiana aktywnego wiersza.
- `Strzałka w lewo` / `Strzałka w prawo` / `Spacja`: zmiana wartości przełączników (`Profil`, `Faza próbna`, `Dźwięk`).
- Wpisywanie znaków w polach **Ziarno (Seed)** i **ID badanego** automatycznie blokuje skróty globalne, dzięki czemu możesz bezpiecznie używać dowolnych cyfr i liter (w tym `C`, `E`, `J`, `R`).
- `Enter` lub `Escape`: zatwierdzenie ustawień i powrót do menu głównego.

### 3.3 Diagnostyka panelu (pozycja `5` w menu)
Odpowiednik testu sprzętowego VTS (*Hardware Test*):
- Naciskaj i przytrzymuj dowolne z 10 zmapowanych klawiszy (`SPACJA`, `S`, `D`, `F`, `J`, `K`, `R`, `U`, `V`, `N`).
- Wirtualny panel na ekranie podświetla aktywny przycisk, wyświetla stan **`WCIŚNIĘTY`** / **`ZWOLNIONY`** oraz zmierzony czas przytrzymania w milisekundach.
- Klawisze `R` i `U` odtwarzają dodatkowo testowe tony akustyczne (`350 Hz` i `1100 Hz`), jeśli dźwięk jest włączony.
- `Escape`: powrót do menu głównego.

### 3.4 Ekran instrukcji, faza próbna i faza testowa
- **Ekran instrukcji**: zapoznaj się z opisem zadania oraz układem klawiszy na panelu. Naciśnij **`Enter`**, aby rozpocząć (klawisz `SPACJA` celowo nie uruchamia testu, aby nie przenieść przytrzymania palca na pierwszą próbę). Naciśnięcie `Escape` wraca do menu.
- **Podsumowanie po fazie próbnej**: po ukończeniu prób treningowych naciśnij **`Enter`**, aby przejść do fazy testowej właściwej, **`R`**, aby powtórzyć trening, albo **`Escape`**, aby wrócić do menu.
- **Przerwanie trwającego testu**: w dowolnym momencie fazy próbnej lub testowej naciśnięcie **`Escape`** natychmiast zatrzymuje zegar i wraca do menu głównego bez zapisywania niekompletnej sesji.

### 3.5 Ekran wyników
- **`E`**: eksport i pobranie pliku **CSV** (kodowanie UTF-8 z BOM, gotowe do otwarcia w Excelu / R / Pythonie).
- **`J`**: eksport i pobranie pliku **JSON** (pełna struktura z metadanymi sesji, podsumowaniem i listą prób).
- **`R`**: ponowne uruchomienie tego samego testu.
- **`Enter`** lub **`Escape`**: powrót do menu głównego.

---

## 4. Przebieg i zasady 4 trybów testowych

### 4.1 `RT-S1` — Prosty czas reakcji z kluczem spoczynkowym
- **Używane klawisze**: `SPACJA` (klucz spoczynkowy), `D` (Przycisk Żółty — cel).
- **Przebieg próby**:
  1. Przytrzymaj klawisz `SPACJA` (jeśli po poprzedniej próbie spacja pozostała wciśnięta, najpierw ją zwolnij i naciśnij ponownie zgodnie z komunikatem na ekranie).
  2. Odczekaj w spoczynku na pojawienie się **żółtego koła**. Nie odrywaj palca przed pojawieniem się bodźca!
  3. Gdy pojawi się żółte koło, **jak najszybciej puść `SPACJĘ`** (pomiar **RT**) i **naciśnij `D`** (pomiar **MT**).
- **Liczba prób**: Trening `3` (Standard) / `2` (Skrócony); Test właściwy `20` / `4`.

### 4.2 `RT-S3` — Czas reakcji z wyborem (wzrok + dźwięk)
- **Używane klawisze**: `SPACJA` (klucz spoczynkowy), `D` (Żółty), `F` (Czerwony).
- **Przebieg próby**:
  1. Przytrzymaj `SPACJĘ` i oczekuj na bodziec.
  2. **Żółte koło + ton 1000 Hz** -> puść `SPACJĘ` i naciśnij **`D`**.
  3. **Czerwone koło + ton 400 Hz** -> puść `SPACJĘ` i naciśnij **`F`**.
  4. **Białe koło (dystraktor)** -> **nie reaguj** i utrzymuj `SPACJĘ` wciśniętą aż białe koło zniknie (`1800 ms` w profilu Standardowym, `900 ms` w Skróconym). Po zniknięciu białego koła zwolnij `SPACJĘ` i naciśnij ją ponownie, aby rozpocząć kolejną próbę.
- **Liczba prób**: Trening `3` / `2`; Test właściwy `24` / `5`.

### 4.3 `INHIB-GNG` — Test hamowania reakcji Go / No-Go
- **Używane klawisze**: wyłącznie `SPACJA`.
- **Przebieg próby**:
  1. Nie trzymaj spacji pomiędzy próbami. Obserwuj środek ekranu.
  2. **Zielone koło (`GO`)** -> jak najszybciej naciśnij **`SPACJA`**.
  3. **Czerwony krzyż X (`NO-GO`)** -> **wstrzymaj się** i nie naciskaj żadnego klawisza aż do końca okna czasowego.
- **Liczba prób**: Trening `3` / `2`; Test właściwy `30` / `6`.

### 4.4 `DT-STRESS` — Złożony test reaktywności pod presją (Determinacji)
- **Używane klawisze**:
  - Kolory: `S` (Biały), `D` (Żółty), `F` (Czerwony), `J` (Zielony), `K` (Niebieski).
  - Tony akustyczne: `R` (Ton niski `350 Hz`), `U` (Ton wysoki `1100 Hz`). *(Uwaga: w fazie właściwej przy tonach nie są wyświetlane litery klawiszy `R`/`U` — należy zapamiętać je podczas instrukcji i fazy próbnej).*
  - Pedały nożne: `V` (Lewy pedał), `N` (Prawy pedał).
- **Przebieg próby**:
  - Bodźce pojawiają się w ciągłym strumieniu (bez klucza spoczynkowego).
  - W fazie właściwej tempo jest **adaptacyjne**: po każdych **2 kolejnych poprawnych** reakcjach limit czasu skraca się o `10%` (do minimum `550 ms`), a po błędnym klawiszu lub pominięciu wydłuża się o `12%` (do maksimum `2800 ms`).
- **Liczba prób**: Trening `4` / `2`; Test właściwy `35` / `8`.

---

## 5. Interpretacja wyników i eksport danych

Na ekranie wyników wyświetlane są statystyki wyłącznie z **fazy testowej właściwej** (próby treningowe nie zawyżają ani nie zaniżają wyników badania):

### 5.1 Miary czasu i zmienności (wyłącznie dla prób poprawnych)
- **RT (Czas reakcji)** — w `RT-S1`/`RT-S3` czas od prezentacji bodźca do puszczenia `SPACJI`; w `INHIB-GNG` i `DT-STRESS` czas od prezentacji bodźca do wciśnięcia właściwego klawisza.
- **MT (Czas motoryczny)** — w `RT-S1`/`RT-S3` czas przemieszczenia dłoni od puszczenia `SPACJI` do wciśnięcia `D`/`F`.
- **Total (Czas całkowity)** — `RT + MT` w `RT-S1`/`RT-S3` (w trybach bez klucza spoczynkowego równy `RT`).
- **Mediana** — wartość środkowa (odporna na pojedyncze spóźnione reakcje).
- **Średnia** i **SD (Odchylenie standardowe próbkowe)** — miary poziomu i rozrzutu czasów reakcji.
- **IQR (Rozstęp ćwiartkowy = Q3 − Q1)** — miara stabilności/spójności reakcji w kolejnych próbach (im mniejszy IQR, tym bardziej stabilne tempo pracy).

### 5.2 Polskie etykiety statusów w tabeli prób
- **`Poprawna`**: prawidłowa reakcja w limicie czasu (`>= 100 ms`).
- **`Poprawne wstrzymanie`**: prawidłowy brak reakcji przy bodźcu `NO-GO` lub dystraktorze.
- **`Antycypacja (za wcześnie)`**: przedwczesna reakcja w okresie oczekiwania lub poniżej progu ważności (`< 100 ms`).
- **`Błąd procedury`**: w `RT-S1`/`RT-S3` wciśnięcie `D`/`F` bez wcześniejszego oderwania palca od `SPACJI`.
- **`Błędny klawisz`**: naciśnięcie niewłaściwego dozwolonego klawisza w trybie wyboru lub determinacji.
- **`Fałszywa reakcja`**: reakcja podczas bodźca `NO-GO` lub dystraktora.
- **`Pominięcie`**: brak reakcji przed upływem limitu czasu.

### 5.3 Dodatkowe wskaźniki `DT-STRESS`
- **Limit początkowy / końcowy (`ms`)**: pokazuje, jak mocno system przyspieszył lub zwolnił pod wpływem poprawności badanego.
- **Tempo efektywne (`popr./min`)**: liczba poprawnych reakcji przeliczona na minutę trwania sesji.
- **Wskaźnik odporności na stres (`stressResilienceScore`)**: łączna miara dokładności i osiągniętej redukcji limitu czasu (`Trafność % × (Limit początkowy / Limit końcowy)`).

### 5.4 Eksport CSV i JSON
- **CSV (`E`)**: plik rozdzielany przecinkami z nagłówkiem UTF-8 BOM (`participantId, modeId, profile, seed, trialIndex, phase, stimulusId, stimulusLabel, expectedKey, pressedKey, outcome, rtMs, mtMs, totalMs, itemLimitMs`). Puste czasy dla pominięć i wstrzymań zapisywane są jako puste komórki.
- **JSON (`J`)**: kompletny raport zawierający `schemaVersion`, `exportedAt`, metadane `session`, obiekt `summary` oraz tablicę `trials`.

---

## 6. Uruchamianie testów automatycznych

Wszystkie testy należy uruchamiać z katalogu głównego projektu (`c:\Users\Lenovo\Documents\system czasu reakcji`):

1. **Testy jednostkowe silnika VTS, PRNG, statystyk R-7 i eksportu (Node.js v22+)**:
   ```powershell
   node --test tests/unit/engine.test.mjs
   ```
   *(lub `npm test`)*

2. **Testy E2E w przeglądarce obsługiwane wyłącznie klawiaturą (Python + pytest + Selenium Headless Edge)**:
   ```powershell
   python -m pytest tests/e2e/test_vts_e2e.py -v
   ```
