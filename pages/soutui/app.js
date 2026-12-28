(()=>{
'use strict';
const {sources,groups,rows,shots,views,docs,extra,total,web,checker,galaxy}=/*DATA*/;
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const root=$('#lookup');
const paths={photo:'M3 5h4l2-2h6l2 2h4v15H3z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M18.5 8h.01',go:'M6 18 18 6M7 6h11v11',chev:'m9 6 6 6-6 6',search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5l5 5',copy:'M9 9h11v12H9z M15 6V3H4v12h2',tick:'m5 12 4 4L19 6',x:'m6 6 12 12m0-12L6 18',book:'M12 6c-3-2-6-2-9-2v15c3 0 6 0 9 2 3-2 6-2 9-2V4c-3 0-6 0-9 2v15',menu:'M4 6h16M4 12h16M4 18h16',print:'M7 7V3h10v4M7 17H3V8h18v9h-4m-10-4h10v8H7z'};
const ico=(id,n=18)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
const norm=x=>x.toLowerCase().replace(/[\s\/，、，·-]/g,'');
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const src=(k,label)=>`<a href="${sources[k].url}" target="_blank" rel="noopener noreferrer">${label||sources[k].title}${ico('go',15)}</a>`;
const def=rows[16];
let current=def,opened=new Set([def.group]),matches=[],selectedTab='find',timer;
const checks=new Map(),tabs={find:'查类目',galaxy:'基础素材规范',basic:'通用标准',plus:'多品与视频',publish:'发布与复盘',docs:'官方文档'};
const groupItems=g=>rows.filter(x=>x.group===g.index);
const renderLinks=keys=>keys.map(k=>src(k)).join('');
root.innerHTML=`<header class="reader-top"><div class="reader-heading"><div><div class="reader-kicker">IMAGE GUIDE / TAOBAO</div><h1>淘宝搜推 · 精选图速查</h1><p>${total?'按类目对照官方案例，查选图要求和作图建议。':'按类目查选图要求、作图建议和发布规则。'}</p></div><span class="reader-tag">整理于 2026.12.28</span></div><div class="tabbar"><nav class="reader-tabs" aria-label="搜推指南">${Object.entries(tabs).map(([k,t])=>`<button data-tab="${k}">${t}</button>`).join('')}</nav></div></header><div id="shell"><div class="lookup-bar"><div class="selector"><div class="inputbox">${ico('search',19)}<input autocomplete="off" id="search" type="text" aria-label="搜索商品、类目或要求" placeholder="搜商品或要求，如面粉、平铺"><button id="clear" hidden aria-label="清空搜索">${ico('x',17)}</button><button id="choose" aria-expanded="false" aria-controls="sidebar">全部类目 ${ico('chev',15)}</button></div>
 <button id="picked" aria-controls="sidebar" aria-expanded="false"></button></div><span class="reader-note">${total?'13 个行业 · 45 项查询 · '+total.toLocaleString('zh-CN')+' 张文档配图':'45 项查询 · 文字版'}</span><aside id="sidebar" aria-label="类目选择"><div class="sidehead"><div class="spread"><strong>行业类目 <small style="color:#667489;font-weight:400">· 45 项</small></strong><button id="collapse">全部展开</button><button id="closeSide" aria-label="关闭类目目录">${ico('x')}</button></div>
 <div class="common"><span>试试</span>${['面粉','女装','猫粮','平铺'].map(t=>`<button data-word="${t}">${t}</button>`).join('')}</div></div>
 <div id="tree"></div></aside></div>
 <div class="workspace"><div id="detail"></div></div>
 <div id="info" hidden></div><button id="goUp" data-scroll="top" hidden aria-label="回到顶部">↑ 顶部</button>
 <div class="credit">电商腿毛哥整理于 2026.12.28 · ${total?'案例图来自阿里巴巴搜推公开文档，供选图学习。':'文字版不含案例图片，文档原文需联网查看。'}实际评级以千牛为准。${src('通用','阿里巴巴原文')}</div>
 </div><div role="status" id="toast" hidden></div>`;
const basic=all('.am-doc-body > .am-panel:not(#panel-A)');
basic.forEach((el,i)=>{el.classList.add('manual');el.querySelector('.am-panel-id').textContent='0'+(i+1);el.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})});
const input=$('#search'),tree=$('#tree'),detail=$('#detail'),info=$('#info');
function children(list){
 return list.map(x=>`<button data-id="${x.id}" class="child${x===current?' selected':''}" ${x===current?'aria-current="true"':''}>${x.title}</button>`).join('');
}
function showTree(){
 const q=norm(input.value),words=input.value.trim().split(/\s+/).map(norm).filter(Boolean);
 $('#clear').hidden=!q;$('#collapse').textContent=q?'返回目录':opened.size===groups.length?'全部收起':'全部展开';
 if(q){
  const rank=x=>{
   const names=[x.title,x.tags,groups[x.group].name].map(norm);
   const body=norm([x.tip,x.terms,...x.yes,...x.no,x.example].join(' '));
   const ranks=words.map(w=>names[0]===w?10:names[0].includes(w)?8:names[1].includes(w)?6:names[2].includes(w)?5:body.includes(w)?1:0);
   return ranks.every(Boolean)?ranks.reduce((a,b)=>a+b):0;
  };
  matches=rows.filter(rank).sort((a,b)=>rank(b)-rank(a));
  const routes=[['galaxy','基础素材规范','银河素材中心 上传规范 白底图 透明图 场景图 场景长图'],['basic','通用标准',basic.map(s=>s.textContent).join('')+' 白底图 促销 打标 价格 优惠券 牛皮癣 过曝 赠品 权益 标价'],['plus','多品与视频','视频 多品 组品 挂品 封面 多件 口播 挂链 同款换色'],['publish','发布与复盘','千牛 种草素材 素材中心 催审 申诉 导入失败 待优化 素材测试 更多筛选 素材补充 猜你喜欢 上传 规格 数量 尺寸 比例 7日 30日 生意参谋 素材管理 编辑 重复 诊断 上限 流量 转化 发布要求 复盘'],['docs','官方文档',Object.values(sources).map(s=>s.title).join(' ')]].filter(([,t,v])=>words.every(w=>norm(t+v).includes(w)));
  const extra=routes.map(([id,t])=>`<button data-tab="${id}" class="match"><small>相关资料</small><strong>${t} →</strong></button>`).join('');
  tree.innerHTML=`<div class="results" aria-live="polite">${matches.length} 个类目${matches.length?' · 回车查看首项':''}</div>`+(matches.length?
  matches.map(x=>`<button data-id="${x.id}" class="match${current===x?' selected':''}"><small>${groups[x.group].name}</small><strong>${x.title}</strong></button>`).join('')+extra:
  (extra?extra:`<div class="empty">没找到「${esc(input.value.slice(0,36))}」<br>换个短词，或按行业找。<button id="backTree">查看全部类目</button><button data-tab="basic">看看通用标准</button></div>`));
 }else{
  tree.innerHTML=groups.map(g=>{
   const list=groupItems(g),expanded=opened.has(g.index);
   return `${g.index===13?'<div class="additional">通用页补充</div>':''}<button class="group ${current.group===g.index?'activeGroup':''}" data-group="${g.index}" aria-expanded="${expanded}">${!g.thumb?`<span class="extraIcon">${ico('book')}</span>`:`<img class="tile" alt="" src="${photo(g.thumb)}">`}<span>${g.name}</span><small>${list.length}</small>${ico('chev',15)}</button>`+(expanded?`<div class="branch">${children(list)}</div>`:'');
  }).join('');
 }
}
const cache=new Map()
function photo(h){
 if(web)return 'media/soutui/'+h+'.webp'
 if(!cache.has(h)){
  const s=document.getElementById('p-'+h)
  if(!s)throw new Error('没有找到内嵌图片 '+h)
  const str=atob(s.textContent),a=new Uint8Array(str.length)
  for(let i=0;i<str.length;i++)a[i]=str.charCodeAt(i)
  cache.set(h,URL.createObjectURL(new Blob([a],{type:'image/webp'})))
 }
 return cache.get(h)
}
const viewer=document.createElement('dialog')
viewer.className='viewer';viewer.setAttribute('aria-label','查看官方案例大图')
root.append(viewer)
function loadImage(img){
 const h=img.dataset.h
 if(!h||!img.isConnected)return
 if(!web&&!document.getElementById('p-'+h)&&document.readyState==='loading'){
  img.setAttribute('aria-busy','true')
  document.addEventListener('DOMContentLoaded',()=>loadImage(img),{once:true})
  return
 }
 img.src=photo(h)
 img.removeAttribute('aria-busy')
 img.removeAttribute('data-h')
}
const lazy='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting&&target.dataset.h){
  lazy.unobserve(target);loadImage(target)
 }
},{rootMargin:'600px 0px'}):null
function observeImages(el){
 for(const img of el.querySelectorAll('img[data-h]')){
  if(lazy)lazy.observe(img);else loadImage(img)
 }
}
function fig(tuple,index,small=false){
 const [i,note,alias]=tuple,{name,tag,side,kind,h,source,note:original}=shots[i]
 const title=alias||name
 const cap=note||original||''
 const role=side===1?'精选图':side===0?'非精选图':'说明图'
 const what=kind==='图文'?tag:kind==='多品'?kind+' · '+tag:kind
 return `<figure class="shot" data-record="${i}"><button class="openimg" data-zoom="${i}" aria-label="放大${role} · ${esc(title)}"><img alt="${esc(title)}，${esc(what)}" data-h="${h}" decoding="async"><span class="lens" aria-hidden="true">${ico('search',16)}</span></button>
 <figcaption><div class="shotline"><b>${esc(title)}</b><span>${index+1}</span></div>
 ${cap?`<div class="words">${esc(cap)}</div>`:''}
 <div class="sub">${esc(what)} · ${source}${kind==='视频封面'&&side!==2?' · '+role:''}</div></figcaption></figure>`
}
function tiles(list,title){
 return list.length?`<section class="refbox morepics"><h3>${title}</h3><div class="tilegrid">${list.map((x,i)=>fig(x,i,true)).join('')}</div></section>`:''
}
function infoTiles(id,label){
 info.insertAdjacentHTML('beforeend',tiles(views[id],label));observeImages(info)
}
const columns=[1,0]
function drawGallery(){
 const list=views[current.id],target=$('#gallery')
 const cases=list.filter(([i])=>shots[i].side!==2)
 const kinds=[...new Set(cases.map(([i])=>shots[i].kind))]
 const topics=[...new Set(cases.map(([i])=>shots[i].name))]
 const labelFor=([i,n,alias])=>alias||shots[i].name
 for(const v of cases)if(v[2]&&!topics.includes(v[2]))topics.push(v[2])
 const matchTopic=(tuple,t)=>labelFor(tuple)===t||shots[tuple[0]].name===t
 const extra=list.filter(([i])=>shots[i].side===2)
 const jump=`<div class="gctrl"><button data-scroll=".compare">选图要点 ↓</button><button data-scroll=".brief">作图建议 ↓</button></div>`
 target.innerHTML=`<div class="gline"><div><strong>官方案例</strong><span>同一行可能是不同商品</span></div>${jump}</div>
 <div class="filters">${['全部',...kinds].filter((k,i)=>!i||kinds.length>1).map((k,i)=>`<button data-kind="${i?k:''}" aria-pressed="${!i}">${i?k:'全部'} <small>${i?cases.filter(([j])=>shots[j].kind===k).length:cases.length}</small></button>`).join('')}
 ${topics.length>1?`<select id="topic" aria-label="按细分商品或拍法查看"><option value="">商品或拍法</option>${topics.map((t,i)=>`<option value="${i}">${esc(t)}（${cases.filter(tuple=>matchTopic(tuple,t)).length}）</option>`).join('')}</select>`:''}</div>
 <div class="guide-pair" aria-label="类目对照提示"><div><b>建议</b>${esc(current.yes[0])}</div><div><b>避开</b>${esc(current.no[0])}</div></div>
 ${current.id===16?`<div class="grain"><button data-grain aria-pressed="false">只看 12 月粮油速食图例</button><details><summary>做菜步骤、手持展示怎么拍</summary><p>做菜步骤可以从灶台旁拍，调味时让商品入镜，字幕标清用量。手持展示食材的示例建议从不同角度展示，背景干净，花字占比低于 20%，时长至少 8 秒。后两项只针对这类示例。</p><p>试吃、口播和做菜过程都有正例。反例包括场景拼接杂乱、过度营销和画面模糊带黑边。视频请联网查看${src('粮油速食12月','官方 12 月原文')}。</p></details></div>`:''}
 <div class="laneArea"></div>${tiles(extra,'官方整图 · 补充说明')}`
 const area=target.querySelector('.laneArea')
 let grain=false
 let type=''
 const topic=$('#topic')
 const filter=()=>{
  lazy?.disconnect()
  const choice=topic?.value
  const group=choice?topics[+choice]:''
  const toggle=target.querySelector('[data-grain]')
  if(toggle)toggle.setAttribute('aria-pressed',String(grain))
  const shown=cases.filter(tuple=>(!grain||shots[tuple[0]].source==='粮油速食12月')&&(!type||shots[tuple[0]].kind===type)&&(!group||matchTopic(tuple,group)))
  const sets=columns.map(side=>shown.filter(([i])=>shots[i].side===side))
  const fallback=sets.map(a=>group&&!a.length)
  fallback.forEach((v,k)=>{if(v)sets[k]=cases.filter(([i])=>shots[i].side===columns[k]&&shots[i].kind==='图文')})
  const head=sets.map((a,k)=>`<div class="lanehead ${k?'negative':'positive'}">${ico(k?'x':'tick',19)}<strong>${k?'非精选图':'精选图'}</strong><span>${a.length} 张</span></div>`).join('')
  const lanes=sets.map((a,k)=>`<div class="lane">${fallback[k] ? `<div class="contextTitle">此项没有单列${k?"反例":"正例"}，下方为本类目图文参考</div>`:""}${a.map((t,j)=>fig(t,j)).join('')}<div class="laneend">
  ${a.length?`本栏 ${a.length} 张已看完`:'此筛选下暂无'+(k?'非精选图':'精选图')}
  ${a.length<sets[1-k].length?`<p>${k?'左':'右'}栏还有案例，继续往下看。</p><div class="contextCard"><b>${k?'常见反例':'选图要点'}</b>${(k?current.no:current.yes).map(v=>`<p>${v}</p>`).join('')}</div>`:''}
  ${type||group?'<button data-reset-view>查看全部案例</button>':''}
  <button data-scroll=".hero">回到顶部 ↑</button>
  <button data-scroll=".compare">看选图要点 ↓</button></div></div>`).join('')
  area.innerHTML=`<div class="laneheads">${head}</div><div class="lanes">${lanes}</div>`
  target.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',!grain&&b.dataset.kind===type&&!group?'true':'false'))
  observeImages(target)
 }
 if(topic)topic.onchange=()=>{grain=false;type='';filter()}
 target.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if('grain' in b.dataset){grain=!grain;type='';if(topic)topic.value='';filter();return}
  if('kind' in b.dataset||'resetView' in b.dataset){
   grain=false
   type=b.dataset.kind||'';if(topic)topic.value='';filter()
   if('resetView' in b.dataset)window.scrollTo(0,0)
  }
 }
 filter()
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {zoom,scroll}=b.dataset
 if(scroll){
  if(scroll==='top'||scroll==='.hero')window.scrollTo(0,0)
  else $(scroll)?.scrollIntoView({block:'start'})
 }
 if(zoom!=null){
  const {h,name,side,source,tag,kind}=shots[+zoom]
  const f=b.closest('figure')
  const title=f.querySelector('b').textContent,desc=f.querySelector('.words')?.textContent
  const label=(side===2?'':side?'精选图':'非精选图')
  viewer.innerHTML=`<div class="lighthead"><strong>${[label,kind,esc(title)].filter(Boolean).join(' · ')}</strong><button data-close aria-label="关闭大图">${ico('x',22)}</button></div>
  <div class="fullimg"><img data-h="${h}" alt="${esc(title)}"></div>
  <div class="lightfoot"><span>${esc(desc||tag)}</span>${src(source,source+' · 原文')}</div>`
  loadImage(viewer.querySelector('.fullimg img'))
  viewer.showModal()
 }
 if('close' in b.dataset)viewer.close()
})
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
viewer.onclose=()=>{viewer.innerHTML=''}
function publishing(){
 const blocks=[
 ['01','搜推素材从哪里发','千牛工作台 → 商品 → 素材中心 → 商品素材管理 → 搜推素材。先找在架商品，发布后在素材管理列表里查看「精选」标识。'],
 ['02','单品能传多少条','超级新品最多 10 条，搜推高价值商品和新品橱窗商品最多 9 条，其余最多 3 条。每条发布后只能编辑 1 次。具体额度看当前商品的发布器。'],
 ['03','图片怎么交','单品和多品的图文均为 3 至 9 张，整组统一用 1∶1 或 3∶4。分辨率至少 720 × 720，单张 200 KB 至 20 MB。单品标题建议 8 至 12 字，最长 20 字。多品关联 2 至 6 件商品，标题建议 5 至 20 字。'],
 ['04','视频怎么交','封面用 3∶4。视频支持 9∶16、16∶9 和 3∶4，至少 720P，时长至少 5 秒。封面和视频内容分别核对，详细拍法见「多品与视频」。'],
 ['05','提示重复或没有状态','提示重复时，查一下本店之前发过的光合内容、商品主图和商品视频。相似度太高就换拍摄角度或展示场景。没有状态时，先检查商品和素材是否同时满足猜你喜欢优选标准。'],
 ['06','单条素材怎么看','在搜推素材里按商品或素材筛选，查看单日、7 日、30 日的曝光、浏览、点击率和转化。图文和视频分开看，推荐和搜索也分开看。智能诊断会把昨日表现和近 7 日均值等数据放到一起。'],
 ['07','同一商品的图怎么比','生意参谋 → 流量 → 推荐分析 → 商品素材。找到同一款商品，比较千牛基础素材、搜推素材、光合等不同来源的表现。先对齐日期和场域，再看哪张图带来浏览和成交。']
 ]
 info.innerHTML=`<div class="sectiontitle"><h2>发布与复盘</h2><p>按 2026 年版搜推指南整理，千牛操作另列白皮书日期。活动规则和可用功能以你的千牛页面为准。</p></div>
 /*HELP*/<section class="refbox steps">${blocks.map(([i,t,v])=>`<div><span>${i}</span><section><h3>${t}</h3><p>${v}</p></section></div>`).join('')}<div class="links">${src('发布','核对发布指南')}</div></section>`
 infoTiles(48,'官方示意图 · 上传规范与展示场景')
}
function videoTips(){
 const tips=[['服装与童装','穿上走几步，交代正面、侧面和衣摆。室内棚拍要把面料、版型拍清。'],['箱包与珠宝','包可以先拍上身比例，再打开给人看容量。首饰用佩戴镜头交代大小，再靠近拍质感。'],['家居、家装与家电','用一个生活场景交代摆放位置。小家电可以从开箱拍到第一次使用。'],['食品生鲜','手持或开袋展示实物，再拍做法和成品。教程里保留能认出所售商品的镜头。'],['3C 数码','对着具体使用场景讲功能。展示外观时把接口、按键、机身拍完整。'],['美妆个护与家清','上脸、上手或现场演示，把使用步骤和能看到的实际效果拍清楚。'],['运动户外','鞋服看运动中的上身效果，装备可以拍实际测试和使用方式。'],['鲜花园艺与潮玩','绿植近景看株形和细节。潮玩从开箱到多角度展示，说明尺寸和玩法。']]
 info.insertAdjacentHTML('beforeend',`<section class="refbox"><h3>各行业的视频可以拍什么</h3><div class="ideas">${tips.map(([k,v])=>`<div><b>${k}</b><p>${v}</p></div>`).join('')}</div></section>`)
 infoTiles(47,'官方视频封面示例')
 infoTiles(46,'多品图文 · 官方封面与组图')
}
function originalLinks(x){
 const main=x.refs[0]
 const extra=x.refs.find(k=>['食品案例','运动案例','美妆','家清','母婴','童装','内衣'].includes(k))
 const links=[src(main,main==='通用'?'官方通用标准':'官方行业标准')]
 if(extra)links.push(src(extra,extra==='内衣'?'内衣细则':'官方案例'))
 else if(main!=='通用')links.push(src('通用','通用标准与案例'))
 return '<div class="guideSource">'+links.join('')+'</div>'
}
let checkUrl;
function imageCheckUrl(){
 if(!checkUrl)checkUrl=checker.html ? URL.createObjectURL(new Blob([checker.html],{type:'text/html;charset=utf-8'})) : checker.url;
 return checkUrl
}
function showDetail(){
 const x=current,g=groups[x.group];
 $('#picked').innerHTML=`<span class="crumb"><span>${g.index===13?'通用案例 · ':''}${g.name}</span>${ico('chev',14)}<b>${x.title}</b></span>${ico('chev',14)}`;
 const col=(ok,title,list)=>`<section class="half ${ok?'good':'bad'}"><h3><i>${ico(ok?'tick':'x',16)}</i>${title}</h3><ul>${list.map(t=>`<li>${t}</li>`).join('')}</ul></section>`;
 let todo=checks.get(x.id)||new Set();checks.set(x.id,todo);
 const hints=[...x.checks,'商品与链接一致，文字和规格无误','无价格露出，主体无遮挡'];
 detail.innerHTML=`<div class="sheet"><div class="hero">
 <div class="intro"><h2>${x.tip}</h2>${total?"":originalLinks(x)}</div></div>
 ${x.group===0?`<p class="dress-note">服饰图重点排查劣质 AI 生成效果，比如袖口和手臂错位、面料失真、款式与商品不符。具体看${src('服饰时尚','服饰标准')}。</p>`:''}
 <section id="gallery"  aria-label="官方图例对照"></section>
 <div class="compare">${col(true,'选图要点',x.yes)}${col(false,'常见反例',x.no)}</div>
 <div class="brief"><div class="spread"><h3>作图建议</h3><button id="copy">${ico('copy',16)}复制作图要求</button></div><p>${x.example}</p><div class="hint">整理建议，可发给美工或 AI，按实际商品调整</div></div>
 <div class="review"><div class="spread"><h3>发布前自查 <small id="cnt"></small></h3><button id="reset">重置</button></div><div class="ticks">${hints.map((t,i)=>`<label><input type="checkbox" data-tick="${i}" ${todo.has(i)?'checked':''}>${t}</label>`).join('')}</div><div class="check-entry"><a href="${imageCheckUrl()}" target="_blank" rel="noopener">检查图片规格 ↗</a>　比例、像素、文件大小 · 图片只在本机处理</div></div>
 </div><div class="refbox"><h3>${ico('book')} 对照原文</h3><div class="links">${renderLinks([...new Set([...x.refs,'通用'])])}</div><p>上方为文档要点与作图建议。商品词用于定位行业，未必有同名单独标准。${total?'左右两栏按原文分类，各自去重，含正面参考、推荐拍法和问题示例。图片来自同类目或同行业，可能是不同商品。':'查看精选图与非精选图，请打开对应官方文档。'}临时活动要求请核对原文。</p></div>`;
 if(total)drawGallery();else $('#gallery').hidden=true;updateCount();
}
function updateCount(){$('#cnt').textContent=checks.get(current.id).size+' / '+all('[data-tick]').length}
function tell(t){const toast=$('#toast');toast.textContent=t;toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2600)}
async function copyIt(){
 const x=current;
 const txt=[`${groups[x.group].name} / ${x.title}`,x.tip,'','选图要点',...x.yes.map(t=>'· '+t),'','要避开',...x.no.map(t=>'· '+t),'','作图示例（按实物调整）',x.example,'','类目自查（整理建议）',...x.checks,'','核对原文',...x.refs.map(k=>sources[k].title+' '+sources[k].url)].join('\n');
 try{await navigator.clipboard.writeText(txt)}catch{
 const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();if(!ok){window.prompt('请选中复制作图建议',txt);return}}
 tell('已复制选图要点、作图建议和原文链接');
}

