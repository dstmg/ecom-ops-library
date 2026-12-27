"""Chromium QA. Use an empty directory for the optional --screens output."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
catalog=json.loads((ROOT/'catalog.json').read_text('utf8'))
rows=json.loads((ROOT/'pages/soutui/catalog.json').read_text('utf8'))['rows']

def preview(browser, base, w, screens, verify_all=False):
    count=len(catalog)
    page = browser.new_page(viewport={'width':w,'height':905},offline=True)
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda r:errors.append((r.url[-80:],r.failure)) if r.failure!='net::ERR_ABORTED' else None)
    def check_contact():
        if page.locator('#contactDock').count():
            page.locator('#contactDock button.entry').click()
            pop=page.locator('.letter:visible')
            pop.wait_for()
            sizes=pop.locator('img').evaluate_all('imgs=>Promise.all(imgs.map(async img=>{await img.decode();return img.naturalWidth}))')
            assert len(sizes)>=2 and all(sizes),sizes
            assert pop.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            page.keyboard.press('Escape')
            pop.wait_for(state='hidden')
    def snap(name):
        if screens:
            screens.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=str(screens/(name+str(w)+'.png')))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
        assert not errors,errors
    page.goto((base/'index.html').as_uri())
    if page.locator('#homeContact').count():
        count=page.locator('.listing').count()
        assert count>=len(catalog)
    assert page.locator('.listing').count()==count,errors
    snap('home')
    check_contact()
    page.locator('#search').fill('面粉')
    assert page.locator('[data-id=doubao],[data-id=soutui]').count()==2
    page.locator('[data-id="soutui"] .read').click(timeout=20000)
    page.locator('.crumb').wait_for(timeout=22000)
    if page.locator('.lane').count():
        page.wait_for_function("()=>[...document.querySelectorAll('.lane')].every(e=>e.querySelector('img').naturalWidth>0)")
    page.wait_for_timeout(230)
    print(w,'guide',errors,flush=True)
    snap('soutui')
    check_contact()
    assert '食品' in page.locator('.crumb').inner_text(), errors
    assert page.locator('#sidebar').is_visible()==(w>=981)
    assert not page.locator('.letter').is_visible()
    if w<981:page.locator('#choose').click()
    assert page.locator('#sidebar').is_visible()
    page.locator('#collapse').click()
    assert page.locator('.child').count()==45
    page.locator('[data-id="0"]').click()
    page.locator('#picked').get_by_text('女装').wait_for()
    page.locator('#search').fill('猫爬架')
    page.locator('#search').press('Enter')
    page.locator('#picked').get_by_text('宠物服饰与用品').wait_for()
    page.wait_for_timeout(170)
    snap('pet')
    if page.locator('.lane').count():
        assert page.locator('.lane').count()==2
        page.locator('.openimg').first.click()
        page.locator('.fullimg img').wait_for()
        page.keyboard.press('Escape')
        page.evaluate('scrollTo(0,1200)')
        page.wait_for_timeout(150)
        snap('scrolled')
        if w>=981:
            assert page.locator('#sidebar').bounding_box()['y']<125
        assert page.locator('.laneheads').bounding_box()['y']<130
        page.locator('#goUp').click()
    if verify_all:
        hosted=(base/'media'/'soutui').is_dir()
        has_pictures=hosted or page.locator('script[id^="p-"]').count()>0
        if hosted:
            assert len(list((base/'media'/'soutui').glob('*.webp')))==2796
        for row in rows:
            page.evaluate("n=>location.hash='item-'+n",row['id'])
            page.wait_for_function("s=>document.querySelector('.crumb b').textContent===s",arg=row['title'])
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),row['title']
            if not has_pictures:
                links=page.locator('.guideSource a')
                assert links.count()>=1
                assert links.first.get_attribute('href').startswith('https://alidocs.dingtalk.com/')
                assert '左右两栏' not in page.locator('.refbox').inner_text()
            if has_pictures:
                counts=page.evaluate("""hosted=>[...document.querySelectorAll('.lane')].map((el,i)=>{
                    const expected=parseInt(document.querySelectorAll('.lanehead span')[i].textContent)
                    const pics=el.querySelectorAll('.shot img')
                    return expected>0 && pics.length===expected &&
                        [...pics].every(img=>img.dataset.h ? (hosted ? /^[0-9a-f]{20}$/.test(img.dataset.h) : document.getElementById('p-'+img.dataset.h)) : (hosted ? img.src.includes('/media/soutui/') : img.src.startsWith('blob:')))
                })""",hosted)
                assert counts==[True,True],(row['title'],counts)
        print(w,'checked all',len(rows),'rows',flush=True)
    for tab in ['basic','plus','publish','docs','find']:
        page.locator(f'nav [data-tab="{tab}"]').click()
        page.locator(f'nav [data-tab="{tab}"][aria-pressed=true]').wait_for()
        if tab=='basic':assert page.locator('.manual').count()==4
        if tab=='docs':assert page.locator('.docgrid a').count()==47
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),tab
    page.locator('#libnav summary').click()
    assert page.locator('#libnav details a').count()==count-1
    page.locator('#libnav details a',has_text='豆包运营').first.click()
    page.locator('#detail h2').wait_for()
    print('doubao',page.locator('#counts').inner_text()[:55],errors,flush=True)
    assert not page.locator('a[href*="flour"],a[href*="catsand"],a[href*="deodorant"]').count()
    page.locator('[data-q="猫砂"]').click()
    assert page.locator('#detail h2').inner_text()=='猫砂'
    page.locator('#libnav .libinner>a').click()
    assert page.locator('.listing').count()==count
    assert not errors, errors
    page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('directory',type=Path)
    parser.add_argument('--screens',type=Path)
    parser.add_argument('--widths',type=int,nargs='+',default=[1280,375])
    parser.add_argument('--all',action='store_true')
    a=parser.parse_args()
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chromium',args=['--disable-gpu'])
        for width in a.widths:
            preview(b,a.directory.resolve(),width,a.screens,a.all)
        b.close()
