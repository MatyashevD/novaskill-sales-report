import csv
import io
import json
import os
import re
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from selenium import webdriver
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait

ROOT = Path(__file__).resolve().parent
ENV_PATH = ROOT / ".env"
OFFSET_PATH = ROOT / "offset.txt"
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
MOSCOW = ZoneInfo("Europe/Moscow")
HEADERS = ("Email", "Получено", "Telegram")


def load_env():
    os.environ.setdefault("SHEET_ID", "1F54MQoTr2uTQOJYCXsZ4WOzKNyrsfOvr7yaq6Dzk-ys")
    os.environ.setdefault("SHEET_GID", "15320202")
    if not ENV_PATH.exists():
        return
    for line in ENV_PATH.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def api(method, payload=None):
    url = "https://api.telegram.org/bot" + os.environ["TELEGRAM_TOKEN"] + "/" + method
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload).encode()
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(url, data=data, headers=headers)
    with urllib.request.urlopen(request, timeout=70) as response:
        body = json.loads(response.read().decode())
    if not body.get("ok"):
        raise RuntimeError(body.get("description") or method)
    return body["result"]


def sheet_rows():
    query = urllib.parse.urlencode({"format": "csv", "gid": os.environ["SHEET_GID"]})
    url = "https://docs.google.com/spreadsheets/d/" + os.environ["SHEET_ID"] + "/export?" + query
    with urllib.request.urlopen(url, timeout=30) as response:
        text = response.read().decode("utf-8")
    return list(csv.reader(io.StringIO(text)))


def open_sheet():
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,900")
    options.add_argument("--user-data-dir=" + tempfile.mkdtemp(prefix="sheet-"))
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    driver = webdriver.Chrome(options=options)
    url = (
        "https://docs.google.com/spreadsheets/d/"
        + os.environ["SHEET_ID"]
        + "/edit?gid="
        + os.environ["SHEET_GID"]
        + "#gid="
        + os.environ["SHEET_GID"]
    )
    driver.get(url)
    WebDriverWait(driver, 40).until(lambda d: d.find_element(By.ID, "t-name-box"))
    time.sleep(2)
    return driver


def write_cell(driver, addr, value):
    box = driver.find_element(By.ID, "t-name-box")
    box.click()
    select_all = Keys.COMMAND if sys.platform == "darwin" else Keys.CONTROL
    box.send_keys(select_all, "a")
    box.send_keys(addr)
    box.send_keys(Keys.ENTER)
    time.sleep(0.3)
    actions = ActionChains(driver)
    actions.send_keys(Keys.DELETE).pause(0.2)
    if value:
        actions.send_keys(value)
    actions.send_keys(Keys.ENTER).perform()
    time.sleep(0.6)


def ensure_headers(driver):
    rows = sheet_rows()
    if not rows or [cell.strip() for cell in rows[0][:3]] != list(HEADERS):
        for column, title in zip("ABC", HEADERS):
            write_cell(driver, column + "1", title)
        for column in "ABC":
            write_cell(driver, column + "2", "")


def next_row():
    rows = sheet_rows()
    last = 1
    for index, row in enumerate(rows, start=1):
        if any(cell.strip() for cell in row):
            last = index
    return max(last + 1, 2)


def append_email(driver, email, when, who):
    row = next_row()
    write_cell(driver, "A" + str(row), email)
    write_cell(driver, "B" + str(row), when)
    write_cell(driver, "C" + str(row), who)
    return row


def sender_label(message):
    user = message.get("from") or {}
    if user.get("username"):
        return "@" + user["username"]
    return str(user.get("id") or "")


def handle(driver, message):
    chat_id = message["chat"]["id"]
    text = message.get("text") or ""
    emails = []
    for found in EMAIL_RE.findall(text):
        if found.lower() not in {item.lower() for item in emails}:
            emails.append(found)
    if not emails:
        api("sendMessage", {"chat_id": chat_id, "text": "Пришлите email — запишу его на лист «Задача 2»."})
        return
    when = datetime.now(MOSCOW).strftime("%Y-%m-%d %H:%M")
    who = sender_label(message)
    for email in emails:
        append_email(driver, email, when, who)
    listed = ", ".join(emails)
    api("sendMessage", {"chat_id": chat_id, "text": "Записал " + listed + " на лист «Задача 2»."})


def read_offset():
    if OFFSET_PATH.exists():
        return int(OFFSET_PATH.read_text().strip() or "0")
    return 0


def run_once():
    load_env()
    api("deleteWebhook")
    offset = read_offset()
    pending = api("getUpdates", {"offset": offset, "timeout": 0})
    if not pending:
        print("no updates", flush=True)
        return
    driver = open_sheet()
    try:
        ensure_headers(driver)
        while pending:
            for update in pending:
                message = update.get("message")
                if message:
                    handle(driver, message)
                offset = update["update_id"] + 1
                OFFSET_PATH.write_text(str(offset))
            pending = api("getUpdates", {"offset": offset, "timeout": 0})
    finally:
        driver.quit()
    print("drained", flush=True)


def main():
    if "--once" in sys.argv:
        run_once()
        return
    load_env()
    api("deleteWebhook")
    driver = open_sheet()
    ensure_headers(driver)
    offset = read_offset()
    print("bot is listening", flush=True)
    while True:
        try:
            updates = api("getUpdates", {"offset": offset, "timeout": 25})
        except Exception as error:
            print("telegram:", error, flush=True)
            time.sleep(3)
            continue
        if not updates:
            continue
        for update in updates:
            message = update.get("message")
            if message:
                try:
                    handle(driver, message)
                except Exception as error:
                    print("write:", error, flush=True)
                    try:
                        driver.quit()
                    except Exception:
                        pass
                    driver = open_sheet()
                    chat = (message.get("chat") or {}).get("id")
                    if chat:
                        api("sendMessage", {"chat_id": chat, "text": "Не смог записать email, попробуйте ещё раз."})
                    continue
            offset = update["update_id"] + 1
            OFFSET_PATH.write_text(str(offset))


if __name__ == "__main__":
    main()
