from pathlib import Path
import json, hashlib, base64
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
items = json.loads((root/'data/search-images.json').read_text('utf8'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chromium')
    for page in ['docs/type/index.html', 'dist/主图营销字号换算.html']:
        for width in [1280, 375]:
            p = browser.new_page(viewport=dict(width=width, height=810), offline=True)
            errors = []
            p.on('pageerror', lambda err: errors.append(str(err)))
            p.set_default_timeout(4000)
            p.goto((root/page).as_uri())
            p.wait_for_selector('.enlarge')
            assert p.evaluate('document.documentElement.scrollWidth') <= width
            assert p.locator('.enlarge').count() == len(items) == 11
            for img, meta in zip(p.locator('.enlarge img').all(), items):
                img.evaluate('i=>{i.loading="eager";return i.decode()}')
                assert img.evaluate('i=>[i.naturalWidth,i.naturalHeight]') == [meta['width'],meta['height']]
                if page.startswith('dist'):
                    data = base64.b64decode(img.get_attribute('src').split(',')[1])
                    assert hashlib.sha256(data).hexdigest() == meta['sha256']
            p.locator('.enlarge').first.click()
            p.click('#zoom')
            assert p.locator('dialog[open] img.actual').count()
            p.keyboard.press('Escape')
            assert '44 px' in p.inner_text('#out')
            p.click('[data-n="800,1067"]')
            assert '24 px' in p.inner_text('#out')
            p.fill('#size','23')
            assert '低于' in p.inner_text('#info')
            assert not errors, errors
            print(page,width,'OK')
            p.close()
    browser.close()
