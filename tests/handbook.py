"""Offline handbook and worksheet checks, including narrow viewports."""
from pathlib import Path
from urllib.parse import unquote
import sys
from playwright.sync_api import sync_playwright

base=Path(sys.argv[1]).resolve()
url=(base/'电商运营实战手册.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chromium',args=['--disable-gpu'])
    p=browser.new_page(offline=True, viewport={'width':1280,'height':835},accept_downloads=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    p.set_default_timeout(4800)
    loc=p.locator
    def visit(fragment):
        p.goto(url+'?library=1#'+fragment)
        assert not errors,errors
    def fit(key):
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),key
        assert not errors,errors

    p.goto((base/'index.html').as_uri())
    for token,dest in [('销售额下滑','ask-1'),('年度复盘','tool-8'),('主图','read-4.3'),('利润','tool-2')]:
        loc('#search').fill(token)
        assert loc('[data-id=handbook] a.read').get_attribute('href').endswith('#'+dest)
    loc('[data-id=handbook] a.read').click()
    assert '真实利润' in loc('#toolName').inner_text()
    assert loc('#book article').count()==10 and loc('#book section > h3').count()==60
    assert loc('#book table').count()==20 and loc('#book pre').count()==7
    assert not loc('#book img,#book figure,#book svg,#book iframe').count()
    assert not loc('#book [data-go="read-"]').count()
    assert loc('#book .copyBlock').count()==7
    for width in (1280,375,320):
        p.set_viewport_size({'width':width,'height':830})
        visit('read-00')
        for i in range(10):
            if width<981:
                loc('#jumpMenu').click()
            loc(f'#directory [data-go="read-{i:02d}"]').click()
            assert loc(f'#c{i:02d}').is_visible()
            fit(('read',i,width))
        if width<981:
            loc('#mobileFind').click()
        loc('#q').fill('主图先解决')
        loc('#q').press('Enter')
        assert loc('#now').text_content().startswith('4.3'),loc('#now').text_content()
        assert loc('[id="s4.3"] .linkRow a').count()==3
        for rec in loc('#book .linkRow a').all():
            assert rec.get_attribute('href').endswith('?library=1')
            assert (base/unquote(rec.get_attribute('href').split('?')[0])).is_file()
        for i in range(1,8):
            visit(f'ask-{i}')
            assert loc('#decision').inner_text().strip()
            fit(('ask',i,width))
        for i in range(1,9):
            visit(f'tool-{i}')
            assert loc('#work').inner_text().strip()
            assert loc('#readOriginal').get_attribute('data-go')=='read-9.'+str(i)
            fit(('tool',i,width))
        print(width,'10 chapters, search, 7 problems and 8 worksheets',flush=True)
    p.set_viewport_size({'width':1280,'height':830})
    visit('read-4.3')
    p.wait_for_timeout(320)
    p.goto(url)
    assert not loc('#book .linkRow a').count()
    loc('#resume').click()
    assert loc('#now').text_content().startswith('4.3')
    visit('read-9.7')
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:null,configurable:true})")
    loc('[id="s9.7"] .copyBlock').click()
    assert loc('#plain textarea').input_value()==loc('[id="s9.7"] pre').text_content()
    loc('#plain button').click()
    for i,total in [(1,5),(4,5),(8,8)]:
        visit(f'tool-{i}')
        loc('[data-field=tick0]').click()
        assert '1 / '+str(total) in loc('#done').inner_text()
    visit('tool-3')
    for i in range(5):
        loc(f'[data-pick="{i}"]').click()
        loc(f'[data-field=note{i}]').fill('记录'+str(i))
    loc('[data-pick="0"]').click()
    assert loc('[data-field=note0]').input_value()=='记录0'
    visit('tool-5')
    assert loc('#work textarea').count()==5
    visit('tool-2')
    for i,val in enumerate(['1000','300','50','100','20']):
        loc(f'[data-field=fee{i}]').fill(val)
    result=loc('#numbers')
    assert '¥530.00' in result.inner_text() and '53.00%' in result.inner_text()
    for val,expected in [('0','—'),('100','-370.00'),('30.999','非负数'),('','还需填写')]:
        loc('[data-field=fee0]').fill(val)
        assert expected in result.inner_text(),result.inner_text()
    loc('[data-field=fee0]').fill('1000')
    visit('tool-7')
    assert loc('#work [data-field]').count()==16
    loc('[data-field=r3]').fill('已填内容')
    for steps,verdict in [('1','节奏性'),('01','大盘性'),('001','结构性'),('000','真问题')]:
        visit('ask-1')
        if loc('#restart').count():
            loc('#restart').click()
        for i,v in enumerate(steps):
            loc(f'[data-step="{i}"][data-val="{v}"]').click()
        assert verdict in loc('.verdict h3').inner_text()
        visit('tool-6')
        assert verdict in loc('.verdict h3').inner_text()
    loc('#transfer').click()
    assert '真问题' in loc('[data-field=r7]').input_value()
    assert '已填内容' in loc('[data-field=r3]').input_value()
    assert not p.evaluate("localStorage.getItem('ops-book-v1:forms')")
    loc('#persist').check()
    p.reload()
    assert '已填内容' in loc('[data-field=r3]').input_value()
    with p.expect_download() as event:
        loc('#saveFile').click()
    txt=event.value.path().read_text('utf-8-sig')
    assert '已填内容' in txt and '真问题' in txt and '下次提前检查' in txt
    loc('#reset').click()
    loc('#confirmReset [value=yes]').click()
    p.wait_for_function("document.querySelector('[data-field=r3]').value===''")
    visit('tool-2')
    assert '53.00%' in result.inner_text()
    loc('#persist').uncheck()
    p.reload()
    assert not loc('[data-field=fee0]').input_value()
    assert not errors,errors
    print('PASS resume, checklists, costs, traffic, SKU, 4 verdicts, transfer, export, opt-in save, reset')
    browser.close()
