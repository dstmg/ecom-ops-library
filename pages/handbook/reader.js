const $=s=>document.querySelector(s),all=(s,root=document)=>Array.from(root.querySelectorAll(s))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const narrow=matchMedia('(max-width:980px)'), q=$('#q'),hits=$('#hits'),dir=$('#directory')
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/\s+/g,'')
function make(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el}
function openMenu(focus){
 document.body.classList.add('drawer');$('#shade').hidden=false
 if(focus)q.focus();else {const active=dir.querySelector('.on')||dir.querySelector('.active');if(active)active.scrollIntoView({block:'nearest'})}
}
function closeMenu(){document.body.classList.remove('drawer');$('#shade').hidden=true}
$('#jumpMenu').onclick=()=>openMenu(false);$('#mobileFind').onclick=()=>openMenu(true)
$('#shade').onclick=closeMenu;narrow.addEventListener('change',closeMenu)
$('#about').onclick=$('#explain').onclick=()=>$('#note').showModal()
$('#note button').onclick=()=>$('#note').close()
$('#up').onclick=()=>window.scrollTo(0,0)
window.addEventListener('scroll',()=>$('#up').hidden=scrollY<550,{passive:true})
function jump(el){
 closeMenu()
 const top=parseFloat(getComputedStyle(document.body).getPropertyValue('--offset'))
 window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-top)
}
function mark(el,key){
 if(!CSS.highlights)return
 CSS.highlights.delete('query')
 if(!key)return
 const ranges=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 for(let t=w.nextNode();t;t=w.nextNode()){
  const v=t.data.toLowerCase(),k=key.toLowerCase()
  for(let i=v.indexOf(k);i>=0;i=v.indexOf(k,i+k.length)){
   let r=new Range();r.setStart(t,i);r.setEnd(t,i+k.length);ranges.push(r)
  }
 }
 if(ranges.length)CSS.highlights.set('query',new Highlight(...ranges))
}
function clearHits(){q.value='';hits.hidden=true;dir.hidden=false;mark(dir,'')}
function searchWith(getItems){
 const update=()=>{
  const word=q.value.trim(),term=norm(word)
  if(!term){clearHits();return}
  const list=getItems(term)
  hits.innerHTML='<div class="sideLabel">找到 '+list.length+' 项<button>清空</button></div>'
  hits.querySelector('button').onclick=clearHits;hits.hidden=false;dir.hidden=true;hits.scrollTop=0
  if(!list.length)hits.append(make('p','','没有匹配内容，试试其他关键词。'))
  list.forEach(a=>{
   const b=make('button','result',a.t);b.prepend(make('small','',a.desc))
   b.onclick=()=>{closeMenu();a.go(word)}
   hits.append(b)
  })
  mark(hits,word)
 }
 q.oninput=update
 $('#finder').onsubmit=e=>{e.preventDefault();update();hits.querySelector('button.result')?.click()}
}
window.addEventListener('keydown',e=>{
 if($('dialog[open]'))return
 if(e.key==='Escape'){if(!hits.hidden)clearHits();else closeMenu()}
 if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,select,textarea')){e.preventDefault();if(narrow.matches)openMenu(true);q.focus()}
});
