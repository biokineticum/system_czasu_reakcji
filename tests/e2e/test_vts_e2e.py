from __future__ import annotations

import re
import time
import urllib.request
from pathlib import Path

import pytest
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait


CODE_TO_KEY = {
    "Space": Keys.SPACE,
    "KeyS": "s",
    "KeyD": "d",
    "KeyF": "f",
    "KeyJ": "j",
    "KeyK": "k",
    "KeyR": "r",
    "KeyU": "u",
    "KeyV": "v",
    "KeyN": "n",
}


def get_screen(driver) -> str:
    return driver.find_element(By.CSS_SELECTOR, '[data-testid="app-root"]').get_attribute(
        "data-screen"
    )


def wait_for_screen(driver, expected: str, timeout: float = 10.0) -> None:
    WebDriverWait(driver, timeout).until(lambda d: get_screen(d) == expected)


def send_key(driver, key) -> None:
    ActionChains(driver).send_keys(key).perform()


def read_trial_snapshot(driver) -> dict:
    return driver.execute_script(
        """
        const root = document.querySelector('[data-testid="app-root"]');
        const stage = document.querySelector('[data-testid="stimulus-stage"]');
        const counter = document.querySelector('[data-testid="trial-counter"]');
        const prompt = document.querySelector('[data-testid="trial-prompt"]');
        return {
          screen: root ? root.getAttribute('data-screen') : null,
          phase: stage ? stage.getAttribute('data-phase') : null,
          stimulusId: stage ? stage.getAttribute('data-stimulus-id') : null,
          expectedCode: stage ? stage.getAttribute('data-expected-code') : null,
          stageText: stage ? stage.innerText : '',
          trialCounter: counter ? counter.innerText : '',
          promptText: prompt ? prompt.innerText : ''
        };
        """
    )


def configure_short_profile_and_seed(driver, seed_value: str = "101") -> None:
    wait_for_screen(driver, "menu")
    send_key(driver, "c")
    wait_for_screen(driver, "config")

    # Toggle Profile from standard to short via Space on focused first row
    profile_toggle = driver.find_element(By.CSS_SELECTOR, '[data-testid="config-profile-toggle"]')
    assert profile_toggle.get_attribute("data-focused") == "true" or (
        driver.switch_to.active_element == profile_toggle
    )
    if profile_toggle.get_attribute("data-value") != "short":
        send_key(driver, Keys.SPACE)
    assert profile_toggle.get_attribute("data-value") == "short"
    assert "Skrócony" in profile_toggle.text

    # Navigate via ArrowDown to Seed input (rows: Profile -> Practice -> Audio -> Seed)
    for _ in range(5):
        seed_el = driver.find_element(By.CSS_SELECTOR, '[data-testid="config-seed-input"]')
        active_is_seed = driver.execute_script(
            "return document.activeElement === arguments[0] || arguments[0].getAttribute('data-focused') === 'true';",
            seed_el,
        )
        if active_is_seed:
            break
        send_key(driver, Keys.ARROW_DOWN)

    # Clear and type digits + verify global shortcut letters (c/r/e/j) don't exit config
    ActionChains(driver).key_down(Keys.CONTROL).send_keys("a").key_up(Keys.CONTROL).send_keys(
        Keys.BACKSPACE
    ).perform()
    send_key(driver, "c")
    assert get_screen(driver) == "config", "Global shortcut 'c' must be ignored inside seed input"
    ActionChains(driver).key_down(Keys.CONTROL).send_keys("a").key_up(Keys.CONTROL).send_keys(
        Keys.BACKSPACE
    ).perform()
    send_key(driver, seed_value)
    assert get_screen(driver) == "config"
    seed_val_now = driver.find_element(
        By.CSS_SELECTOR, '[data-testid="config-seed-input"]'
    ).get_attribute("value")
    assert seed_val_now == seed_value

    # Save and return to menu with Enter
    send_key(driver, Keys.ENTER)
    wait_for_screen(driver, "menu")
    badge = driver.find_element(By.CSS_SELECTOR, '[data-testid="profile-badge"]')
    assert "Skrócony" in badge.text


def select_mode_from_menu(driver, mode_id: str) -> None:
    wait_for_screen(driver, "menu")
    order = ["RT-S1", "RT-S3", "INHIB-GNG", "DT-STRESS", "DIAGNOSTICS"]
    target_idx = order.index(mode_id)

    # Reset selection to top or step with ArrowDown/ArrowUp using aria-selected
    for _ in range(10):
        selected_idx = driver.execute_script(
            """
            const items = ['RT-S1', 'RT-S3', 'INHIB-GNG', 'DT-STRESS', 'DIAGNOSTICS'];
            return items.findIndex(id => {
              const el = document.querySelector(`[data-testid="mode-item-${id}"]`);
              return el && el.getAttribute('aria-selected') === 'true';
            });
            """
        )
        if selected_idx == target_idx:
            break
        send_key(driver, Keys.ARROW_DOWN if selected_idx < target_idx else Keys.ARROW_UP)

    target_el = driver.find_element(By.CSS_SELECTOR, f'[data-testid="mode-item-{mode_id}"]')
    assert target_el.get_attribute("aria-selected") == "true"
    send_key(driver, Keys.ENTER)


