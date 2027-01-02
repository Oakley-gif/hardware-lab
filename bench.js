// Instrument bench, ideal source → RC. Time in μs and voltage in volts.
;(()=>{
'use strict'
const waves=['正弦波','方波','三角波'], nodes=['GND','IN','OUT']
const ranges={
  wave:[0,1,2], freq:[100,250,500,1000,1592,2000,5000,10000], pp:[.5,1,1.5,2,3,4],
  bias:[-1,-.5,0,.5,1,1.5,2], time:[10,20,50,100,200,500,1000,2000],
  volt:[.1,.2,.5,1,2], trig:[-1,-.5,0,.5,1,1.5,2,2.5,3], edge:[0,1],
  red:[1,2,0], black:[0,1,2], ac:[0,1], task:[0,1,2,3]
}
const initial={wave:0,freq:1000,pp:2,bias:0,time:200,volt:.5,trig:0,edge:0,red:2,black:0,ac:1,task:0}
const fixed=(v,d=3)=>(Math.abs(v)<.5*10**-d?0:v).toFixed(d)
const fmtT=t=>Math.abs(t)>=1000?(t/1000)+' ms':t+' μs'
const pathIcons=['M1 10 C5 -1 12 -1 16 10 S27 21 31 10','M1 16V4H16V16H31V4','M1 10 8.5 2 23.5 18 31 10']
const list=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('')

// Capacitive and resistive AC voltages are orthogonal over a period.
// Exact periodic steady-state response, solved separately per half cycle.
function model(s) {
  const tau=s.cap||100,A=s.pp/2,T=1e6/s.freq,H=T/2,w=2*Math.PI*tau/T
  const d=Math.exp(-H/tau),k=Math.tanh(H/(2*tau)),r=2*tau*k/H
  const slope=2*A/H
  let outPeak,vin,rmsR,acAt
  if(s.wave===0){
    outPeak=A/Math.hypot(1,w)
    vin=A/Math.SQRT2
    rmsR=vin*w/Math.hypot(1,w)
    acAt=u=>[A*Math.sin(u*2*Math.PI),outPeak*Math.sin(u*2*Math.PI-Math.atan(w))]
  }else if(s.wave===1){
    outPeak=A*k
    vin=A
    rmsR=A*Math.sqrt(r)
    acAt=u=>{
      const sign=u<.5?1:-1, t=(u%0.5)*T
      return [sign*A,sign*(A-(A+outPeak)*Math.exp(-t/tau))]
    }
  }else{
    outPeak=A-slope*tau*Math.log(2/(1+d))
    vin=A/Math.sqrt(3)
    rmsR=slope*tau*Math.sqrt(1-r)
    acAt=u=>{
      const sign=u<.5?1:-1,t=(u%0.5)*T,x=-A+slope*t
      return [sign*x,sign*(x-slope*tau+(k+1)*slope*tau*Math.exp(-t/tau))]
    }
  }
  const vout=Math.sqrt(Math.max(0,vin*vin-rmsR*rmsR))
  const dc=(Number(s.red!==0)-Number(s.black!==0))*s.bias
  const ac=s.red===s.black?0:s.red&&s.black?rmsR:(s.red||s.black)===1?vin:vout
  const level=(s.trig-s.bias)/A,locked=Math.abs(level)<1
  let cut=0
  if(locked){
    if(s.wave===0) cut=s.edge ? .5-Math.asin(level)/(2*Math.PI):Math.asin(level)/(2*Math.PI)
    else if(s.wave===1) cut=s.edge*.5
    else cut=s.edge?(3-level)/4:(1+level)/4
  }
  const pair=t=>{
    const u=t/T+cut
    return acAt(u-Math.floor(u)).map(v=>v+s.bias)
  }
  const cycles=10*s.time/T, clipped=Math.abs(s.bias)+A>4*s.volt+1e-9
  return {A,T,cut,pair,locked,cycles,clipped,vin,vout,outPeak,dc,ac,read:s.ac?ac:dc}
}
function trace(s,m){
  const dx=60,dy=40,V=val=>160-dy*val/s.volt
  const dense=m.cycles>24
  function line(ch,color){
    if(dense){
      const peak=ch===0?m.A:m.outPeak
      return `<rect y="${V(s.bias+peak)}" width="600" height="${2*dy*peak/s.volt}" opacity=".3" fill="${color}"/>`
    }
    const xs=[]
    const steps=Math.max(600,Math.ceil(m.cycles*90))
    for(let i=0;i<=steps;i++)xs.push(600*i/steps)
    if(s.wave!==0){
      const px=dx*m.T/s.time
      for(let i=-14;i<=45;i++){
        const x=120+(i/2-m.cut)*px
        if(x>0&&x<600)xs.push(x-.0001,x+.0001)
      }
      xs.sort((a,b)=>a-b)
    }
    const pts=xs.map(x=>x.toFixed(3)+','+V(m.pair((x-120)*s.time/dx)[ch]).toFixed(2))
    return `<polyline fill="none" stroke="${color}" stroke-width="2.7" stroke-linejoin="round" points="${pts.join(' ')}"/>`
  }
  const cross=V(s.trig),marker=m.locked?'#93c8ff':'#ffb383'
  return `<svg class="hvb-screen" viewBox="0 0 665 362" role="img" aria-label="双通道波形，横向每格 ${fmtT(s.time)}，纵向每格 ${s.volt} V，${m.locked?'触发锁定':'未触发'}${m.clipped?'，显示超量程':''}">
   <g transform="translate(53 8)">
    <rect width="600" height="320" fill="#091b32"/>
    <g stroke="#29435f" fill="none">
     ${list(11,i=>`<path d="M${i*dx} 0v320"/>`)}
     ${list(9,i=>`<path d="M0 ${i*dy}h600"/>`)}
    </g>
    <path stroke="#617b9a" d="M0 160h600M120 0v320 ${list(49,i=>`M${12*(i+1)} 157v6`)} ${list(39,i=>`M117 ${8*(i+1)}h6`)}"/>
    <g font-size="19" font-family="Consolas, monospace" fill="#b6cce4">
     ${list(5,i=>`<text text-anchor="end" x="-8" y="${i*80+6}">${+fixed((4-2*i)*s.volt,1)}</text>`)}
     ${list(6,i=>`<text text-anchor="${i===5?'end':'middle'}" x="${i*120}" y="345">${(i-1)*s.time}</text>`)}
    </g>
    <svg width="600" height="320" overflow="hidden">
      ${line(0,'#ffda68')}${line(1,'#58efd0')}
      ${cross>=0&&cross<=320?`<path d="M0 ${cross}h600" stroke="${marker}" stroke-dasharray="7 6" stroke-opacity=".74"/><path d="M600 ${cross-8}v16l-13-8Z" fill="${marker}"/>`:''}
      ${m.locked&&!dense?`<circle cx="120" cy="${cross}" r="5" fill="#0a1e34" stroke="${marker}" stroke-width="2"/>`:''}
    </svg>
    <path d="M110 -5h20l-10 14Z" fill="${marker}"/>
   </g></svg>`
}
function diagram(s){
  const pin=[[192,105],[64,44],[247,44]],p=pin[s.red],q=pin[s.black]
  return `<svg viewBox="0 0 344 145" role="img" aria-label="输入 IN 经一千欧电阻接到 OUT，OUT 经${s.cap?'未知':'一百纳法'}电容接地，红笔接 ${nodes[s.red]}，黑笔接 ${nodes[s.black]}">
    <g stroke="#426386" stroke-width="2.5" fill="none" stroke-linejoin="round">
     <path d="M30 56V44H122v-7h64v7h108v26M122 44v7h64v-7 M278 70h32M278 78h32M294 78v27H30V92M192 105v10m-13 0h26m-22 6h18m-14 6h10"/>
     <circle cx="30" cy="74" r="18"/><path d="${pathIcons[s.wave]}" transform="translate(14 64) scale(.83 1) translate(3 0)"/>
    </g>
    <g text-anchor="middle" font-size="15" font-weight="600">
     <text x="64" y="22" fill="#995907">IN</text><text x="247" y="22" fill="#006d65">OUT</text>
     <text x="154" y="22">1 kΩ</text><text x="239" y="85">${s.cap?'C = ?':'100 nF'}</text><text x="238" y="127">GND</text>
    </g>
    ${pin.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#193458" stroke-width="2.5"/>`).join('')}
    ${[p,q].map(([x,y],i)=>`<path d="M${i?314:30} 140 Q${i?214:124} 140 ${x+(i?17:-17)} ${y+18} L${x} ${y}" stroke="${i?'#14243d':'#dd4242'}" stroke-width="3" fill="none"/>
     <path d="M${x+(i?23:-23)} ${y+24}l${i?-14:14}-15" stroke="${i?'#14243d':'#dd4242'}" stroke-linecap="round" stroke-width="9"/>`).join('')}
   </svg>`
}
const lessons=[
 ['自由调试','调节信号源，比较电阻前后的波形。试着提高频率，观察输出峰峰值怎样变化。'],
 ['锁定触发','用 CH1 下降沿触发，让屏幕完整显示 2 至 5 个周期，再量出一个周期。','μs',{wave:1,freq:2000,bias:1,trig:0,time:50,volt:1},
  '输入在 0 和 2 V 间切换。选择两者之间的触发电平，再调整每格时间。相邻两个下降沿相隔的格数乘以时基，就是周期。',
  (s,m)=>s.edge!==1?'切换到下降沿，观察零时刻边沿的方向。':!m.locked?'触发电平必须在输入的最高与最低电压之间。':m.clipped?'提高 V/格，让上下边沿都留在屏内。':m.cycles<2||m.cycles>5?'横向有 10 格，试着让整个屏幕容纳 2 至 5 个周期。':'',
  500, '相邻下降沿相差 500 μs，倒数就是 2 kHz。触发决定波形对齐的位置。'],
 ['测量偏置','把万用表接在输出和地之间，测量 OUT 相对 GND 的直流电压，保留正负号。','V',{wave:2,pp:1.5,bias:-.5,trig:-.5,red:1},
  '需要保留平均值，选直流电压档。万用表读数是红笔电位减去黑笔电位。稳态下电容不通过直流电流。',
  s=>s.ac?'交流档已经滤掉了偏置，请换到直流档。':s.red!==2||s.black!==0?'让红笔接 OUT，黑笔接 GND。':'',
  -.5, '输出平均值为 −0.500 V。电容隔断直流支路，理想电阻上的平均压降为零。'],
 ['找到截止点','保持正弦输入，选出输出峰峰值约为输入 70.7% 的频点。用万用表测 OUT 对地的交流有效值。','V',{freq:250,red:1,time:1000},
  '调高频率，直到输出峰峰值约为 1.414 V。交流档红笔接 OUT，黑笔接 GND。正弦的有效值等于峰峰值除以 2√2。',
  (s,m)=>Math.abs(m.outPeak/m.A-Math.SQRT1_2)>.01?'调节频率，让峰峰值之比接近 70.7%。':!s.ac?'请换到交流电压档，测有效值。':s.red!==2||s.black!==0?'请测 OUT 对地的交流电压。':'',
  .5,'截止频率 1/(2πRC) 约为 1592 Hz。输出为输入的 70.7%，有效值约为 0.500 V。']
]
const sel=(key,title,fmt)=>`<label>${title}<select data-v="${key}">${ranges[key].map(k=>`<option value="${k}">${fmt(k)}</option>`).join('')}</select></label>`
const volts=n=>n+' V'

const unknownCaps=[68,82,120,150]
const protocols=[null,{
 title:'方波瞬态',
 ask:'用下降沿在输入中点触发。采集 OUT 对地直流值和电阻两端交流有效值。由稳态波形求下降沿后 100 μs 的 OUT 电压、从该下降沿到 OUT 首次降至 0.8 V 所需的时间，以及电阻的周期平均功耗。',
 preset:{wave:1,pp:3,bias:1.5,freq:2000,time:50,volt:.5,trig:0,red:1},
 hint:'每个半周期只有有限的充放电时间。先从稳态峰峰值和直流分量恢复下降沿起点。电阻平均压降为零，但仍然发热。',
 fields:[['100 μs 后输出','V',.005],['下降沿到阈值','μs',.5],['平均功耗','mW',.005]],
 required:['dc','ac'],
 key(s){return !s.ac&&s.red===2&&!s.black?'dc':acrossR(s)?'ac':''},
 values(m){
  const start=1.5+m.outPeak
  return [start*Math.exp(-1),100*Math.log(start/.8),m.ac**2]
 },
 why:'下降沿时的电容电压为直流值加上半个输出峰峰值，随后按 exp(−t/RC) 衰减到低电平。阈值时间为 RC × ln(V起始/0.8 V)。电阻上的平均功耗由其交流有效值平方除以电阻得到。'
},{
 title:'未知电容反演',
 ask:'板上电容丝印缺失，R 已校准为 1 kΩ。用上升沿在输入中点触发，分别在 1 kHz 和 5 kHz 采集 OUT 对地交流有效值。用两点交叉验证 C，求 −3 dB 频率及 5 kHz 下 OUT 相对 IN 的正时间滞后。',
 preset:{wave:0,pp:2,bias:.5,freq:250,time:500,volt:.5,trig:0,red:1},
 hint:'同一电容在两个频点的幅度衰减不同。将幅值比转换成 ωRC，检查两次反推的时间常数是否接近，再从相角换算时间。',
 fields:[['实装电容','nF',1],['截止频率','Hz',8],['5 kHz 滞后','μs',.3]],
 required:[1000,5000],
 key(s){return s.ac&&s.red===2&&!s.black&&this.required.includes(s.freq)?s.freq:''},
 values(m,tau){return [tau,1e6/(2*Math.PI*tau),Math.atan(2*Math.PI*.005*tau)/(2*Math.PI*.005)]},
 why:'正弦下幅值比 g = Uout,rms / Uin,rms，ωRC = √(1/g² − 1)。两次反算的 C 应在读数精度内接近。截止频率为 1/(2πRC)，时间滞后是 arctan(ωRC)/ω，角度用弧度。'
},{
 title:'带宽与功耗边界',
 ask:'在可调频率中选出保证增益 ≥ 80%、电阻平均功耗 ≤ 0.40 mW 的最高档。R 为 1 kΩ ±5%，C 为 100 nF ±10%。用上升沿在输入中点触发，采集该档和紧邻更高档的电阻交流有效值。仪器按标称值显示，另算所选档在公差范围内的最低增益与最大功耗。',
 preset:{wave:0,pp:3,bias:1.5,freq:250,time:200,volt:.5,trig:0,red:2},
 hint:'用相量求电阻上的交流压降。功耗随频率单调增加，随电阻却未必单调。检查 R 等于容抗时的极值是否落在公差区间内。',
 fields:[['最高合格档','Hz',0],['该档最低增益','%',.1],['该档最大功耗','mW',.002]],
 required:[1000,1592],
 key(s){return acrossR(s)?s.freq:''},
 values(){
  const x=2*Math.PI*.001*1.05*110
  return [1000,100/Math.hypot(1,x),1.125*x*x/(1+x*x)/1.05]
 },
 why:'最低增益出现在 R、C 均取上限时，为 1/√(1 + (ωRC)²)。平均功耗为 Uin,ac²R/(R² + Xc²)，随 C 增大而增大。1 kHz 时最小容抗仍大于 R 上限，最大功耗也在 R、C 上限。下一档 1592 Hz 在标称值下已不达标。'
}]
function acrossR(s){return !!s.ac&&s.red+s.black===3}
function samples(protocol,key,cap){
 const s={...initial,...protocol.preset,cap}
 if(key==='dc')Object.assign(s,{red:2,black:0,ac:0})
 else if(key==='ac'||protocol===protocols[3])Object.assign(s,{red:1,black:2})
 else Object.assign(s,{red:2,black:0})
 if(typeof key==='number')s.freq=key
 return model(s)
}
function auditLog(old){
 return protocols.map((t,i)=>{
  if(!t)return null
  const previous=old.logs?.[i]
  const keys=i===3?ranges.freq:t.required
  const captures=keys.filter(key=>Array.isArray(previous?.captures)&&previous.captures.includes(key))
  const entries=t.fields.map((_,j)=>{
   const v=previous?.entries?.[j]
   return typeof v==='string'?v.slice(0,18):''
  })
  return {entries,captures}
 })
}
function readings(s,records){
 const t=protocols[s.task],log=records[s.task]
 return log.captures.map(key=>{
  const m=samples(t,key,s.cap)
  const title=typeof key==='number'?key+' Hz · '+(s.task===2?'OUT':'R'):key==='dc'?'OUT · DC':'R · AC'
  return `<span>${title}　<b>${fixed(m.read)} V</b></span>`
 }).join('')||'尚未采集数据'
}
function attachAudit(root,get,logs,save,pass,attempt){
 const query=key=>root.querySelector('.hvb-'+key),result=query('result'),bottom=query('bottom')
 function status(msg,issue=true,output=result){
  result.textContent=bottom.textContent=''
  output.classList.toggle('hvb-bad',issue)
  output.textContent=msg
 }
 function draw(){
  const s=get(),job=protocols[s.task]
  bottom.textContent=''
  query('audit').hidden=!job
  query('require').hidden=!job
  query('auto').hidden=!!job
  if(!job)return
  query('ask').textContent=job.ask
  query('tip p').textContent=job.hint
  query('history').innerHTML=readings(s,logs)
  query('calc').innerHTML=job.fields.map(([name,unit,tolerance])=>`<label>${name} · ${unit}<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" placeholder="${tolerance?'允许 ±'+tolerance+' '+unit:'填写档位数值'}"></label>`).join('')
  query('calc').querySelectorAll('input').forEach((field,i)=>{
   field.value=logs[s.task].entries[i]
   field.oninput=()=>{logs[s.task].entries[i]=field.value;bottom.textContent=result.textContent='';save()}
   field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}}
  })
 }
 query('capture button').onclick=()=>{
  const s=get(),job=protocols[s.task],m=model(s)
  if(!job)return
  if(!m.locked||s.trig!==s.bias||s.edge!==Number(s.task===1))return status('触发条件不满足。请核对 CH1 的触发边沿与输入中点电压。')
  if(m.clipped||m.cycles<2||m.cycles>5||s.pp<2*s.volt)return status('波形须完整入屏，同时横向显示 2–5 周期、输入峰峰值不少于 2 格。')
  const key=job.key(s),log=logs[s.task]
  if(!key)return status('采集位置、万用表档位或频率不符，请核对任务中的测量条件。')
  if(!log.captures.includes(key)){log.captures.push(key);save()}
  query('history').innerHTML=readings(s,logs)
  status('读数已记录。调整频率或测点可以继续采集。',false)
 }
 function check(){
  const reply=(msg,issue=true)=>status(msg,issue,bottom)
  const s=get(),t=protocols[s.task],log=logs[s.task]
  if(!t)return
  if(log.captures.length<2)return reply('先用仪器采集两组符合条件的读数。')
  const ready=log.entries.every(v=>v.trim())
  if(!t.required.every(key=>log.captures.includes(key))){
   if(ready)attempt(s.task,false)
   return reply('采集记录尚未覆盖合格频率的上边界及紧邻更高档。请复核两个约束。')
  }
  const values=t.values(samples(t,t.required[1],s.cap),s.cap)
  const wrong=t.fields.filter(([,,tol],i)=>{
   const raw=log.entries[i].trim().replace('。','.')
   return !/^\+?(?:\d+\.?\d*|\.\d+)$/.test(raw)||Math.abs(+raw-values[i])>tol+1e-9
  })
  if(ready)attempt(s.task,!wrong.length)
  if(wrong.length)return reply('采集合格，请复核'+wrong.map(([label])=>'「'+label+'」').join('、')+'的计算与单位。')
  reply('验收通过。'+values.map((v,i)=>+fixed(v)+' '+t.fields[i][1]).join(' · ')+'。'+t.why,false)
  pass(String(s.task))
 }
 query('submit').onclick=check
 return draw
}

