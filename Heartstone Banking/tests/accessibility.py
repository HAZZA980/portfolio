"""Run with path to a local axe.min.js file as the first argument."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
base=Path('index.html').resolve().as_uri()
with sync_playwright() as pw:
    p=pw.chromium.launch().new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    p.goto(base)
    p.add_script_tag(path=sys.argv[1])
    def audit():
        v=p.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
        if v: print('Violation',p.url,v)
        targets=p.evaluate("""()=>[...document.querySelectorAll('a, button, summary, input, select, textarea')].filter(el=>{const r=el.getBoundingClientRect();return r.height&&(r.width<44||r.height<44)&&el.type!=='radio'}).map(el=>el.outerHTML.slice(0,100))""")
        if targets: print('Small targets',p.url,targets)
    audit()
    p.fill('#access',p.evaluate('sharedAccessCode'))
    p.keyboard.press('Enter')
    audit()
    for selector in ['[data-do="tab:accounts"]','main [data-do=addAccount]','[data-do="product:savings"]']:
        p.locator(selector).first.click()
        audit()
    p.fill('#deposit','120')
    p.fill('#goal','500')
    for selector in ['main form .primary','[data-do=createAccount]','[data-do="account:2049"]','[data-do="move:2049"]','[data-do="tab:home"]','[data-do="activity:"]']:
        p.locator(selector).first.click()
        audit()
    p.goto(base+'?mode=presenter')
    p.add_script_tag(path=sys.argv[1])
    for route in ['','guide','decisions']+['demo/'+k for k in p.evaluate('Object.keys(starts)')]:
        if route:p.goto(base+'?mode=presenter#/'+route)
        p.wait_for_timeout(70)
        audit()
        if route=='demo/home':
            for key in ['payments','card','help','home']:
                p.locator('[data-do="tab:'+key+'"]').first.click()
                audit()
        for w in [320,390,768,1440]:
            p.set_viewport_size({'width':w,'height':844})
            for zoom in [100,200]:
                p.evaluate('(z)=>document.documentElement.style.fontSize=z+"%"',zoom)
                if p.evaluate('document.documentElement.scrollWidth>innerWidth'):
                    print('Overflow',route,w,zoom,p.evaluate('[...document.querySelectorAll("*")].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(e=>e.tagName+"."+e.className).slice(0,8)'))
        p.evaluate('document.documentElement.style.fontSize=""')
        p.set_viewport_size({'width':390,'height':844})
    p.locator('[data-do=controls]').first.click()
    audit()
    print('Accessibility checks complete')
