"""Check manual section toggles and step navigation in both languages."""
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[1]
base = os.getenv("LVN_TEST_URL", repo.as_uri()).rstrip("/")
lessons = sys.argv[1:] or sorted(p.stem for p in (repo / "src").glob("*.js"))

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []
    for lang, width in [("zh", 390), ("en", 1280)]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.on("pageerror", lambda e: errors.append((page.url, str(e))))
        for lesson in lessons:
            page.goto(f"{base}/lessons/{lesson}/index.html?lang={lang}#step-1")
            page.wait_for_selector(".take", timeout=5000)
            count = page.locator(".steps button").count()
            for step in range(1, count + 1):
                assert page.url.endswith(f"#step-{step}"), page.url
                page.evaluate("""() => {
                  if (document.querySelector('.reveal, [data-rev], [data-all]'))
                    throw Error('Legacy expand panel');
                  const headers = [...document.querySelectorAll('.sech')];
                  const check = selected => {
                    headers.forEach((h, i) => {
                      const visible = !!h.closest('.sec').querySelector('.secb').getClientRects().length;
                      if (visible !== selected.includes(i) || h.ariaExpanded !== String(visible))
                        throw Error('Section state mismatch ' + i);
                    });
                  };
                  if (!headers.length) throw Error('Missing section headings');
                  check([0]);
                  for (let i = headers.length - 1; i >= 0; --i) {
                    headers[i].click();
                    check(i ? [0, i] : []);
                    headers[i].click();
                    check([0]);
                  }
                }""")
                page.keyboard.press("ArrowRight")
            for _ in range(count - 1):
                page.keyboard.press("ArrowLeft")
            assert page.url.endswith("#step-1"), page.url
            print(lesson, lang, count)
        page.close()
    assert not errors, errors