def run_keyboard_only_session(driver, mode_id: str) -> None:
    select_mode_from_menu(driver, mode_id)
    wait_for_screen(driver, "instructions")

    title = driver.find_element(By.CSS_SELECTOR, '[data-testid="instructions-title"]').text
    body = driver.find_element(By.CSS_SELECTOR, '[data-testid="instructions-body"]').text
    keymap = driver.find_element(By.CSS_SELECTOR, '[data-testid="instructions-keymap"]').text
    assert title.strip()
    assert body.strip()
    assert keymap.strip()

    # Enter starts practice phase (only Enter, never Space)
    send_key(driver, Keys.ENTER)
    wait_for_screen(driver, "practice")

    rest_held = False
    last_responded_key: tuple[str, str] | None = None
    saw_practice_done = False
    saw_tone_without_hint = False
    deadline = time.monotonic() + 60.0

    try:
        while time.monotonic() < deadline:
            snap = read_trial_snapshot(driver)
            screen = snap["screen"]

            if screen == "results":
                break

            if screen == "practice_done":
                saw_practice_done = True
                if rest_held:
                    ActionChains(driver).key_up(Keys.SPACE).perform()
                    rest_held = False
                last_responded_key = None
                send_key(driver, Keys.ENTER)
                WebDriverWait(driver, 5.0).until(lambda d: get_screen(d) != "practice_done")
                continue

            if screen not in ("practice", "test"):
                time.sleep(0.02)
                continue

            phase = snap["phase"]
            trial_key = (screen, snap["trialCounter"])

            if phase == "WAITING_REST":
                if rest_held or "Zwolnij" in snap["promptText"]:
                    ActionChains(driver).key_up(Keys.SPACE).perform()
                    rest_held = False
                    time.sleep(0.03)
                else:
                    ActionChains(driver).key_down(Keys.SPACE).perform()
                    rest_held = True
                    time.sleep(0.02)
            elif phase == "STIMULUS_ACTIVE":
                if trial_key != last_responded_key:
                    # Wait >= 150 ms after stimulus render to avoid anticipation
                    time.sleep(0.18)
                    snap = read_trial_snapshot(driver)
                    if snap["screen"] != screen or snap["phase"] != "STIMULUS_ACTIVE":
                        continue

                    stim_id = snap["stimulusId"] or ""
                    expected = snap["expectedCode"] or ""

                    if (
                        mode_id == "DT-STRESS"
                        and screen == "test"
                        and stim_id in ("dt_tone_low", "dt_tone_high")
                    ):
                        stage_text = snap["stageText"]
                        assert not re.search(r"\b[RU]\b", stage_text), (
                            f"DT-STRESS test tone must not display R/U key hint, got: {stage_text!r}"
                        )
                        saw_tone_without_hint = True

                    if stim_id in ("distractor_white", "nogo_red") or not expected:
                        # Withhold response for No-Go / Distractor
                        last_responded_key = trial_key
                    elif mode_id in ("RT-S1", "RT-S3"):
                        ActionChains(driver).key_up(Keys.SPACE).perform()
                        rest_held = False
                        time.sleep(0.06)
                        send_key(driver, CODE_TO_KEY[expected])
                        last_responded_key = trial_key
                    else:
                        send_key(driver, CODE_TO_KEY[expected])
                        last_responded_key = trial_key
                else:
                    time.sleep(0.02)
            elif phase == "WAIT_TARGET_PRESS":
                expected = snap["expectedCode"] or ""
                if expected and trial_key != last_responded_key:
                    send_key(driver, CODE_TO_KEY[expected])
                    last_responded_key = trial_key
                else:
                    time.sleep(0.02)
            else:
                time.sleep(0.02)
        else:
            pytest.fail(f"Timed out waiting for {mode_id} session completion; last={read_trial_snapshot(driver)}")
    finally:
        if rest_held:
            ActionChains(driver).key_up(Keys.SPACE).perform()

    assert saw_practice_done, f"{mode_id} did not pass through practice_done screen"
    if mode_id == "DT-STRESS":
        assert saw_tone_without_hint, "DT-STRESS test phase should include tone stimulus without key hint"

    wait_for_screen(driver, "results")


