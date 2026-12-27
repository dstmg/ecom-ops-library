"""Check the author card in every document, from the library and on its own."""
import sys
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
records = json.loads((root/'catalog.json').read_text('utf8'))
stories = json.loads((root/'assets/stories.json').read_text('utf8'))


def check(page, url, key, zoom):
    page.goto(url, timeout=60000)
    entry = page.get_by_role('button', name='关于作者',exact=True)
    entry.wait_for()
    assert entry.count() == 1 and not page.locator('.letter:visible').count(), key
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), key
    rect = entry.bounding_box()
    assert rect['x'] >= 0 and rect['x']+rect['width'] <= page.viewport_size['width']+1, key
    entry.click()
    card = page.get_by_role('dialog', name='关于作者',exact=True)
    card.wait_for()
    assert stories[key] in card.inner_text(), key
    assert card.evaluate('e=>e.scrollWidth<=e.clientWidth+1'), key
    sizes = card.locator('img').evaluate_all('imgs=>Promise.all(imgs.map(async img=>{await img.decode();return img.naturalWidth}))')
    assert len(sizes)==2 and all(sizes), sizes
    if zoom:
        for item in card.locator('button.qr').all():
            item.click()
            page.locator('.detail[open] img').evaluate('e=>e.decode()')
            page.keyboard.press('Escape')
            page.locator('.detail[open]').wait_for(state='hidden')
            assert card.is_visible()
    page.keyboard.press('Escape')
    card.wait_for(state='hidden')


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chromium')
    for index, arg in enumerate(sys.argv[1:]):
        base = Path(arg).resolve()
        for width in (1280,375,320):
            page = browser.new_page(viewport={'width':width,'height':850},offline=True)
            page.set_default_timeout(5000)
            errors = []
            page.on('pageerror', lambda e:errors.append(str(e)))
            check(page,(base/'index.html').as_uri(),'home',True)
            for item in records:
                if index and width!=375 and item['id'] not in ('soutui','guesslike'):
                    continue
                url = (base/item['filename']).as_uri()+('' if index else '?library=1')
                check(page,url,item['id'],item['id'] in ('soutui','guesslike'))
            assert not errors,errors
            print(arg, width, 'author card, both QR codes, zoom and Esc OK', flush=True)
            page.close()
    browser.close()
