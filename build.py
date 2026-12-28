"""Build standalone HTML documents plus a flat, offline ZIP. Python 3.10+, no packages."""
import argparse
import base64
import hashlib
import html
import json
import re
from pathlib import Path
from urllib.parse import quote
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
ARCHIVE = '运营之旅电商资料库.zip'
NAME = '运营之旅 · 电商资料库'
DOC = ROOT / 'pages' / 'soutui'
TYPES = ('handbook', 'soutui', 'doubao', 'check', 'type')


DATA = ROOT / 'data'
MEDIA = ROOT / 'docs' / 'media'
RELEASE = 'https://github.com/dstmg/ecom-ops-library/releases/download/v1.0.6/'


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def script(text):
    if re.search(r'</script', text, re.I):
        raise ValueError('内嵌脚本中含结束标签')
    return '<script>\n' + text + '\n</script>'


def style(*paths):
    return '<style>\n' + '\n'.join(map(read, paths)) + '\n</style>'


def file_size(size):
    return f'{size / 1048576:.1f} MB' if size >= 1048576 else f'{max(1,round(size / 1024))} KB'


def catalog(extras=None):
    records = json.loads(read('catalog.json'))
    if extras and (extras/'local-catalog.json').is_file():
        for item in json.loads(read(extras/'local-catalog.json')):
            if item['id'] in TYPES:
                raise ValueError('附加资料短名不能与内置资料重复')
            records = [item if r['id'] == item['id'] else r for r in records]
            if item['id'] not in {r['id'] for r in records}:
                records.append(item)
    used = {'index.html'}
    ids = set()
    for item in records:
        name = item['filename']
        key = item['id']
        if key in ids or not re.fullmatch(r'[a-z][a-z0-9-]*', key):
            raise ValueError('无效或重复的短名 ' + key)
        if name.casefold() in used or not re.fullmatch(r'[\w \-·]+\.html', name):
            raise ValueError('无效或重复的文件名 ' + name)
        used.add(name.casefold())
        ids.add(key)
    return records


