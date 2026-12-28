"""Exercise the file downloads and isolated offline copies in Chromium."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from hashlib import file_digest
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json,sys

base=Path(sys.argv[1]).resolve()
registry=json.loads((Path(__file__).resolve().parents[1]/'catalog.json').read_text('utf8'))
def checksum(file):
    with file.open('rb') as f:
        return file_digest(f,'sha256').hexdigest()

class Static(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

with TemporaryDirectory() as tmp,sync_playwright() as pw:
    folder=Path(tmp)
    browser=pw.chromium.launch(channel='chromium',args=['--disable-gpu','--disable-extensions'])
    page=browser.new_page(accept_downloads=True)
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda q:errors.append([q.url[-55:],q.failure]) if q.failure!='net::ERR_ABORTED' else None)
    http=ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=str(base)))
    Thread(target=http.serve_forever,daemon=True).start()
    try:
        page.goto('http://127.0.0.1:%d/index.html'%http.server_port)
        if page.locator('#homeContact').count():
            entries=page.locator('.listing').evaluate_all('list=>list.map(a=>({id:a.dataset.id,filename:a.querySelector(".single").download}))')
            assert entries[:len(registry)]==[dict(id=r['id'],filename=r['filename']) for r in registry]
            registry=entries
        files=page.locator('[download]')
        assert files.count()==len(registry)+1
        for i in range(files.count()):
            f=files.nth(i)
            name=f.get_attribute('download')
            with page.expect_download(timeout=20000) as event:
                f.click()
            download=event.value
            dst=folder/str(i)/name
            dst.parent.mkdir()
            download.save_as(dst)
            assert checksum(dst)==checksum(base/name)
            print('网站下载并核对',name,flush=True)
            if name.endswith('.zip'):
                with ZipFile(dst) as z:
                    assert len(z.namelist())==len(registry)+5
                    z.extractall(folder/'unpacked')
            download.delete()
    finally:
        http.shutdown()
        http.server_close()
    page.context.set_offline(True)
    page.goto((base/'index.html').as_uri())
    files=page.locator('[download]')
    assert files.count()==len(registry)+1
    for i in range(files.count()):
        f=files.nth(i)
        name=f.get_attribute('download')
        assert name.endswith('.zip')
        with page.expect_download(timeout=12000) as event:
            f.click()
        download=event.value
        if i==0:
            assert checksum(download.path())==checksum(base/name)
        else:
            fname=registry[i-1]['filename']
            with ZipFile(download.path()) as z:
                assert z.namelist()==[fname]
                with z.open(fname) as fp:
                    assert file_digest(fp,'sha256').hexdigest()==checksum(base/fname)
        download.delete()
        print('本地下载并核对',name,flush=True)
    for i,item in enumerate(registry,1):
        file=folder/str(i)/item['filename']
        page.goto(file.as_uri(),timeout=45000)
        assert page.locator('.libnav:visible').count()==0
        key=item['id']
        if key=='handbook':
            assert page.locator('#book article').count()==10
            assert page.locator('#book .linkRow a').count()==0
            page.locator('[data-mode=tools]').click()
            assert page.locator('#work .checkrow').count()==5
        if key=='soutui':
            if page.locator('#contactDock .letter').count():
                page.locator('.letter').wait_for()
                page.keyboard.press('Escape')
            page.locator('#search').fill('女装')
            page.locator('#search').press('Enter')
            page.locator('#picked').get_by_text('女装').wait_for()
            if page.locator('.lane').count():
                assert page.locator('script[id^="p-"]').count()==2823
                page.locator('.lane').nth(1).locator('.openimg').first.click()
                page.locator('.fullimg img').evaluate('e=>e.decode()')
                page.keyboard.press('Escape')
        if key=='guesslike':
            assert page.locator('script[type="text/plain"]').count()==145
            page.locator('select').select_option(label='宠物',force=True) if page.locator('select').is_visible() else page.locator('nav button').nth(10).click()
            assert page.locator('#lanes .lane').count()==3
            page.locator('#lanes img').first.evaluate('img=>img.decode()')
            page.locator('.material-help summary').click()
            assert page.locator('.material-help .help-row:visible').count()==8
        if key=='market':
            page.locator('[data-view="2"]').click()
            assert page.locator('script[id^="pic"]').count()==5
            page.locator('button.thumb').first.click()
            page.locator('#photo img').evaluate('img=>img.decode()')
        if key=='doubao':
            page.locator('[data-q="止汗露"]').click()
            assert page.locator('#detail h2').inner_text()=='止汗露'
            assert page.locator('.related a').count()==0
        if key=='type':
            page.locator('[data-n="800,800"]').click()
            assert '24 px' in page.locator('#out').inner_text()
        if key=='check':
            page.locator('#file').set_input_files(dict(name='sample.png',mimeType='image/png',buffer=page.screenshot()))
            page.locator('.file').wait_for()
            assert '需要调整' in page.locator('#out').inner_text()
        assert not errors,errors
        print('单页离线',key,flush=True)
    page.goto((folder/'unpacked/index.html').as_uri())
    assert page.locator('.get-all').count()==0
    assert page.locator('.listing').count()==len(registry)
    for item in registry:
        f=folder/'unpacked'/item['filename']
        assert checksum(f)==checksum(base/f.name)
    page.locator('[data-id=type] .read').click()
    page.wait_for_function("""document.querySelector('#out')?.textContent.includes('44 px')""")
    assert '44 px' in page.locator('#out').inner_text()
    page.locator('.libinner>a').click()
    assert page.locator('.listing').count()==len(registry) and not errors, errors
    print('整包解压、离线导航通过')
    browser.close()
