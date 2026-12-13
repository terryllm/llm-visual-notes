import sys
from playwright.sync_api import sync_playwright

from lesson_server import lesson_server

with lesson_server(sys.argv[1:]) as lessons, sync_playwright() as pw:
    b=pw.chromium.launch(); errs=[]
    for l, url in lessons:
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