def start(title):
    return ('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            '<title>' + html.escape(title) + '</title></head><body></body></html>')


def common(body, key, prefix, end, styles):
    icon = 'data:image/svg+xml;base64,' + base64.b64encode(read('assets/icon.svg').encode()).decode()
    body = body.replace('</head>', '<link rel="icon" href="' + icon + '">' + styles + '</head>', 1)
    body = body.replace('<body>', '<body data-reader="' + key + '">' + prefix, 1)
    return body.rsplit('</body>', 1)[0] + end + '</body></html>'


def author(key, name):
    stories = json.loads(read('assets/stories.json'))
    options = {'name': name, 'story': stories.get(key,stories['home'])}
    return (style('assets/about.css')+script(read('assets/yz-author.js'))
            +script(read('assets/about.js').replace('/*AUTHOR*/',encode(options))))


def navigation(items, item):
    others = ''.join('<a href="' + quote(x['filename']) + '?library=1">' + html.escape(x['name']) + '</a>'
                     for x in items if x['id'] != item['id'])
    return ('<div class="libnav" id="libnav" hidden><div class="libinner"><a href="index.html">'
            + read('assets/icon.svg') + '全部资料</a><span>' + html.escape(item['name']) +
            '</span><details><summary>更多资料 ﹀</summary><div>' + others +
            '</div></details></div></div>' + script(read('assets/nav.js')))


def load_data(extras):
    guide = json.loads(read(DOC / 'catalog.json'))
    bundle = json.loads(read((extras or DATA) / 'gallery.json'))
    for g, thumb in zip(guide['groups'], bundle.pop('thumbs'), strict=True):
        g['thumb'] = thumb
    guide.update(bundle)
    for i, row in enumerate(guide['rows']):
        terms = []
        for index, *more in guide['views'][i]:
            terms.append(guide['shots'][index]['name'])
            if len(more) > 1:
                terms.append(more[1])
        row['terms'] = ' '.join(dict.fromkeys(terms))
    if extras:
        raw = read(extras / 'demand.js').strip()
        if not raw.startswith('window.inquiries='):
            raise ValueError('缺少问询数据')
        questions = json.loads(raw.partition('=')[2].rstrip(';'))
    else:
        questions = json.loads(read('data/questions.json'))
    return guide, questions


def help_panel():
    handbook = json.loads(read(DATA/'material-center.json'))
    links = {key:f'<a target="_blank" rel="noopener noreferrer" href="{html.escape(url)}">{name} · {date} ↗</a>'
             for key,name,date,url in handbook['sources']}
    rows = ''.join(f'<div class="help-row"><b>{html.escape(title)}</b><p>{html.escape(body)}</p>{links[key]}</div>'
                   for key, title, body in handbook['steps'])
    return ('<details class="material-help"><summary>千牛素材中心　·　找入口、筛缺图商品、查审核与测图</summary>'
            + rows + '<div class="help-foot">按各版手册整理，具体入口和额度请以当前账号显示为准。</div></details>')


def write_guide(path, nav, data, extras, images):
    css = style(DOC/'lookup.css', DOC/'双列.css', DOC/'联系作者.css', 'assets/reader.css',
                DOC/'desktop.css', 'assets/nav.css', 'assets/material.css')
    template = common(read(DOC/'base.html'), 'soutui', nav, '', css)
    checker = next(x for x in catalog() if x['id'] == 'check')
    check_data = {'url': quote(checker['filename']) + '?library=1'}
    if not data.get('web'):
        # A single downloaded guide may have no sibling HTML files.
        check_data['html'] = render_page(checker, '', [])
    galaxy = json.loads(read('data/galaxy.json'))
    for item in galaxy:
        original = MEDIA / 'galaxy' / item['file']
        raw = original.read_bytes()
        if hashlib.sha256(raw).hexdigest() != item['sha256']:
            raise ValueError('银河素材规范原图校验失败 ' + item['file'])
        item['url'] = ('media/galaxy/' + original.name if data.get('web') else
                       'data:image/png;base64,' + base64.b64encode(raw).decode())
    data = dict(data, checker=check_data, galaxy=galaxy)
    app = read(DOC/'app.js').replace('/*DIRECTORY*/', read(DOC/'directory.js')).replace('/*DATA*/', encode(data))
    app = app.replace('/*HELP*/', help_panel())
    header, tail = template.rsplit('</body>', 1)
    with path.open('wb') as doc:
        doc.write(header.encode())
        keys = list(dict.fromkeys(s['h'] for s in data['shots']))
        if len(keys) != data['total']:
            raise ValueError('去重后的图数不一致')
        if data.get('web'):
            doc.write((script(app) + '</body>' + tail).encode())
            return
        # IDs refer to original source files. Offline renditions have separate hashes.
        checksums = json.loads(read((extras or DATA)/'files.json'))
        # Parse the first screen and its directory before the bulk of the image payload.
        early = {g.get('thumb') for g in data['groups']}
        early.update(data['shots'][i]['h'] for i,*_ in data['views'][16][:12])
        early.intersection_update(keys)
        keys.sort(key=lambda h:h not in early)
        for position,h in enumerate(keys+[None]):
            if position==len(early):
                doc.write(script(app).encode())
                if extras:
                    doc.write(script(read(extras/'author.js')).encode())
            if h is None:
                break
            if not re.fullmatch(r'[a-f0-9]{20}', h):
                raise ValueError('无效图号')
            raw = (images / (h + '.webp')).read_bytes()
            if raw[8:12] != b'WEBP' or hashlib.sha256(raw).hexdigest() != checksums[h]:
                raise ValueError('图片校验失败 ' + h)
            doc.write(('<script type="application/octet-stream" id="p-' + h + '">').encode())
            doc.write(base64.b64encode(raw))
            doc.write(b'</script>\n')
        doc.write(('</body>' + tail).encode())


def render_handbook(item, nav):
    folder = ROOT/'pages'/'handbook'
    css = style('assets/reader.css', 'assets/nav.css', folder/'reader.css', folder/'book.css')
    related = {x['id']:[x['name'],quote(x['filename'])+'?library=1'] for x in catalog()
               if x['id'] in ('doubao','soutui','type','check')}
    shell = read(folder/'shell.html').replace('<!--CHAPTERS-->',read(folder/'chapters.html'))
    ui = '\n'.join(read(folder/f) for f in ('reader.js','book.js','tools.js'))
    ui = ui.replace('/*RELATIONS*/{}',encode(related))
    return common(start(item['name']+' · 从执行者到操盘手'), 'handbook', nav, shell+script(ui), css)


def render_page(item, nav, questions, web=False):
    key = item['id']
    if key == 'handbook':
        return render_handbook(item, nav)
    fragment = read('pages/' + key + '.html')
    if key not in TYPES:
        # Full standalone contributions preserve their own styles and scripts.
        if '<html' not in fragment.lower() or '</body>' not in fragment.lower():
            raise ValueError('请提供完整的离线 HTML 文件')
        if key == 'guesslike':
            fragment = fragment.replace('</head>',style('assets/material.css')+'</head>',1).replace('<!--HELP-->',help_panel())
            parts = []
            if not web:
                for name, (mime,sha) in json.loads(read(DATA/'guesslike.json')).items():
                    raw = (MEDIA/'guesslike'/name).read_bytes()
                    if hashlib.sha256(raw).hexdigest() != sha:
                        raise ValueError('语雀配图校验失败 ' + name)
                    parts.append(f'<script type="text/plain" id="{name}">data:image/{mime};base64,'
                                 + base64.b64encode(raw).decode() + '</script>')
            fragment = fragment.replace('<!--EMBED-->', ''.join(parts))
        return fragment.replace('<!--LIBRARY_NAV-->', nav, 1)
    if key == 'type':
        images = json.loads(read(DATA/'search-images.json'))
        if len(images) != 11:
            raise ValueError('千牛图片数量不符')
        for i, meta in enumerate(images, 1):
            src = 'media/search/' + meta['file']
            raw = (MEDIA/'search'/meta['file']).read_bytes()
            if hashlib.sha256(raw).hexdigest() != meta['sha256']:
                raise ValueError('千牛原图校验失败 ' + src)
            if not web:
                src = 'data:' + meta['mime'] + ';base64,' + base64.b64encode(raw).decode()
            marker = f'CASE-{i}"'
            if fragment.count(marker) != 1:
                raise ValueError(marker)
            fragment = fragment.replace(marker, f'{src}" width="{meta["width"]}" height="{meta["height"]}"')
    if key == 'doubao':
        fragment = fragment.replace('/*INQUIRIES*/', 'window.inquiries=' + encode(questions) + ';')
        fragment = fragment.replace('淘宝搜推精选图速查.html?library=1', quote(guide_name())+'?library=1')
    css = style('assets/base.css','assets/reader.css','assets/nav.css')
    if key == 'type':
        css += style('assets/search.css')
    return common(start(item['name'] + ' · 运营之旅'), key, nav, fragment, css)


def guide_name():
    return next(it['filename'] for it in catalog() if it['id']=='soutui')


def cover(records, archive_info, guide, questions, extras, web=False):
    offline = archive_info is None
    page = read('assets/index.html')
    if offline:
        button = '<span class="reader-tag">离线合集 · '+str(len(records))+' 份资料</span>'
    else:
        button = '<a class="get-all" href="'+quote(ARCHIVE)+'" download="'+ARCHIVE+'">↓　下载全部 <small>ZIP · '+archive_info+'</small></a>'
    if web and not offline:
        button = button.replace(quote(ARCHIVE), RELEASE+'ecom-ops-library.zip')
    extra = ''
    if extras:
        contact = '<span id="homeContact"></span>'
        extra = script(read(extras/'home.js'))
    else:
        extra = author('home', NAME)
        contact = '<a class="profile" href="https://github.com/dstmg" target="_blank" rel="noopener">电商腿毛哥 ↗</a>'
    note = '已解压的资料可直接打开。也可以把任意一份 HTML 单独保存。' if offline else '单页 ZIP 解压后双击 HTML。下载合集后，先解压，再打开 index.html。'
    page = page.replace('<!--PRIMARY-->', button).replace('<!--HELP-->',note)
    page = page.replace('<!--CONTACT-->',contact).replace('<!--ICON-->',read('assets/icon.svg'))
    page = page.replace('<!--NOTICE-->','本地完整版 · 含外部示例图和历史问询，仅供审阅。' if extras else '文档案例按原出处分组，实际发布以当前千牛页面为准。')
    data = {'web':web,'unpacked':offline,'items':records,
            'names':[q[3] for q in questions],
            'search':[r['title']+' '+r['tags'] for r in guide['rows']]}
    js = read('assets/index.js').replace('/*INDEX*/',encode(data))
    return common(page,'home','',script(js)+extra,style('assets/base.css','assets/reader.css','assets/nav.css','assets/index.css'))


def ranking(nav, web=False):
    page = read('pages/ranking.html')
    if web:
        page = page.replace('img-src data:', "img-src 'self' data:", 1)
    else:
        def embed(match):
            raw = (ROOT / 'docs' / match[0]).read_bytes()
            return 'data:image/webp;base64,' + base64.b64encode(raw).decode()
        page = re.sub(r'media/ranking/[0-9a-f]{20}\.webp', embed, page)
    # Allow precisely the extra inline scripts used for library navigation.
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(js.encode()).digest()).decode() + "'"
              for js in re.findall(r'<script>(.*?)</script>', nav, re.S)]
    page = page.replace('script-src ', 'script-src ' + ' '.join(hashes) + ' ', 1)
    return page.replace('<body>', '<body>' + style('assets/nav.css') + nav, 1)


