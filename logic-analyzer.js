// Ideal captures. Each lane stores [nanoseconds, new level]. The decoder samples
// these same transitions independently of the visible interval and resolution.
;(()=>{
'use strict'
const names=['UART 采样漂移','I²C 应答与拉伸','SPI 采样相位','建立与保持余量']
const colors=['#6cedcd','#ffcc76','#93bfff','#ef9cff']
const range=n=>Array.from({length:n},(_,i)=>i)
const hex=x=>'0x'+x.toString(16).toUpperCase().padStart(2,'0')
const bits=(x,n=8)=>range(n).map(i=>x>>(n-1-i)&1)
const word=arr=>arr.reduce((v,b)=>v*2+b,0)
const lane=(name,idle)=>({name,edges:[[0,idle]]})
const set=(ch,t,v)=>{if(ch.edges.at(-1)[1]!==v)ch.edges.push([t,v])}
const level=(ch,t)=>ch.edges.findLast(([x])=>x<=t)[1]
const triggers=(ch,high)=>ch.edges.slice(1).filter(e=>e[1]===high).map(e=>e[0])
const round=n=>+n.toFixed(4)
const metric=(name,value,unit,tolerance,hint)=>({name,value,unit,tolerance,hint})
const code=(name,value,hint)=>metric(name,hex(value),'HEX',0,hint)
const choice=(ok,...all)=>({ok,all})
function uart(v){
 const [period,rx,offset,byte]=[
  [8000,8400,400,0x35],[10000,9400,200,0x4d],
  [16000,16600,400,0x27],[20000,19800,400,0x59]
 ][v]
 const tx=lane('TX',1),samples=lane('采样',0),start=period
 const frame=b=>[0,...bits(b).reverse(),1]
 ;[...frame(byte),...frame(0xa6)].forEach((b,i)=>set(tx,start+i*period,b))
 const strobe=i=>start+offset+rx*(i+.5)
 range(10).forEach(i=>{set(samples,strobe(i),1);set(samples,strobe(i)+period/8,0)})
 const stop=strobe(9)-start
 const margin=Math.min(stop-9*period,10*period-stop)/1000
 const condition=stop<9*period?1:stop>=10*period?2:margin<2.5?3:0
 return {
  title:'连续发送时，停止位还能采准吗？',
  prompt:`TX 连发两帧 8N1，低位先行。首帧最低位为 1，最高位为 0。接收器识别起始沿固定晚 ${offset/1000} µs，位周期 ${rx/1000} µs，在各位中心采样。第二行用上升沿标出了首帧的十次采样。要求停止位采样点距两侧边界都至少 2.5 µs。`,
  unit:'µs',scale:1000,lanes:[tx,samples],end:period*22,
  evidence:'框出首帧起始低脉冲，A 取 TX 下降沿，B 取紧随的上升沿。',
  marks:[[0,start],[0,start+period]],
  decode:['按游标间隔从起始沿解码','按接收采样脉冲解码'],
  sample(mode,delta){
   if(!mode&&!delta)return null
   const times=mode?triggers(samples,1):range(10).map(i=>start+delta*(i+.5))
   if(times.at(-1)>period*22)return null
   return {ch:0,times,labels:['起',...range(8).map(i=>'D'+i),'停']}
  },
  fields:[
   code('首帧发出的字节',byte,'排除起止位，按 D7 到 D0 排列。采样脉冲可能已偏离位中心。'),
   metric('实测发送波特率',1e9/period,'Bd',1,'用发送端位宽换算每秒符号数，注意时间单位。'),
   metric('停止位最小余量',margin,'µs',.01,'从发送起始沿算起，推到第十个接收采样点，再与两侧边界比较。')
  ],
  note:'停止位余量为采样点距左右边界的有符号距离中的较小值，落在窗外记负数。',
  decision:choice(condition,'两侧都满足余量要求','提前采到最高数据位','滞后采到下一帧起始位','仍在停止位内，但余量不足'),
  why:`发端每位 ${period/1000} µs。接收停止位采样时刻是 ${offset/1000} + 9.5 × ${rx/1000} = ${stop/1000} µs，均从首帧起始沿算起。停止位区间为 ${9*period/1000} 到 ${10*period/1000} µs。用连续两帧复测，避免空闲高电平掩盖越界。`
 }
}
function i2c(v){
 const [address,low,extension,pos,ack]=[
  [0x48,3000,6500,8,0],[0x52,2000,8000,12,1],
  [0x3c,4000,5500,16,0],[0x2d,2500,7000,3,1]
 ][v]
 const scl=lane('SCL',1),sda=lane('SDA',1)
 set(sda,1000,0)
 let t=3000
 const data=[...bits(address,7),0,0,...bits(0x93+v),ack]
 data.forEach((b,k)=>{
  set(scl,t,0);set(sda,t+750,b)
  t+=low+(k===pos?extension:0)
  set(scl,t,1);t+=2000
 })
 set(scl,t,0);set(sda,t+750,0);set(scl,t+low,1);set(sda,t+low+1500,1)
 const starts=triggers(scl,0),rises=triggers(scl,1)
 const ticks=Math.ceil((low+extension)*115/50000)
 return {
  title:'总线为什么会超时？',
  prompt:'一次 7 位地址写事务包含地址帧和一帧数据。总线上只有一次额外的 SCL 低电平拉伸，其他低脉宽一致。旧固件的超时保护在本次采集时已关闭。新门限至少为实测最长连续低脉宽的 115%，定时器每 0.5 µs 加 1。判读两帧的接收端应答。',
  unit:'µs',scale:1000,lanes:[scl,sda],end:t+low+3500,
  evidence:'框出 SCL 最长低电平，A 取下降沿，B 取随后上升沿。',
  marks:[[0,starts[pos]],[0,rises[pos]]],
  decode:['SCL 上升沿采样 SDA','SCL 下降沿前采样 SDA'],
  sample(mode){
   return {ch:1,times:mode?starts.slice(1).map(x=>x-1):rises.slice(0,18),
    labels:range(18).map(i=>i===7?'R/W':i===8||i===17?'应答':i<7?'A'+(6-i):'D'+(16-i))}
  },
  fields:[
   code('从机 7 位地址',address,'地址后还有一个读写方向位，不能把它并入地址。'),
   metric('额外拉伸时长',extension/1000,'µs',.01,'从最长低脉宽中减去未拉伸低脉宽。'),
   metric('最小门限计数',ticks,'个',0,'保护对象为完整低电平。先加 15% 余量，再换算为整计数并向上取整。')
  ],
  note:'按原始波形判读。最后一次为产生停止条件而释放 SCL，不属于应答位。',
  decision:choice(ack,'地址与数据都有应答','地址有应答，数据没有应答','地址没有应答，数据有应答','两帧都没有应答'),
  why:`首字节 ${hex(address<<1)}，右移一位得地址。第 9、18 个时钟高电平时 SDA 分别为 0、${ack}，低电平表示 ACK。普通低脉宽 ${low/1000} µs，最长 ${(low+extension)/1000} µs。门限按完整时长乘 1.15，再除以 0.5 µs 向上取整。`
 }
}
function spi(v){
 const [mode,half,delay,byte]=[
  [1,25,18,0x59],[2,30,15,0xa3],[3,20,16,0x6b],[0,40,26,0x96]
 ][v]
 const idle=mode>>1,phase=mode&1
 const cs=lane('/CS',1),clk=lane('SCLK',idle),miso=lane('MISO',1-(byte>>7)),mosi=lane('MOSI',0)
 const start=2*half,launch=i=>start+(2*i+phase)*half
 set(cs,start,0);set(cs,start+17*half,1)
 range(16).forEach(i=>set(clk,start+(i+1)*half,idle^(1-i%2)))
 bits(byte).forEach((b,i)=>{
  set(miso,launch(i)+delay,b)
  set(mosi,launch(i)+2,bits(0xc5)[i])
 })
 const sampleAt=launch(1)+half
 const setup=8,jitter=2
 return {
  title:'采样边沿选对了，读数就可靠吗？',
  prompt:`从机高位先发，/CS 拉低后传输 8 位。MISO 首位由片选下降沿或第一个时钟边沿推出，其后每两沿推出一位，半周期后采样。所有输出延时相同且小于半周期。主机要求建立时间 ${setup} ns，额外扣除 ${jitter} ns 不确定度。假定固定输出延时，时钟占空比 50%。`,
  unit:'ns',scale:1,lanes:[cs,clk,miso,mosi],end:start+19*half,
  evidence:'A 取 MISO 切换到第二位的边沿，B 取应采样该位的 SCLK 边沿。',
  marks:[[2,launch(1)+delay],[1,sampleAt]],
  decode:['SCLK 上升沿读 MISO','SCLK 下降沿读 MISO'],
  sample(mode){return {ch:2,times:triggers(clk,1-mode),labels:range(8).map(i=>'D'+(7-i))}},
  fields:[
   code('从机返回字节',byte,'从第一位由谁推出判断相位。按预期采样沿读取 MISO，高位在前。'),
   metric('第二位建立余量',half-delay-setup-jitter,'ns',.05,'从数据稳定到采样之间的间隔中扣除建立时间和不确定度。'),
   metric('仅受建立限制的最高时钟',500/(delay+setup+jitter),'MHz',.01,'半个周期必须覆盖从机的输出延时、建立要求与不确定度。')
  ],
  note:'模式号为 2 × 空闲电平 + 相位。每周期第一个边沿采样为相位 0，第二个边沿采样为相位 1。按理想波形读码，负余量表示缺乏保证。',
  decision:choice(mode,'模式 0 · 空闲低，首沿采样','模式 1 · 空闲低，次沿采样','模式 2 · 空闲高，首沿采样','模式 3 · 空闲高，次沿采样'),
  why:`时钟空闲为${idle?'高':'低'}，首位由${phase?'第一个时钟边沿':'片选下降沿'}推出。半周期 ${half} ns，输出延时 ${delay} ns。有效建立时间 ${half-delay} ns，需扣除 ${setup+jitter} ns。最短周期为 2 × (${delay} + ${setup+jitter}) ns。`
 }
}
function timing(v){
 const [offsets,initial,worst]=[
  [[-12,3,-9,-13,8],0,'hold'],[[8,-3,-9,5,-10],1,'setup'],
  [[-4,12,-13,9,-11],1,'setup'],[[-8,6,10,-12,-15],0,'hold']
 ][v]
 const clock=lane('CLK',0),data=lane('D',initial)
 const rises=range(5).map(i=>40*(i+1))
 const changes=offsets.map((n,i)=>rises[i]+n)
 rises.forEach((t,i)=>{set(clock,t,1);set(clock,t+20,0);set(data,changes[i],initial^(1-i%2))})
 const early=Math.max(...offsets.filter(n=>n<0)),late=Math.min(...offsets.filter(n=>n>0))
 const su=-early-6,hold=late-5,k=offsets.indexOf(worst==='hold'?late:early)
 const sampled=word(rises.map(t=>level(data,t)))
 return {
  title:'加延时能同时修好两项时序吗？',
  prompt:'按 CLK 上升沿锁存 D，建立要求 5 ns、保持要求 4 ns，每项再扣 1 ns 不确定度。只评估图中的 5 个上升沿，画面外没有更近的数据跳变。允许将整条数据波形统一平移 δ ns，正值为延后，负值为提前。修正须保持各边沿采到的位不变。',
  unit:'ns',scale:1,lanes:[clock,data],end:240,
  evidence:worst==='hold'?'框出最短保持间隔。A 取 CLK 上升沿，B 取紧随的 D 跳变。':'框出最短建立间隔。A 取 D 跳变，B 取紧随的 CLK 上升沿。',
  marks:worst==='hold'?[[0,rises[k]],[1,changes[k]]]:[[1,changes[k]],[0,rises[k]]],
  decode:['CLK 上升沿读 D','CLK 下降沿读 D'],
  sample(mode){return {ch:1,times:triggers(clock,1-mode),labels:range(5).map(i=>'D'+(4-i))}},
  fields:[
   code('五位采样字',sampled,'第一个上升沿的读数放在最高位。'),
   metric('最坏建立余量',su,'ns',.01,'检查所有上升沿与前一数据边沿的时间差，取最短值，并扣除建立时间和不确定度。'),
   metric('最坏保持余量',hold,'ns',.01,'检查所有上升沿与后一数据边沿的时间差，取最短值，并扣除保持时间和不确定度。')
  ],
  note:'把五次理想读数从左到右组成一个五位无符号字，第一次读数为最高位。负余量表示有风险。',
  decision:choice(su+hold<0?3:su<0?2:hold<0?1:0,'当前两项均满足，无需平移','只能延后 D 才能满足','只能提前 D 才能满足','固定平移无解，需调整路径'),
  why:`建立最短 ${-early} ns，保持最短 ${late} ns。将 D 延后 δ 后，建立余量会减 δ，保持余量会加 δ。要求 ${-hold} ≤ δ ≤ ${su} ns，${-hold>su?'区间为空，需调整路径。':'可在区间内选取修正量。'}`
 }
}
const scenarios=[uart,i2c,spi,timing]
const sameMarks=(p,m)=>m.every(([ch,t],i)=>p?.[i]?.[0]===ch&&p[i][1]===t)
function assess(q,st){
 const problems=[]
 if(!sameMarks(st.pins,q.marks))problems.push('游标证据与要求不一致。核对通道、边沿先后和对应的位。')
 q.fields.forEach(({name,value,unit,tolerance,hint},i)=>{
  const s=st.values[i].trim().replace(/[−－]/g,'-').replace('。','.')
  const ok=unit==='HEX'?/^(0x)?[\da-f]{1,2}$/i.test(s)&&hex(parseInt(s,16))===value:
   /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(+s-value)<=tolerance+1e-9
  if(!ok)problems.push(name+'需复核。'+hint)
 })
 if(st.pick!==q.decision.ok)problems.push('工程判断需复核。注意解码的采样沿和题设边界。')
 return problems
}
const clamp=(n,max,min=0)=>Math.max(min,Math.min(max,n))
const valid=(n,max=4)=>Number.isInteger(n)&&n>=0&&n<max
function restore(data,id){
 const variant=valid(data?.variant)?data.variant:0
 const q=scenarios[id](variant)
 const z=valid(data?.z,5)?data.z:0
 const pins=[0,1].map(i=>{
  const point=data?.pins?.[i]
  if(!Array.isArray(point)||!valid(point[0],q.lanes.length)||!q.lanes[point[0]].edges.slice(1).some(([t])=>t===point[1]))return null
  return point.slice(0,2)
 })
 return {
  variant,pins,z,view:Number.isFinite(data?.view)?clamp(data.view,q.end-(q.end/2**z)):0,
  mode:valid(data?.mode,3)?data.mode:0,active:valid(data?.active,2)?data.active:0,
  pick:valid(data?.pick)?data.pick:-1,submitted:data?.submitted===true,
  values:range(3).map(i=>typeof data?.values?.[i]==='string'?data.values[i].slice(0,18):'')
 }
}
const variantName=v=>'ABCD'[v]
const unit=(q,t)=>round(t/q.scale)+' '+q.unit
const edgeText=(q,i,[t,b])=>`${q.lanes[i].name} ${b?'↑':'↓'} ${unit(q,t)}`
const delta=st=>st.pins.every(Boolean)?Math.abs(st.pins[0][1]-st.pins[1][1]):0
const span=(q,st)=>q.end/2**st.z
const decode=(q,st)=>st.mode?q.sample(st.mode-1,delta(st)):null
const header=30,row=61
function wave(q,st,w){
 const h=header+q.lanes.length*row
 const margin=w<450?54:70,width=w-margin-12
 const left=st.view,right=left+span(q,st)
 const x=t=>margin+(t-left)/(right-left)*width
 const y=(i,b)=>header+i*row+(b?14:47)
 const visible=t=>left<=t&&t<=right
 const steps=width<400?2:width<600?4:8
 const grid=range(steps+1).map(i=>{
  const t=left+i*(right-left)/steps
  return `<path d="M${x(t)} 24V${h}" stroke="#324463" stroke-dasharray="3 4"/><text x="${x(t)}" y="16" text-anchor="${i===steps?'end':i?'middle':'start'}" fill="#adc0d8">${round(t/q.scale)}</text>`
 }).join('')
 const lanes=q.lanes.map((ch,i)=>{
  const path=ch.edges.slice(1).filter(([t])=>t>left&&t<=right).map(([t,b])=>`H${x(t)}V${y(i,b)}`).join('')
  return `<rect x="${margin}" y="${header+i*row}" width="${width}" height="${row}" fill="${i%2?'#132740':'#162b46'}" fill-opacity=".55"/>
   <text x="9" y="${header+i*row+35}" fill="${colors[i]}" font-weight="700">${ch.name}</text>
   <path d="M${margin} ${y(i,level(ch,left))}${path}H${x(right)}" fill="none" stroke-width="2" stroke="${colors[i]}"/>`
 }).join('')
 const points=decode(q,st)
 const markers=points?points.times.filter(visible).map(t=>`<circle cx="${x(t)}" cy="${y(points.ch,level(q.lanes[points.ch],t))}" r="3.8" fill="#fff" stroke="#10233e" stroke-width="1.6"/>`).join(''):''
 const pins=st.pins.map((p,i)=>{
  if(!p||!visible(p[1]))return ''
  const a=x(p[1]),col=i?'#ffae82':'#8cdaff',by=i?h-22:20
  return `<g><path d="M${a} 25V${h}" stroke-width="1.6" stroke="${col}" stroke-dasharray="6 3"/>
   <rect x="${a-9}" y="${by}" width="18" height="19" fill="${col}" rx="4"/><text text-anchor="middle" x="${a}" y="${by+14}" fill="#112845" font-weight="700">${'AB'[i]}</text>
   <circle cx="${a}" cy="${header+p[0]*row+row/2}" r="5.5" fill="${col}" stroke="#132742" stroke-width="2"/></g>`
 }).join('')
 const [a,b]=st.pins.map(pin=>pin?x(clamp(pin[1],right,left)):0)
 const highlight=delta(st)?`<rect y="${header}" x="${Math.min(a,b)}" width="${Math.abs(b-a)}" height="${h-header}" fill="#9abaff" opacity=".13"/>`:''
 return {margin,width,height:h,html:`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="数字波形，横轴为时间。下方可用菜单选择全部跳变。"><text x="9" y="16" fill="#adc0d8">${q.unit}</text>${lanes}${grid}${highlight}${markers}${pins}</svg>`}
}
function csv(q){
 const ts=[...new Set([...q.lanes.flatMap(ch=>ch.edges.map(e=>e[0])),q.end])].sort((a,b)=>a-b)
 return [['时间 (ns)',...q.lanes.map(ch=>ch.name)].join(','),...ts.map(t=>[t,...q.lanes.map(ch=>level(ch,t))].join(','))].join('\r\n')
}
window.HWLogic=(root,api)=>{
 const draft=api.load(old=>({variants:scenarios.map((_,i)=>{
  const v=old?.variants?.[i]
  return valid(v)?(v+1)%4:1
 })}))
 const variants=scenarios.map((_,i)=>valid(draft?.variants?.[i])?draft.variants[i]:0)
 const traces=scenarios.map((_,i)=>range(4).map(v=>restore({...draft?.traces?.[i]?.[v],variant:v},i)))
 let id=valid(api.task-1)?api.task-1:valid(draft?.id)?draft.id:0
 let st,q,geometry,drag
 const $=sel=>root.querySelector(sel)
 const all=sel=>root.querySelectorAll(sel)
 const save=()=>api.save({id,variants,traces},id+1)
 const observer=new ResizeObserver(()=>{if(root.isConnected&&$('.la-canvas'))draw()})
 function render(){
  observer.disconnect()
  drag=null
  st=traces[id][variants[id]];q=scenarios[id](st.variant)
  const solved=api.marks()
  const edges=q.lanes.map((ch,i)=>`<optgroup label="${ch.name}">${ch.edges.slice(1).map(e=>`<option value="${i},${e[0]}">${edgeText(q,i,e)}</option>`).join('')}</optgroup>`).join('')
  root.innerHTML=`<div class="la-root">
    <div class="la-tabs">${names.map((label,i)=>`<button type="button" class="ws-action alt" data-la-task="${i+1}" aria-pressed="${id===i}">${solved.includes(String(i+1))?'✓':'0'+(i+1)} ${label}</button>`).join('')}</div>
    <div class="la-layout">
     <div class="la-lab">
      <section class="la-intro ws-box">
       <div class="la-flex"><span class="ws-tag">工况 ${variantName(st.variant)} · 共 4 组</span>
        <button class="link" data-la="swap">切换至工况 ${variantName((st.variant+1)%4)} ⇄</button></div>
       <h2>${q.title}</h2><p>${q.prompt}</p><p class="la-mobile-proof">${q.evidence}</p>
      </section>
      <section class="la-scope">
       <div class="la-toolbar">
        <span class="la-live">${id===3?'时序':names[id].split(' ')[0]} · ${q.lanes.length} 通道</span>
        <div class="la-zoom"><button data-la="out" aria-label="缩小">−</button><b data-zoom></b><button data-la="in" aria-label="放大">＋</button><button data-la="fit">全景</button></div>
       </div>
       <div class="la-canvas"></div>
       <input type="range" data-pan min="0" max="1000" step="1" aria-label="左右移动时间窗">
       <div class="la-tools">
        <span class="la-delta" role="status"></span>
        <button data-la="clear">清除游标</button><button data-la="csv">导出 CSV</button>
       </div>
       <div class="la-pins">${['A','B'].map((name,i)=>`<div><button data-pin="${i}" aria-label="选择游标 ${name}">${name}</button><select aria-label="游标 ${name} 的边沿" data-edge="${i}"><option value="">选择边沿</option>${edges}</select></div>`).join('')}</div>
       <div class="la-decode"><label>解码方式<select data-decode><option value="0">不解码</option>${q.decode.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('')}</select></label><div data-reads></div></div>
      </section>
      <p class="la-help">点波形自动吸附当前通道最近的跳变，依次设置 A、B。按住拖动或用菜单精调，放大后可滑动时间窗。收集任一工况的完整证据并答对即可通过，四组分别保留草稿。理想数字仿真不含模拟噪声。</p>
     </div>
     <form class="ws-box la-panel">
       <h3>提交测量证据</h3><p class="la-proof">${q.evidence}</p>
       ${q.fields.map(({name,unit,tolerance},i)=>`<label class="la-field"><span>${name}<small>${unit}</small></span>
       <input class="ws-field" autocomplete="off" data-result="${i}" maxlength="18" placeholder="${unit==='HEX'?'十六进制，如 0x2F':tolerance?'容差 ±'+tolerance+' '+unit:'精确整数'}" value="${api.esc(st.values[i])}"></label>`).join('')}
       <p class="la-tip">${q.note}</p>
       <fieldset><legend>工程判断</legend>${q.decision.all.map((s,i)=>`<label><input type="radio" name="decision" value="${i}" ${i===st.pick?'checked':''}>${s}</label>`).join('')}</fieldset>
       <button class="ws-action" type="submit">提交并检查</button>
       <div class="la-feedback" role="status"></div>
     </form>
    </div></div>`
  const canvas=$('.la-canvas')
  $('[data-decode]').value=st.mode
  $('[data-decode]').onchange=e=>{st.mode=+e.currentTarget.value;draw();save()}
  $('[data-pan]').oninput=e=>{st.view=+e.currentTarget.value/1000*(q.end-span(q,st));draw();save()}
  all('[data-la-task]').forEach(el=>el.onclick=()=>{id=+el.dataset.laTask-1;render();save()})
  all('[data-pin]').forEach((el,i)=>el.onclick=()=>{st.active=i;draw();save()})
  all('[data-edge]').forEach((el,i)=>el.onchange=()=>{
   st.pins[i]=el.value?el.value.split(',').map(Number):null
   if(st.pins[i]){center(st.pins[i][1]);st.active=1-i}
   edit()
  })
  all('[data-la]').forEach(el=>el.onclick=()=>action(el.dataset.la))
  all('[data-result]').forEach((el,i)=>el.oninput=()=>{st.values[i]=el.value;edit(false)})
  all('[name=decision]').forEach((el,i)=>el.onchange=()=>{st.pick=i;edit(false)})
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   canvas.setPointerCapture(e.pointerId)
   drag=e.pointerId
   locate(e)
  }
  canvas.onpointermove=e=>{if(drag===e.pointerId)locate(e)}
  canvas.onlostpointercapture=e=>{
   if(drag!==e.pointerId)return
   drag=null;st.active=1-st.active;edit()
  }
  $('.la-panel').onsubmit=e=>{
   e.preventDefault()
   if(st.pins.includes(null)||st.pick===-1||st.values.some(s=>!s.trim())){
    $('.la-feedback').innerHTML='<div class="ws-warn">请放好 A、B 两个游标，填完三个数值并选择判断。</div>'
   }else if(!st.submitted){
    st.submitted=true
    const ok=!assess(q,st).length
    api.attempt?.(id+1,ok)
    if(ok){
     api.complete(id+1)
     $(`[data-la-task="${id+1}"]`).textContent='✓ '+names[id]
    }
    save();feedback()
   }
   $('.la-feedback').scrollIntoView({block:'nearest'})
  }
  draw();feedback();observer.observe(canvas)
 }
 function feedback(){
  const area=$('.la-feedback')
  if(!st.submitted){area.replaceChildren();return}
  const errors=assess(q,st)
  if(errors.length){
   area.innerHTML=`<div class="ws-warn"><b>尚未通过</b>${errors.map(e=>`<p>${e}</p>`).join('')}</div>`;return
  }
  const done=api.marks()
  const next=range(4).map(i=>(id+i+1)%4).find(k=>!done.includes(String(k+1)))
  area.innerHTML=`<div class="ws-ok"><b>已通过 · ${q.decision.all[st.pick]}</b>
    <p>${q.fields.map(f=>f.unit==='HEX'?f.value:round(f.value)+' '+f.unit).join(' / ')}</p>
    <p>${q.why}</p></div>
    ${next===undefined?'<a class="ws-action alt" href="#studio">回到工程实训</a>':'<button type="button" class="ws-action alt" data-next>下一项未完成的任务 →</button>'}`
  if(next!==undefined)$('[data-next]').onclick=()=>{id=next;render();save();root.scrollIntoView({block:'start'})}
 }
 function edit(update=true){
  st.submitted=false
  $('.la-feedback').replaceChildren()
  if(update)draw()
  save()
 }
 function center(t){st.view=clamp(t-span(q,st)/2,q.end-span(q,st))}
 function locate(e){
  const rect=$('.la-canvas').getBoundingClientRect()
  const ch=clamp(Math.floor((e.clientY-rect.top-header)/row),q.lanes.length-1)
  const t=st.view+clamp((e.clientX-rect.left-geometry.margin)/geometry.width,1)*span(q,st)
  const near=q.lanes[ch].edges.slice(1).filter(([x])=>x>=st.view&&x<=st.view+span(q,st))
  if(!near.length)return
  const [edge]=near.reduce((a,b)=>Math.abs(a[0]-t)<=Math.abs(b[0]-t)?a:b)
  st.pins[st.active]=[ch,edge]
  draw()
 }
 function action(key){
  if(key==='csv')return api.download(`${names[id]}-${variantName(st.variant)}.csv`,csv(q),'text/csv')
  if(key==='swap'){
   variants[id]=(variants[id]+1)%4
   render();save();return
  }
  if(key==='clear'){st.pins=[null,null];st.active=0;edit();return}
  const target=st.pins[st.active]?.[1]??st.pins[1-st.active]?.[1]??st.view+span(q,st)/2
  st.z=key==='fit'?0:clamp(st.z+(key==='in'?1:-1),4)
  center(target);draw();save()
 }
 function draw(){
  const canvas=$('.la-canvas')
  geometry=wave(q,st,canvas.clientWidth||288)
  canvas.innerHTML=geometry.html
  $('[data-zoom]').textContent=2**st.z+'×'
  $('[data-la=out]').disabled=!st.z
  $('[data-la=in]').disabled=st.z===4
  $('[data-pan]').disabled=!st.z
  $('[data-pan]').value=st.z?Math.round(1000*st.view/(q.end-span(q,st))):0
  $('.la-delta').textContent='Δt　'+(st.pins.every(Boolean)?unit(q,delta(st)):'—')
  all('[data-pin]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===st.active)))
  all('[data-edge]').forEach((el,i)=>el.value=st.pins[i]?.join(',')||'')
  const points=decode(q,st)
  $('[data-reads]').innerHTML=!st.mode?'':!points?'<small>请先选出合理的单个位宽作为游标间隔。</small>':
    `<div class="la-bits">${points.times.map((t,i)=>`<button title="${unit(q,t)}" data-bit="${i}"><small>${points.labels[i]}</small><b>${level(q.lanes[points.ch],t)}</b></button>`).join('')}</div><small>白点表示采样时刻。点击位值可定位到该位。</small>`
  all('[data-bit]').forEach((el,i)=>el.onclick=()=>{
   st.z=Math.max(st.z,2);center(points.times[i]);draw();save()
  })
 }
 render()
 return ()=>observer.disconnect()
}
})()
