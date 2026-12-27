(()=>{
 const params=new URLSearchParams(location.search)
 window.inCollection=params.get('library')==='1'
 const bar=document.querySelector('#libnav')
 if(!window.inCollection){bar.remove();return}
 document.documentElement.dataset.viaToolbox='1'
 bar.hidden=false
 const menu=bar.querySelector('details')
 document.addEventListener('pointerdown',event=>{if(!menu.contains(event.target))menu.open=false})
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}})
})()