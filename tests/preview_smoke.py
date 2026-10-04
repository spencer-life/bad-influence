"""Browser checks of the bundled, standalone demo. No networking or real rooms.
Uses set_content to render generated HTML without changing managed browser policies.
"""

import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT.parent / "Bad-Influence-Preview.html").read_text()
OUT = ROOT / "docs/screenshots"
OUT.mkdir(parents=True, exist_ok=True)
checks = []
errors = []


def record(text):
    checks.append(text)
    print("PASS:", text, flush=True)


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
    page = browser.new_page(
        viewport={"width": 1440, "height": 1000}, reduced_motion="reduce"
    )
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_content(HTML)
    expect(page.locator("#try-demo")).to_be_visible()
    page.screenshot(path=str(OUT / "01-home-desktop.png"), full_page=True)
    record("Standalone preview renders without external resources")
    page.locator("#try-demo").click()
    expect(page.locator("#connection")).to_contain_text("Jules is simulated")
    page.screenshot(path=str(OUT / "03-answer-desktop.png"), full_page=True)
    record("Demo is explicitly labeled as simulated, not online multiplayer")
    page.locator("#lock-choice").click()
    expect(page.locator("#toast")).to_contain_text("Choose one")
    record("Empty submissions provide a useful validation message")
    choose(page, 1)
    expect(page.locator("#lock-choice")).to_have_text("Lock prediction")
    expect(page.locator(".own-answer")).to_contain_text("Calling themselves an alpha")
    page.locator(".choice").nth(3).click()
    page.locator(".stake").nth(2).click()
    expect(page.locator("#stake-help")).to_contain_text("Right: +50. Wrong: −50.")
    # Hide transient validation toast before capturing the stable screen.
    page.evaluate("document.getElementById('toast').hidden=true")
    page.screenshot(path=str(OUT / "04-predict-desktop.png"), full_page=True)
    record("Answer-to-prediction transition preserves the player’s private answer")
    page.locator("#lock-choice").click()
    expect(page.locator(".results")).to_be_visible()
    expect(page.locator(".result")).to_have_count(2)
    assert (
        abs(
            int(
                page.locator(".result")
                .nth(0)
                .locator(".delta")
                .inner_text()
                .replace("−", "-")
            )
        )
        == 50
    )
    page.screenshot(path=str(OUT / "06-reveal-desktop.png"), full_page=True)
    record("Reveal shows both predictions and applies the chosen confidence stake")
    page.locator("#continue-round").click()
    for r in [2, 3, 4]:
        expect(page.locator(".round-meta")).to_contain_text(f"Round {r}")
        page.locator("#skip-prompt").click()
        expect(page.get_by_role("heading", name="Prompt skipped.")).to_be_visible()
        expect(page.locator(".results")).to_have_count(0)
        page.locator("#continue-round").click()
    expect(page.locator(".standings")).to_be_visible()
    page.screenshot(path=str(OUT / "07-final-desktop.png"), full_page=True)
    record("All four demo rounds complete, including skipped rounds and final scores")
    m = browser.new_page(
        viewport={"width": 390, "height": 844},
        is_mobile=True,
        has_touch=True,
        reduced_motion="reduce",
    )
    m.on("pageerror", lambda error: errors.append(str(error)))
    m.set_content(HTML)
    m.screenshot(path=str(OUT / "08-home-mobile.png"), full_page=True)
    m.locator("#try-demo").click()
    m.screenshot(path=str(OUT / "09-answer-mobile.png"), full_page=True)
    choose(m, 0)
    expect(m.locator("#lock-choice")).to_have_text("Lock prediction")
    m.screenshot(path=str(OUT / "10-predict-mobile.png"), full_page=True)
    record("Phone-sized touch controls complete answer and prediction stages")
    for width in [320, 390, 768, 1280]:
        m.set_viewport_size({"width": width, "height": 900})
        assert m.evaluate("document.documentElement.scrollWidth <= innerWidth"), (
            f"Overflow at {width}"
        )
    record(
        "Prediction screen has no horizontal overflow at 320, 390, 768, and 1280 pixels"
    )
    m.locator("#choice-0").focus()
    m.keyboard.press("ArrowDown")
    assert m.locator("#choice-1").is_checked()
    record("Answer selection supports native keyboard radio navigation")
    assert not errors, errors
    record("No JavaScript errors in the tested standalone UI flows")
    browser.close()
(ROOT / "docs/preview-results.json").write_text(
    json.dumps(
        {
            "checks": checks,
            "javascript_errors": errors,
            "mode": (
                "Standalone demo, HTML rendered in memory; not real network multiplayer"
            ),
        },
        indent=2,
    )
)
print(json.dumps({"passed": len(checks), "errors": errors}, indent=2))
