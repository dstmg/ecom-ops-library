'use strict';
const book=$('#book'), sections=all('section',book), chapters=all('article',book)
const unit=id=>document.getElementById('s'+id)
const head=id=>unit(id).firstElementChild.textContent
const rowsOf=id=>all('tbody tr',unit(id)).map(row=>all('td',row).map(td=>td.textContent))
const titles=chapters.map(a=>a.querySelector('h2').textContent)
const pad=i=>String(i).padStart(2,'0')
const toolNames=Array.from({length:8},(_,i)=>head('9.'+(i+1)).slice(4))
const toc=sections.map(el=>({id:el.id.slice(1),el,title:el.firstElementChild.textContent,body:el.textContent}))
const move=(to,label,cls='link')=>'<button class="'+cls+'" data-go="'+to+'">'+esc(label)+'</button>'
const readLink=id=>move('read-'+id,head(id)+' ↗')
const toolLink=i=>move('tool-'+i,toolNames[i-1]+' →')
let mode='read',chapter=0,tool=1,issue=0,active='',markTimer
function loadKey(k){try{return localStorage.getItem('ops-book-v1:'+k)}catch{return null}}
function storeKey(k,v){try{if(v==null)localStorage.removeItem('ops-book-v1:'+k);else localStorage.setItem('ops-book-v1:'+k,v);return true}catch{return false}}
let last=loadKey('place')
if(!toc.some(r=>r.id===last))last=''
function resumeLabel(){
 $('#resume').hidden=!last||last==='00'
 $('#resume').textContent='继续阅读 '+last+' →'
}
resumeLabel()
$('#resume').onclick=()=>go('read-'+last)
let toastTimer
function toast(s){const b=$('#toast');b.textContent=s;b.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>b.hidden=true,2500)}
function chaptersNav(){
 const box=make('div','sideLabel','章节目录')
 box.append(make('small','','共 '+chapters.length+' 章'));dir.replaceChildren(box)
 chapters.forEach((node,i)=>{
  const b=make('button','sideLink'+(i===chapter?' active':''))
  b.dataset.go='read-'+pad(i)
  const t=titles[i].slice(3).split('：')
  b.innerHTML='<b>'+pad(i)+'</b><span>'+esc(t[0])+'</span><small>'+ (i===chapter?'⌄':'›')+'</small>'
  dir.append(b)
  if(i!==chapter)return
  const list=make('div','sublist')
  all('section > h3',node).forEach(h=>{
   const button=make('button','',h.textContent)
   const id=h.parentElement.id.slice(1);button.dataset.go='read-'+id;button.dataset.section=id
   if(id.split('.').length===3)button.classList.add('indent')
   list.append(button)
  })
  if(list.childElementCount)dir.append(list)
 })
}
function linksNav(title,arr,prefix,index){
 dir.innerHTML='<div class="sideLabel">'+title+'<small>'+arr.length+' 项</small></div>'+arr.map((v,i)=>
 '<button data-go="'+prefix+(i+1)+'" class="sideLink '+(index===i?'active':'')+'"><b>'+pad(i+1)+'</b><span>'+esc(v)+'</span></button>').join('')
}
function follow(){
 if(mode!=='read')return
 const list=all('section',chapters[chapter])
 const end=scrollY>2&&Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight
 const el=end?list.at(-1):list.filter(s=>s.getBoundingClientRect().top<112).at(-1)||list[0]
 const id=el.id.slice(1)
 if(id===active)return
 active=id;$('#now').textContent=head(id)
 all('[data-section]',dir).forEach(b=>b.classList.toggle('on',b.dataset.section===id))
 if(!narrow.matches&&!dir.hidden){
  let here=dir.querySelector('.on,.sideLink.active')
  if(id.includes('.'))here=dir.querySelector('.on')
  if(here){
   const p=here.getBoundingClientRect(),box=dir.getBoundingClientRect()
   if(p.bottom>box.bottom||p.top<box.top)dir.scrollTop+=p.top-box.top-62
  }
 }
 clearTimeout(markTimer)
 if(chapter!==0)markTimer=setTimeout(()=>{last=id;storeKey('place',last);resumeLabel()},240)
}
window.addEventListener('scroll',follow,{passive:true})
function reading(id,word){
 if(!toc.some(d=>d.id===id))id='00'
 chapter=Number(id.split('.')[0])
 chapters.forEach((a,i)=>a.hidden=i!==chapter)
 active='';chaptersNav()
 const el=unit(id)
 if(id.includes('.'))jump(el);else window.scrollTo(0,0)
 if(word){
  mark(el,word)
  const target=all('h2,h3,p,li,td,th,pre',el).find(a=>norm(a.textContent).includes(norm(word)))
  if(target&&target.getBoundingClientRect().top>innerHeight*.68)jump(target)
 }
 follow()
}
const aids={'1.5.2':[1],'2.2':[2],'2.4':[5],'3.1':[3],'3.3':[3],'4.2':[4],'4.3':[4],'4.4':[4],'5.5':[5],'6.2':[6],'6.3':[6],'6.4':[4],'6.5':[3],'6.7':[7],'7.5':[1],'8.2':[8]}
const files=/*RELATIONS*/{}
function cousin(key){
 if(!window.inCollection||!files[key])return ''
 const [name,url]=files[key]
 return '<a class="link" href="'+esc(url)+'">'+esc(name)+' ↗</a>'
}
function enhance(){
 const preface=book.firstElementChild
 unit('00').firstElementChild.after(preface)
 preface.classList.add('preface')
 toc[0].body=unit('00').textContent
 for(const block of all('pre',book)){
  const button=make('button','link copyBlock','复制这段文字')
  button.type='button'
  button.onclick=()=>copyText(block.textContent)
  block.after(button)
 }
 const side={'4.3':['soutui','check','type'],'4.4':['doubao'],'1.6.1':['doubao'],'6.4':['soutui']}
 for(const {id,el} of toc){
  const items=id.startsWith('9.')?[Number(id.split('.')[1])]:(aids[id]||[])
  const links=items.map(toolLink).concat((side[id]||[]).map(cousin)).filter(Boolean)
  if(links.length){
   const row=make('div','linkRow')
   row.innerHTML='<span>配套工具</span>'+links.join('')
   if(id.startsWith('9.'))el.firstElementChild.after(row)
   else el.append(row)
  }
 }
 const start=make('div','start')
 start.innerHTML='<h3>按需要开始</h3><div>'+[
  ['01','顺着读','read-01','从运营认知开始'],
  ['02','带着问题查','ask-1','销售额下滑怎么排查'],
  ['03','直接用表格','tool-2','算一笔单品利润']
 ].map(([n,t,to,sub])=>'<button data-go="'+to+'"><b>'+n+'　'+t+'</b><span>'+sub+'　→</span></button>').join('')+'</div>'
 unit('00').append(start)
 chapters.forEach((a,i)=>{
  const bar=make('div','pager')
  bar.innerHTML=(i?move('read-'+pad(i-1),'← '+titles[i-1].split('：')[0]):'')+(i<9?move('read-'+pad(i+1),titles[i+1].split('：')[0]+' →'):move('read-00','返回阅读说明 ↑'))
  a.append(bar)
 })
}
const cases=[
 ['销售额下滑','先看回落发生在什么背景下，再决定要不要调整。','6.2',6],
 ['流量突然变少','先对照变化发生的时间，再查流量来源。','6.5',3],
 ['有访客，没成交','先找出变化最大的环节，再核对页面、人群和信任因素。','6.4',4],
 ['主图点击率低','检查产品主体、核心卖点和使用场景。','4.3',4],
 ['有销量，没利润','用同一统计周期内的数据，拆出实际收入和各项变动成本。','2.2',2],
 ['主推款还要不要加量','检查单品能否承接新增流量，并核对它承担的角色。','5.5',5],
 ['复盘后没有行动','记录下一步动作、负责人、观察指标和截止时间。','6.7',7]
]
function diagnose(i){
 issue=i
 const [title,why,id,t]=cases[i]
 linksNav('常见问题',cases.map(c=>c[0]),'ask-',i)
 $('#now').textContent=title
 const pane=$('#problem')
 pane.innerHTML='<h2>'+esc(title)+'</h2><p class="hint">'+esc(why)+'</p><div id="decision"></div><div id="guideLinks" class="linkRow"><span>相关章节</span>'+readLink(id)+(i===0?readLink('6.3'):'')+'</div>'
 if(i===0){tree($('#decision'));return}
 const ref=unit(id),box=$('#decision')
 if(i===1||i===2||i===6){
  for(const table of all('.scrollbox',ref))box.append(table.cloneNode(true))
 }else if(i===3){
  box.innerHTML='<h3>看第一张主图，试着回答</h3><ol><li>能一眼看出来卖的是什么吗？</li><li>最重要的购买理由能看清吗？</li><li>买家能想象商品在自己生活中的样子吗？</li></ol><p class="hint">这里是手册的经验建议。核对搜推图片要求时，请再查看对应的类目规范。</p>'
 }else{
  const table=unit('9.'+t).querySelector('.scrollbox')
  box.append(table.cloneNode(true))
 }
 const a=make('div','actions')
 a.innerHTML=move('tool-'+t,'打开'+toolNames[t-1]+' →','primary')+(i===3?cousin('soutui')+cousin('check')+cousin('type'):'')+(i===2?cousin('doubao'):'')
 box.append(a)
}
function route(dest,word=''){
 clearHits();closeMenu()
 let [key,val]=dest.split('-')
 mode=key==='tool'?'tools':key==='ask'?'ask':'read'
 all('#modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
 book.hidden=mode!=='read';$('#problem').hidden=mode!=='ask';$('#bench').hidden=mode!=='tools'
 if(mode!=='ask')$('#problem').replaceChildren()
 if(mode!=='tools')work.replaceChildren()
 if(mode==='read')reading(val,word)
 else{
  if(mode==='ask')diagnose(/^[1-7]$/.test(val)?+val-1:0)
  else showTool(/^[1-8]$/.test(val)?+val:1)
  if(scrollY>180)jump($('#right'))
 }
}
function go(dest,word=''){
 if(location.hash!=='#'+dest)history.pushState(null,'','#'+dest)
 route(dest,word)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]')
 if(b)go(b.dataset.go)
})
all('#modes button').forEach(b=>b.onclick=()=>{
 const key=b.dataset.mode
 go(key==='read'?'read-'+(active||'00'):key==='ask'?'ask-'+(issue+1):'tool-'+tool)
})
window.addEventListener('popstate',()=>route(location.hash.slice(1)))
searchWith(term=>{
 const matches=toc.filter(r=>norm(r.body).includes(term))
 const group=r=>norm(r.title).includes(term)?0:1
 const found=matches.sort((a,b)=>group(a)-group(b)).map(r=>({
  t:r.title, desc:titles[+r.id.split('.')[0]].split('：')[0],
  go:s=>go('read-'+r.id,s)
 }))
 const forms=toolNames.flatMap((name,i)=>norm(name).includes(term)?[{t:name,desc:'实战工具',go:()=>go('tool-'+(i+1))}]:[])
 const problems=cases.flatMap(([name],i)=>norm(name).includes(term)?[{t:name,desc:'问题诊断',go:()=>go('ask-'+(i+1))}]:[])
 return [...forms,...problems,...found]
})