def test_server_mime_types_and_polish_ui(base_url: str, driver) -> None:
    for path, expected_mime in [
        ("/", "text/html"),
        ("/styles.css", "text/css"),
        ("/src/app/main.js", "javascript"),
        ("/src/core/engine.js", "javascript"),
    ]:
        with urllib.request.urlopen(f"{base_url}{path}", timeout=5.0) as resp:
            assert resp.status == 200
            ctype = resp.headers.get("Content-Type", "")
            assert expected_mime in ctype.lower(), f"Bad Content-Type for {path}: {ctype}"

    driver.get(base_url)
    wait_for_screen(driver, "menu")

    lang = driver.find_element(By.TAG_NAME, "html").get_attribute("lang")
    assert lang == "pl"

    body_text = driver.find_element(By.TAG_NAME, "body").text
    for expected_pl in ["Prosty czas reakcji", "Czas reakcji z wyborem", "Go / No-Go", "Diagnostyka panelu"]:
        assert expected_pl in body_text

    for forbidden_en in ["Start Test", "Settings", "Motor Time", "Export CSV", "Press Space"]:
        assert forbidden_en not in body_text


def test_diagnostics_keyboard_only(base_url: str, driver) -> None:
    driver.get(base_url)
    wait_for_screen(driver, "menu")

    select_mode_from_menu(driver, "DIAGNOSTICS")
    wait_for_screen(driver, "diagnostics")

    panel = driver.find_element(By.CSS_SELECTOR, '[data-testid="virtual-vts-panel"]')
    assert panel.is_displayed()

    for code, key in [("Space", Keys.SPACE), ("KeyD", "d"), ("KeyF", "f"), ("KeyR", "r"), ("KeyN", "n")]:
        key_el = driver.find_element(By.CSS_SELECTOR, f'[data-testid="vts-key-{code}"]')
        ActionChains(driver).key_down(key).perform()
        WebDriverWait(driver, 2.0).until(
            lambda d, c=code: d.find_element(
                By.CSS_SELECTOR, f'[data-testid="vts-key-{c}"]'
            ).get_attribute("data-pressed")
            == "true"
        )
        diag_text = driver.find_element(By.CSS_SELECTOR, '[data-screen="diagnostics"]').text
        assert "WCIŚNIĘTY" in diag_text

        ActionChains(driver).key_up(key).perform()
        WebDriverWait(driver, 2.0).until(
            lambda d, c=code: d.find_element(
                By.CSS_SELECTOR, f'[data-testid="vts-key-{c}"]'
            ).get_attribute("data-pressed")
            == "false"
        )
        diag_text_after = driver.find_element(By.CSS_SELECTOR, '[data-screen="diagnostics"]').text
        assert "ZWOLNIONY" in diag_text_after

    assert key_el is not None
    send_key(driver, Keys.ESCAPE)
    wait_for_screen(driver, "menu")


@pytest.mark.parametrize("mode_id", ["RT-S1", "RT-S3", "INHIB-GNG", "DT-STRESS"])
def test_complete_keyboard_session_and_exports(
    base_url: str, driver, download_dir: Path, mode_id: str
) -> None:
    driver.get(base_url)
    configure_short_profile_and_seed(driver, seed_value="42")

    run_keyboard_only_session(driver, mode_id)

    summary_text = driver.find_element(By.CSS_SELECTOR, '[data-testid="results-summary"]').text
    table_text = driver.find_element(By.CSS_SELECTOR, '[data-testid="results-table"]').text

    assert "Mediana" in summary_text
    assert "Średnia" in summary_text
    assert "Trafność" in summary_text
    assert re.search(r"\d+(?:[.,]\d+)?\s*ms", summary_text), f"Expected ms metrics in summary: {summary_text}"
    assert re.search(r"\d+(?:[.,]\d+)?\s*ms", table_text), f"Expected ms metrics in table: {table_text}"
    assert "Poprawna" in table_text or "Poprawne wstrzymanie" in table_text

    # Export CSV via KeyE and JSON via KeyJ
    send_key(driver, "e")
    WebDriverWait(driver, 3.0).until(
        lambda d: d.find_element(By.CSS_SELECTOR, '[data-testid="export-status"]').text.strip() != ""
    )
    csv_status = driver.find_element(By.CSS_SELECTOR, '[data-testid="export-status"]').text
    assert "CSV" in csv_status

    send_key(driver, "j")
    WebDriverWait(driver, 3.0).until(
        lambda d: "JSON" in d.find_element(By.CSS_SELECTOR, '[data-testid="export-status"]').text
    )
    json_status = driver.find_element(By.CSS_SELECTOR, '[data-testid="export-status"]').text
    assert "JSON" in json_status

    # Verify downloaded files if browser saved them to download_dir
    WebDriverWait(driver, 3.0).until(
        lambda _d: any(p.suffix == ".csv" for p in download_dir.iterdir())
        and any(p.suffix == ".json" for p in download_dir.iterdir())
    )

    # Return to menu via Enter
    send_key(driver, Keys.ENTER)
    wait_for_screen(driver, "menu")
