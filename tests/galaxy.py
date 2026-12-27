"""Check the original Taobao sheets in both the website and standalone guide."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
items = json.loads((root / 'data/galaxy.json').read_text(encoding='utf8'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chromium')
    for folder, width in [('docs', 1280), ('docs', 375), ('dist', 375)]:
        page = browser.new_page(viewport={'width': width, 'height': 820})
        page.set_default_timeout(12000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto((root / folder / '淘宝搜推精选图速查.html').as_uri())
        page.locator('nav [data-tab=galaxy]').click()
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>window.copied=t}})")
        for i, item in enumerate(items):
            page.locator(f'[data-galaxy="{i}"]').click()
            page.wait_for_function("name=>document.querySelector('.galaxy-image img')?.alt.startsWith(name)",arg=item['name'])
            img = page.locator('.galaxy-image img')
            img.evaluate('el=>el.decode()')
            assert img.evaluate('el=>[el.naturalWidth,el.naturalHeight]') == [1270, [8407,5455,3994,4677][i]]
            assert img.evaluate('el=>el.src.startsWith("data:")') == (folder=='dist')
            assert page.locator('[data-galaxy][aria-pressed=true]').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(23, 87, 162)'
            page.locator('#galaxyCopy').click()
            assert item['spec'] in page.evaluate('window.copied')
            page.locator('#galaxyZoom').click()
            assert img.evaluate('el=>el.clientWidth') == 1270
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            page.locator('#galaxyZoom').click()
            if i==1 and folder=='docs':
                page.screenshot(path=str(root / 'dist' / f'galaxy-{width}.png'))
        assert not errors, errors
        print(folder,width,'all four originals, copy, zoom OK',flush=True)
        page.close()
    browser.close()
