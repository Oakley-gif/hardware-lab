;(() => {
'use strict'
const warmupTiles = [
 ['circuit','电路搭建台','摆放元件，接线后通电，测出支路电流。','直流仿真','HWCircuit','circuit',3,'面包板 接线 LED 电阻 电源 开关'],
 ['pcb','PCB 布局布线','摆放器件、走线、打过孔，检查板上连接。','双层板','HWBoard','pcb-trainer',3,'布板 铺铜 检查 过孔'],
 ['bench','虚拟仪器台','调信号源，看双通道波形，用万用表核对读数。','三表联测','HWBench','bench',3,'示波器 万用表 信号发生器 RC'],
 ['build','项目实战','从需求和原理图开始，留下首板测量和交付记录。','3 个项目','HWBuild','projects',3,'打板 交付 制造 文件 焊接 验收'],
 ['sheets','手册精读','从英文参数表里找出设计限制，核对单位和条件。','9 个任务','HWSheets','study-room',9,'Datasheet 芯片 数据手册 TMP117 SN74HC74 LM358'],
 ['bom','BOM 选型','换料、算采购量，核对封装、余量和备料成本。','备料清单','HWBom','projects',1,'成本 库存 替代料 物料清单'],
 ['tutor','AI 硬件导师','带着问题找原理、排查电路，再做一道跟进练习。','本机问答','HWTutor','mentor',0,'答疑 辅导 智能助手 模型'],
 ['radar','能力雷达图','对照课程、实验和练习记录，选出下一步。','10 个方向','HWRadar','study-room',0,'学习报告 能力评估 短板'],
 ['interview','硬件面试','先讲思路，再对照参考答案检查遗漏。','24 道题','HWInterview','interview',24,'面试题库 求职 复习']
]
const briefs={
 circuit:['搭建限流电路、带载分压器和电桥，核算极限偏差。','容差分析'],
 pcb:['绕开安装孔，控制线长与回流路径，核算压降。','双层板 DRC'],
 bench:['采集两组读数，反推未知参数，核对带宽与功耗。','双工况测量'],
 build:['从需求推导可行参数，分析首板失效，提交验收记录。','3 个项目'],
 sheets:['根据原厂规格核算误差、噪声裕量和共模边界。','9 项评审'],
 bom:['在缺料、整包采购和运费约束下找到最低成本方案。','采购决策'],
 interview:['独立完成两项计算，判断故障原因并选择验证方案。','24 道案例']
}
const tiles=warmupTiles.map(row=>{
 const detail=briefs[row[0]]
 return detail?[...row.slice(0,2),...detail,...row.slice(4)]:row
})
const names=['接线','布板','测量','项目','手册','选型','导师','雷达','面试']
const total=tiles.reduce((s,t)=>s+t[6],0)
// Pre-challenge records keep their original keys and are available as warmups.
const recordKey=(key,sub)=>sub==='warmup'?key:'pro_'+key
const marks=(db,record)=>db.studio?.[record]?.marks||[]
const count=(db,sub)=>tiles.reduce((s,[id])=>s+marks(db,recordKey(id,sub)).length,0)
// One optional property keeps the exact shape of pre-studio cloud records intact.
function validate(value){
 const clean={}
 for(const [id,,,,,,limit] of tiles)for(const key of [id,recordKey(id)]){
  const chunk=value?.[key]
  if(!chunk||typeof chunk!=='object'||!limit)continue
  const entry={marks:[...new Set((Array.isArray(chunk.marks)?chunk.marks:[]).filter(v=>typeof v==='string'&&/^[1-9]\d?$/.test(v)&&+v<=limit))]}
  const draft=chunk.draft
  if(draft&&typeof draft==='object'&&!Array.isArray(draft)){
   const text=JSON.stringify(draft)
   if(text.length>85000)throw Error('draft_length')
   entry.draft=JSON.parse(text,(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
  }
  if(entry.marks.length||entry.draft)clean[key]=entry
 }
 return clean
}
function merge(a,b){
 a=validate(a);b=validate(b)
 const combined={...b,...a}
 for(const k of Object.keys(combined)){
  combined[k]={...b?.[k],...a?.[k],marks:[...new Set([...(a?.[k]?.marks||[]),...(b?.[k]?.marks||[])])]}
 }
 return validate(combined)
}
const art=[
 '<path d="M7 32h10l4-9 7 18 7-18 7 18 5-9h16m8 0h18V9H7v23m0 0v24h82V32"/><path d="M61 24v16l12-8zM73 23v18M65 21l7-7m-1 9 7-7"/><circle cx="7" cy="32" r="3"/><circle cx="89" cy="32" r="3"/>',
 '<rect x="8" y="6" width="80" height="52" rx="5"/><rect x="38" y="19" width="21" height="26" rx="2"/><path d="M38 24H28l-5-5M38 32H18m20 8H28l-5 5M59 24h10l5-5M59 32h20M59 40h10l5 5M44 19v-6m8 6v-6m-8 32v6m8-6v6"/><circle cx="21" cy="17" r="3"/><circle cx="76" cy="47" r="3"/>',
 '<rect x="5" y="8" width="86" height="49" rx="6"/><rect x="12" y="15" width="53" height="35" rx="2"/><path d="M13 34q6-25 13 0t13 0 13 0 12 0M72 40h11m-11 6h11"/><circle cx="77" cy="24" r="6"/>',
 '<path d="M48 4 88 23 48 42 8 23Z M8 33l40 19 40-19M8 43l40 19 40-19M29 23l19-9 19 9-19 9Z"/>',
 '<path d="M48 16Q28 5 10 11v40q18-6 38 5 20-11 38-5V11q-18-6-38 5v40M20 21l18 4m-18 5 18 4m-18 5 12 3m26-17 18-4m-18 13 18-4m-18 13 12-3"/>',
 '<path d="M9 8h11l9 35h46l10-26H24m6 12h49m-41-9 3 19m14-19v19m13-19-2 19"/><circle cx="36" cy="53" r="5"/><circle cx="70" cy="53" r="5"/>',
 '<rect x="12" y="16" width="72" height="39" rx="15"/><path d="M48 16V9m-16 21v7m32-7v7m-22 5q6 5 12 0M6 29v12m84-12v12"/><circle cx="48" cy="6" r="3"/>',
 '<path d="M48 3 80 23 68 58 28 58 16 23Z M48 3v29l32-9M16 23l32 9-20 26m20-26 20 26"/><path fill="currentColor" fill-opacity=".18" d="M48 13 74 25 56 43 32 53 28 27Z"/>',
 '<path d="M35 45 18 58V45H9V9h60v36zM72 21h15v35l-14-9M22 21h33M22 32h20"/>'
]
const draw=i=>`<svg viewBox="0 0 96 66" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8">${art[i]}</svg>`
const shortcut=(db,ic)=>`<div class="ws-quick"><a href="#studio">${ic('studio',22)}<b>工程实训</b><span>${count(db)?count(db)+' / '+total+' 项':'46 项挑战'}</span>${ic('right',16)}</a>${[0,1,2,6,7].map(i=>`<a href="#studio/${tiles[i][0]}">${tiles[i][1]}</a>`).join('')}</div>`
const loaded=new Map()
function importModule(file){
 if(!loaded.has(file))loaded.set(file,Promise.all((['circuit','pcb-trainer','bench','projects','interview'].includes(file)?['css','js']:['js']).map(type=>new Promise((resolve,reject)=>{
  const extra=type==='css'&&['projects','interview'].includes(file)?'-pro':''
  const url=file+extra+'.'+type+'?v=2'
  const js=type==='js',node=document.createElement(js?'script':'link')
  if(js)node.src=url
  else {node.rel='stylesheet';node.href=url}
  node.onload=resolve
  node.onerror=()=>{node.remove();reject(Error(file))}
  document.head.append(node)
 }))).catch(err=>{loaded.delete(file);throw err}))
 return loaded.get(file)
}
const download=(file,body,mime='text/plain')=>{
 const url=URL.createObjectURL(new Blob(['\ufeff',body],{type:mime+';charset=utf-8'}))
 const link=document.createElement('a')
 link.href=url;link.download=file;link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function mount(main,key,sub,env){
 const {ic,db,toast,save}=env
 const hard=key!=='warmup'&&sub!=='warmup'
 const mode=hard?'':'warmup', suffix=hard?'':'/warmup'
 const list=hard?tiles:warmupTiles
 const tile=list.find(t=>t[0]===key)
 const record=recordKey(key,mode)
 const levels=(target='')=>`<div role="group" class="ws-levels" aria-label="实训难度"><a href="#studio${target}" ${hard?'aria-current="page"':''}>工程挑战</a><a href="#studio${target}/warmup" ${!hard?'aria-current="page"':''}>基础热身</a></div>`
 let disposed=false,teardown
 const root=document.createElement('div')
 root.className='wrap sub ws'
 main.replaceChildren(root)
 document.title=(tile?tile[1]:'工程实训')+' · 硬件研习社'
 if(!tile){
  const completed=count(db,mode)
  const next=list.find(([k,,,,,,limit])=>marks(db,recordKey(k,mode)).length<limit)
  const label=(k,tag,limit)=>{
   const n=marks(db,recordKey(k,mode)).length
   return n?'已完成 '+n+' / '+limit:tag
  }
  root.innerHTML=`<div class="ws-intro"><div><span>${hard?'设计验证 · 故障诊断 · 工程决策':'认识工具 · 熟悉操作'}</span><h1>工程实训</h1><p>${hard?'从限流电路到首板排故。动手测量、核算极限值，再用数据验证你的判断。':'从第一次接线开始，熟悉仪器和设计流程。原有实训记录保留在这里。'}</p></div>
  <a href="#studio/${next?next[0]:'radar'}${suffix}"><strong>${completed} <small>/ ${total}</small></strong>${next?(completed?'继续':'开始')+' · '+next[1]:'全部通过 · 查看雷达'} ${ic('arrow',18)}</a></div>
  <div class="ws-track">${levels()}<small>${hard?'基础热身':'工程挑战'}已完成 ${count(db,hard?'warmup':'')} / ${total} · 两种难度分别记录</small></div>
  ${['搭建与测量','从方案到交付','答疑与自测'].map((group,g)=>`<h2 class="ws-group">${group}</h2><div class="ws-grid">${list.slice(g*3,g*3+3).map(([k,title,desc,tag,,,limit],j)=>`<a href="#studio/${k}${suffix}" class="ws-tile panel ws-color${(j+g)%3}"><div><span>${label(k,tag,limit)}</span>${draw(g*3+j)}</div><h3>${title} ${ic('arrow',20)}</h3><p>${desc}</p></a>`).join('')}</div>`).join('')}
  <p class="ws-foot">实训草稿随进度备份，不计入课程积分。实物操作请用隔离、限流的低压电源，断电改线，并请有经验的人复核。</p>`
  return
 }
 const [,title,desc,,name,file,limit]=tile
 root.innerHTML=`<div class="ws-top"><a href="#studio${suffix}">${ic('left',18)}工程实训</a><div class="ws-switch">${list.map(([k,t],i)=>`<a href="#studio/${k}${suffix}" ${key===k?'aria-current="page"':''} title="${t}">${names[i]}</a>`).join('')}</div></div>
 <div class="ws-title"><div><h1>${title}</h1><p>${desc}</p></div>${limit?`<div class="ws-row ws-tier">${levels('/'+key)}<span class="ws-tag" id="ws-credit"></span></div>`:''}</div><div id="ws-slot" aria-busy="true">正在打开实训…</div>`
 const slot=root.querySelector('#ws-slot'),meter=root.querySelector('#ws-credit')
 const paint=()=>{if(meter)meter.textContent=`已完成 ${marks(db,record).length} / ${limit}`}
 paint()
 const active=()=>root.isConnected&&!disposed
 const api={...env,hard,sub,download,async inspectCircuit(warmup){
  await importModule('circuit')
  return window.hwInspectCircuit(db.studio?.[recordKey('circuit',warmup?'warmup':'')]?.draft)
 },marks:()=>[...marks(db,record)],load:()=>structuredClone(db.studio?.[record]?.draft||null),
 save(draft){
  if(!active()||!limit)return
  const prior=db.studio?.[record]||{marks:[]}
  if(JSON.stringify(draft)===JSON.stringify(prior.draft))return
  db.studio??={}
  db.studio[record]={...prior,draft:structuredClone(draft)}
  save()
 },
 complete(id){
  if(!active()||!limit||!Number.isInteger(+id)||+id<1||+id>limit)return
  db.studio??={}
  const entry=db.studio[record]??={marks:[]}
  if(entry.marks.includes(String(+id)))return
  entry.marks.push(String(+id));paint();save()
 }}
 importModule(file).then(()=>{
  if(!active())return
  slot.removeAttribute('aria-busy')
  slot.replaceChildren()
  teardown=window[name](slot,api)
 }).catch(err=>{
  if(!active())return
  console.error('实训模块加载失败',err)
  slot.innerHTML='<div class="ws-box"><p>未能打开此模块。请检查连接后重试。</p><a class="btn" href="#studio/'+key+suffix+'">重新加载</a></div>'
 })
 return ()=>{disposed=true;if(typeof teardown==='function')teardown()}
}
window.HWStudio={tiles,shortcut,mount,validate,merge,recordKey}
})()
