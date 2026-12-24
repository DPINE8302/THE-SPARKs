"""Browser smoke tests. Requires Python 3 and Playwright.
Run: python -m pip install playwright && python -m playwright install chromium
     python tests/smoke.py
Optional: SPARKS_SITE=https://.../THE-SPARKs/ (read-only live check)
          SPARKS_STATIC_DIR=dist (test a Vite build instead of source)
          CHROMIUM_PATH=/usr/bin/chromium (existing Chromium).
"""
import functools
import os
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SITE_PREFIX = "/THE-SPARKs/"


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        # Serve under a real repository subpath as well as the host root.
        if path.startswith(SITE_PREFIX):
            path = "/" + path[len(SITE_PREFIX):]
        return super().translate_path(path)

    def log_message(self, *_):
        pass


external = os.environ.get("SPARKS_SITE")
server = None
if not external:
    static = ROOT / os.environ.get("SPARKS_STATIC_DIR", "")
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(static)))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}{SITE_PREFIX}"
    bases = [base, base.replace(SITE_PREFIX, "/")]
else:
    bases = [external.rstrip("/") + "/"]


def run_tests(browser, base):
    for size in [(320, 740), (390, 844), (768, 1024), (1280, 900)]:
        ctx = browser.new_context(viewport={"width": size[0], "height": size[1]}, reduced_motion="reduce")
        errors, api_requests = [], []
        page = ctx.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda req: api_requests.append(req.url) if "/api/get-quote" in req.url else None)
        # No external fonts or services are required for the original local interactions.
        ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith("data:") else route.abort())
        page.goto(base, wait_until="domcontentloaded")
        expect(page.locator("#pageTitle")).to_be_visible()
        expect(page.locator(".version-switch a[aria-current=page]")).to_have_text("THE SPARKs")
        assert page.locator(".version-switch").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator("#generateBtn").click()
        expect(page.locator("#errorDisplay")).to_contain_text("Type a feeling")
        page.locator("#topicInput").fill("stressed")
        page.locator("#topicInput").press("Enter")
        first = page.locator("#quoteDisplay").inner_text()
        assert first.startswith("“") and first.endswith("”")
        page.locator("#generateBtn").click()
        second = page.locator("#quoteDisplay").inner_text()
        assert first != second, "Sparks repeated the same line"
        page.locator("#langBtnTh").click()
        expect(page.locator("#pageTitle")).to_have_text("ประโยคสำหรับตอนนี้")
        page.locator("#topicInput").fill("เครียด")
        page.locator("#generateBtn").click()
        assert any("\u0e00" <= c <= "\u0e7f" for c in page.locator("#quoteDisplay").inner_text())
        page.locator("#themeToggleBtn").click()
        theme = page.locator("#themeToggleBtn").get_attribute("aria-pressed")
        page.reload(wait_until="domcontentloaded")
        expect(page.locator("#themeToggleBtn")).to_have_attribute("aria-pressed", theme)
        expect(page.locator("#pageTitle")).to_have_text("ประโยคสำหรับตอนนี้")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

        page.get_by_role("link", name="Timeless Sparks", exact=True).click()
        expect(page).to_have_url(base+"timeless/")
        expect(page.locator("#quoteTitle")).to_have_text("Words for right now.")
        expect(page.locator(".version-switch a[aria-current=page]")).to_have_text("Timeless Sparks")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator("#generateBtn").click()
        expect(page.locator("#errorDisplay")).to_be_visible()
        page.get_by_role("button", name="Studying", exact=True).click()
        expect(page.locator("#quoteSource")).to_contain_text("not AI-generated")
        first = page.locator("#quoteDisplay").inner_text()
        page.locator("#topicInput").press("Enter")
        expect(page.locator("#quoteSource")).to_contain_text("not AI-generated")
        second = page.locator("#quoteDisplay").inner_text()
        assert first != second, "Timeless repeated the same line"
        page.locator("#langBtnTh").click()
        expect(page.locator("#quoteTitle")).to_have_text("ถ้อยคำสำหรับตอนนี้")
        page.locator('[data-quick="1"]').click()
        expect(page.locator("#quoteSource")).to_contain_text("ไม่ได้สร้างใหม่ด้วย AI")
        assert any("\u0e00" <= c <= "\u0e7f" for c in page.locator("#quoteDisplay").inner_text())
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

        page.get_by_role("link", name="THE SPARKs", exact=True).click()
        expect(page).to_have_url(base)
        expect(page.locator("#pageTitle")).to_have_text("ประโยคสำหรับตอนนี้")
        page.go_back(wait_until="domcontentloaded")
        expect(page).to_have_url(base+"timeless/")
        page.go_forward(wait_until="domcontentloaded")
        expect(page).to_have_url(base)
        page.goto(base+"timeless/index.html", wait_until="domcontentloaded")
        expect(page.locator("#quoteTitle")).to_be_visible()
        page.get_by_role("link", name="THE SPARKs", exact=True).click()
        expect(page).to_have_url(base)
        assert not errors, errors
        assert not api_requests, api_requests
        print(f"PASS {base} at {size[0]}×{size[1]}: both editions, English/Thai, theme, empty errors, distinct repeat quotes, mobile width, links, back/forward, direct entry, zero API calls")
        ctx.close()


try:
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            executable_path=os.environ.get("CHROMIUM_PATH"),
            args=["--no-sandbox"],
        )
        for base in bases:
            run_tests(browser, base)
        browser.close()
finally:
    if server:
        server.shutdown()