def build(out, extras=None, images=None, web=False):
    out = out.resolve()
    if out in (ROOT, ROOT/"docs") or (web and extras) or (extras and (out.is_relative_to(ROOT) or not images)):
        raise ValueError('离线版请输出到独立目录，附加资料限仓库外使用且需指定图库')
    out.mkdir(parents=True, exist_ok=True)
    entries = catalog(extras)
    local_ids = {item['id'] for item in json.loads(read(extras/'local-catalog.json'))} if extras and (extras/'local-catalog.json').is_file() else set()
    images = images or MEDIA/'soutui'
    site = ROOT / 'docs'
    if web:
        (site/'单页下载').mkdir(parents=True,exist_ok=True)
    guide, questions = load_data(extras)
    for item in entries:
        file = out / item['filename']
        nav = navigation(entries, item)
        if not extras:
            nav += author(item['id'],item['name'])
        if item['id'] in local_ids:
            # Local-only documents live outside this repository and can opt into navigation.
            source = read(extras / 'pages' / (item['id'] + '.html'))
            if '<html' not in source.lower() or '</body>' not in source.lower():
                raise ValueError('请提供完整 HTML')
            file.write_bytes(source.replace('<!--LIBRARY_NAV-->',nav,1).encode())
        elif item['id'] == 'ranking':
            file.write_bytes(ranking(nav).encode())
        elif item['id'] == 'soutui':
            item['detail'] += ' · '+f"{guide['total']:,} 张文档图"
            write_guide(file,nav,guide,extras,images)
        else:
            if item['id'] == 'doubao':
                item['detail'] = f'{len(questions):,} 个类目 · 2026.11.03'
            file.write_bytes(render_page(item,nav,questions).encode())
        item['size'] = file_size(file.stat().st_size)
        single = out/'单页下载'/(file.stem+'.zip')
        single.parent.mkdir(exist_ok=True)
        with ZipFile(single,'w',ZIP_DEFLATED,compresslevel=3) as packet:
            packet.write(file,file.name)
        item['packedSize'] = file_size(single.stat().st_size)
        if web:
            dest = site/file.name
            key = item['id']
            if key == 'soutui':
                write_guide(dest, nav, dict(guide,web=True), None, images)
            elif key == 'ranking':
                dest.write_bytes(ranking(nav, True).encode())
            elif key in ('guesslike','type'):
                dest.write_bytes(render_page(item,nav,questions,web=True).encode())
            else:
                dest.write_bytes(file.read_bytes())
            if key in ('soutui','guesslike','ranking'):
                item['download'] = RELEASE + key + '.zip'
            else:
                (site/'单页下载'/single.name).write_bytes(single.read_bytes())
        print(item['filename'],item['size'],flush=True)
    web_entries = [it.copy() for it in entries]
    for it in entries:
        it.pop('download', None)
    with ZipFile(out / ARCHIVE,'w',ZIP_DEFLATED,compresslevel=3) as archive:
        archive.writestr('index.html',cover(entries,None,guide,questions,extras))
        for x in entries:
            archive.write(out / x['filename'], x['filename'])
        for name in ['LICENSE','NOTICE.md','data/LICENSE','data/DATA_NOTICE.md']:
            archive.writestr('说明/'+name,read(name))
    with ZipFile(out/ARCHIVE) as archive:
        if archive.testzip():
            raise ValueError('ZIP 校验失败')
    size = file_size((out/ARCHIVE).stat().st_size)
    (out/'index.html').write_bytes(cover(entries,size,guide,questions,extras).encode())
    if web:
        (site/'index.html').write_bytes(cover(web_entries,size,guide,questions,None,True).encode())
    for item in [*entries, dict(id='galaxy', name='基础素材规范', filename=guide_name())]:
        if item['id'] not in ('soutui','guesslike','galaxy','type','ranking'):
            continue
        url = '../' + quote(item['filename']) + '?library=1'
        if item['id'] == 'galaxy':
            url += '#galaxy'
        title = html.escape(item['name'])
        page = ('<!doctype html><html lang="zh-CN"><meta charset="utf-8">'
                '<meta name="viewport" content="width=device-width,initial-scale=1">'
                f'<meta http-equiv="refresh" content="0;url={url}">'
                f'<title>{title}</title><a href="{url}">打开{title}</a></html>\n')
        for folder in ([out,site] if web else [out]):
            shortcut = folder/item['id']
            shortcut.mkdir(exist_ok=True)
            (shortcut/'index.html').write_bytes(page.encode())
    print('合集',size,out)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--extras',type=Path)
    parser.add_argument('--images',type=Path)
    parser.add_argument('--out',type=Path,default=ROOT/'dist')
    parser.add_argument('--web',action='store_true',help='同时生成使用按需加载图片的在线页面')
    args=parser.parse_args()
    build(args.out,args.extras,args.images,args.web)
