import sys, pathlib, os
from playwright.sync_api import sync_playwright
repo = pathlib.Path(__file__).resolve().parents[1]
base = os.getenv("LVN_TEST_URL", repo.as_uri()).rstrip("/")
lessons = sys.argv[1:] or sorted(p.stem for p in (repo/"src").glob("*.js"))
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []; bad = []
    for l in lessons:
        url = f'{base}/lessons/{l}/index.html'
        for lang in ['zh', 'en']:
            ctx = b.new_context(viewport={'width': 1200, 'height': 900})
            ctx.add_init_script(f"try{{localStorage.setItem('lvn-lang','{lang}');localStorage.setItem('lvn-reveal-all','0')}}catch(e){{}}")
            pg = ctx.new_page(); pg.on('pageerror', lambda e, l=l: errs.append((l, lang, str(e))))
            pg.goto(url + '#step-1'); pg.wait_for_selector('.take')
            n = pg.locator('.steps button').count()
            presses = 0
            while presses < 120:
                cur = pg.evaluate("location.hash")
                hidden = pg.locator('.body .sec:not(.open)').count()
                assert pg.locator('.take').count() == 1
                if hidden == 0 and cur == f'#step-{n}':
                    break
                pg.keyboard.press('Space'); presses += 1
            if pg.locator('.body .sec:not(.open)').count() != 0 or pg.evaluate("location.hash") != f'#step-{n}':
                bad.append((l, lang, pg.evaluate("location.hash")))
            # back with ArrowLeft to step 1
            for _ in range(n): pg.keyboard.press('ArrowLeft')
            if pg.evaluate("location.hash") != '#step-1': bad.append((l, lang, 'back', pg.evaluate("location.hash")))
            print(l, lang, 'presses', presses)
            ctx.close()
    print('bad', bad); print('errors', errs)
    if bad or errs: sys.exit(1)
