import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Discover source lessons only. Old URLs in lessons/ can be redirect stubs.
lessons = sys.argv[1:] or sorted(p.stem for p in (ROOT / "src").glob("[0-9]*-*.js"))
if not lessons:
    sys.exit("No lessons found")

with sync_playwright() as pw:
    b=pw.chromium.launch(); errs=[]
    for l in lessons:
        url=(ROOT / "lessons" / l / "index.html").as_uri()
        ctx=b.new_context(); ctx.add_init_script("try{localStorage.setItem('lvn-lang','zh');localStorage.setItem('lvn-reveal-all','0')}catch(e){}")
        pg=ctx.new_page(); pg.on('pageerror',lambda e,l=l:errs.append((l,str(e))))
        pg.goto(url); pg.wait_for_timeout(200); n=pg.locator('.steps button').count()
        if not n:
            errs.append((l, 'no steps'))
        print('==',l)
        for i in range(1,n+1):
            pg.goto('about:blank'); pg.goto(url+f'#step-{i}'); pg.wait_for_timeout(150)
            print(f'  {i}:', ' | '.join(x.inner_text().replace('\n',' ') for x in pg.locator('.sech').all()))
        ctx.close()
    print('errors',errs)
    if errs:
        sys.exit(1)
