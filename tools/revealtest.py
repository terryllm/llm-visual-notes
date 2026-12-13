import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Discover source lessons only. Old URLs in lessons/ can be redirect stubs.
lessons = sys.argv[1:] or sorted(p.stem for p in (ROOT / "src").glob("[0-9]*-*.js"))
if not lessons:
    sys.exit("No lessons found")

with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []; bad = []
    for l in lessons:
        url = (ROOT / "lessons" / l / "index.html").as_uri()
        for lang in ['zh', 'en']:
            ctx = b.new_context(viewport={'width': 1200, 'height': 900})
            ctx.add_init_script(f"try{{localStorage.setItem('lvn-lang','{lang}');localStorage.setItem('lvn-reveal-all','0')}}catch(e){{}}")
            pg = ctx.new_page(); pg.on('pageerror', lambda e, l=l, lang=lang: errs.append((l, lang, str(e))))
            pg.goto(url + '#step-1'); pg.wait_for_timeout(250)
            n = pg.locator('.steps button').count()
            if not n:
                bad.append((l, lang, 'no steps'))
                ctx.close()
                continue
            presses = 0
            while presses < 120:
                cur = pg.evaluate("location.hash")
                hidden = pg.locator('.body .sec:not(.open)').count()
                if hidden == 0 and cur == f'#step-{n}':
                    break
                pg.keyboard.press('Space'); pg.wait_for_timeout(40); presses += 1
            if pg.locator('.body .sec:not(.open)').count() != 0 or pg.evaluate("location.hash") != f'#step-{n}':
                bad.append((l, lang, pg.evaluate("location.hash")))
            # back with ArrowLeft to step 1
            for _ in range(n): pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(20)
            if pg.evaluate("location.hash") != '#step-1': bad.append((l, lang, 'back', pg.evaluate("location.hash")))
            print(l, lang, 'presses', presses)
            ctx.close()
    print('bad', bad); print('errors', errs)
    if bad or errs:
        sys.exit(1)
