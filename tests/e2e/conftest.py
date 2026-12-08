from __future__ import annotations

import os
import queue
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.request
from pathlib import Path

import pytest
from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.edge.service import Service


PROJECT_ROOT = Path(__file__).resolve().parents[2]


def _find_msedgedriver() -> Path | None:
    env_path = os.environ.get("MSEDGEDRIVER_PATH")
    if env_path and Path(env_path).is_file():
        return Path(env_path)

    which_path = shutil.which("msedgedriver")
    if which_path:
        return Path(which_path)

    cached = sorted(Path.home().glob(".cache/selenium/msedgedriver/**/msedgedriver.exe"))
    if cached:
        return cached[-1]

    return None


@pytest.fixture(scope="session")
def base_url() -> str:
    server_script = PROJECT_ROOT / "server.py"
    assert server_script.is_file(), f"Missing server.py at {server_script}"

    proc = subprocess.Popen(
        [sys.executable, "-u", str(server_script), "--port", "0"],
        cwd=str(PROJECT_ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )

    output_queue: queue.Queue[str] = queue.Queue()

    def _reader() -> None:
        assert proc.stdout is not None
        for line in proc.stdout:
            output_queue.put(line)

    reader_thread = threading.Thread(target=_reader, daemon=True)
    reader_thread.start()

    port: int | None = None
    collected: list[str] = []
    deadline = time.monotonic() + 10.0

    while time.monotonic() < deadline:
        if proc.poll() is not None:
            while not output_queue.empty():
                collected.append(output_queue.get_nowait())
            raise RuntimeError(
                f"server.py exited prematurely ({proc.returncode}): {''.join(collected)}"
            )
        try:
            line = output_queue.get(timeout=0.1)
            collected.append(line)
            match = re.search(r"127\.0\.0\.1:(\d+)", line) or re.search(
                r"port\s*[:=]?\s*(\d+)", line, re.IGNORECASE
            )
            if match:
                port = int(match.group(1))
                break
        except queue.Empty:
            continue

    if port is None:
        proc.terminate()
        raise RuntimeError(f"Could not determine server.py port from output: {''.join(collected)}")

    url = f"http://127.0.0.1:{port}"
    http_deadline = time.monotonic() + 5.0
    last_err: Exception | None = None
    while time.monotonic() < http_deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    break
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            time.sleep(0.05)
    else:
        proc.terminate()
        raise RuntimeError(f"server.py did not respond 200 OK at {url}: {last_err}")

    try:
        yield url
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5.0)
        except subprocess.TimeoutExpired:
            proc.kill()


@pytest.fixture(scope="session")
def download_dir(tmp_path_factory: pytest.TempPathFactory) -> Path:
    d = tmp_path_factory.mktemp("downloads")
    return d


@pytest.fixture(scope="session")
def _edge_session(download_dir: Path) -> webdriver.Edge:
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--disable-gpu")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-background-timer-throttling")
    options.add_argument("--disable-renderer-backgrounding")
    options.add_argument("--disable-backgrounding-occluded-windows")
    options.add_argument("--window-size=1280,900")
    options.set_capability("ms:loggingPrefs", {"browser": "ALL"})
    options.add_experimental_option(
        "prefs",
        {
            "download.default_directory": str(download_dir),
            "download.prompt_for_download": False,
            "download.directory_upgrade": True,
        },
    )

    driver_path = _find_msedgedriver()
    service = Service(executable_path=str(driver_path)) if driver_path else Service()
    edge = webdriver.Edge(service=service, options=options)
    edge.set_page_load_timeout(30)

    try:
        yield edge
    finally:
        edge.quit()


@pytest.fixture()
def driver(_edge_session: webdriver.Edge, base_url: str, download_dir: Path) -> webdriver.Edge:
    for item in download_dir.iterdir():
        if item.is_file():
            item.unlink()
    _edge_session.get(base_url)
    _edge_session.execute_script("localStorage.clear(); sessionStorage.clear();")
    # Drain any prior logs before starting the test
    _edge_session.get_log("browser")
    try:
        yield _edge_session
    finally:
        logs = _edge_session.get_log("browser")
        severe = [entry for entry in logs if entry.get("level") == "SEVERE"]
        assert not severe, f"Browser console SEVERE errors detected: {severe}"