function mount(root,api){
  const old=api.load()||{}
  const hard=!!api.hard,logs=hard?auditLog(old):null
  const cap=hard&&(unknownCaps.includes(old.unknown)?old.unknown:unknownCaps[Math.floor(Math.random()*unknownCaps.length)])
  const preset=i=>({...initial,...(hard&&i?protocols[i].preset:lessons[i][3]),task:i,...(hard&&i===2?{cap}:{})})
  let s=preset(hard?1:0)
  for(const [k,values] of Object.entries(ranges)) if(values.includes(old[k]))s[k]=old[k]
  if(api.task&&s.task!==api.task)s=preset(api.task)
  function locked(k){return !!s.task&&(['wave','pp','bias'].includes(k)||((hard?s.task===1:s.task!==3)&&k==='freq'))}
  if(s.task){
    const params=preset(s.task)
    for(const k of Object.keys(s))if(locked(k))s[k]=params[k]
    if(hard&&s.task===2)s.cap=cap
  }
  const done=['1','2','3'].filter(n=>api.marks().includes(n)||(Array.isArray(old.done)&&old.done.includes(n)))
  const save=()=>api.save({...s,done:[...done],...(hard?{unknown:cap,logs:structuredClone(logs)}:{})},s.task)
  root.innerHTML=`<div class="hvb">
   <div class="hvb-tabs">${list(4,i=>`<button type="button" data-pick="${i}"></button>`)}</div>
   <div class="hvb-task"><div><p class="hvb-ask"></p><details class="hvb-tip"><summary>查看提示</summary><p></p></details></div>
    <div class="hvb-entry"><label><input type="text" aria-label="测量结果" placeholder="填入读数" maxlength="16" autocomplete="off"><span></span></label>
    <button type="button" class="hvb-check">核对测量</button></div>
    ${hard?'<p class="hvb-require">采集时横向显示 2–5 周期，输入峰峰值至少占 2 格且波形完整入屏。调整仪器后，在下方测量报告处采集读数。</p>':'<p class="hvb-result" role="status"></p>'}</div>
   <div class="hvb-grid">
    <div class="hvb-dso">
     <div class="hvb-row"><h3>双通道示波器</h3><span class="hvb-state"></span></div>
     <div class="hvb-row hvb-legend"><b>CH1 · IN</b><b>CH2 · OUT</b><span>电压 V　时间 μs</span></div>
     <div class="hvb-wave"></div>
     <div class="hvb-read"></div>
     <div class="hvb-fields hvb-scale">
      ${sel('time','时基 / 格',fmtT)}${sel('volt','垂直 / 格',volts)}
      ${sel('trig','CH1 触发电平',volts)}${sel('edge','触发边沿',n=>n?'下降沿':'上升沿')}
     </div>
     <div class="hvb-row hvb-help"><span></span><button type="button" class="hvb-auto">自动量程</button></div>
    </div>
    <div class="hvb-stack">
     <div class="hvb-panel">
      <div class="hvb-row"><h3>信号发生器</h3><span class="hvb-source"></span></div>
      <div class="hvb-fields hvb-modes">${list(3,i=>`<button type="button" data-wave="${i}"><svg aria-hidden="true" viewBox="0 0 32 20" width="22" height="16"><path d="${pathIcons[i]}" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>${waves[i]}</button>`)}</div>
      <div class="hvb-fields">
       ${sel('freq','频率',f=>f+' Hz')}${sel('pp','峰峰值',volts)}${sel('bias','直流偏置',volts)}
      </div>
     </div>
     <div class="hvb-panel">
      <div class="hvb-row"><h3>数字万用表</h3><span>RC 低通滤波器</span></div>
      <div class="hvb-diagram"></div><div class="hvb-display"></div>
      <div class="hvb-fields">
       ${sel('red','红笔 +',n=>nodes[n])}${sel('black','黑笔 −',n=>nodes[n])}${sel('ac','测量档',n=>n?'交流 V':'直流 V')}
      </div><p class="hvb-meter"></p>
     </div>
    </div>
   </div>
   ${hard?`<section class="hvb-panel hvb-audit"><h3>测量报告</h3>
     <div class="hvb-capture">
      <div class="hvb-row"><div class="hvb-history"></div><button type="button">采集当前读数</button></div>
      <p class="hvb-result" role="status"></p>
     </div>
     <div class="hvb-calc"></div><button type="button" class="hvb-submit">提交验算</button>
     <p class="hvb-bottom" role="status"></p>
    </section>`:''}
   <div class="hvb-row hvb-end"><span class="hvb-progress"></span><button type="button" class="hvb-reset">重置当前仪器</button></div>
   <details class="hvb-info"><summary>如何读图？这个模型能测什么？</summary>
    <p>横向 10 格，纵向 8 格。两路都以 GND 为参考，采用直流耦合。蓝色虚线是 CH1 触发电平，零时刻是触发点。未触发时以固定相位预览。屏外部分会被裁去，峰峰值仍按整周期计算。</p>
    <p>万用表直流档显示红笔减黑笔的平均电压，交流档显示去掉直流后的真有效值。两笔接在 IN 与 OUT 上时测到电阻两端的电压。方波、三角波和正弦波的峰峰值相同，有效值也可能不同。</p>
    <p>使用理想信号源与 1 kΩ、100 nF 的一阶低通电路，时间常数为 100 μs${hard?'（未知电容任务除外，该任务需实测）':''}。按周期稳态求解，方波占空比 50%。忽略探头负载、带宽、噪声和采样误差。图中的读数用于教学，实物需另行测量。</p>
   </details>
  </div>`
  attach(root,api,()=>s,v=>s=v,done,save,locked,preset,logs)
}
function attach(root,api,get,set,done,save,locked,preset,logs){
  const $=q=>root.querySelector('.hvb-'+q)
  const all=q=>Array.from(root.querySelectorAll(q))
  const picks=all('[data-pick]'),waveButtons=all('[data-wave]'),selectors=all('select[data-v]')
  const input=$('entry input'),result=$('result')
  const audit=logs?attachAudit(root,get,logs,save,pass,api.attempt):null
  function tabs(){
    picks.forEach((b,i)=>{
      b.setAttribute('aria-pressed',get().task===i)
      b.textContent=(i?(done.includes(String(i))?'✓ ':`0${i} `):'')+(logs&&i?protocols[i].title:lessons[i][0])
    })
    $('progress').textContent=`测量任务已完成 ${done.length} / 3 项`
  }
  function update(){
    const s=get(),m=model(s),note=[]
    result.textContent=''
    for(const el of selectors){
      const k=el.dataset.v
      el.value=String(s[k])
      el.disabled=locked(k)
    }
    waveButtons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',s.wave===i)
      b.disabled=locked('wave')
    })
    $('source').textContent=s.task&&!locked('freq')?'仅频率可调':s.task?'任务已固定信号源':'输出至 IN'
    $('state').textContent=m.locked?'● 触发锁定':'○ 未触发'
    $('state').classList.toggle('hvb-warn',!m.locked)
    $('wave').innerHTML=trace(s,m)
    const a=2*m.outPeak,b=m.outPeak/m.A
    $('read').innerHTML=`<div>输入峰峰值<b>${fixed(s.pp)} V</b></div><div>输出峰峰值<b>${fixed(a)} V</b></div><div>峰峰值之比<b>${fixed(b*100,1)}%</b></div>`
    if(!m.locked)note.push('触发电平应在 '+fixed(s.bias-m.A,2)+' 和 '+fixed(s.bias+m.A,2)+' V 之间。')
    if(m.clipped)note.push('波形超出屏幕，调大垂直档位。')
    if(m.cycles<1)note.push('不足一个周期，调大时基。')
    if(m.cycles>24)note.push('波形过密，仅显示范围。请调小时基。')
    $('help span').textContent=note.join('')||`每格 ${fmtT(s.time)} · ${s.volt} V，虚线标出触发电平。`
    $('help span').classList.toggle('hvb-warn',!!note.length)
    $('diagram').innerHTML=diagram(s)
    $('display').innerHTML=`<span>${s.ac?'AC · 真有效值':'DC · 平均值'}</span><b>${fixed(m.read)} V</b>`
    $('meter').textContent=s.red===s.black?'表笔接在同一点，两端电位相同。':s.ac?'去除直流后，显示两笔间的交流有效值。':'红笔电位减去黑笔电位，交换表笔会改变电压符号。'
  }
  function refresh(){
    const s=get(),item=lessons[s.task]
    tabs()
    $('ask').textContent=item[1]
    $('entry').hidden=!!audit||!s.task
    $('tip').hidden=!s.task
    $('tip').open=false
    $('entry span').textContent=item[2]||''
    $('tip p').textContent=item[4]||''
    input.value=''
    audit?.()
    update()
  }
  function select(i){
    set(preset(i))
    refresh()
    save()
  }
  picks.forEach((b,i)=>b.onclick=()=>{if(get().task!==i)select(i)})
  const adjust=changes=>{Object.assign(get(),changes);update();save()}
  for(const el of selectors)el.onchange=()=>adjust({[el.dataset.v]:+el.value})
  waveButtons.forEach((b,i)=>b.onclick=()=>adjust({wave:i}))
  $('reset').onclick=()=>select(get().task)
  $('auto').onclick=()=>{
    const s=get()
    adjust({time:ranges.time.find(t=>10*t*s.freq>=2e6),volt:ranges.volt.find(v=>4*v>Math.abs(s.bias)+s.pp/2),trig:s.bias})
  }
  function check(){
    const s=get(),t=lessons[s.task],id=String(s.task)
    if(!s.task||audit)return
    const answer=input.value.trim().replace(/[−－]/g,'-').replace('。','.')
    const reason=t[5](s,model(s))||(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(answer)?'填入测量值，只需输入数字与正负号。':
      Math.abs(+answer-t[6])>(s.task===1?5:.005)?'档位正确，再核对读数、单位与正负号。':'')
    result.classList.toggle('hvb-bad',!!reason)
    result.textContent=reason||'测量通过。'+t[7]
    if(!reason)pass(id)
  }
  function pass(id){
    if(!done.includes(id)){
      done.push(id)
      tabs()
      save()
      api.complete(id)
    }
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}}
  $('check').onclick=check
  refresh()
}
window.HWBench=mount
})()
