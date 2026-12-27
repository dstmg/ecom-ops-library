const bar=$('.lookup-bar'),directory=$('#sidebar')
const desktop=matchMedia('(min-width:981px)')
const toggleLabel=$('#choose').innerHTML
function placeDirectory(){
 directory.style.removeProperty('max-height')
 const button=$('#choose')
 if(desktop.matches){
  $('.workspace').prepend(directory)
  button.textContent='查找'
  button.removeAttribute('aria-controls')
  input.removeAttribute('role')
  input.removeAttribute('aria-haspopup')
  input.removeAttribute('aria-autocomplete')
  directory.removeAttribute('role')
  $('#picked').title='在左侧定位当前类目'
 }else{
  bar.append(directory)
  button.innerHTML=toggleLabel
  button.setAttribute('aria-controls','sidebar')
  input.setAttribute('role','combobox')
  input.setAttribute('aria-haspopup','dialog')
  input.setAttribute('aria-autocomplete','list')
  directory.setAttribute('role','dialog')
  $('#picked').title='切换类目'
 }
 side(false)
 requestAnimationFrame(reveal)
}
desktop.addEventListener('change',placeDirectory)
function sizeMenu(){
 if(!directory.classList.contains('opened'))return
 const height=window.visualViewport?.height || innerHeight
 let room=height-bar.getBoundingClientRect().bottom
 if(room<Math.min(350,height*.54)){
  bar.scrollIntoView({block:'start',behavior:'instant'})
  room=height-bar.getBoundingClientRect().bottom
 }
 directory.style.maxHeight=Math.max(145,room-12)+'px'
}
function side(on){
 if(desktop.matches){
  directory.classList.remove('opened')
  for(const b of [$('#choose'),$('#picked'),input])b.removeAttribute('aria-expanded')
  return
 }
 directory.classList.toggle('opened',on)
 for(const b of [$('#choose'),$('#picked'),input])b.setAttribute('aria-expanded',String(on))
 if(on){
  sizeMenu()
  if(!input.value)reveal()
 }
}
function browseAll(trigger){
 if(desktop.matches){
  if(trigger==='choose'){
   if(!input.value.trim()){input.focus();return}
   if(matches.length)choose(matches[0])
   else if(tree.querySelector('button.match'))tree.querySelector('button.match').click()
   else input.focus()
  }else{
   input.value='';opened.add(current.group);showTree();reveal()
   tree.querySelector('.selected')?.focus({preventScroll:true})
  }
  return
 }
 const toggle=directory.classList.contains('opened')&&!input.value
 if(!toggle){
  input.value='';opened.add(current.group);showTree()
 }
 side(!toggle)
 if(!toggle){
  const active=tree.querySelector('.activeGroup')
  tree.scrollTop=trigger==='picked'&&active?Math.max(0,active.offsetTop-7):0
 }
}
input.setAttribute('aria-controls','sidebar')
placeDirectory()
input.addEventListener('click',()=>side(true))
input.addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'&&!e.isComposing){
  e.preventDefault();side(true);tree.querySelector('button')?.focus()
 }
})
tree.addEventListener('keydown',e=>{
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 const menu=[...tree.querySelectorAll('button')]
 const index=menu.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
 if(index<0)input.focus()
 else menu[index]?.focus()
})
document.addEventListener('pointerdown',event=>{
 if(directory.classList.contains('opened')&&!bar.contains(event.target))side(false)
})
document.addEventListener('focusin',event=>{
 if(directory.classList.contains('opened')&&!bar.contains(event.target))side(false)
})
window.addEventListener('resize',sizeMenu)
window.visualViewport?.addEventListener('resize',sizeMenu)
const barHeight=new ResizeObserver(([entry])=>{
 if(entry.target.offsetHeight)root.style.setProperty('--bar-height',entry.target.offsetHeight+'px')
})
barHeight.observe(bar)
