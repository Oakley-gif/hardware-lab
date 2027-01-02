// 直流实验板。每一格有左右两端，导线仅在端子处相连。
;(() => {
'use strict'
const LABEL={V:'电源',R:'电阻',S:'开关',D:'红色 LED'}, N=12
const tasks=[
 ['自由搭建','选器件放到空位，依次点两枚端子接线。自由板与各项练习独立保存。'],
 ['点亮红灯','将电源负极与开关左端接通，闭合开关。让红灯电流处于 5–12 mA。'],
 ['等比分压','将 5 V 电源接入两只串联电阻，让中间节点对负极为 2.50 V。'],
 ['并联分流','让两只并联电阻从 5 V 电源合计取出 15.0 mA，且两支路电流不同。']
]
const hints=[
 '放入电源、电阻和红灯，按电源正极 → 电阻 → 红灯正极、红灯负极 → 电源负极串接，先试试 330 Ω。',
 '点两枚金色端子创建回路。点开关本体即可切换。红灯按 2 V 加 10 Ω 斜率电阻估算，I ≈ (5 − 2) ÷ (330 + 10) A。',
 '点 R2 修改阻值。分压公式 V中 = 5 × R2 ÷ (R1 + R2)，两个电阻相等时电压平分。通电后点「测电压」，先点 R2 左端再点电源负极。',
 '每个支路承受相同的电压。1 kΩ 支路电流为 5 mA，剩下 10 mA 需要一个多大的电阻？用 R = 5 V ÷ 0.01 A 求值。'
]

const stock=[1000,1200,1500,1800,2200,2700,3300,3900,4700,5600,6800,8200]
const designs=[null,{
 title:'LED 极限工况',
 brief:'串联开关、红灯和一只限流电阻，闭合开关后提交。电源标称 5 V，波动 ±5%。开关闭合时，所有工况下灯电流均须在 6.0–9.0 mA，断开时须熄灭。',
 specs:'限流电阻 ±5%，可选 330、360、390、430、470、510、560、620 Ω。灯的压降模型为 V₀ + I × 10 Ω，V₀ 在 1.85–2.15 V 内变化。画板只显示标称值，V₀ 取 2 V。',
 hint:'分别组合电源、灯与电阻的极端偏差。算电阻发热时，电流和阻值必须属于同一种工况。',
 fields:[['最小灯电流','mA',.02],['最大灯电流','mA',.02],['限流电阻最大功耗','mW',.1]],
 initial:[5,'S',330,'D'],
 evaluate(p,s){
  const rs=p.find(a=>a?.t==='R')?.v
  if(!taskCheck(1,p,s))return '请检查闭合后的串联电流，并确认断开开关能切断整个回路。提交时须保持闭合，电源设在标称值。'
  if(![330,360,390,430,470,510,560,620].includes(rs))return '这只电阻不在可选料号内。'
  const low=1000*(4.75-2.15)/(1.05*rs+10),high=1000*(5.25-1.85)/(.95*rs+10)
  if(low<6||high>9)return '标称点能工作，极端组合却会超出电流窗口。请重新计算上下限。'
  return {values:[low,high,high*high*.95*rs/1000],why:'最暗时取低电源、高 V₀ 和高阻值，最亮时反之。I = (Vs − V₀)/(R + 10 Ω)。所有候选阻值均高于 10 Ω，功耗 (Vs − V₀)²R/(R + 10 Ω)² 在电阻下限最大。'}
 }
},{
 title:'ADC 带载分压',
 brief:'将 9 V 电源分压到 ADC 输入。R1 为上臂，R2 为下臂，另加 R3 模拟 ADC 到地的 10 kΩ 精确负载。电源 ±2%，R1、R2 各 ±1%。在所有极限组合下，输入须为 2.90–3.11 V。',
 specs:'断开 ADC 后，标称分压电流 ≤ 1 mA，分压器输出电阻 ≤ 2.50 kΩ。R1、R2 均从 '+stock.map(r=>r/1000).join('、')+' kΩ 中选择。按标称值带载提交。',
 hint:'先用空载电流和输出电阻筛选料号。接入 ADC 后，下臂的等效电阻发生了变化。注意电压极值对应的偏差方向。',
 fields:[['最低带载电压','V',.003],['最高带载电压','V',.003],['空载输出电阻（标称）','Ω',2]],
 initial:[9,3300,3300],
 evaluate(p,s){
  const rs=p.flatMap((a,i)=>a?.t==='R'?[i]:[])
  if(s.supply!==9||p.filter(Boolean).length!==4||rs.length!==3||p[rs[2]].v!==10000)return '请保留 9 V 电源、两只分压电阻和 R3 模拟负载。检查画板上的位号。'
  const ends=rs.map(i=>s.group.slice(i*2,i*2+2))
  const out=ends[0].find(n=>n!==s.plus&&n!==s.minus)
  if(out==null||!ends[0].includes(s.plus)||!ends.slice(1).every(pair=>pair.includes(out)&&pair.includes(s.minus)))return '核对 R1 上端和 R2 下端的位置，以及 ADC 输入的回流路径。'
  const [a,b]=rs.map(i=>p[i].v)
  if(!stock.includes(a)||!stock.includes(b))return '请从库存中选取 R1 和 R2。'
  const parallel=(x,y)=>x*y/(x+y)
  const resistance=parallel(a,b)
  if(9/(a+b)>.001||resistance>2500)return '空载时分压电流或输出电阻超标。请同时核对两项限制。'
  const v=(vs,x,y)=>vs*parallel(y,10000)/(x+parallel(y,10000))
  const low=v(9*.98,a*1.01,b*.99),high=v(9*1.02,a*.99,b*1.01)
  if(low<2.9||high>3.11)return '带载后的极限电压超标。不要把输入负载忽略，也要考虑两个电阻的独立偏差。'
  return {values:[low,high,resistance],why:'带载后下臂为 Rb = R2 ∥ R3，输入电压为 Vs × Rb/(R1 + Rb)。最低值出现在低电源、高 R1、低 R2，最高时反之。移去负载并将理想电压源置零，输出电阻为 R1 ∥ R2。'}
 }
},{
 title:'电桥零点与漂移',
 brief:'用 5 V 激励两条分压支路。自正极向下，左臂为 R1（1.5 kΩ）和可调 R2，右臂为 R3（1 kΩ）和传感器 R4（1.2 kΩ）。在中点 A（左）、B（右）之间跨接 2.2 kΩ 的 R5。将标称差压调至 0 ±0.5 mV。',
 specs:'以平衡时的标称值提交。另算 R4 增大 5% 后，移去 R5 时的开路差压、桥的等效输出电阻及接回 R5 的带载差压。两次电压均取 VA − VB，保留符号。忽略其他误差。',
 hint:'先把两条支路各自等效为电压源和内阻。桥的两个端点都会随跨接电阻的接入发生偏移。',
 fields:[['漂移后开路差压','mV',.1],['漂移后输出电阻','Ω',2],['漂移后带载差压','mV',.1]],
 initial:[5,1500,1500,1000,1200],
 evaluate(p,s){
  const rs=p.flatMap((a,i)=>a?.t==='R'?[i]:[])
  const [r1,r2,r3,r4,r5]=rs.map(i=>p[i].v)
  if(s.supply!==5||p.filter(Boolean).length!==6||rs.length!==5||r1!==1500||r3!==1000||r4!==1200||r5!==2200)return '核对电源、各电阻的位号和标称值。R4 应回到漂移前的状态。'
  const ends=rs.map(i=>s.group.slice(i*2,i*2+2))
  const mid=i=>ends[i].find(n=>n!==s.plus&&n!==s.minus)
  const a=mid(0),b=mid(2)
  if(a==null||b==null||a===b||![[s.plus,a],[a,s.minus],[s.plus,b],[b,s.minus],[a,b]].every((pair,i)=>pair.every(n=>ends[i].includes(n))))return '两个中点应独立，且只能经 R5 跨接。请检查两臂的上下顺序及电源回路。'
  if(Math.abs(s.current[rs[4]]*r5)>.0005)return '电桥还未调平，测量两中点之间的差压后再调整 R2。'
  const sensor=r4*1.05
  const open=5000*(r2/(r1+r2)-sensor/(r3+sensor))
  const resistance=r1*r2/(r1+r2)+r3*sensor/(r3+sensor)
  return {values:[open,resistance,open*r5/(resistance+r5)],why:'平衡时两臂分压比相等。漂移后先求两臂的开路电位之差，再将电源置零，得 Rout = (R1 ∥ R2) + (R3 ∥ R4′)。接回 R5，差压变为开路值的 R5/(Rout + R5) 倍。'}
 }
}]
function projectBoard(k){
 if(!k)return preset(k)
 const board=preset(0)
 designs[k].initial.forEach((v,i)=>{
  board.p[i]=i===0?{t:'V',v}:v==='S'?{t:'S',v:0}:v==='D'?{t:'D',v:2}:{t:'R',v}
 })
 return board
}
function review(project,p,s,entry){
 if(!s)return {issue:'通电后再验收。画板按标称条件仿真，极限工况需要单独验算。'}
 if(s.error||s.warn)return {issue:s.error||s.warn}
 const check=project.evaluate(p,s)
 if(typeof check==='string')return {issue:check}
 const fail=project.fields.filter(([,,tolerance],i)=>!entry[i]?.trim()||!Number.isFinite(Number(entry[i]))||Math.abs(Number(entry[i])-check.values[i])>tolerance+1e-9)
 if(fail.length)return {issue:'接线与选型合格。请复核'+fail.map(([label])=>'「'+label+'」').join('、')+'的数值和单位。'}
 return {success:check.values.map((v,i)=>num(v,3)+' '+project.fields[i][1]).join(' · ')+'。'+check.why}
}

function preset(key){
 const p=Array(N).fill(null)
 let w=[]
 if(key){
  p[0]={t:'V',v:5}
  if(key===1){
   p[1]={t:'S',v:0};p[2]={t:'R',v:330};p[3]={t:'D',v:2}
   w=[[0,4],[5,6],[7,3]]
  }else{
   p[1]={t:'R',v:1000};p[2]={t:'R',v:key===2?2000:250}
   w=key===2?[[0,2],[3,4],[5,1]]:[[0,2],[0,4],[1,3],[1,5]]
  }
 }
 return {p,w}
}
const inside=(n,end)=>Number.isInteger(n)&&n>=0&&n<end
const pinGood=(k,p)=>inside(k,2*N)&&!!p[k>>1]
function valid(x){
 const p=x?.p,w=x?.w
 return Array.isArray(p)&&p.length===N&&p.every(a=>a===null||(
  Number.isFinite(a?.v)&&((a.t==='V'&&a.v>=1&&a.v<=12)||(a.t==='R'&&a.v>=1&&a.v<=1e6)||(a.t==='S'&&[0,1].includes(a.v))||(a.t==='D'&&a.v===2))))
 &&p.filter(a=>a?.t==='V').length<=1&&Array.isArray(w)&&w.length<=36&&w.every(pair=>Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(k=>pinGood(k,p)))
}
const copy=x=>JSON.parse(JSON.stringify(x))
// 合并理想导线和闭合开关，节点法求电位。红灯采用分段线性模型，最多 11 个。
function solve({p,w}){
 const b=p.findIndex(a=>a?.t==='V')
 if(b<0)return {error:'需要一只直流电源。'}
 const group=Array.from({length:N*2},(_,i)=>i)
 function join(a,b){const x=group[a],y=group[b];group.forEach((g,i)=>{if(g===x)group[i]=y})}
 w.forEach(([i,j])=>join(i,j))
 p.forEach((a,i)=>{if(a?.t==='S'&&a.v)join(i*2,i*2+1)})
 const plus=group[2*b],minus=group[2*b+1],supply=p[b].v
 if(plus===minus)return {error:'电源短路！正负极被导线或闭合开关直连。先断电再排查。'}
 const branches=[]
 let bits=0
 p.forEach((a,i)=>{
  if(a?.t==='R'||a?.t==='D')branches.push({i,x:group[2*i],y:group[2*i+1],r:a.v,bit:a.t==='D'?1<<bits++:0})
 })
 function connected(onlyOn){
  const seen=new Set([plus,minus])
  for(let i=0;i<N;i++)for(const a of branches){
   if(onlyOn&&!a.g)continue
   if(seen.has(a.x)||seen.has(a.y)){seen.add(a.x);seen.add(a.y)}
  }
  return seen
 }
 const nets=[...connected(false)].slice(2)
 const nt=nets.length
 const v=Array(N*2).fill(0)
 v[plus]=supply
 function trial(mask){
  const mat=nets.map(()=>Array(nt+1).fill(0))
  for(const a of branches){
   const on=a.bit&mask
   a.g=a.bit?(on?0.1:0):1/a.r
   // 极小关态电导辅助求解。悬空端的电位不在界面中显示。
   const g=a.g||1e-11
   function stamp(x,y,e){
    const r=nets.indexOf(x),c=nets.indexOf(y)
    if(r<0)return
    mat[r][r]+=g
    if(c>=0)mat[r][c]-=g
    mat[r][nt]+=g*(e+(y===plus?supply:0))
   }
   if(a.x!==a.y){stamp(a.x,a.y,on?2:0);stamp(a.y,a.x,on?-2:0)}
  }
  for(let i=0;i<nt;i++){
   const row=mat[i],d=row[i]
   if(!Number.isFinite(d)||d<=0)return -1
   for(let k=i;k<=nt;k++)row[k]/=d
   for(let j=0;j<nt;j++)if(i!==j){
    const z=mat[j][i]
    for(let k=i;k<=nt;k++)mat[j][k]-=z*row[k]
   }
  }
  nets.forEach((n,i)=>v[n]=mat[i][nt])
  let next=0
  for(const a of branches)if(a.bit&&v[a.x]-v[a.y]>2+1e-9)next|=a.bit
  return next
 }
 const seen=new Set()
 let mask=0,found=false
 while(!seen.has(mask)&&mask>=0){
  seen.add(mask)
  const next=trial(mask)
  if(next===mask){found=true;break}
  mask=next
 }
 if(!found)for(let k=0;k<(1<<bits);k++)if(!seen.has(k)&&trial(k)===k){found=true;break}
 if(!found)return {error:'这组连接没有得到稳定结果，请先简化 LED 支路。'}
 const known=connected(true),pot=group.map(g=>known.has(g)?v[g]:null)
 const current=Array(N).fill(null)
 let total=0,warn=''
 for(const a of branches){
  const d=v[a.x]-v[a.y]
  current[a.i]=a.g*(d-(a.bit?2:0))
  if(a.x===plus)total+=current[a.i]
  if(a.y===plus)total-=current[a.i]
  if(a.bit&&current[a.i]>.02000001)warn='红灯电流超过本实验 20 mA 上限，请增大串联电阻。'
  if(!a.bit&&Math.abs(d*current[a.i])>.25000001&&!warn)warn='电阻耗散功率超过本实验 0.25 W 上限。'
 }
 if(total>.15000001&&!warn)warn='总电流超过本实验 150 mA 上限，请增大阻值。'
 if(!warn&&branches.some(a=>a.bit&&known.has(a.x)&&known.has(a.y)&&v[a.x]-v[a.y]<-0.01))warn='红灯反接，检查正负极方向。模型不模拟反向击穿。'
 current[b]=total
 return {total,current,pot,group,plus,minus,supply,warn,w}
}
function taskCheck(n,p,s){
 if(!n||s.error||s.warn)return false
 const parts=t=>p.flatMap((a,i)=>a?.t===t?[i]:[])
 const r=parts('R')
 if(n===1){
  if(p.filter(Boolean).length!==4||r.length!==1||parts('D').length!==1||!parts('S').length||!p[parts('S')[0]].v)return false
  const i=s.current[parts('D')[0]]
  return i>=.00499999&&i<=.01200001&&Math.abs(i-s.total)<1e-8&&Math.abs(Math.abs(s.current[r[0]])-i)<1e-8&&s.supply===5&&solve({p:p.map(a=>a?.t==='S'?{t:'S',v:0}:a),w:s.w}).total<1e-8
 }
 if(p.filter(Boolean).length!==3||r.length!==2||s.supply!==5)return false
 const ends=r.map(i=>[s.group[i*2],s.group[i*2+1]])
 if(n===2)return ends[0].some(k=>k!==s.plus&&k!==s.minus&&ends[1].includes(k)&&Math.abs((s.pot[s.group.indexOf(k)]??0)-2.5)<.005)&&s.total>1e-7
 return ends.every(t=>t.includes(s.plus)&&t.includes(s.minus))&&Math.abs(s.total-.015)<.00005&&p[r[0]].v!==p[r[1]].v
}
const num=(v,n=2)=>Math.abs(v)<.5*10**-n?(0).toFixed(n):v.toFixed(n)
const volts=v=>v==null?'—':num(v)+' V'
const amps=v=>v==null?'—':Math.abs(v)<1e-8?'0.00 mA':Math.abs(v)<.0001?num(v*1e6,1)+' μA':num(v*1e3)+' mA'
const ohms=r=>r>=1000?+(r/1000).toFixed(3)+' kΩ':r+' Ω'
const desc=a=>a.t==='V'?a.v+' V':a.t==='R'?ohms(a.v):a.t==='S'?(a.v?'闭合':'断开'):'LED'


function symbol(a,current=0){
 const hot=current>.0001,bright=current>.02001
 return `<g stroke="#c3d3eb" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-60 0H-24M24 0H60"/>${
 a.t==='S'?`<path stroke="${a.v?'#61edd1':'#ffce60'}" d="M-23 0L23 ${a.v?0:-17}"/><g fill="#213358"><circle cx="-23" r="4"/><circle cx="23" r="4"/></g>`:
 a.t==='R'?`<rect x="-31" y="-11" width="62" height="22" rx="6" fill="#e9bb78" stroke="#ffe5a4" stroke-width="1.5"/><path stroke="#8d571f" stroke-width="5" d="M-23 -9v18M23 -9v18"/><path stroke="#fff1c2" stroke-width="2" d="M-15 -7h30"/>`:
 a.t==='V'?`<rect x="-29" y="-15" width="58" height="30" rx="5" fill="#338782" stroke="#96f8dc" stroke-width="1.5"/><path d="M-26 -12v24" stroke="#f7b24a"/><path stroke="white" stroke-width="2" d="M-20 0h10m-5 -5v10 M10 0h10"/>`:
 `<path d="M-24 0H24"/>${hot?'<circle r="25" fill="#ff595541" stroke="none"/>':''}<circle r="15" stroke="#ffb4ae" fill="${hot?(bright?'#ff8719':'#ff3c3c'):'#763543'}" stroke-width="2"/><path stroke="#ffdfda" stroke-width="3" d="M-9 -3q2 -5 6 -6"/><path stroke="#fff" stroke-width="2" d="M-32 -12h10m-5 -5v10 M22 -12h10"/>`}</g>`
}
function names(p){
 const ct={}
 return p.map(a=>a?a.t+(ct[a.t]=(ct[a.t]||0)+1):'')
}
function board({p,w},cols,s,sel,chosen,mode,probes,pending,labelling){
 const cx=i=>87+174*(i%cols),cy=i=>69+138*Math.floor(i/cols)
 const line=([a,b],k)=>{
  const i=a>>1,j=b>>1,x=cx(i),y=cy(i),u=cx(j),v=cy(j),l=a%2?1:-1,r=b%2?1:-1
  const f=k%3*4,h=y+(v===y?(k%2?-1:1):Math.sign(v-y))*(57+f)
  const d=`M${x+60*l} ${y}H${x+l*(76+f)}V${h}H${u+r*(76+f)}V${v}H${u+r*60}`
  const hot=chosen===k,clr=(a===pending||b===pending||hot)?'#ffe46e':['#65d8f5','#7de6ad','#e99df9','#9cb5ff'][k%4]
  return `<g data-hc="line:${k}" tabindex="0" role="button" aria-label="导线 ${k+1}，${labelling(a)} 到 ${labelling(b)}" fill="none" stroke-linejoin="round"><path d="${d}" stroke="#081735" stroke-width="8"/><path d="${d}" stroke="${clr}" stroke-width="${hot?6:3.6}"/><path d="${d}" stroke="transparent" stroke-width="14"/></g>`
 }
 const holes=p.map((a,i)=>!a?`<g transform="translate(${cx(i)} ${cy(i)})" data-hc="slot:${i}" tabindex="0" role="button" aria-label="空位 ${i+1}"><rect x="-67" y="-44" width="134" height="88" rx="13" stroke-dasharray="5 5" stroke="${mode==='move'||LABEL[mode]?'#78e3ca':'#496283'}" fill="${sel===i?'#224c79':'#223f5e33'}"/><path d="M-9 0h18M0 -9v18" stroke="#849bb9" stroke-width="2"/></g>`:'')
 const ids=names(p)
 const pieces=p.map((a,i)=>{
  if(!a)return ''
  const value=s?.current?.[i]
  const term=k=>{
   const marked=probes.includes(k)||pending===k
   return `<g data-hc="pin:${k}" tabindex="0" role="button" aria-label="${labelling(k)}" transform="translate(${k%2?60:-60} 0)"><circle r="22" fill="transparent"/><circle r="${marked?14:10}" stroke="${marked?'white':'#ffd17c'}" fill="${marked?(probes[1]===k?'#243244':'#e45543'):'#96601b'}" stroke-width="3"/><circle r="4" fill="${w.some(pair=>pair.includes(k))?'#fff2b4':'#1b2b45'}"/></g>`
  }
  return `<g transform="translate(${cx(i)} ${cy(i)})"><g data-hc="part:${i}" tabindex="0" role="button" aria-label="${ids[i]} ${LABEL[a.t]} ${desc(a)}${a.t==='S'?'，点击切换':''}"><rect x="-70" y="-46" width="140" height="92" rx="14" stroke="${sel===i?'#83c4ff':'#395676'}" stroke-width="${sel===i?2:1}" fill="${sel===i?'#234576':'#1c3452'}"/>${symbol(a,value)}<text y="-25" fill="#d8eaff">${ids[i]} · ${desc(a)}</text><text y="36" fill="${value!=null?'#72ecd4':'#b5c9e5'}">${value!=null?amps(Math.abs(value)):a.t==='S'?'点此切换':a.t==='D'?'左正右负':a.t==='V'?'左正右负':'点此调节'}</text></g>${term(i*2)}${term(i*2+1)}</g>`
 })
 return `<svg class="hc-svg hc-layout${cols}" viewBox="0 0 ${cols*174} ${N/cols*138}" role="group" aria-label="接线区，共十二格" text-anchor="middle" font-size="15" font-weight="600">${holes.join('')}${w.map(line).join('')}${pieces.join('')}</svg>`
}


window.hwInspectCircuit=state=>{
 const b=state?.boards?.[state?.key]
 if(!inside(state?.key,4)||!valid(b))return {lesson:31,text:'还没有接线记录。先去电路搭建台放置一只电阻或接上一段导线。'}
 const s=solve(b),start=(state.hard&&state.key?designs[state.key].title:tasks[state.key][0])+' · '
 if(s.error)return {lesson:31,text:start+s.error}
 const readings=b.p.map((part,i)=>part&&['R','D'].includes(part.t)?names(b.p)[i]+' '+amps(s.current[i]):'').filter(Boolean)
 const zero=s.total<1e-8
 const open=b.p.some(a=>a?.t==='S'&&!a.v)
 const lesson=b.p.some(a=>a?.t==='D')?1:zero?31:state.key===2?3:2
 const tip=s.warn||(zero?(open?'存在断开的开关。确认接好限流电阻后，在仿真中闭合开关，检查电流能否回到负极。':'电源没有输出电流。沿正极到负极检查有无断点、悬空端或接反的灯珠。'):
  '有电流流过电源。可以改变一只电阻的阻值，复测两端电压，比较电流变化。')
 return {lesson,text:start+s.supply+' V 电源，合计 '+amps(s.total)+'。'+(readings.length?readings.join('，')+'。':'')+tip}
}
window.HWCircuit=(root,api)=>{
 const old=api.load(),hard=!!api.hard
 const setup=hard?projectBoard:preset
 const title=k=>hard&&k?designs[k].title:tasks[k][0]
 const clean=v=>typeof v==='string'&&v.length<=18&&/^[+−－-]?(?:\d+\.?\d*|\.\d+)$/.test(v)?v.replace(/[−－]/g,'-'):''
 let report=null
 const state={key:inside(old?.key,4)?old.key:1,boards:tasks.map((_,k)=>valid(old?.boards?.[k])?copy(old.boards[k]):setup(k)),done:[1,2,3].filter(k=>api.marks().includes(String(k))||(Array.isArray(old?.done)&&old.done.includes(k)))}
 if(hard){
  state.hard=true
  if(api.task)state.key=api.task
  state.entries=designs.map((job,k)=>job?job.fields.map((_,i)=>clean(old?.entries?.[k]?.[i])):[])
 }
 let sel=null,chosen=null,mode='',probes=[],pending=null,power=false,hint=false
 const undo=tasks.map(()=>[])
 const get=()=>state.boards[state.key]
 const button=(act,label,pressed=false)=>`<button type="button" data-hc="${act}" class="${pressed?'hc-on':''}">${label}</button>`
 const delta=(a,b,s)=>s?.pot?.[a]!=null&&s.pot[b]!=null?s.pot[a]-s.pot[b]:null
 function label(k){
  const {p}=get(),i=k>>1
  return names(p)[i]+(['V','D'].includes(p[i].t)?(k%2?' 负极':' 正极'):(k%2?' 右端':' 左端'))
 }
 function clear(){sel=chosen=pending=null;mode='';probes=[]}
 function modify(fn,next=null){
  const stack=undo[state.key]
  stack.push(copy(get()));if(stack.length>24)stack.shift()
  fn();clear();sel=next;report=null
  api.save(copy(state))
 }
 function draw(){
  const k=state.key,{p,w}=get()
  const s=power?solve(get()):null
  const job=hard&&designs[k]
  const reading=v=>job&&v!=null?(Math.abs(v)<.1?num(v*1000,2)+' mV':num(v,4)+' V'):volts(v)
  const passed=job?!!report?.success:s&&taskCheck(k,p,s)
  if(passed&&!state.done.includes(k)){
   state.done.push(k);api.save(copy(state));api.complete(String(k));api.toast('已完成「'+title(k)+'」')
  }
  let status=s?.error||s?.warn||(!power?'点击「通电」查看读数。':job?(passed?'通过本轮验收。':'当前为标称读数，完成下方三项验算后提交。'):passed?'当前电路达标！可以换个阻值继续观察。':!s.total?'检查开关与回线，有没有形成完整通路？':k?'已有电流，继续调整到目标读数。':'通电中。点器件查看电压或测量两点间电压。')
  const part=p[sel]
  const pick=mode==='measure'?(probes.length===0?'点第一个端子放红表笔，再点第二个端子放黑表笔。':probes.length===1?`红表笔在 ${label(probes[0])}，请选择黑表笔位置。`:`${label(probes[0])} − ${label(probes[1])} = ${reading(delta(...probes,s))}，再点端子重新测量。`):pending!=null?`${label(pending)} 已选中，再点另一端接线。`:mode==='move'?'点任意空位移动，导线跟随器件。':LABEL[mode]?`点下方空位放入${LABEL[mode]}。`:sel!=null&&!part?'已选空位，点上方器件放入。':'点金色端子接线，点器件调参数，点导线可拆除。'
  let panel=''
  if(part){
   const a=part,t=a.t,i=sel*2,d=delta(i,i+1,s),c=s?.current?.[sel]
   panel=`<h3>${names(p)[sel]} · ${LABEL[t]}</h3>
    ${t==='V'||t==='R'?`<label>${t==='V'?'电压（1–12 V）':'电阻（1–1 000 000 Ω）'}<input type="number" min="1" max="${t==='R'?1000000:12}" step="${t==='R'?1:.1}" value="${a.v}" data-hc-value></label>
    <div class="hc-row">${button('apply','应用数值',true)}${(t==='V'?[3.3,5,9]:[330,500,1000,4700]).map(n=>button('set:'+n,t==='V'?n+' V':ohms(n))).join('')}</div>`:t==='S'?button('part:'+sel,t==='S'&&a.v?'断开开关':'闭合开关'):'<p>左正右负。正向压降按 2 V 加动态压降估算。</p>'}
    <dl><dt>左端对右端</dt><dd>${reading(d)}</dd><dt>${t==='V'?'输出电流':'电流大小'}</dt><dd>${c==null?'—':amps(Math.abs(c))}</dd><dt>${t==='V'?'输出功率':'耗散功率'}</dt><dd>${d!=null&&c!=null?num(Math.abs(d*c)*1000)+' mW':'—'}</dd></dl>
    <div class="hc-row">${button('move','移动',mode==='move')}${button('delete','移除器件')}</div>`
  }else if(chosen!=null){
   panel=`<h3>导线 ${chosen+1}</h3><p>${w[chosen].map(label).join(' ↔ ')}</p>${button('cut:'+chosen,'拆除这根导线')}`
  }else panel=`<h3>看懂这块板</h3><p>左正右负，电流从电源正极流出。点开关切换通断。导线交叉处不相连，分支请共用金色端子。</p><p>选中器件可移动或移除，也可以调整电源电压与电阻阻值。</p>`
  root.innerHTML=`<div class="hc-shell">
   <div class="hc-row hc-tabs">${[1,2,3,0].map(j=>button('task:'+j,(state.done.includes(j)?'✓ ':j?'0'+j+' ':'')+title(j),j===k)).join('')}</div>
   <div class="hc-goal"><div><strong>${job?job.brief:tasks[k][1]}</strong>${job?`<p>${job.specs}</p>`:''}</div>${button('hint',hint?'收起提示':'查看提示')}</div>${hint?`<p class="hc-tip">${job?job.hint:hints[k]}</p>`:''}
   <div class="hc-grid"><div class="hc-main">
    <div class="hc-row hc-palette">${Object.entries(LABEL).map(([t,title])=>button('add:'+t,'＋ '+title,mode===t)).join('')}${button('undo','撤销')}${button('reset',k?'重置练习':'清空画板')}</div>
    <div class="hc-bar"><div class="hc-row">${button('power',power?'断电':'通电',power)}${button('meter','测电压',mode==='measure')}${mode||pending!=null?button('cancel','取消'):''}</div><strong>总电流　${amps(s?.total)}</strong></div>
    <p class="hc-pick" role="status">${pick}</p>
    <div class="hc-board">${[4,2].map(cols=>board(get(),cols,s,sel,chosen,mode,probes,pending,label)).join('')}</div>
    <p class="hc-note ${s?.error||s?.warn?'hc-warning':passed?'hc-pass':''}" role="status">${status}</p>
   </div><aside class="hc-panel">${panel}
    <h4>已接导线 · ${w.length}</h4>
    <div class="hc-list">${w.map(([a,b],j)=>button('line:'+j,`${j+1}　${label(a)} ↔ ${label(b)}`,chosen===j)).join('')||'点两枚端子接线'}</div>
   </aside></div>
   ${job?`<section class="hc-audit">
    <h3>设计验收</h3>
    <div class="hc-calc">${job.fields.map(([label,unit,tol],i)=>`<label>${label} · ${unit}<input type="text" inputmode="text" autocomplete="off" maxlength="18" data-hc-answer="${i}" placeholder="允许 ±${tol} ${unit}" value="${clean(state.entries[k][i])}"></label>`).join('')}</div>
    ${button('audit','检查接线与计算',true)}
    <p class="hc-note ${report?.success?'hc-pass':'hc-warning'}" role="status" ${report?'':'hidden'}>${report?.issue||(report?'验收通过。'+report.success:'')}</p>
   </section>`:''}
   <details><summary>仿真范围与读数说明</summary>本板仅模拟单电源直流稳态，最多 12 个器件、36 条导线。导线及闭合开关视为理想连接，不单算开关电流。红灯导通后按 2 V 串联 10 Ω 模拟，不含击穿、温升或烧毁。横线表示未通电、悬空或无读数。20 mA、0.25 W、150 mA 分别是练习用的灯、电阻和电源警戒值。通电修改仅用于屏幕模拟，实物改线前须断电。</details>
  </div>`
 }
 function handle(target){
  const [action,id]=target.dataset.hc.split(':'),n=Number(id),{p,w}=get()
  if(action==='audit'&&hard&&state.key){
   const entries=state.entries[state.key]
   report=review(designs[state.key],p,power?solve(get()):null,entries)
   if(power&&entries.every(Boolean))api.attempt(state.key,!!report.success)
  }
  if(action==='task'){
   state.key=n;report=null;clear();hint=false;power=false;api.save(copy(state),n)
  }else if(action==='hint')hint=!hint
  else if(action==='cancel')clear()
  else if(action==='power'){power=!power;report=null;mode='';pending=null;probes=[]}
  else if(action==='meter'){const on=mode==='measure';if(!power)report=null;clear();if(!on){mode='measure';power=true}}
  else if(action==='reset'){modify(()=>state.boards[state.key]=setup(state.key));power=false}
  else if(action==='undo'){
   const last=undo[state.key].pop()
   if(!last)return api.toast('还没有可撤销的操作')
   state.boards[state.key]=last;report=null;clear();api.save(copy(state))
  }else if(action==='add'){
   if(id==='V'&&p.some(a=>a?.t==='V'))return api.toast('画板只支持一只电源，请选择原电源修改电压')
   if(sel!=null&&!p[sel])place(sel,id)
   else {const active=mode===id;clear();if(!active)mode=id}
  }else if(action==='slot'){
   if(mode==='move'){
    const prev=sel
    modify(()=>{p[n]=p[prev];p[prev]=null;for(const pair of w)for(let j=0;j<2;j++)if(pair[j]>>1===prev)pair[j]=n*2+(pair[j]%2)},n)
   }else if(LABEL[mode])place(n,mode)
   else{clear();sel=n}
  }else if(action==='part'){
   if(p[n].t==='S')modify(()=>{p[n].v=1-p[n].v},n)
   else{clear();sel=n}
  }else if(action==='pin'){
   if(mode==='measure'){
    if(probes.length===2)probes=[]
    probes.push(n)
   }else if(pending===null){clear();pending=n}
   else if(pending===n)clear()
   else if(w.some(pair=>pair.includes(pending)&&pair.includes(n))){clear();api.toast('这两点已经有导线了')}
   else if(w.length>=36){clear();api.toast('已达到 36 条导线上限')}
   else modify(()=>w.push([pending,n]))
  }else if(action==='line'){clear();chosen=n}
  else if(action==='cut')modify(()=>w.splice(n,1))
  else if(action==='move')mode='move'
  else if(action==='delete'){
   modify(()=>{p[sel]=null;get().w=w.filter(pair=>!pair.some(k=>(k>>1)===sel))})
  }else if(action==='apply'||action==='set'){
   const input=root.querySelector('[data-hc-value]')
   if(action==='set')input.value=n
   if(!input.value||!input.checkValidity()){input.required=true;input.reportValidity();return}
   modify(()=>p[sel].v=input.valueAsNumber,sel)
  }
  const current=target.dataset.hc
  draw()
  const focus=[...root.querySelectorAll(`[data-hc="${current}"]`)].find(node=>node.getClientRects().length)
  focus?.focus({preventScroll:true})
  function place(i,t){modify(()=>{p[i]={t,v:{V:5,R:330,D:2,S:0}[t]}},i)}
 }
 root.oninput=e=>{
  const el=e.target
  if(!hard||!el.hasAttribute('data-hc-answer'))return
  report=null
  root.querySelector('.hc-audit p').hidden=true
  const note=root.querySelector('.hc-main .hc-pass')
  if(note){note.textContent='请重新提交验收。';note.classList.remove('hc-pass')}
  state.entries[state.key][+el.dataset.hcAnswer]=clean(el.value.trim().replace('。','.'))
  api.save(copy(state))
 }
 root.onclick=e=>{const hit=e.target.closest('[data-hc]');if(hit&&root.contains(hit))handle(hit)}
 root.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.hasAttribute('data-hc-answer')&&!e.isComposing){e.preventDefault();handle(root.querySelector('[data-hc="audit"]'));return}
  if(e.key==='Escape'){clear();draw();return}
  if(e.key==='Enter'&&e.target.hasAttribute('data-hc-value')){e.preventDefault();handle(root.querySelector('[data-hc="apply"]'))}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-hc]')){e.preventDefault();handle(e.target)}
 }
 draw()
}

})()
