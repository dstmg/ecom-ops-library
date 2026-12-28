from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chromium")
    for mode,w in [('docs',1280),('docs',375),('dist',375)]:
        p=b.new_page(viewport=dict(width=w,height=850),offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(10000)
        p.goto((root/mode/'淘宝搜推精选图速查.html').as_uri()+'#item-16')
        p.locator('[data-grain]').click()
        assert [lane.locator('.shot').count() for lane in p.locator('.lane').all()]==[19,8]
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        p.locator('.grain summary').click()
        assert 'MNDoBb60VLYDGNPyt5Gz2mapJlemrZQ3' in p.locator('.grain a').get_attribute('href')
        p.locator('.grain summary').click()
        p.locator('.openimg').first.click()
        p.wait_for_function("document.querySelector('.fullimg img')?.naturalWidth>0")
        p.keyboard.press('Escape')
        p.locator('[data-grain]').click()
        assert p.locator('.lane .shot').count()==68
        p.locator('nav [data-tab="docs"]').click()
        p.locator('.docgrid a').first.wait_for()
        links=p.locator('.docgrid a').evaluate_all('xs=>xs.map(x=>x.href)')
        assert len(set(links))==65,(len(links),len(set(links)))
        assert not errors,errors
        p.close()
        print(mode,w,'OK',flush=True)
    b.close()
