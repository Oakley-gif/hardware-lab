;(()=>{
'use strict'
// Retrieve a lesson locally, weighting distinctive terms more than common words.
const tags={
 1:'led 红灯不亮 灯珠 限流电阻 灯不亮 接反 发光二极管',2:'欧姆 电流电压电阻',3:'分压 带载 掉压 输入阻抗',4:'电容 充放电 时间常数 rc',
 8:'运放 放大器 增益',9:'ldo 发热 稳压 温升 过热',13:'uart 串口 乱码 波特率',14:'i2c sda scl 拉不上去 上拉电阻 读不到 读不出 总线电容',
 16:'mcu 单片机复位 启动失败 重启',18:'pcb 去耦 布局',20:'电磁兼容 emc 排错',22:'verilog mux 选择器',26:'testbench 仿真',29:'跨时钟域 亚稳态 cdc',
 31:'灯泡 开关 回路',35:'万用表 测电压',43:'波形削顶 失真',44:'滤波器 截止频率',53:'功耗 电源预算',56:'打板 gerber',58:'传感器 读温度 tmp117',
 60:'掉电 重启 瞬态 压降 掉压 示波器',65:'kcl 电流定律',66:'kvl 电压定律',74:'mosfet 场效应管',92:'端接 过冲 振铃 反射 时钟',
 94:'串扰 耦合',95:'差分对 长度',96:'眼图 眼宽 误码'
}
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/iic|i²c/g,'i2c').replace(/发光二极管/g,'led').replace(/为什么|什么是|怎么办|我的|怎么|如何|解释|一下|可以|请问|帮我|这个|为什么会|不懂|一个|什么|怎样/g,' ')
function tokens(s){
 const words=new Set()
 for(const m of norm(s).match(/[a-z][a-z0-9]*|[\u4e00-\u9fff]+/g)||[]){
  if(/^[a-z]/.test(m))words.add(m)
  else for(const n of [2,3])for(let i=0;i<=m.length-n;i++)words.add(m.slice(i,i+n))
 }
 return words
}
function index(api){
 const docs=api.routeIds.map(n=>{
  const v=window.lessonIdeas[n],c=api.courses[n-1]
  const title=tokens(`${tags[n]||''} ${c.title} ${window.glossary.filter(g=>g[2]===n).map(g=>g[0]).join(' ')}`)
  const body=tokens([c.goal,v.title,v.meaning,v.base,v.why,...c.steps.map(s=>s.body)].join(' '))
  return {n,title,body}
 })
 const hits=new Map()
 for(const doc of docs)for(const t of new Set([...doc.title,...doc.body]))hits.set(t,(hits.get(t)||0)+1)
 return q=>{
  const set=tokens(q)
  const transient=/(重启|复位)/.test(q)&&/(瞬|跌|采样|负载|电源|压降)/.test(q)
  return docs.map(({n,title,body})=>{
   let score=n===60&&transient?90:0
   for(const t of set)score+=Math.log(1+docs.length/(hits.get(t)||1))*(title.has(t)?4:body.has(t)?1:0)
   return {n,score}
  }).filter(row=>row.score>1.5).sort((a,b)=>b.score-a.score).slice(0,3)
 }
}
window.HWTutor=(root,api)=>{
 const {esc,courses,sub,serial}=api
 let current=api.routeIds.includes(+sub)?+sub:0
 const title=n=>esc(courses[n-1].title)
 const rank=index(api)
 const basic=sub==='warmup'||(!api.db.studio?.pro_circuit?.draft&&api.db.studio?.circuit?.draft)
 root.innerHTML=`<div class="mt-layout"><section class="ws-box">
 <form class="mt-ask"><label for="mt-text">想弄懂哪个问题？</label>
 <textarea class="ws-field" id="mt-text" rows="3" maxlength="360" placeholder="例如，I²C 加长排线后为什么读不到温度？"></textarea>
 <div class="ws-row"><button class="ws-action">提问</button><small class="ws-muted">Ctrl + Enter 提问</small></div><div class="ws-row"><select class="ws-field" id="mt-board" aria-label="接线草稿"><option value="pro">工程挑战</option><option value="warmup" ${basic?'selected':''}>基础热身</option></select><button type="button" class="ws-action alt" id="mt-inspect">检查我的电路</button></div></form>
 <div class="mt-output" aria-live="polite"></div></section>
 <aside class="mt-rail"><section class="ws-box"><h3>试试这些问题</h3>${['LED 为什么要串联限流电阻？','I²C 上拉电阻怎么选？','为什么采样时 MCU 重启？','时钟振铃怎么处理？','Verilog 怎样写选择器？'].map(q=>`<button data-sample>${q}</button>`).join('')}</section>
 <section class="ws-box"><span class="ws-tag" id="mt-mode">离线课程检索</span><h3>可选的本机 AI</h3><p class="ws-muted">默认从 96 课和术语中匹配讲解，不调用大模型。开启后用 Qwen2.5 0.5B 结合课程回答，可能有误，请对照原文。</p>
 <details><summary>下载和隐私说明</summary><p class="ws-muted">需要 WebGPU 和约 1.1 GB 可用显存。首次从 unpkg、GitHub 和 Hugging Face 下载 WebLLM 及数百 MB 模型文件，浏览器可能缓存。提问和电路读数均在本机处理，离开页面会清空本次问答并停止推理。</p></details>
 <button class="ws-action alt" id="mt-load">启用本机 AI · 首次下载数百 MB</button>
 <p role="status" class="ws-muted" id="mt-status"></p></section></aside></div>`
 const $=s=>root.querySelector(s)
 const input=$('#mt-text'),box=$('.mt-output'),status=$('#mt-status'),toggle=$('#mt-load'),mode=$('#mt-mode')
 let worker,ready=false,busy=false,target,timer
 function stop(info='已停止本机 AI。仍可使用课程检索。'){
  clearTimeout(timer)
  worker?.terminate();worker=null;ready=busy=false
  if(target?.isConnected)target.textContent='本机生成已停止，请参考下方课程。'
  target=null
  mode.textContent='离线课程检索'
  status.textContent=info
  toggle.textContent='启用本机 AI · 首次下载数百 MB'
 }
 toggle.onclick=()=>{
  if(worker){stop();return}
  if(!navigator.gpu||!window.isSecureContext||location.protocol==='file:'){
   status.textContent='此环境暂不可用。请用支持 WebGPU 的浏览器通过 HTTPS 或 localhost 打开。';return
  }
  const failed=()=>stop('模型加载或运行失败。请检查网络和显存，课程与电路检查仍可用。')
  try{
   worker=new Worker('mentor-worker.js?v=1',{type:'module'})
   toggle.textContent='取消加载';status.textContent='正在检查设备并加载模型…'
   worker.onerror=failed
   worker.onmessage=({data})=>{
    if(data.type==='failure'){if(data.gpu)stop('当前设备未提供 WebGPU 适配器，仍可使用课程检索。');else failed();return}
    if(data.type==='progress')status.textContent='正在准备本机模型… '+data.progress+'%'
    if(data.type==='ready'){
     ready=true;status.textContent='下次提问时使用本机模型。';mode.textContent='本机 AI 已启用';toggle.textContent='关闭本机 AI'
    }
    if(data.type==='reply'){
     clearTimeout(timer)
     if(target?.isConnected)target.textContent=data.answer
     busy=false;target=null
    }
   }
   worker.postMessage({type:'init'})
  }catch{failed()}
 }
 const begin=q=>{
  input.value=''
  const node=document.createElement('article')
  node.innerHTML=`<p class="mt-bubble">${esc(q)}</p>`
  box.querySelector('.mt-empty')?.remove()
  box.prepend(node)
  if(box.children.length>6)box.lastElementChild.remove()
  return node
 }
 function show(q,n,others=[],diagnosis='',warmup=false){
  const node=begin(q),doc=window.lessonIdeas[n]
  if(!doc){
   node.insertAdjacentHTML('beforeend','<p>暂时没找到可靠的课程依据。试试输入器件名称、遇到的现象或接口类型。</p>');return
  }
  current=n
  const context=[doc.meaning,doc.base,doc.why,doc.example].join('\n')
  node.insertAdjacentHTML('beforeend',`${diagnosis?`<p class="ws-warn">${esc(diagnosis)}</p>`:''}
  ${ready&&!busy?'<div class="mt-ai"><b>本机 AI · 请核对</b><p>正在生成回答…</p></div>':''}
  <h3>第 ${serial(n)} 课 · ${title(n)}</h3><p>${esc(doc.meaning)}</p><p>${esc(doc.why)}</p>
  <details ${/例|算|公式/.test(q)?'open':''}><summary>看一个例子</summary><p>${esc(doc.example)}</p></details>
  <div class="ws-row"><a class="link" href="#lesson/${n}/1">原理与推导 →</a><a class="link" href="#lesson/${n}/2">做实验 →</a>${diagnosis?`<a class="link" href="#studio/circuit${warmup?'/warmup':''}">回去改电路 →</a>`:''}</div>
  <div class="mt-check"><b>试着判断</b><p>${esc(doc.question)}</p><div class="ws-row">${doc.choices.map((v,i)=>`<button class="ws-action alt" data-check="${i}">${esc(v)}</button>`).join('')}</div><div role="status"></div></div>
  ${others.length?`<div class="mt-other">其他可能相关的课程 ${others.map(v=>`<button class="link" data-related="${v.n}">${title(v.n)}</button>`).join('')}</div>`:''}`)
  node.querySelectorAll('[data-check]').forEach((b,i)=>b.onclick=()=>{
   const out=node.querySelector('[role=status]')
   out.className=doc.correct===i?'ws-ok':'ws-warn'
   out.textContent=(doc.correct===i?'判断正确。':'再想一想。')+doc.answer
  })
  node.querySelectorAll('[data-related]').forEach(b=>b.onclick=()=>show(q,+b.dataset.related))
  if(ready&&busy)node.insertAdjacentHTML('afterbegin','<small class="ws-muted">模型正在回答上一题，本题先显示课程讲解。</small>')
  const area=node.querySelector('.mt-ai p')
  if(area){
   target=area;busy=true
   worker.postMessage({type:'ask',lesson:diagnosis+'\n'+context,question:q})
   timer=setTimeout(()=>stop('本次推理超时，已回到课程检索。'),90000)
  }
 }
 function ask(q){
  if(!q.trim()){input.focus();return}
  const matches=rank(q)
  const follow=current&&/^(再|举个|怎么算|那|接着|具体|换个|为什么[？?]?$|举例|用公式|这[个样里])/.test(q)
  show(q,follow?current:matches[0]?.n,follow?matches:matches.slice(1))
 }
 $('.mt-ask').onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
 input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();ask(input.value.trim())}}
 root.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{ask(b.textContent);box.scrollIntoView({block:'start'})})
 $('#mt-inspect').onclick=async()=>{
  const b=$('#mt-inspect');b.disabled=true
  try{
   const warmup=$('#mt-board').value==='warmup'
   const info=await api.inspectCircuit(warmup)
   if(root.isConnected)show('检查接线 · '+(warmup?'基础热身':'工程挑战'),info.lesson,[],info.text,warmup)
  }catch{api.toast('电路模块暂时无法读取，请重试。')}
  finally{b.disabled=false}
 }
 if(current)show(courses[current-1].title+' 的关键是什么？',current)
 else box.innerHTML='<div class="mt-empty"><b>从一个现象开始</b><p>提问后可以查看原理和例题，接着做一道判断题。也可以检查电路搭建台中最近保存的接线。</p></div>'
 return ()=>stop()
}
})()
