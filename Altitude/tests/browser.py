"""Optional developer checks with Python 3, Playwright and its Chromium browser.
Uses only local static test servers. Outputs screen captures to the specified directory.
"""
import sys
import threading
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

site = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1] if len(sys.argv)>1 else 'captures')
output.mkdir(exist_ok=True, parents=True)

@contextmanager
def serve(folder):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(folder)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield 'http://127.0.0.1:'+str(server.server_port)+'/'
    finally:
        server.shutdown()
        server.server_close()

def screenshot(name):
    page.screenshot(path=str(output/(name+'.png')), full_page=True)

def fit():
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), page.url

def enter(selector):
    for _ in range(30):
        if page.evaluate('(selector)=>document.activeElement.matches(selector)',selector):
            page.keyboard.press('Enter')
            return
        page.keyboard.press('Tab')
    raise AssertionError('Unreachable by keyboard: '+selector)

def action(command):
    page.locator('[data-action="'+command+'"]:visible').first.click()

def goto(url):
    page.goto(url)
    page.wait_for_function("document.querySelector('h1') && !location.hash.startsWith('#/demo/')")
    fit()

with sync_playwright() as pw, serve(site) as root, serve(site.parent) as nested:
    browser = pw.chromium.launch()
    page = browser.new_page(reduced_motion='reduce',viewport={'width':1440,'height':960})
    page.set_default_timeout(5000)
    problems=[]
    page.on('pageerror', lambda e:problems.append(str(e)))
    page.on('response',lambda r:problems.append(r.url) if r.status>=400 else None)
    page.on('dialog',lambda d:d.accept())
    for url in [root+'index.html',nested+site.name+'/index.html']:
        goto(url)
        page.evaluate('localStorage.removeItem("altitude.v1")')
        for name in ['book','family','sold-out','assistance','seat-lost','declined','resume','change','refund','check-in','pass','disruption']:
            goto(url+'?mode=test#/demo/'+name)
            assert page.locator('[data-action="scenarios"]').count()==0
            assert page.locator('header').get_by_text('Demo airline · No real bookings').count()==1
            expected=page.url
            page.reload()
            assert page.url==expected
    base=nested+site.name+'/index.html'
    page.evaluate('localStorage.removeItem("altitude.v1")')
    goto(base+'#/demo/disruption')
    screenshot('01-cancellation')
    enter('a[href="#/replace"]')
    screenshot('02-replacements')
    enter('[data-action="replace AT108"]')
    enter('[data-action="resolve keep"]')
    assert '£0' in page.locator('main').inner_text()
    enter('[data-action="commitChange"]')
    assert '10B' in page.locator('main').inner_text()
    screenshot('03-revised-itinerary')
    for w in [320,390,768,1024,1440]:
        page.set_viewport_size({'width':w,'height':900})
        goto(base+'#/demo/book')
        screenshot('search-'+str(w))
        page.locator('.find').click()
        action('flight 0 AT104')
        action('flight 1 AT111')
        action('fare 0 Light')
        action('fare 1 Light')
        action('next passengers')
        page.locator('#person-0').select_option(label='Alex Morgan')
        page.locator('#person-1').select_option(label='Sam Taylor')
        action('next seats')
        fit()
        screenshot('seats-'+str(w))
        action('seat 8A')
        action('person 1')
        action('seat 8B')
        action('next bags')
        action('auto')
        action('next bags')
        action('bag 0 1')
        action('next review')
        action('next review')
        fit()
        assert '£316' in page.locator('main').inner_text()
        action('pay')
        assert page.locator('h1').inner_text()=='Booking confirmed'
        goto(base+'#/demo/disruption')
        screenshot('disruption-'+str(w))
    goto(base+'#/demo/check-in')
    page.locator('input[name="traveller-0"]').first.check()
    action('verify 0')
    page.locator('#accurate').check()
    action('issue')
    page.reload()
    page.emulate_media(media='print')
    assert page.locator('.watermark').is_visible()
    page.pdf(path=str(output/'pass.pdf'))
    browser.close()
    assert not problems,problems
