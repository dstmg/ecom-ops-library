const work=$('#work'), opt=$('#persist')
let state={}
try{
 const raw=loadKey('forms')
 if(raw){
  const parsed=JSON.parse(raw)
  if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)){state=parsed;opt.checked=true}
 }
}catch{}
function data(i=tool){return state[i]||(state[i]={})}
function persist(){
 const ok=storeKey('forms',opt.checked?JSON.stringify(state):null)
 $('#storMsg').textContent=!ok?'浏览器存储不可用，请导出备份。':opt.checked?'已保存在此浏览器。取消勾选将移除存档。':'仅保留在当前页面，关闭前可导出。'
 return ok
}
if(opt.checked)persist()
opt.onchange=()=>{if(!persist())opt.checked=false}
function changed(){if(opt.checked)persist()}
const field=(id,title,tip='',type='area',holder='')=>{
 const v=data()[id]??'',a='data-field="'+id+'" aria-label="'+esc(title)+'" placeholder="'+esc(holder)+'"'
 const input=type==='area'?'<textarea rows="2" '+a+'>'+esc(v)+'</textarea>':'<input type="text" '+(type==='money'?'inputmode="decimal" ':'')+a+' value="'+esc(v)+'">'
 return '<label class="edit"><span>'+esc(title)+'</span>'+(tip?'<small>'+esc(tip)+'</small>':'')+input+'</label>'
}
function checklist(i){
 const items=rowsOf('9.'+i)
 const txt=i===1?'写下准备做的动作，逐条核对。':i===4?'顺着买家决策的顺序，记录卡点。':'按八个维度记录结论，确认后勾选。'
 return '<p class="hint">'+txt+'</p>'+field('scope',i===8?'复盘年度与店铺':i===4?'商品或链接':'准备做的动作','','text')+
  '<div class="progress"><span id="done"></span><progress id="meter" max="'+items.length+'" value="0"></progress></div>'+
  items.map(([name,why],j)=>'<div class="checkrow"><label><input type="checkbox" data-field="tick'+j+'" '+(data()['tick'+j]?'checked':'')+'><span>'+esc(name)+'<small>'+esc(why)+'</small></span></label><textarea rows="2" aria-label="'+esc(name)+'记录" data-field="answer'+j+'" placeholder="填写判断或下一步动作">'+esc(data()['answer'+j]||'')+'</textarea></div>').join('')
}
function meter(){
 const total=all('input[type=checkbox]',work).length,used=all('input:checked',work).length
 $('#meter').value=used;$('#done').textContent='已核对 '+used+' / '+total
}
function profit(){
 const fields=rowsOf('9.2').slice(0,5)
 return '<p class="hint">金额单位为元。请按同一周期填写，销售额已扣除退款金额时，退货成本只填新增损失。没有发生的费用填 0。</p>'+
 field('scope','商品与统计周期','','text','例如：主推款，最近 7 天')+
 '<div class="moneyGrid">'+fields.map(([t,d],j)=>field('fee'+j,t,d,'money','0.00')).join('')+'</div><div id="numbers" role="status"></div>'+
 '<p class="hint">按附录口径，实际利润等于销售额减去以上四项变动成本，未计入房租等固定费用。利润率按实际利润除以销售额计算。</p>'
}
function price(v){return (v/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})}
function calc(){
 const inputs=all('[inputmode=decimal]',work),cents=[]
 let remaining=0,invalid=false
 for(const inp of inputs){
  const val=inp.value.normalize('NFKC').trim()
  const pass=/^\d{1,11}(?:\.\d{1,2})?$/.test(val)
  if(!val)remaining++
  else if(!pass)invalid=true
  inp.setAttribute('aria-invalid',String(Boolean(val&&!pass)))
  cents.push(pass?Math.round(Number(val)*100):0)
 }
 const msg=invalid?'金额需为非负数，整数部分最多 11 位，小数最多 2 位。':remaining?'还需填写 '+remaining+' 项金额。':''
 if(msg){$('#numbers').textContent=msg;return}
 const cost=cents.slice(1).reduce((sum,y)=>sum+y,0),net=cents[0]-cost
 const stats=[['变动成本合计','¥'+price(cost)],['实际利润','¥'+price(net)],['利润率',cents[0]?(net/cents[0]*100).toFixed(2)+'%':'—']]
 $('#numbers').innerHTML=stats.map(([label,val])=>'<span>'+label+'<b>'+val+'</b></span>').join('')
}
function traffic(){
 const arr=rowsOf('9.3'),i=Number(data().choice)||0
 return '<p class="hint">选择流量来源，核对指标和排查顺序。</p><div class="pick">'+arr.map(([label],j)=>'<button data-pick="'+j+'" aria-pressed="'+(i===j)+'">'+esc(label)+'</button>').join('')+'</div>'+
 '<div class="readout">'+['先看指标','常见问题','第一动作'].map((t,j)=>'<div><span>'+t+'</span><b>'+esc(arr[i][j+1])+'</b></div>').join('')+'</div>'+
 field('note'+i,arr[i][0]+'的变化与排查记录','','area','填写变化、原因和下一步动作')+'<div class="linkRow">'+readLink('3.3')+readLink('6.5')+'</div>'
}
function skus(){
 return '<p class="hint">将商品填入对应角色。同一角色可以分行填写多款商品。</p>'+rowsOf('9.5').map(([role,why,ind],j)=>field('sku'+j,role+' · '+why,'重点指标　'+ind,'area','商品名称、SKU、当前表现及计划')).join('')
}
const qTree=unit('9.6').querySelector('pre').textContent
const prompts=Array.from(qTree.matchAll(/^├─ (.*？)$/gm),m=>m[1])
const decisions=Array.from(qTree.matchAll(/├─ 是：([^\n]+)/g),m=>m[1])
decisions.push('进入真问题诊断，拆流量、转化、单款、退款、竞品和人群')
function tree(el){
 const answers=data(6).answers||[]
 const done=answers.includes(1)||answers.length===prompts.length
 let html='<div class="treeSteps">'
 prompts.forEach((text,i)=>{
  if(i>answers.length||i===answers.length&&done)return
  html+='<div class="treeStep"><span><small>'+codeStep(i)+'</small>'+esc(text)+'</span><div class="pick">'+[1,0].map(v=>'<button data-step="'+i+'" data-val="'+v+'" aria-pressed="'+(answers[i]===v)+'">'+(v?'是':'否')+'</button>').join('')+'</div></div>'
 })
 html+='</div>'
 if(done){
  const idx=answers.includes(1)?answers.indexOf(1):3
  html+='<div class="verdict"><small>根据第 9.6 节，优先排查</small><h3>'+esc(decisions[idx])+'</h3><div class="actions"><button class="primary" id="transfer">带入复盘模板 →</button>'+readLink(idx===3?'6.3':'6.2')+'</div></div>'
 }
 el.innerHTML=html+(answers.length?'<button id="restart" class="link">重新判断</button>':'')
 for(const b of all('button[data-step]',el))b.onclick=()=>{
  data(6).answers=answers.slice(0,+b.dataset.step).concat(+b.dataset.val);changed();tree(el)
 }
 if(answers.length)$('#restart').onclick=()=>{data(6).answers=[];changed();tree(el)}
 if(done)$('#transfer').onclick=()=>{
  const d=data(7),v=decisions[answers.includes(1)?answers.indexOf(1):3]
  const set=(key,value)=>{if(!d[key])d[key]=value;else if(!d[key].includes(value))d[key]+='\n'+value}
  if(!d.r0)d.r0='销售额下滑复盘'
  set('r3',answers.map((a,i)=>prompts[i]+(a?'是':'否')).join('\n'))
  set('r7',v);changed();go('tool-7');toast('判断已带入「事实」和「判断」，原有文字保留。')
 }
}
const codeStep=i=>pad(i+1)
const formLines=unit('9.7').querySelector('pre').textContent.split('\n')
function review(template=false){
 let k=0
 const chunks=formLines.map(line=>{
  if(!line.endsWith('：'))return template?line:line?'<h3>'+esc(line)+'</h3>':''
  const key='r'+k++,title=line.replace(/^- /,'').slice(0,-1)
  if(template)return line+(data(7)[key]||'')
  return field(key,title,'',k<4||k===12||k===13?'text':'area')
 })
 return template?chunks.join('\n'):'<p class="hint">按附录模板记录事实、判断、动作和沉淀。可以先做销售额下滑诊断，再把结果带回来。</p><div class="linkRow">'+toolLink(6)+readLink('6.7')+'</div><div class="reviewGrid">'+chunks.join('')+'</div>'
}
function showTool(i){
 tool=i;linksNav('实战工具',toolNames,'tool-',tool-1)
 $('#now').textContent=toolNames[i-1]
 $('#toolName').textContent=toolNames[i-1]
 $('#readOriginal').dataset.go='read-9.'+i
 if([1,4,8].includes(i)){work.innerHTML=checklist(i);meter()}
 if(i===2){work.innerHTML=profit();calc()}
 if(i===3)work.innerHTML=traffic()
 if(i===5)work.innerHTML=skus()
 if(i===6)tree(work)
 if(i===7)work.innerHTML=review()
}
work.addEventListener('input',e=>{
 const el=e.target
 if(!el.dataset.field)return
 data()[el.dataset.field]=el.type==='checkbox'?el.checked:el.value
 if(tool===2)calc()
 if(el.type==='checkbox')meter()
 changed()
})
work.addEventListener('click',e=>{
 const pick=e.target.closest('[data-pick]')
 if(pick){data(3).choice=Number(pick.dataset.pick);changed();work.innerHTML=traffic()}
})
function result(){
 if(tool===7)return review(true)
 const d=data(),lines=[toolNames[tool-1]]
 if(d.scope)lines.push(d.scope)
 if(tool===6){
  const answers=d.answers||[]
  answers.forEach((v,i)=>lines.push(prompts[i]+(v?'是':'否')))
  if($('#work .verdict'))lines.push($('#work .verdict h3').textContent)
  else lines.push('尚未完成判断')
 }else{
  const arr=rowsOf('9.'+tool)
  if(tool===2){
   arr.slice(0,5).forEach(([title],i)=>lines.push(title+'：'+(d['fee'+i]||'未填')))
   lines.push($('#numbers').innerText)
  }else if(tool===3){
   arr.forEach(([name,ind,issue,act],i)=>{
    if(d['note'+i]||i===(Number(d.choice)||0))lines.push(name,'先看指标　'+ind,'常见问题　'+issue,'第一动作　'+act,'记录　'+(d['note'+i]||''))
   })
  }else if(tool===5){
   arr.forEach(([role,obj,ind],i)=>lines.push(role+' · '+obj+' · '+ind+'\n'+(d['sku'+i]||'')))
  }else arr.forEach(([name,question],i)=>lines.push((d['tick'+i]?'[已核对] ':'[未核对] ')+name+'　'+question+'\n'+(d['answer'+i]||'')))
 }
 return lines.join('\n')
}
$('#copy').onclick=()=>copyText(result())
async function copyText(text){
 try{await navigator.clipboard.writeText(text);toast('已复制')}
 catch{$('#plain textarea').value=text;$('#plain').showModal();$('#plain textarea').select()}
}
$('#plain button').onclick=()=>$('#plain').close()
$('#saveFile').onclick=()=>{
 const blob=new Blob(['\uFEFF',result()],{type:'text/plain;charset=utf-8'})
 const link=document.createElement('a');link.download=toolNames[tool-1]+'.txt';link.href=URL.createObjectURL(blob)
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
}
$('#reset').onclick=()=>{const d=$('#confirmReset');d.returnValue='';d.showModal()}
$('#confirmReset').onclose=()=>{if($('#confirmReset').returnValue==='yes'){delete state[tool];changed();showTool(tool);toast('当前工具已重置')}}
enhance()
route(location.hash.slice(1))
