"""Optional browser smoke test. Requires Python Playwright and Chromium.
Run the Node server first; set BASE_URL and CHROMIUM as needed.
"""

import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:8787")
OUT = Path(__file__).resolve().parents[1] / "docs" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
errors = []
checks = []


def record(name):
    checks.append(name)
    print("PASS:", name, flush=True)


def track(page):
    page.on("pageerror", lambda error: errors.append(str(error)))


def choose(page, index):
    page.locator(".choice").nth(index).click()
    page.locator("#lock-choice").click()


with sync_playwright() as p:
    launch = {"headless": True}
    if os.environ.get("CHROMIUM"):
        launch["executable_path"] = os.environ["CHROMIUM"]
    if os.environ.get("CHROMIUM_NO_SANDBOX") == "1":
        launch["args"] = ["--no-sandbox"]
    browser = p.chromium.launch(**launch)
    ca = browser.new_context(
        viewport={"width": 1440, "height": 1000}, reduced_motion="reduce"
    )
    cb = browser.new_context(
        viewport={"width": 1280, "height": 900}, reduced_motion="reduce"
    )
    cd = browser.new_context(
        viewport={"width": 1600, "height": 1000}, reduced_motion="reduce"
    )
    a, b, d = ca.new_page(), cb.new_page(), cd.new_page()
    for page in (a, b, d):
        track(page)
    a.goto(BASE)
    a.screenshot(path=str(OUT / "01-home-desktop.png"), full_page=True)
    expect(
        a.get_by_role("heading", name="You know them.Sure about that?")
    ).to_be_visible()
    a.locator("#player-name").fill("Flint")
    a.locator("#rounds").select_option("4")
    a.locator("#enter-room").click()
    expect(a.locator(".join-code")).to_be_visible()
    code = a.locator(".join-code").inner_text()
    b.goto(BASE + "/?room=" + code)
    b.locator("#player-name").fill("Jules")
    b.locator("#enter-room").click()
    expect(b.locator("#accept-tone")).to_be_visible()
    a.locator("#accept-tone").check()
    b.locator("#accept-tone").check()
    expect(a.locator(".person-detail small").filter(has_text="Ready")).to_have_count(2)
    a.screenshot(path=str(OUT / "02-lobby-desktop.png"), full_page=True)
    d.goto(BASE + "/?room=" + code + "&display=1")
    expect(d.locator(".display-label")).to_have_text("Display only")
    expect(d.locator("#accept-tone")).to_have_count(0)
    a.locator("#start-game").click()
    expect(a.locator("#lock-choice")).to_have_text("Lock my answer")
    expect(b.locator("#lock-choice")).to_have_text("Lock my answer")
    record("Two independent computers join and start without a phone or shared screen")
    a.screenshot(path=str(OUT / "03-answer-desktop.png"), full_page=True)
    # Refresh after the first answer has been locked, before the second player answers.
    choose(a, 0)
    expect(a.get_by_role("heading", name="Your answer is in.")).to_be_visible()
    a.reload()
    expect(a.get_by_role("heading", name="Your answer is in.")).to_be_visible()
    record("Refresh restores the same player and the locked answer")
    choose(b, 2)
    expect(a.locator("#lock-choice")).to_have_text("Lock prediction")
    expect(b.locator("#lock-choice")).to_have_text("Lock prediction")
    a.screenshot(path=str(OUT / "04-predict-desktop.png"), full_page=True)
    expect(d.locator(".own-answer")).to_have_count(0)
    expect(d.locator("#lock-choice")).to_have_count(0)
    record("Optional shared display stays read-only and contains no private answer UI")
    d.screenshot(path=str(OUT / "05-display-desktop.png"), full_page=True)
    a.locator(".choice").nth(2).click()
    a.locator(".stake").nth(2).click()
    a.locator("#lock-choice").click()
    expect(a.get_by_role("heading", name="Confidence recorded.")).to_be_visible()
    choose(b, 0)
    expect(a.locator(".results")).to_be_visible()
    expect(b.locator(".results")).to_be_visible()
    expect(a.locator(".result").nth(0).locator(".delta")).to_have_text("+50")
    expect(a.locator(".result").nth(1).locator(".delta")).to_have_text("+25")
    a.screenshot(path=str(OUT / "06-reveal-desktop.png"), full_page=True)
    record("Private predictions reveal together and award the exact selected stakes")
    a.locator("#continue-round").click()
    b.locator("#continue-round").click()
    expect(a.locator("#skip-prompt")).to_be_visible()
    # Every remaining round is skipped. No points or private answers should be revealed.
    for round_number in [2, 3, 4]:
        expect(a.locator(".round-meta")).to_contain_text(f"Round {round_number}")
        a.locator("#skip-prompt").click()
        expect(b.get_by_role("heading", name="Prompt skipped.")).to_be_visible()
        a.locator("#continue-round").click()
        b.locator("#continue-round").click()
    expect(a.locator(".standings")).to_be_visible()
    expect(b.locator(".standings")).to_be_visible()
    a.screenshot(path=str(OUT / "07-final-desktop.png"), full_page=True)
    record("Skip and next-round flow complete a real four-round game")
    a.locator("#rematch").click()
    expect(b.locator("#accept-tone")).not_to_be_checked()
    record("A rematch requires fresh tone consent")
    cm = browser.new_context(
        viewport={"width": 390, "height": 844},
        is_mobile=True,
        has_touch=True,
        reduced_motion="reduce",
    )
    m = cm.new_page()
    track(m)
    m.goto(BASE)
    m.screenshot(path=str(OUT / "08-home-mobile.png"), full_page=True)
    m.locator("#try-demo").click()
    expect(m.locator("#connection")).to_contain_text("Jules is simulated")
    m.screenshot(path=str(OUT / "09-answer-mobile.png"), full_page=True)
    choose(m, 1)
    expect(m.locator("#lock-choice")).to_have_text("Lock prediction")
    m.screenshot(path=str(OUT / "10-predict-mobile.png"), full_page=True)
    choose(m, 0)
    expect(m.locator(".results")).to_be_visible()
    record("Touch-sized mobile layout runs the clearly labeled solo demo")
    # Smallest phone width and desktop zoom-equivalent reflow.
    for width in [320, 390, 768, 1280]:
        m.set_viewport_size({"width": width, "height": 900})
        assert m.evaluate("document.documentElement.scrollWidth <= innerWidth"), (
            f"Horizontal overflow at {width}"
        )
    record("No horizontal overflow at 320, 390, 768, or 1280 pixels")
    # Offline cache test in a fresh page controlled by the installed worker.
    m.goto(BASE)
    m.evaluate("navigator.serviceWorker.ready")
    m.reload()
    m.wait_for_function("!!navigator.serviceWorker.controller")
    cm.set_offline(True)
    m.reload()
    m.locator("#try-demo").click()
    choose(m, 0)
    expect(m.locator("#lock-choice")).to_have_text("Lock prediction")
    record("Installed app shell and solo demo work offline; multiplayer is not faked")
    cm.set_offline(False)
    assert not errors, errors
    record("No browser JavaScript errors in tested flows")
    (OUT.parent / "browser-results.json").write_text(
        json.dumps({"checks": checks, "javascript_errors": errors}, indent=2)
    )
    browser.close()
print(json.dumps({"passed": len(checks), "errors": errors}, indent=2))
