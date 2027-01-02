;(()=>{
'use strict'
// Power design lab. All part data and design limits below are exercise inputs.
// The same functions drive the plots, acceptance checks and worked solutions.
const f=(x,n=3)=>Number(x.toFixed(n))
const cost=x=>`¥${x.toFixed(2)}`
const choice=(name,parts)=>({name,parts})
const ldo=[
 choice('稳压器 · 0.6 A 时压差 / 静态电流',[
  ['U1 · 380 mV / 2 mA',.48,.38,.002],['U2 · 245 mV / 3 mA',.91,.245,.003],['U3 · 150 mV / 6 mA',1.28,.15,.006]]),
 choice('散热铜皮 · 结到环境热阻',[
  ['紧凑 · 86 °C/W',.09,86],['加宽 · 59 °C/W',.32,59],['双面 · 41 °C/W',.66,41]]),
 choice('输入线束 · 总回路电阻',[
  ['细线 · 420 mΩ',.13,.42],['标准 · 250 mΩ',.32,.25],['加粗 · 120 mΩ',.59,.12]])
]
const buck=[
 choice('开关频率 · 固定频率',[
  ['300 kHz',0,300],['450 kHz',0,450],['600 kHz',0,600],['800 kHz',0,800]]),
 choice('电感 · 标称 L / 饱和电流 / 热态 DCR',[
  ['6.8 µH / 3.0 A / 45 mΩ',.58,6.8,3,.045],['10 µH / 2.5 A / 56 mΩ',.78,10,2.5,.056],
  ['15 µH / 2.8 A / 78 mΩ',.97,15,2.8,.078],['22 µH / 2.2 A / 99 mΩ',1.2,22,2.2,.099]]),
 choice('输出电容 · 标称 C / ESR 上限',[
  ['22 µF / 15 mΩ',.24,22,.015],['47 µF / 10 mΩ',.51,47,.01],['68 µF / 7 mΩ',.82,68,.007]])
]
const transient=[
 choice('控制器 · 延迟 / 爬升时间',[
  ['节能 · 5 µs / 10 µs',.25,5,10],['标准 · 3 µs / 6 µs',.53,3,6],['快速 · 2 µs / 4 µs',.92,2,4]]),
 choice('电容 · 标称值 / 最低保留率 / ESR 上限',[
  ['22 µF / 65% / 26 mΩ',.21,22,.65,.026],['47 µF / 58% / 22 mΩ',.36,47,.58,.022],
  ['68 µF / 62% / 28 mΩ',.55,68,.62,.028],['100 µF / 70% / 35 mΩ',.77,100,.7,.035]]),
 choice('相同电容并联 · 数量',[1,2,3,4,5].map(n=>[n+' 颗',0,n]))
]
const radio=[
 choice('电池 · 容量 / 等效内阻 / 峰值限流',[
  ['900 mAh / 440 mΩ / 0.9 A',3.2,900,.44,.9],['1200 mAh / 350 mΩ / 1.2 A',4.9,1200,.35,1.2],
  ['1500 mAh / 270 mΩ / 1.3 A',5.8,1500,.27,1.3],['1800 mAh / 160 mΩ / 1.6 A',7.5,1800,.16,1.6]]),
 choice('升降压 · 待机效率 / 发射效率 / 静态电流',[
  ['低成本 · 66% / 86% / 1.5 mA',.52,.66,.86,.0015],['低静耗 · 88% / 89% / 0.2 mA',1.2,.88,.89,.0002],
  ['大电流 · 75% / 95% / 0.8 mA',1.17,.75,.95,.0008]]),
 choice('等量数据 · 发射电流 / 每秒发射时间',[
  ['慢速 · 550 mA / 48 ms',0,.55,.048],['均衡 · 760 mA / 32 ms',0,.76,.032],['高速 · 965 mA / 22 ms',0,.965,.022]])
]
const definitions=[
 {name:'LDO 压差与温升',lesson:9,parts:ldo,calculate:linear},
 {name:'Buck 纹波与饱和',lesson:10,parts:buck,calculate:switching},
 {name:'负载阶跃与去耦',lesson:18,parts:transient,calculate:step},
 {name:'无线节点续航',lesson:53,parts:radio,calculate:wireless}
]
function linear(parts,variant,dial){
 const [[,,vd,iq],[,,theta],[,,r]]=parts
 const [load,amb,budget]=variant?[.53,54,2.3]:[.42,58,1.65]
 const head=i=>1000*(3.72-(i+iq)*r-3.333-vd*i/.6)
 const tj=i=>amb+theta*((5.35-(i+iq)*r)*(i+iq)-3.267*i)
 const h=head(load),t=tj(load),hMax=(3.72-3.333-.05-iq*r)/(r+vd/.6)
 const b=5.35-3.267-2*r*iq,c=5.35*iq-r*iq**2-(110-amb)/theta
 const thermal=-2*c/(b+Math.sqrt(b*b+4*r*c))
 const ceiling=Math.min(.6,hMax,thermal)
 return {budget,pass:[h>=50,t<=110],key:[h,t,ceiling*1000],thermal,hMax,
  plot:plots.linear({load,tj,head,dial}),
  brief:`线束入口供电 3.72～5.35 V，输出要求 3.3 V ±1%。环境 ${amb} °C，持续带载 ${load*1000} mA。选择器件与铜皮，在低压端保证稳压，在高压端控制结温。`,
  labels:['压差余量 ≥ 50 mV','结温 ≤ 110 °C'],
  hints:['低输入端余量不足。检查输出上偏差和线束上的全部电流。','高输入端过热。核对输出下偏差和散热铜皮热阻。'],
  fields:[field('最小压差余量','mV',.2,'从线束末端电压扣除最高输出和所需压差。'),
    field('最高结温','°C',.1,'线束发热不计入芯片损耗，静态电流会经过线束。'),
    field('可持续最大负载','mA',.3,'分别求压差与热限制，最后检查额定电流。')],
  model:['U1～U3 额定输出上限均为 600 mA。所需压差随负载线性变化，从零增加到所选 0.6 A 压差。静态电流视为恒定。图中热曲线按输出下限、最高输入估算。','令负载为 I，静态电流为 Iq。芯片输入 Vp = 电源电压 − (I + Iq) × R线。结温 Tj = 环境温度 + θ × [Vp × (I + Iq) − Vout × I]。','前两项按指定负载，第三项在相同温度和输入范围下增加负载，取满足两项指标及额定电流的最大值。可二分求热限制。'],
  why:`压差在 3.72 V、输出 3.333 V 时最紧，结温在 5.35 V、输出 3.267 V 时最高。含额定上限后，压差允许 ${f(Math.min(.6,hMax)*1000,2)} mA，散热允许 ${f(Math.min(.6,thermal)*1000,2)} mA，按较小值设计。线束越粗越有利于稳压，但芯片在高压端耗散也会增加。`}
}
function switching(parts,variant,dial){
 const [[,,freq],[,,L,sat,r],[,,C,esr]]=parts
 const [load,maxIn,budget]=variant?[2.05,16,1.55]:[1.8,15,1.22]
 const ripple=v=>5*(1-5/v)*1000/(.8*L*freq)
 const d=ripple(maxIn),peak=load+d/2,noise=d*(1e3/(8*freq*.6*C)+esr)*1e3
 const loss=(load*load+d*d/12)*r*1000+.34*freq
 return {budget,pass:[d<=.8,peak<=.9*sat,noise<=16,loss<=530],key:[d*1000,noise,loss],peak,
  plot:plots.switching({maxIn,freq,load,sat,ripple,dial}),
  brief:`将 9～${maxIn} V 降至 5 V，满载 ${load} A。电感最小值为标称的 80%，电容最小值为标称的 60%。选定频率、电感和电容，压低纹波，同时保留饱和与损耗余量。`,
  labels:['电流纹波 ≤ 800 mA','峰值 ≤ 90% 饱和电流','电压纹波 ≤ 16 mV','两项损耗 ≤ 530 mW'],
  hints:['电流摆幅过大。核对高输入电压、低电感量的组合。','电感接近饱和。检查峰值而非平均电流。','输出纹波过大。电容降额和 ESR 都要计入。','损耗超限。降低开关频率会增加纹波，换大电感也可能增加铜损。'],
  fields:[field('满载最大电流纹波','mA',.5,'按电感充电斜率乘导通时间，求峰峰值。'),
    field('最大输出纹波上界','mV',.02,'把电容充放电纹波与 ESR 的峰峰值上界相加。'),
    field('最大铜损与开关损耗合计','mW',.2,'用电流平方的周期平均值算铜损。')],
  model:['满载连续导通，波形采用理想降压模型，电感取下限。占空比 D = 5 / Vin，电流峰峰值 ΔI = (Vin − 5) × D / (f × L)，峰值为负载加 ΔI / 2。超出饱和指标时仅作线性外推。','三角纹波电流对电容充放电。输出纹波的保守上界取 ΔI × [ESR + 1 / (8 f C)]。此处按各项上界同向叠加。','热态铜损 = (I负载² + ΔI² / 12) × DCR。每周期另耗开关能量 0.34 µJ，其余损耗不计。所有公式采用 A、V、Hz、F、H 和 Ω。'],
  why:`最高输入、最低电感使电流摆幅最大，峰值 ${f(peak)} A，饱和允许 ${f(.9*sat)} A。电容项的上界需按有效容量 ${f(.6*C)} µF 计算。铜损 ${f(loss-.34*freq,2)} mW，开关损耗 ${f(.34*freq,2)} mW。不能只靠提高频率压低纹波。`}
}
function step(parts,variant,dial){
 const [[,,delay,ramp],[,unit,C,retain,esr],[,,n]]=parts
 const [load,budget]=variant?[1.45,2.12]:[1.1,1.70]
 const cap=C*retain*n,res=esr/n,trace=.014
 const q=load*(delay+ramp/2),x=Math.max(0,ramp-res*cap)
 const peak=delay+x
 const drop=(t,i)=>{
  const u=Math.min(ramp,Math.max(0,t-delay))
  return (trace+(1-u/ramp)*res+(Math.min(t,delay)+u-u*u/(2*ramp))/cap)*i*1000
 }
 const worst=drop(peak,load)
 return {budget,extra:unit*(n-1),pass:[drop(0,load)<=36,worst<=112],key:[q,peak,worst],jump:drop(0,load),
  plot:plots.step({load,delay,ramp,drop,dial}),
  brief:`3.3 V 芯片的负载电流在图中 1 µs 处突增 ${load} A。去耦阵列到负载的公共路径电阻 14 mΩ。控制器延迟后线性补足新增电流，要求芯片引脚电压始终 ≥ 3.188 V。`,
  labels:['阶跃瞬时跌落 ≤ 36 mV','最大跌落 ≤ 112 mV'],
  hints:['刚跳变就跌落过多。检查共享路径和并联 ESR。','最低电压不够。检查环路延迟、有效容量和电流爬升。'],
  fields:[field('累计电荷缺口','µC',.01,'延迟阶段用矩形，爬升阶段用三角形。'),
    field('从阶跃到最低电压','µs',.01,'寻找放电斜率与 ESR 压降恢复斜率相等时刻。'),
    field('最大电压跌落','mV',.1,'用最低点时的缺失电荷和瞬时电容电流算压降。')],
  model:['从阶跃沿重新计时。控制器延迟 d 后在 r 内线性补足电流。并联等效电容 C = 数量 × 标称容量 × 最低保留率，等效 ESR = 单颗 ESR / 数量。忽略寄生电感和后续回充。','新增电流为 I，延迟阶段缺口为 I。进入爬升 x 后缺口 i = I(1 − x/r)，已缺失的电荷 Q = I(d + x − x²/(2r))。累计电荷取 x = r。','引脚跌落 = I × 14 mΩ + i × ESR + Q/C。爬升中对时间求导为 i/C − I × ESR/r，需检查区间端点。A × µs 得 µC，µC / µF 得 V，ESR 用 Ω。'],
  why:`有效电容 ${f(cap)} µF，并联 ESR ${f(res*1000)} mΩ。瞬间跌落 ${f(drop(0,load))} mV。爬升阶段极值在 x = r − ESR × C，取区间内的 ${f(x)} µs，加上延迟后得到最低点。此时仍差 ${f(load*(1-x/ramp))} A，最大跌落会早于电流补足。`}
}
function wireless(parts,variant,dial){
 const [[,,capacity,r,limit],[,,sleep,eff,iq],[,,tx,duty]]=parts
 const [hours,vmin,budget]=variant?[41,3.12,8.3]:[32,3.18,7.3]
 const R=r+.06
 const voltage=(v,i,eta)=>{
  const a=v-R*iq
  return (a+Math.sqrt(a*a-4*R*3.3*i/eta))/2
 }
 const loaded=voltage(vmin,tx,eff)
 const peak=iq+3.3*tx/(eff*loaded)
 const mean=(i,efficiency)=>iq+3.3*i/(efficiency*voltage(3.65,i,efficiency))
 const avg=mean(tx,eff)*duty+mean(.007,sleep)*(1-duty)
 const life=.8*capacity/(avg*1e3)
 const limitR=(vmin-2.78)/(iq+3.3*tx/(eff*2.78))
 return {budget,pass:[peak<=limit,loaded>=2.78,life>=hours],key:[loaded,avg*1e3,limitR*1e3],life,peak,
  plot:plots.wireless({vmin,voltage,tx,eff,iq,dial}),
  brief:`电池供电的 3.3 V 无线节点每秒发射一次，其余时间待机 7 mA。电池开路电压最低 ${vmin} V，线束总阻 60 mΩ。保证发射不断电，典型续航至少 ${hours} h。`,
  labels:['峰值 ≤ 电池限流','发射输入 ≥ 2.78 V',`典型续航 ≥ ${hours} h`],
  hints:['电池峰值超限。计入效率、静态电流和电池压降。','发射期可能欠压。检查低电量时的内阻和发射功率。','续航不足。分别用待机和发射时的电池电流加权。'],
  fields:[field('最小发射输入电压','V',.001,'使用开路电压下限，取二次方程较大的根。'),
    field('典型电池平均电流','mA',.02,'用 3.65 V 开路电压分别求两个状态下的电流。'),
    field('仅按欠压约束的总电阻上限','mΩ',.2,'总电阻包含线束。在稳压器端电压等于欠压线时反推。')],
  model:['电池等效为开路电压 E 串联内阻。总电阻 R = 内阻 + 线束电阻。每个状态按恒定输出功率计算，忽略启动和缓冲，效率不含另计的静态电流。','设输入电压为 V，电池电流 Ib = Iq + 3.3 × I负载 / (η × V)，V = E − R × Ib。代入后解二次方程，取高电压支。极限验收使用最低 E，未达标时按仍稳压外推。','典型续航按开路电压固定 3.65 V 和标称容量的 80% 估算。按每秒发射与待机时间计算平均电流。电阻上限只考虑发射欠压，保持最低 E。'],
  why:`最低开路电压下，发射电池电流达到 ${f(peak)} A。典型条件下发射 ${f(mean(tx,eff)*1000,2)} mA，待机 ${f(mean(.007,sleep)*1000,2)} mA，折算可用容量后续航约 ${f(life,2)} h。欠压边界的允许总阻抗等于 (最低开路电压 − 2.78 V) 除以在 2.78 V 时的电池电流。`}
}

const plots={
 linear({load,tj,head,dial}){
  const current=load*(.3+.7*dial/100)
  return {
   axis:'负载电流',value:`${f(current*1000,1)} mA`,title:'高输入端 · 结温随负载变化',
   xMax:600,xUnit:'mA',xMark:current*1000,unit:'°C',limit:110,fn:x=>tj(x/1000),
   meters:[['低输入端',head(current)<0?'压差不足':head(current)<50?'余量不足':'余量充足'],['结温估计',`${f(tj(current),1)} °C`],['热余量',`${f(110-tj(current),1)} °C`]]
  }
 },
 switching({maxIn,freq,load,sat,ripple,dial}){
  const vin=9+(maxIn-9)*dial/100,D=5/vin,period=1000/freq,r=ripple(vin)
  return {
   axis:'输入电压',value:`${f(vin,2)} V`,title:'连续导通 · 三个周期的电感电流',
   xMax:period*3,xUnit:'µs',xMark:period*(1+D),unit:'A',limit:.9*sat,
   points:Array.from({length:7},(_,i)=>[period*(Math.floor(i/2)+D*(i%2)),load+r*(i%2-.5)]),
   meters:[['占空比',`${f(D*100,1)} %`],['周期',`${f(period)} µs`],['峰值电流',`${f(load+r/2)} A`]]
  }
 },
 step({load,delay,ramp,drop,dial}){
  const delta=load*(.3+.7*dial/100)
  const end=delay+ramp
  return {
   axis:'负载增量',value:`${f(delta)} A`,title:'负载阶跃 · 芯片引脚电压',
   xMax:end+2,xUnit:'µs',xMark:delay+1,unit:'V',limit:3.188,
   points:[[0,3.3],[1,3.3],...Array.from({length:151},(_,i)=>[1+i*end/150,3.3-drop(end*i/150,delta)/1000]),[end+2,3.3-drop(end,delta)/1000]],
   meters:[['阶跃时刻','1 µs'],['初始跌落',`${f(drop(0,delta),2)} mV`],['补足电流时',`${f(3.3-drop(end,delta)/1000,4)} V`]]
  }
 },
 wireless({vmin,voltage,tx,eff,iq,dial}){
  const v=vmin+(4.2-vmin)*dial/100,loaded=voltage(v,tx,eff)
  const peak=iq+3.3*tx/(eff*loaded)
  return {
   axis:'开路电压',value:`${f(v)} V`,title:'发射期间 · 电池带载电压',
   xMin:vmin,xMax:4.2,xUnit:'V',xMark:v,unit:'V',limit:2.78,fn:x=>voltage(x,tx,eff),
   meters:[['发射输入',`${f(peak)} A`],['内阻压降',`${f((v-loaded)*1000,1)} mV`],['欠压余量',`${f((loaded-2.78)*1000,1)} mV`]]
  }
 }
}
const field=(name,unit,tolerance,tip)=>({name,unit,tolerance,tip})
function evaluate(design,variant,picks,dial){
 const parts=design.parts.map(({parts},i)=>parts[picks[i]])
 const q=design.calculate(parts,variant,dial)
 q.total=Number((parts.reduce((s,x)=>s+x[1],0)+(q.extra||0)).toFixed(2))
 q.pass.push(q.total<=q.budget)
 q.labels.push('预算 ≤ '+cost(q.budget))
 q.hints.push('器件成本超出本批预算。请比较不同配置的成本与余量。')
 return q
}
function grade(q,answers){
 const values=answers.map(val=>val.trim().replace(/[−－]/g,'-').replace('。','.'))
 const valid=values.map(val=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(val)&&Number.isFinite(+val))
 const mismatches=q.fields.filter(({tolerance},i)=>!valid[i]||Math.abs(+values[i]-q.key[i])>tolerance+1e-9)
 const ok=q.pass.every(Boolean)&&!mismatches.length
 return {ok,valid:valid.every(Boolean),mismatches}
}
function graph(p){
 const {title,unit,xUnit,limit,xMin=0,xMax,xMark}=p
 const pts=p.points||Array.from({length:121},(_,i)=>{
  const a=xMin+(xMax-xMin)*i/120
  return [a,p.fn(a)]
 })
 const values=pts.map(v=>v[1]).concat(limit)
 const max=Math.max(...values),min=Math.min(...values),d=Math.max(.05,max-min)
 const hi=max+d*.15,lo=min-d*.15
 const x=a=>f(59+475*(a-xMin)/(xMax-xMin),2)
 const y=b=>f(30+153*(hi-b)/(hi-lo),2)
 const path='M'+pts.map(([a,b])=>`${x(a)} ${y(b)}`).join('L')
 const dot=p.fn?[xMark,p.fn(xMark)]:pts.reduce((p,c)=>Math.abs(c[0]-xMark)<Math.abs(p[0]-xMark)?c:p)
 const ticks=Array.from({length:5},(_,i)=>i)
 const digits=d<.8?3:d<3?2:1
 return `<div class="pw-head"><b>${title}</b><span>虚线阈值 ${limit} ${unit}</span></div>
 <svg class="pw-graph" viewBox="0 0 565 222" role="img" aria-label="${title}，横轴 ${xUnit}，纵轴 ${unit}，参考线 ${limit} ${unit}">
 <defs>
  <linearGradient id="pw-fill" x2="0" y2="1"><stop stop-color="#36e2c5" stop-opacity=".29"/><stop offset="1" stop-color="#36e2c5" stop-opacity="0"/></linearGradient>
  <pattern id="pw-grid" patternUnits="userSpaceOnUse" x="59" y="30" width="${475/20}" height="${153/16}"><path d="M0 11 V0 H24" fill="none" stroke="#8fcaff" stroke-opacity=".10"/></pattern>
 </defs>
 <rect x="59" y="30" width="475" height="153" fill="url(#pw-grid)"/>
 <g fill="#b9d2ec" font-size="14">
 <text x="50" y="15" text-anchor="end">${unit}</text>
 ${ticks.map(i=>{
  const tx=xMin+(xMax-xMin)*i/4,ty=lo+(hi-lo)*i/4
  return `<path d="M${x(tx)} 30V183M59 ${y(ty)}H534" stroke="#84adce" opacity=".26"/>
   <text x="${x(tx)}" y="205" text-anchor="${i===4?'end':'middle'}">${f(tx,2)}</text>
   <text x="50" y="${y(ty)+5}" text-anchor="end">${f(ty,digits)}</text>`
 }).join('')}<text x="542" y="205">${xUnit}</text>
 </g>
 <path d="${path}L534 183H59Z" fill="url(#pw-fill)"/>
 <path d="M59 ${y(limit)}H534" stroke="#ffbb69" stroke-width="2" stroke-dasharray="8 6"/>
 <path d="${path}" stroke="#57efca" stroke-width="3" stroke-linejoin="round" fill="none"/>
 <path d="M${x(dot[0])} 30V183" stroke="#eef9ff" opacity=".48" stroke-dasharray="3 3"/>
 <circle cx="${x(dot[0])}" cy="${y(dot[1])}" r="8" fill="#3edecc" opacity=".33"/>
 <circle cx="${x(dot[0])}" cy="${y(dot[1])}" r="4" fill="#7effe2" stroke="white"/>
 </svg>
 <div class="pw-met">${p.meters.map(([label,v])=>`<div>${label}<strong>${v}</strong></div>`).join('')}</div>`
}

const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<max?n:0
const clean=(v,len)=>typeof v==='string'?v.slice(0,len):''
function restore(raw){
 const tasks=definitions.map(({parts},task)=>{
  const item=raw?.tasks?.[task]
  const picks=a=>parts.map(({parts},i)=>index(a?.[i],parts.length))
  const boards=[0,1].map(v=>{
   const b=item?.boards?.[v]
   return {
    picks:picks(b?.picks),pinned:Array.isArray(b?.pinned)?picks(b.pinned):null,
    dial:Number.isInteger(b?.dial)&&b.dial>=0&&b.dial<=100?b.dial:50,
    answers:parts.map((_,i)=>clean(b?.answers?.[i],20)),
    passed:b?.passed===true,note:clean(b?.note,360)
   }
  })
  return {variant:index(item?.variant,2),boards}
 })
 return {task:index(raw?.task,4),tasks}
}
window.HWPower=(root,api)=>{
 const db=restore(api.load(old=>({tasks:definitions.map((_,i)=>({
  variant:old?.tasks?.[i]?.variant===1?0:1
 }))}))),marks=new Set(api.marks())
 if(Number.isInteger(api.task)&&api.task>=1&&api.task<=4)db.task=api.task-1
 const esc=api.esc,$=selector=>root.querySelector(selector)
 const save=()=>api.save(db,db.task+1)
 function draw(){
  const n=db.task,def=definitions[n],task=db.tasks[n],v=task.variant
  const b=task.boards[v],q=evaluate(def,v,b.picks,b.dial)
  const alt=v?'A':'B',version=v?'B':'A'
  const partNames=p=>def.parts.map((g,i)=>g.parts[p[i]][0])
  const labels=q=>q.labels.map((label,i)=>`<li class="${q.pass[i]?'pw-pass':'pw-fail'}"><b>${q.pass[i]?'✓':'×'}</b>${label}</li>`).join('')
  const item=(option,p)=>`${option[0]}${option[1]?'　'+cost(option[1])+(n===2&&p===1?'/颗':''):''}`
  const header=def.parts.map((part,i)=>`<label>${part.name}<select class="ws-field" data-pw-choice="${i}">${part.parts.map((option,j)=>`<option value="${j}" ${b.picks[i]===j?'selected':''}>${item(option,i)}</option>`).join('')}</select></label>`).join('')
  const model=`<details class="pw-model"><summary>查看计算所需的模型参数与公式</summary>${q.model.map(s=>`<p>${s}</p>`).join('')}<a class="link" href="#lesson/${def.lesson}/1">回看配套原理 →</a></details>`
  const id=''+(n+1)
  root.innerHTML=`<div class="pw-room">
    <div class="pw-tabs">${definitions.map(({name},i)=>`<button class="ws-action alt" data-pw-task="${i+1}" aria-pressed="${n===i}">${marks.has(String(i+1))?'✓':'0'+(i+1)} ${name}</button>`).join('')}</div>
    <section class="pw-order">
     <div class="ws-row"><b>工况 ${version} · ${def.name}</b><button class="link" data-pw="switch">切至工况 ${alt} ⇄</button></div>
     <p>${q.brief}</p>
    </section>
    <div class="pw-bench">
     <section class="ws-box pw-parts"><div class="pw-head"><h3>选型与约束</h3><b data-pw-total></b></div>
      ${header}<p class="ws-muted">按整个工作范围验收，滑杆仅用于观察单个工作点。</p><ul data-pw-limits></ul>
     </section>
     <section class="pw-lab">
      <div class="pw-scope"><div data-pw-scope></div>
       <label class="pw-dial">${q.plot.axis}<input type="range" min="0" max="100" value="${b.dial}" data-pw-range aria-label="${q.plot.axis}"><strong data-pw-readout></strong></label>
      </div>
      <div class="pw-pin"><div class="pw-head"><b>方案对照</b><button class="link" data-pw="pin">暂存当前选型</button></div><div data-pw-pinned></div></div>
     </section>
    </div>
    <form class="ws-box pw-panel">
     <div class="pw-head"><h3>极限工况验收</h3><small>通过任一工况即可过关</small></div>
     <p class="ws-muted">按任务要求的边界条件验算。滑杆只改变图中工作点，选型约束和判分始终按整个范围检查。</p>
     ${model}
     <div class="pw-fields">${q.fields.map(({name,unit,tolerance},i)=>`<label>${name} · ${unit}<input class="ws-field" maxlength="20" autocomplete="off" data-pw-answer="${i}" value="${esc(b.answers[i])}" placeholder="允许误差 ±${tolerance} ${unit}"></label>`).join('')}</div>
     <div class="ws-row"><button class="ws-action" type="submit" data-pw="check">提交验收</button><button type="button" data-pw="report" class="ws-action alt">导出设计记录</button></div>
     <div class="pw-result" role="status"></div>
     <details class="pw-note"><summary>记录取舍与复测计划</summary><textarea class="ws-field" maxlength="360" rows="3" placeholder="例如，改用低内阻电池后，还需要复测什么？" aria-label="设计笔记">${esc(b.note)}</textarea></details>
    </form>
    <p class="ws-foot">器件、价格和边界均为教学设定。量产设计还需核对器件手册、环路稳定性、布局与实测温升。</p>
   </div>`
  const now=()=>evaluate(def,v,b.picks,b.dial)
  function scope(p){
   $('[data-pw-scope]').innerHTML=graph(p)
   $('[data-pw-readout]').textContent=p.value
   $('[data-pw-range]').setAttribute('aria-valuetext',p.value)
  }
  function paint(){
   const a=now()
   $('[data-pw-total]').textContent=`${cost(a.total)} / ${cost(a.budget)}`
   $('[data-pw-limits]').innerHTML=labels(a)
   scope(a.plot)
   const pin=$('[data-pw-pinned]')
   if(!b.pinned){
    pin.innerHTML='<p>暂存一套配置，再换料比较成本与达标项。两组工况各保留一套。</p>'
    return
   }
   const other=evaluate(def,v,b.pinned,b.dial),delta=f(a.total-other.total,2)
   const lost=a.labels.filter((_,i)=>other.pass[i]&&!a.pass[i])
   const won=a.labels.filter((_,i)=>!other.pass[i]&&a.pass[i])
   pin.innerHTML=`<p>${partNames(b.pinned).join('　·　')}</p><div class="pw-head"><b>原价 ${cost(other.total)}，现${delta===0?'同价':(delta>0?'增加 ':'节省 ')+cost(Math.abs(delta))}</b><button class="link" data-pw="revert">交换方案</button></div>
    ${won.length?`<p class="pw-pass">新增通过　${won.join('，')}</p>`:''}${lost.length?`<p class="pw-fail">新增未达标　${lost.join('，')}</p>`:''}`
   $('[data-pw="revert"]').onclick=()=>{
    const picks=b.picks
    b.picks=b.pinned
    b.pinned=picks
    b.picks.forEach((v,i)=>{$(`[data-pw-choice="${i}"]`).value=v})
    changed();paint()
   }
  }
  const result=$('.pw-result')
  function changed(){b.passed=false;result.innerHTML='';save()}
  function success(a){
   const next=definitions.findIndex((_,i)=>!marks.has(String(i+1)))
   result.innerHTML=`<div class="ws-ok"><b>验收通过 · ${cost(a.total)}</b><p>${a.fields.map((field,i)=>`${field.name} ${f(a.key[i],4)} ${field.unit}`).join('，')}。</p>${a.why}</div>`+
    (next<0?'<a class="link" href="#studio">全部达标，回到实训 →</a>':`<button class="link" type="button" data-pw-task="${next+1}">继续挑战 · ${definitions[next].name} →</button>`)
   const link=result.querySelector('[data-pw-task]')
   if(link)link.onclick=()=>switchTask(next)
  }
  function switchTask(i){db.task=i;save();draw();root.scrollIntoView({block:'start'})}
  root.querySelectorAll('.pw-tabs button').forEach((btn,i)=>btn.onclick=()=>switchTask(i))
  $('[data-pw="switch"]').onclick=()=>{task.variant=1-v;save();draw()}
  $('[data-pw="pin"]').onclick=()=>{b.pinned=[...b.picks];save();paint()}
  root.querySelectorAll('[data-pw-choice]').forEach((el,i)=>el.onchange=()=>{
   b.picks[i]=+el.value;changed();paint()
  })
  $('[data-pw-range]').oninput=e=>{b.dial=+e.target.value;scope(now().plot);save()}
  root.querySelectorAll('[data-pw-answer]').forEach((el,i)=>el.oninput=()=>{
   b.answers[i]=el.value;changed()
  })
  $('textarea').oninput=e=>{b.note=e.target.value;save()}
  $('form').onsubmit=e=>{
   e.preventDefault()
   const a=now(),check=grade(a,b.answers)
   const failed=a.pass.findIndex(ok=>!ok)
   if(!check.valid){
    result.innerHTML='<div class="ws-warn">请填完三个数值，只输入十进制数，单位见题目。</div>'
   }else{
    api.attempt?.(n+1,check.ok)
    b.passed=check.ok
    if(check.ok){
      api.complete(n+1)
      marks.add(id)
      $(`[data-pw-task="${id}"]`).textContent='✓ '+def.name
      success(a)
    }else if(failed>=0){
      result.innerHTML=`<div class="ws-warn"><b>先修正选型</b><p>${a.hints[failed]}</p></div>`
    }else{
      result.innerHTML=`<div class="ws-warn"><b>选型达标，以下计算需要复核</b>${check.mismatches.map(({name,tip})=>`<p>${name}　${tip}</p>`).join('')}</div>`
    }
    save()
   }
   result.scrollIntoView({block:'nearest'})
  }
  $('[data-pw="report"]').onclick=()=>{
   const a=now()
   api.download(`${def.name} 工况${version}.txt`,[
    `电源设计台 · ${def.name} · 工况 ${version}`,a.brief,
    ...partNames(b.picks),`合计 ${cost(a.total)}`,...a.labels.map((l,i)=>(a.pass[i]?'✓ ':'× ')+l),
    '',...a.fields.map((field,i)=>`${field.name}　${b.answers[i]||'未填'} ${field.unit}`),
    b.passed?'验收通过。'+a.why:'本方案尚未通过验收。','',...a.model,'',b.note,
    '仅供教学复盘。'
   ].join('\r\n'))
  }
  paint()
  b.passed=b.passed&&marks.has(id)&&grade(q,b.answers).ok
  if(b.passed)success(q)
 }
 draw()
}

})()
