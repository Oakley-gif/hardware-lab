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
const specialists=[
 ['fault','盲测排故','在限定次数内测出故障，返修后复测确认。','4 张工单','HWFault','fault-hunt',4,'故障定位 示波器 故障诊断 盲测 复测 测试点'],
 ['logic','逻辑分析仪','双游标测量波形，解码数据，定位时序问题。','4 组捕获','HWLogic','logic-analyzer',4,'串口 UART SPI I²C I2C 游标 逻辑分析仪 时序 解码'],
 ['power','电源设计台','调整元件，在纹波、温升、效率与成本之间做取舍。','4 项设计','HWPower','power-design',4,'Buck 降压电源 LDO 负载阶跃 去耦 续航 温升 纹波']
]
tiles.push(...specialists)
const reviewTile=['review','实训复盘','查看每项挑战的提交记录，优先订正错题，再复测已通过的项目。','','HWStudioReview','studio-review',0,'重练 错题 实训复盘 训练报告 复习']
const names=['接线','布板','测量','项目','手册','选型','导师','雷达','面试','排故','总线','电源']
const totals=list=>list.reduce((s,t)=>s+t[6],0)
const total=totals(tiles),basicTotal=totals(warmupTiles)
// Metadata for deep links, search and course recommendations. IDs are storage
// keys, independent of on-screen lesson order or the order of catalog sections.
const guides={
 fault:[['主板带载复位',60],['分压采样失准',3],['放大级输出越界',8],['滤波链路掉幅',44]],
 logic:[['UART 采样漂移',13],['I²C 应答与拉伸',14],['SPI 采样相位',15],['建立与保持余量',51]],
 power:[['LDO 压差与温升',9],['Buck 纹波与饱和',10],['负载阶跃与去耦',18],['无线节点续航',53]],
 circuit:[['LED 极限工况',1],['ADC 带载分压',3],['电桥零点与漂移',71]],
 pcb:[['结构与布局',54],['顶层布线',55],['接地与压降',18]],
 bench:[['方波瞬态',4],['未知电容反演',44],['带宽与功耗边界',44]],
 build:[['电源指示板',1],['RC 滤波板',44],['温度采集板',58]],
 sheets:[['冷链记录器的误差预算',46],['出厂比对与参考源不确定度',46],['启动记录中出现异常低温',58],
  ['跨板信号的噪声预算',47],['两级触发器的建立时间',51],['时钟标称频率合格，能否签字？',28],
  ['批次偏差与绝对最大额定值',8],['替代料在温度边界下的共模检查',8],['缓冲器输入的批量生产裕量',3]],
 bom:[['四路指示板的成本与断供演练',57]],
 interview:[['指示灯批量失效',1],['分压采样的静态偏差',3],['高侧开关关断延迟',75],['电源端口的非线性',71],
  ['增益容差挤占摆幅',8],['大信号失真与带宽',43],['多路 ADC 建立时间',17],['混叠峰的来源',17],
  ['突发负载与电池寿命',53],['稳压器的双重约束',9],['开关器件损耗预算',77],['去耦阵列降额',18],
  ['串口帧末漂移',13],['传感器轮询超时',62],['SPI 回读时序闭合',15],['并联上拉的可行区间',14],
  ['采样电阻的四线取样',59],['共享回流的地弹',93],['末端二次台阶',92],['探头改变了边沿',89],
  ['累加器静默溢出',22],['突发 FIFO 的峰值积压',29],['修复保持违例后的代价',28],['跨域握手的吞吐极限',29]]
}
const tasks=Object.entries(guides).flatMap(([key,items])=>{
 const label=tiles.find(t=>t[0]===key)[1]
 return items.map(([title,lesson],i)=>({key,label,title,lesson,id:i+1,href:`#studio/${key}/${i+1}`}))
})
const search=[...tiles,reviewTile].map(([k,t,d,,,,,keywords])=>[t,d,k,8,keywords+' 工程实训'])
search.push(...tasks.map(t=>[t.title,t.label+' · 第 '+t.id+' 项挑战',t.key+'/'+t.id,8,'工程挑战 '+t.label]))
const byKey=new Map(tiles.map(t=>[t[0],t]))
const hasWarmup=k=>warmupTiles.some(t=>t[0]===k)
const recordKey=(key,sub)=>sub==='warmup'&&hasWarmup(key)?key:'pro_'+key
const marks=(db,record)=>db.studio?.[record]?.marks||[]
const count=(db,sub)=>(sub==='warmup'?warmupTiles:tiles).reduce((s,[id])=>s+marks(db,recordKey(id,sub)).length,0)

