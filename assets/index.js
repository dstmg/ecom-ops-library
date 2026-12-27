(()=>{
const {items,names,search,unpacked}=/*INDEX*/
const $=s=>document.querySelector(s), field=$('#search')
const icons={
 chat:'M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z M8 9h8 M8 13h5',
 page:'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h5',
 image:'M3 4h18v16H3z M4 17l6-6 4 4 3-3 4 4 M16 8h.1',
 check:'M9 3H3v6 M15 3h6v6 M3 15v6h6 M15 21h6v-6 M7 12l3 3 7-7',
 type:'M4 8V5h16v3 M12 5v14 M8 19h8'
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/\s+/g,'')
const local=location.protocol==='file:'
if(local&&!unpacked)document.querySelector('.home footer p').textContent='单页 ZIP 里只有一份 HTML，解压后即可查看。下载全部后请解压并打开 index.html。官方原文需联网。'
const categories=['全部资料',...new Set(items.map(item=>item.category))]
let chosen=0
function show(){
 const term=field.value.trim(),words=term.split(/\s+/).map(norm)
 const query=norm(term).replace(/(高筋|低筋)面?粉/g,'面粉')
 const row=query?search.findIndex(t=>norm(t).includes(query)):-1
 const has=query&&names.some(n=>norm(n).includes(query))
 const results=items.filter(i=>(i.id==='doubao'&&has)||(i.id==='soutui'&&row>=0)||words.every(w=>norm([i.name,i.category,i.description,i.detail,...i.tags].join(' ')).includes(w)))
 const group=index=>results.filter(i=>!index||i.category===categories[index])
 $('#filters').innerHTML=categories.map((label,i)=>`<button data-category="${i}" aria-pressed="${chosen===i}">${esc(label)} <small>${group(i).length}</small></button>`).join('')
 const selected=group(chosen)
 $('#found').textContent='共 '+selected.length+' 份资料　·　HTML 离线版'
 $('#shelf').innerHTML=selected.map(item=>{
  const file=encodeURIComponent(item.filename)
  const route=item.id==='soutui'&&row>=0?'#item-'+row:item.id==='doubao'&&has?'&q='+encodeURIComponent(query):''
  const filename=local?item.filename.slice(0,-5)+'.zip':item.filename
  const downloadURL=(local?'单页下载/':'')+encodeURIComponent(filename)
  const url=file+'?library=1'+route
  return `<article class="listing" data-id="${item.id}">
   <a class="read" href="${url}">
    <span class="doc-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[item.icon]||icons.page}"/></svg></span>
    <div><h2>${esc(item.name)}</h2><p>${esc(item.description)}</p></div>
   </a>
   <span class="meta">${esc(item.detail)}</span>
   <div class="operations"><a class="open" href="${url}" aria-label="查看${esc(item.name)}">在线查看 <span>↗</span></a>
    ${unpacked?`<span class="cached">独立 HTML · ${esc(item.size)}</span>`:`<a class="single" download="${esc(filename)}" href="${downloadURL}" aria-label="下载${esc(item.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>${local?'单页 ZIP':'下载 HTML'} <small>${esc(local?item.packedSize:item.size)}</small></a>`}
   </div></article>`
 }).join('')||'<div class="nothing">没有找到匹配的资料。<button id="reset">查看全部</button></div>'
 if(location.protocol==='file:')for(const el of document.querySelectorAll('.open'))el.firstChild.textContent='打开查看 '
}
field.oninput=()=>{chosen=0;show()}
$('#filters').onclick=e=>{
 const b=e.target.closest('button')
 if(b){chosen=+b.dataset.category;show();$('#filters button[aria-pressed="true"]').focus({preventScroll:true})}
}
$('form').onsubmit=e=>{
 e.preventDefault();show()
 const found=document.querySelectorAll('.read')
 if(found.length===1)found[0].click()
 else if(found.length)found[0].focus()
 else field.focus()
}
$('#shelf').onclick=e=>{if(e.target.id==='reset'){chosen=0;field.value='';show();field.focus()}}
window.addEventListener('pageshow',show);show()
})()