const galaxySource='https://v-blank.sale.taobao.com/yinhe/material/rules.htm';
let galaxyIndex=0;
function galaxyPage(){
 const x=galaxy[galaxyIndex];
 info.innerHTML=`<section class="galaxy">
 <div class="sectiontitle"><h2>银河素材中心 · 基础素材规范</h2><p>这里查单张素材的上传要求。搜推图文的张数和比例请看「发布与复盘」。</p></div>
 <div class="galaxy-picks">${galaxy.map((g,i)=>`<button data-galaxy="${i}" aria-pressed="${i===galaxyIndex}">${g.name}</button>`).join('')}</div>
 <h3>${x.spec}</h3><p>${x.note}</p>
 <div class="galaxy-actions"><button id="galaxyCopy">复制作图要求</button><button id="galaxyZoom" aria-pressed="false">原尺寸查看</button><a href="${galaxySource}" target="_blank" rel="noopener">淘宝原文 ↗</a></div>
 <p class="galaxy-credit">下方为淘宝官方原图，含正反例。图文权利归原权利人。原文可能需要登录。</p>
 <div class="galaxy-image" tabindex="0"><img alt="${x.name}设计规范与官方案例"></div>
 </section>`;
 $('.galaxy-image img').src=x.url;
 $('#galaxyZoom').onclick=e=>{
  const zoom=$('.galaxy-image').classList.toggle('actual');
  e.currentTarget.textContent=zoom?'适应宽度':'原尺寸查看';
  e.currentTarget.setAttribute('aria-pressed',String(zoom));
 };
 $('#galaxyCopy').onclick=async()=>{
  const text=['银河素材中心 · '+x.name,x.spec,x.note,galaxySource].join('\n');
  try{await navigator.clipboard.writeText(text);tell('已复制作图要求与淘宝原文链接')}
  catch{window.prompt('请选中复制作图要求',text)}
 };
}
function infoPage(){
 if(selectedTab==='galaxy'){galaxyPage();return}
 if(selectedTab==='basic'){
 info.innerHTML=`<div class="sectiontitle"><h2>通用标准</h2><p>搜推素材是主图以外补充的图文或视频。找具体例外时，回到「查类目」看对应行业。</p></div>`;info.append(...basic);infoTiles(45,'通用示例与四项标准对照');return;
 }
 if(selectedTab==='publish'){publishing();return}
 if(selectedTab==='plus'){
 info.innerHTML=`<div class="sectiontitle"><h2>多品与视频</h2><p>一组图只挂一款商品，仍然按单品看。视频还要单独核对封面。</p></div>`+
 [['多品','一篇挂多件商品','至少关联两件商品，用一个用途、风格或场景把商品串起来。','封面展示多件时，后面的组图要能找到这些商品。封面只有一件时，每张图也要和对应链接一致。','同款换色、重复挂同一件、图里找不到所挂商品，都是文档列出的反例。','比如做早餐搭配，把面粉和烤模分别拍清楚，每张子图都指向相应商品。'],['视频','封面和视频都要过关','封面按所属行业的图文要求看。视频本身也达到精选要求，整体才有机会评为精选。','尽早让商品出镜，用真实的使用过程、多个角度或实际测试解释商品。','别让剧情盖过商品。检查画面卡顿、字幕截断、口播夸大和重复镜头。','拍咖啡冲泡，封面先让人认出产品。视频里从拆袋拍到注水，再展示萃取过程。']].map(([k,h,a,b,c,d])=>`<section class="refbox"><div class="spread"><h3>${h}</h3>${src(k,'官方原文')}</div><ul>${[a,b,c].map(v=>`<li>${v}</li>`).join('')}</ul><p>举个例子　${d}</p></section>`).join('');videoTips();return;
 }
 if(selectedTab==='docs'){
 info.innerHTML=`<div class="sectiontitle"><h2>官方文档目录</h2><p>来自阿里巴巴「猜你喜欢-商家通用」知识库。核对了 ${docs.length} 页，${total?'按原文件去重收录 '+total.toLocaleString('zh-CN')+' 张图，包括图文案例、封面和补充图。':'此版收录文字要点。'}另列操作、视频和课程入口，点击标题可联网看原文。</p></div>/*HELP*/`+
 [['通用与发布',['通用','发布','多品','视频']],['行业图文标准',groups.slice(0,13).map(g=>g.name)],['专项标准与案例',docs.slice(4).filter(k=>!groups.some(g=>g.name===k))],['发布操作与数据',extra.发布导航],['分行业视频与课程',extra.视频导航],['视频专项规范',extra.视频细则],['分行业精选素材小课堂 · PDF 在线阅读',extra.行业小课堂]].map(([name,list])=>`<section class="refbox"><h3>${name}</h3><div class="docgrid">${renderLinks(list)}</div></section>`).join('');return;
 }
}
/*DIRECTORY*/
function reveal(){
 const sel=tree.querySelector('.selected');
 if(sel&&(sel.offsetTop<tree.scrollTop||sel.offsetTop+sel.offsetHeight>tree.scrollTop+tree.clientHeight))tree.scrollTop=Math.max(0,sel.offsetTop-105);
}
function paint(tab,scroll=true){
 lazy?.disconnect();if(viewer.open)viewer.close();info.replaceChildren();detail.replaceChildren();selectedTab=tab;side(false);
 $('#shell').classList.toggle('browsing',tab==='find');
 $('.workspace').hidden=tab!=='find';info.hidden=tab==='find';if(tab!=='find')infoPage();else{showTree();showDetail();reveal()}
 all('nav [data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
 if(scroll)window.scrollTo(0,0);
 if(tab==='find')requestAnimationFrame(reveal);
}
function route(){
 const val=location.hash.slice(1);
 if(/^galaxy-[0-3]$/.test(val)){galaxyIndex=Number(val.slice(-1));paint('galaxy');return}
 if(val==='galaxy')galaxyIndex=0;
 if(/^item-\d+$/.test(val)&&rows[+val.slice(5)]){
   current=rows[+val.slice(5)];opened.add(current.group);
   if(input.value&&!matches.includes(current))input.value='';
   paint('find')
 }else paint(Object.hasOwn(tabs,val)?val:'find');
}
function go(v){if(location.hash.slice(1)===v)route();else location.hash=v}
function choose(x){if(!desktop.matches)input.value='';go('item-'+x.id)}
function search(v){input.value=v;showTree();tree.scrollTop=0;input.focus();side(true)}
input.oninput=()=>{showTree();tree.scrollTop=0;side(true)};
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&input.value.trim()){e.preventDefault();if(matches.length)choose(matches[0]);else tree.querySelector('button.match')?.click()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!viewer.open&&!document.documentElement.classList.contains('contactOpen')){if(input.value&&(!desktop.matches||document.activeElement===input)){search('');reveal()}else if(directory.classList.contains('opened')){side(false);$('#choose').focus()}}});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.galaxy!==undefined){go('galaxy-'+d.galaxy);return}
 if(d.tab==='galaxy'&&tree.contains(b)){
  const i=galaxy.findIndex(x=>input.value.includes(x.name));input.value='';go('galaxy-'+Math.max(i,0));return
 }
 if(d.tab){if(tree.contains(b))input.value='';go(d.tab==='find'?'item-'+current.id:d.tab);return}
 if(d.word){search(d.word);return}
 if(d.id!==undefined){choose(rows[+d.id]);return}
 if(d.group!==undefined){
 const n=+d.group;
 if(opened.has(n)){opened.delete(n);showTree()}else{opened.add(n);showTree();const el=tree.querySelector(`[data-group="${n}"]`);if(el.offsetTop>tree.scrollTop+tree.clientHeight-140)tree.scrollTop=el.offsetTop-20}
 return}
 switch(b.id){
 case 'choose':case 'picked':browseAll(b.id);break;
 case 'closeSide':side(false);$('#choose').focus();break;
 case 'clear':case 'backTree':search('');break;
 case 'collapse':if(input.value&&(!desktop.matches||document.activeElement===input)){search('');reveal()}else{opened=opened.size===groups.length?new Set():new Set(groups.map(g=>g.index));showTree();tree.scrollTop=0}break;
 case 'copy':copyIt();break;
 case 'reset':checks.get(current.id).clear();all('[data-tick]').forEach(t=>t.checked=false);updateCount();break;
 }
});
root.addEventListener('change',e=>{const v=e.target.dataset.tick;if(v!==undefined){checks.get(current.id)[e.target.checked?'add':'delete'](+v);updateCount()}});

window.addEventListener('scroll',()=>{$('#goUp').hidden=scrollY<650},{passive:true});
window.addEventListener('hashchange',route);
route();
})();