// Keep only the first and latest 31 outcomes. The optional retest flag lets
// a failed retest reopen a clean form instead of the original solved draft.
function timeline(...sources){
 const events=new Map(),retests=new Set()
 for(const src of sources){
  if(!Array.isArray(src))continue
  for(const e of src){
   if(!Array.isArray(e))continue
   const [time,ok]=e
   if(Number.isSafeInteger(time)&&time>0&&time<=Date.now()+86400000&&(ok===0||ok===1)){
    events.set(time,Math.max(events.get(time)||0,ok))
    if(e[2]===1)retests.add(time)
   }
  }
 }
 const sorted=[...events].sort(([x],[y])=>x-y).map(([time,ok])=>retests.has(time)?[time,ok,1]:[time,ok])
 return sorted.length>32?[sorted[0],...sorted.slice(-31)]:sorted
}
function combineLogs(limit,a,b){
 const result={}
 for(let id=1;id<=limit;id++){
  const log=timeline(a?.[id],b?.[id])
  if(log.length)result[id]=log
 }
 return Object.keys(result).length?result:undefined
}
function validate(value){
 const clean={}
 for(const [id,,,,,,limit] of tiles)for(const key of hasWarmup(id)?[id,recordKey(id)]:[recordKey(id)]){
  const chunk=value?.[key]
  if(!chunk||typeof chunk!=='object'||!limit)continue
  const entry={marks:[...new Set((Array.isArray(chunk.marks)?chunk.marks:[]).filter(v=>typeof v==='string'&&/^[1-9]\d?$/.test(v)&&+v<=limit))]}
  if(key!==id&&chunk.attempts){
   const merged=combineLogs(limit,chunk.attempts)
   if(merged)entry.attempts=merged
  }
  const draft=chunk.draft
  if(draft&&typeof draft==='object'&&!Array.isArray(draft)){
   const text=JSON.stringify(draft)
   if(text.length>85000)throw Error('draft_length')
   entry.draft=JSON.parse(text,(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
  }
  if(entry.marks.length||entry.draft||entry.attempts)clean[key]=entry
 }
 return clean
}
function merge(a,b){
 a=validate(a);b=validate(b)
 const combined={...b,...a}
 for(const k of Object.keys(combined)){
  combined[k]={...b[k],...a[k],marks:[...new Set([...(a[k]?.marks||[]),...(b[k]?.marks||[])])]}
  if(combined[k].attempts)combined[k].attempts=combineLogs(byKey.get(k.slice(4))[6],a[k]?.attempts,b[k]?.attempts)
 }
 return validate(combined)
}
function dayOf(time){
 const d=new Date(time)
 return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
}
function schedule(events,passed,now){
 const last=events.at(-1)?.[0]||0
 if(!last)return {state:passed?'passed':'fresh',last}
 if(!events.at(-1)[1])return {state:'retry',last}
 // Practice on the same day never advances or postpones the next due date.
 const delays=[1,3,7]
 let next,stage=0
 for(const [t,ok] of events){
  if(!ok){stage=0;next=undefined;continue}
  const day=dayOf(t)
  if(stage<=delays.length&&(!next||day>=next)){
   next=stage===delays.length?undefined:day+delays[stage]
   stage++
  }
 }
 return {state:next&&next<=dayOf(now)?'due':'passed',last,next,stage}
}
function plan(db,now=Date.now()){
 return tasks.map(task=>{
  const item=db.studio?.[recordKey(task.key)]
  const passed=!!item?.marks?.includes(String(task.id))
  const events=item?.attempts?.[task.id]||[]
  const timing=schedule(events,passed,now)
  const retest=task.key!=='interview'&&(timing.state==='retry'?events.at(-1)?.[2]===1:passed)
  return {...task,passed,events,...timing,practice:task.href+(retest?'/retest':'')}
 })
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
const shortcut=(db,ic)=>`<div class="ws-quick"><a href="#studio">${ic('studio',22)}<b>工程实训</b><span>${count(db)?count(db)+' / '+total+' 项':total+' 项挑战'}</span>${ic('right',16)}</a>${[9,10,11,0,7].map(i=>`<a href="#studio/${tiles[i][0]}">${tiles[i][1]}</a>`).join('')}</div>`
const loaded=new Map()
function importModule(file){
 if(!loaded.has(file))loaded.set(file,Promise.all((['circuit','pcb-trainer','bench','projects','interview','fault-hunt','logic-analyzer','power-design','studio-review'].includes(file)?['css','js']:['js']).map(type=>new Promise((resolve,reject)=>{
  const extra=type==='css'&&['projects','interview'].includes(file)?'-pro':''
  const url=file+extra+'.'+type+'?v=3'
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
// Small vector previews make the three workbenches recognizable on the catalog.
function illustration(key){
 const board=`<g stroke="#55c1b0" stroke-width="2" fill="none">
   <path d="M5 21h49l17 17h47M8 30h39l17 17h54M2 76h50l18-18h34M63 107V84l16-16h26M97 3v14l12 12h25M163 29h22l20-20h34M164 40h26l19 19h39M170 60h14l25 25h26M154 75l28 28h38"/>
   <g fill="#b6f8e7" stroke="#1b8790" stroke-width="3">${[[47,30],[63,100],[92,38],[226,9],[192,54],[220,85],[32,76]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
   <rect x="104" y="24" width="60" height="56" rx="4" fill="#0c2837" stroke="#87c5bf"/>
   <path d="${Array.from({length:6},(_,i)=>`M94 ${32+i*8}h10m60 0h10M${114+i*8} 14v10m0 56v10`).join('')}" stroke="#d8e7e4" stroke-width="4"/>
   <circle cx="116" cy="35" r="3" fill="#d6fff7"/><path d="M116 53h8l4-9 6 17 5-11 3 3h10" stroke="#6ce1bd"/>
   <g stroke="#ffcc77"><circle cx="64" cy="47" r="16" fill="#ffbb4820" stroke-dasharray="4 4"/><circle cx="64" cy="47" r="7" fill="#ffc06e"/><path d="M64 26v10m0 22v10M43 47h10m22 0h10"/></g></g>`
 const digital=`<path d="M62 9h111v86H62z" fill="#62c4ff16"/>
  <g fill="none" stroke-width="2.5" stroke-linejoin="round">
   <path stroke="#67dcff" d="M5 32h26V14h31v18h27V14h41v18h42V14h13v18h26V14h27"/>
   <path stroke="#79ebc7" d="M5 62h16V44h14v18h14V44h14v18h14V44h14v18h14V44h14v18h14V44h14v18h14V44h14v18h14V44h14v18h14V44h16"/>
   <path stroke="#ffc478" d="M5 90h39V72h48v18h69V72h43v18h33"/></g>
   <path d="M62 9v90M173 9v90" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 3"/><path d="M56 6h12l-6 9zM167 6h12l-6 9z" fill="white"/>`
 const power=`<g fill="none" stroke-linejoin="round" stroke-width="2.5">
   <path d="M8 83h31l7-18 8-10 9-12 11-8 10-7 9-5 9-2 9 1 12 4 11 5 14 3 20-1 15-2 9 1h42" stroke="#78e6cb"/>
   <path d="M8 90h32l22-28 18 24 20-28 18 25 20-28 18 25 21-28 18 24 20-28 17 22" stroke="#ffbd6a"/>
   <path d="M12 31h220M14 50h217" stroke="#abccff88" stroke-width="1.2" stroke-dasharray="5 5"/>
   <circle cx="102" cy="21" r="5" stroke="#fff" fill="#237259"/><circle cx="177" cy="52" r="4" stroke="#fff" fill="#b37635"/></g>`
 return `<svg class="ws-illustration" viewBox="0 0 240 106" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${({logic:digital,fault:board,power})[key]}</svg>`
}

function home(root,list,hard,levels,env){
 const {ic,db}=env,mode=hard?'':'warmup',suffix=hard?'':'/warmup'
 const completed=count(db,mode),size=hard?total:basicTotal
 const records=hard?plan(db):[]
 const retries=records.filter(t=>t.state==='retry'),due=records.filter(t=>t.state==='due')
 const pending=retries.length+due.length
 const last=records.filter(t=>t.last).sort((a,b)=>b.last-a.last)[0]
 const next=list.find(([k,,,,,,limit])=>marks(db,recordKey(k,mode)).length<limit)
 const target=retries[0]||due[0]||records.find(t=>!t.passed&&t.key===last?.key)||records.find(t=>!t.passed)
 const launch=hard?target?.practice||'#studio/review':next?'#studio/'+next[0]+suffix:'#studio/radar/warmup'
 const title=hard?(target?target.title:'查看实训复盘'):next?.[1]||'查看能力雷达'
 const card=([key,name,desc,tag,,,limit],idx)=>{
  const n=marks(db,recordKey(key,mode)).length,i=list.findIndex(t=>t[0]===key)
  const label=n?'已完成 '+n+' / '+limit:tag
  const extra=i>=9
  return `<a href="#studio/${key}${suffix}" class="ws-tile panel ws-color${idx}${extra?' ws-special':''}">
   <div><span>${label}</span>${extra?illustration(key):draw(i)}</div>
   <h3>${name} ${ic('arrow',20)}</h3><p>${desc}</p>
   ${limit?`<span class="ws-progress" aria-hidden="true"><i style="width:${n/limit*100}%"></i></span>`:''}</a>`
 }
 const groups=[['搭建与测量',list.slice(0,3)],['从方案到交付',list.slice(3,6)],['答疑与自测',list.slice(6,9)]]
 if(hard)groups.unshift(['专项挑战',specialists])
 root.innerHTML=`<section class="ws-intro">
  <div><span>${hard?'设计验证 · 故障诊断 · 工程决策':'认识工具 · 熟悉操作'}</span><h1>工程实训</h1><p>${hard?'从一块故障板开始，用测量数据排除猜想，验证你的设计。':'从第一次接线开始，熟悉仪器和设计流程。原有实训记录保留在这里。'}</p></div>
  <a href="${launch}"><div class="ws-ring" style="--arc:${completed/size*360}deg"><strong>${completed} <small>/ ${size}</small></strong></div>
  <div><span>${!next&&!pending?'全部通过':pending?'优先复练':completed?'下一项':'建议起点'}</span><b>${title} ${ic('arrow',18)}</b></div></a></section>
  <div class="ws-track">${levels()}<small>${hard?'基础热身':'工程挑战'}已完成 ${count(db,hard?'warmup':'')} / ${hard?basicTotal:total} · 分别记录</small>
   ${hard?`<a class="ws-review-link" href="#studio/review">${ic('chart',18)}实训复盘${pending?`<b>${pending} 项待练</b>`:''}${ic('right',15)}</a>`:''}</div>
  ${groups.map(([group,items],g)=>`<h2 class="ws-group">${group}${hard&&g===0?'<span>进阶 · 12 项</span>':''}</h2><div class="ws-grid">${items.map((t,j)=>card(t,(g+j)%3)).join('')}</div>`).join('')}
  <p class="ws-foot">实训草稿随进度备份，不计入课程积分。实物操作请用隔离、限流的低压电源，断电改线，并请有经验的人复核。</p>`
}
function mount(main,key,sub,env){
 const {ic,db,save}=env
 const hard=key!=='warmup'&&(sub!=='warmup'||!hasWarmup(key))
 const mode=hard?'':'warmup', suffix=hard?'':'/warmup'
 const list=hard?tiles:warmupTiles
 const tile=key==='review'?reviewTile:byKey.get(key)
 const record=recordKey(key,mode)
 const levels=(target='')=>`<div role="group" class="ws-levels" aria-label="实训难度"><a href="#studio${target}" ${hard?'aria-current="page"':''}>工程挑战</a><a href="#studio${target}/warmup" ${!hard?'aria-current="page"':''}>基础热身</a></div>`
 let disposed=false,teardown
 const root=document.createElement('div')
 root.className='wrap sub ws'
 main.replaceChildren(root)
 document.title=(tile?tile[1]:'工程实训')+' · 硬件研习社'
 if(!tile){home(root,list,hard,levels,env);return}
 const [,title,desc,,name,file,limit]=tile
 const validId=id=>Number.isInteger(+id)&&+id>=1&&+id<=limit
 const task=hard&&validId(sub)?+sub:0
 const retest=!!task&&env.retest&&key!=='interview'
 root.innerHTML=`<div class="ws-top"><a href="#studio${suffix}">${ic('left',18)}工程实训</a>
  <div class="ws-switch${hard?' ws-all':''}">${list.map(([k,t],i)=>`<a href="#studio/${k}${suffix}" ${key===k?'aria-current="page"':''} title="${t}">${names[i]}</a>`).join('')}</div>
  ${hard?`<a class="ws-review-link" href="#studio/review" ${key==='review'?'aria-current="page"':''}>${ic('chart',16)}实训复盘</a>`:''}</div>
  <div class="ws-title"><div><h1>${title}</h1><p>${desc}</p></div>${limit?`<div class="ws-row ws-tier">${hasWarmup(key)?levels('/'+key):''}<span class="ws-tag" id="ws-credit"></span></div>`:''}</div>
  ${retest?`<div class="ws-retest"><b>独立复测</b><span>只记录提交结果。刷新或离开会清空本轮草稿，原草稿保留。</span><a class="link" href="#studio/${key}/${task}">返回原题 ${ic('right',16)}</a></div>`:''}
  <div id="ws-slot" aria-busy="true">正在打开实训…</div>`
 const slot=root.querySelector('#ws-slot'),meter=root.querySelector('#ws-credit')
 const paint=()=>{if(meter)meter.textContent=`已完成 ${marks(db,record).length} / ${limit}`}
 paint()
 const active=()=>root.isConnected&&!disposed
 const api={...env,hard,sub,task,download,async inspectCircuit(warmup){
  await importModule('circuit')
  return window.hwInspectCircuit(db.studio?.[recordKey('circuit',warmup?'warmup':'')]?.draft)
 },marks:()=>[...marks(db,record)],load(reset){
  const draft=structuredClone(db.studio?.[record]?.draft||null)
  // In a retest, modules can use the previous settings to choose a new variant.
  return retest?reset?.(draft)??null:draft
 },
 save(draft,selection){
  if(!active()||!limit)return
  // If a link opened a specific challenge, keep its address current on tab changes.
  if(task&&selection!=null&&location.hash.startsWith('#studio/'+key+'/')){
   const original='#studio/'+key+(validId(selection)?'/'+selection:'')
   const href=original+(retest?'/retest':'')
   if(retest)root.querySelector('.ws-retest a').href=original
   if(location.hash!==href)history.replaceState(history.state,'',href)
  }
  if(retest)return
  const prior=db.studio?.[record]||{marks:[]}
  if(JSON.stringify(draft)===JSON.stringify(prior.draft))return
  db.studio??={}
  db.studio[record]={...prior,draft:structuredClone(draft)}
  save()
 },
 attempt(id,ok){
  if(!active()||!hard||!validId(id)||typeof ok!=='boolean')return
  db.studio??={}
  const entry=db.studio[record]??={marks:[]}
  const logs=entry.attempts??={}
  const previous=logs[+id]||[]
  const time=Math.max(Date.now(),(previous.at(-1)?.[0]||0)+1)
  logs[+id]=timeline(previous,[retest?[time,Number(ok),1]:[time,Number(ok)]])
  if(ok&&!entry.marks.includes(String(+id))){entry.marks.push(String(+id));paint()}
  save()
 },
 complete(id){
  if(!active()||!validId(id))return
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
  slot.innerHTML='<div class="ws-box"><p>未能打开此模块。请检查连接后重试。</p><button class="ws-action">重新加载</button></div>'
  slot.querySelector('button').onclick=()=>location.reload()
 })
 return ()=>{disposed=true;if(typeof teardown==='function')teardown()}
}
window.HWStudio={tiles,shortcut,mount,validate,merge,recordKey,plan,tasks,search,dayOf}
})()
