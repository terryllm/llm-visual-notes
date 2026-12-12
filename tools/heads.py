import sys, pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(); errs=[]
    for l in sys.argv[1:]:
        url=pathlib.Path(f'/home/claude/llm-visual-notes/lessons/{l}/index.html').as_uri()
        ctx=b.new_context(); ctx.add_init_script("try{localStorage.setItem('lvn-lang','zh');localStorage.setItem('lvn-reveal-all','0')}catch(e){}")
        pg=ctx.new_page(); pg.on('pageerror',lambda e,l=l:errs.append((l,str(e))))
        pg.goto(url); pg.wait_for_timeout(200); n=pg.locator('.steps button').count()
        print('==',l)
        for i in range(1,n+1):
            pg.goto('about:blank'); pg.goto(url+f'#step-{i}'); pg.wait_for_timeout(150)
            print(f'  {i}:', ' | '.join(x.inner_text().replace('\n',' ') for x in pg.locator('.sech').all()))
        ctx.close()
    print('errors',errs)
