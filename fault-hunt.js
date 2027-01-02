;(()=>{
'use strict'
// One substitution per virtual board. kΩ, mA and volts unless indicated.
const labels='ABCDEF'
const parallel=(a,b)=>a*b/(a+b)
const sample=(name,unit,a,b)=>[name,unit,a,b]
const bias=(name,x)=>sample(name,'V',x,x)
const work=[
 {title:'主板带载复位',lesson:60,tag:'PWR',mode:'双负载扫描',
  parts:['J1 接插件接触不良','F1 保险丝内阻增大','Q1 导通电阻偏高'],
  spec:'电源经 J1、F1、Q1 串联供电。正常内阻依次为 50、70、60 mΩ。负载升至 1.40 A 时主板复位。只有一段阻值异常升高，输入电压也会随电流变化。',
  task:'采集故障段两端以及负载端电压。用两档压降之差反推该段实际总电阻，再算它在重载档的损耗。',
  hint:'对同一段先求每档的入口电压减出口电压，再比较两档压降的变化。不要把上游的跌落也算进去。',
  repair:'恢复该段标称内阻。提高负载，复测负载端与复位门限。求较差一档的有符号裕量（负载电压减门限）。',
  explain:'每段压降差除以负载电流差就是该段总电阻。用 1.40 A 的平方乘此电阻得到重载损耗。返修后仍要核对整条路径在更高负载下的压降。',
  model(f,n){
   const original=[.05,.07,.06],r=[...original],source=[5,5.1,5.04,5.09][n]
   r[f]+=[.32,.4,.46,.52][n]
   const capture=(rs,i,j)=>{
    const voltage=(load,count)=>source-load*(.04+rs.slice(0,count).reduce((x,y)=>x+y,0))
    return ['电源入口','J1 后端','F1 后端','负载端'].map((label,k)=>sample(label,'V',voltage(i,k),voltage(j,k)))
     .concat([bias('Q1 使能',3.3),bias('复位门限',4.65)])
   }
   const pre=capture(r,.2,1.4),post=capture(original,1.6,1.9)
   return {pre,post,columns:[['0.20 A','1.40 A'],['1.60 A','1.90 A']],need:[...new Set([f,f+1,3])],verify:[3,5],
    fields:[['故障段总电阻','mΩ',1000*r[f],.5],['重载损耗','mW',1960*r[f],1]],margin:1000*(post[3][3]-post[5][3])}
  }},
 {title:'分压采样失准',lesson:3,tag:'SENSE',mode:'切换负载',
  parts:['R1 上臂阻值偏高','R2 下臂阻值偏低','R3 输入电阻偏低'],
  spec:'高阻表发现采样值偏低。上臂 R1 为 18 kΩ，下臂 R2 为 6.8 kΩ。接入 ADC 后，等效输入 R3（22 kΩ）与 R2 并联。M1 是无压降的串联电流表。',
  task:'测量源电压、上臂电流和采样电压，辨认唯一错料。求错料的实际阻值，以及带载读数相对全标称带载值的偏差（实测减理论）。',
  hint:'先看断开 ADC 时的两臂分压与电流。接入后按电导相加，分清下臂和 ADC 输入的贡献。',
  repair:'换回标称电阻，ADC 保持接入。两档输入下测量参考与采样电压。求最小满量程裕量（参考电压减采样电压）。',
  explain:'从空载档得到 R1 = (VS − VC) / I、R2 = VC / I。接入后 R3 的电导为 I / VC − 1 / R2。带载理论值按 R2 ∥ R3 与 R1 分压，偏差要保留符号。',
  model(f,n){
   const original=[18,6.8,22],r=[...original],vs=[11.2,11.7,11,11.5][n]
   r[f]=[[22,24,27,30],[5.1,4.7,5.6,4.3],[10,12,15,8.2]][f][n]
   const capture=([r1,r2,r3],a,b,on)=>{
    const l=parallel(r2,r3),i=a/(r1+(on?l:r2)),j=b/(r1+l)
    return [sample('源电压','V',a,b),sample('上臂电流','mA',i,j),
     sample('采样电压','V',i*(on?l:r2),j*l),bias('ADC 参考',3.15),
     sample('负载使能','V',on?3.3:0,3.3),bias('模拟供电',5)]
   }
   const pre=capture(r,vs,vs,false),post=capture(original,12,[13.2,14.4,14.2,13.5][n],true)
   return {pre,post,columns:[['断开 ADC','接入 ADC'],['低输入','高输入']],need:[0,1,2],verify:[2,3],
    fields:[['实装阻值','kΩ',r[f],.03],['带载偏差','mV',1000*(pre[2][3]-capture(original,vs,vs,false)[2][3]),.5]],margin:1000*(post[3][3]-post[2][3])}
  }},
 {title:'放大级输出越界',lesson:8,tag:'AMP',mode:'两点标定',
  parts:['RF 反馈电阻偏大','RG 下臂阻值偏低','偏置源 VB 电压过低'],
  spec:'同相放大器在高输入档输出超过 3.0 V。RF = 4 kΩ，RG = 2 kΩ，RG 下端接 0.40 V 偏置源 VB。设运放理想、输入电流为零。反馈电流方向从输出到反相端。',
  task:'测量同相输入、输出、偏置和反馈电流，区分引起同样增益的故障。对两点拟合 VOUT = G × VIN + b，求斜率 G 与截距 b。',
  hint:'只看闭环增益无法区分两个电阻。把反相端视为与同相端等电位，分别用两段电压和反馈电流验证阻值。',
  repair:'恢复标称反馈与偏置。改用两档新输入，测供电与输出。设计上限为供电减 1.85 V，求最小输出裕量（上限减输出）。',
  explain:'斜率等于两档输出差除以输入差。用任一档回代求截距。再用 (VOUT − VIN) / IF 与 (VIN − VB) / IF 分别复原 RF 和 RG，排除增益相同的另一种误装。',
  model(f,n){
   const g=[1.25,1.35,1.5,1.6][n]
   const capture=(rf,rg,vb,a,b)=>{
    const i=(a-vb)/rg,j=(b-vb)/rg
    return [sample('同相输入','V',a,b),sample('反相输入','V',a,b),sample('输出','V',a+i*rf,b+j*rf),
     bias('运放供电',5),bias('偏置源',vb),sample('反馈电流','mA',i,j)]
   }
   const pre=capture(f===0?4*g:4,f===1?2/g:2,f===2?[.2,.18,.26,.15][n]:.4,.7,1.2)
   const post=capture(4,2,.4,1,[1.36,1.27,1.31,1.34][n])
   const gain=(pre[2][3]-pre[2][2])/.5
   return {pre,post,columns:[['低输入','高输入'],['低输入','高输入']],need:[0,2,4,5],verify:[2,3],
    fields:[['实测增益','倍',gain,.005],['截距 b','mV',1000*(pre[2][2]-.7*gain),.5]],margin:1000*(5-1.85-post[2][3])}
  }},
 {title:'滤波链路掉幅',lesson:44,tag:'LPF',mode:'直流与正弦',
  parts:['R1 串阻偏大','C1 电容偏大','RL 负载阻值偏低'],
  spec:'一阶低通的 3 kHz 幅度不足。源电阻 RS = 100 Ω，串联 R1 = 1 kΩ 后接并联到地的 C1 = 100 nF 与 RL = 10 kΩ。直流档信号读 V，正弦档信号读峰峰值 Vpp。探头不加载。',
  task:'测量 RS 两端及滤波输出。由直流和交流增益求相对直流增益的 −3 dB 截止频率，再反推实际电容。两档输入幅度可能不同。',
  hint:'直流时先用 RS 压差求电流，分别推算 R1 与 RL。正弦档的增益还要除以直流增益。注意电容两边看到的等效电阻。',
  repair:'恢复标称元件。在两个频点复测源端和输出。各频点输出均须达到源端 A 幅度的 43%。求最差的峰峰值裕量（实测减要求）。',
  explain:'直流电流为 (VA − VB) / RS，R1 = (VB − VC) / I，RL = VC / I。各档取 H = VC / VA。截止频率为 3000 / √[(H直流 / H交流)² − 1]，再用 (RS + R1) ∥ RL 和截止频率反求电容。',
  model(f,n){
   const high=[3000,2900,3100,2800][n]
   const capture=(r,c,l,post)=>{
    const s=.1+r,tau=parallel(s,l)*c,fc=1e6/(2*Math.PI*tau)
    function channel(v,hz,series){
     return v*Math.hypot(1+series/l,2*Math.PI*hz*series*c*1e-6)/Math.hypot(1+s/l,2*Math.PI*hz*s*c*1e-6)
    }
    const a=post?2:1.5,b=[2,1.8,2.2,2.4][n],h=post?1000:0,k=post?high:3000
    const point=(name,x,y)=>sample(name,post?'Vpp':'V / Vpp',x,y)
    return {fc,data:[point('源端',a,b),point('RS 后端',channel(a,h,r),channel(b,k,r)),
     point('滤波输出',channel(a,h,0),channel(b,k,0)),bias('缓冲供电',5),
     bias('缓冲使能',3.3),bias('参考地',0)]}
   }
   const c=f===1?[150,180,220,270][n]:100
   const signal=capture(f===0?[1.5,1.6,1.8,2][n]:1,c,f===2?[1.2,1.5,1.8,2.2][n]:10,false)
   const post=capture(1,100,10,true).data
   return {pre:signal.data,post,columns:[['直流','3 kHz'],['1 kHz',high/1000+' kHz']],need:[0,1,2],verify:[0,2],
    fields:[['截止频率','Hz',signal.fc,1],['实装电容','nF',c,.5]],margin:1000*Math.min(...[2,3].map(j=>post[2][j]-.43*post[0][j]))}
  }}
]
const coordinates=[[58,76],[226,76],[394,76],[562,76],[88,212],[532,212]]
function board(k){
 const path=d=>`<path d="${d}" stroke="#56c2a1" stroke-width="8" stroke-linejoin="round" fill="none"/>`
 const words=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#dcfff7" font-weight="650" font-size="20">${t}</text>`
 const smd=(x,y,t,vertical=false)=>`<g transform="translate(${x} ${y})">
  <g transform="rotate(${vertical?90:0})">
   <rect x="-33" y="-15" width="66" height="30" rx="5" fill="#ddad63"/>
   <rect x="-25" y="-14" width="50" height="28" rx="4" stroke="#c8dbdf" stroke-width="4" fill="${t==='C1'?'#bc874e':t==='F1'?'#dbedec':'#162634'}"/>
   <path d="M-14 -10H14" stroke="#ffffff35" stroke-width="3"/>
  </g>${words(vertical?40:0,vertical?6:-25,t)}</g>`
 const chip=(x,y,t)=>`<g transform="translate(${x},${y})">
  ${[-26,-9,9,26].map(dx=>`<rect x="${dx-5}" y="-39" width="10" height="78" fill="#ddc07c" rx="2"/>`).join('')}
  <rect x="-42" y="-26" width="84" height="52" rx="5" fill="#15212a" stroke="#708289" stroke-width="2"/>
  <circle cx="-32" cy="-17" r="3" fill="#b5c6c8"/>${words(0,7,t)}</g>`
 const ground=`<path d="M374 245h40m-33 8h26m-20 8h14" stroke="#a4d3c3" stroke-width="4"/>`
 const scenes=[
   path('M58 76H562M88 212H153L184 181H446L478 149V76M532 212H310V180')+
   chip(142,76,'J1')+smd(310,76,'F1')+chip(478,76,'Q1')+chip(310,198,'PMU'),
   path('M58 76H394V120H306V221H470V120H394M394 221V245M562 76V118L532 150')+
   chip(142,76,'M1')+smd(310,76,'R1')+smd(306,170,'R2',true)+smd(470,170,'R3',true)+ground+chip(184,212,'CTRL'),
   path('M58 76H148L177 47H277M226 76V211H88M226 106H277M226 211H532V150H394V76H358M562 76H480L449 45H306')+
   '<path d="M272 20V132L366 76Z" fill="#132937" stroke="#bddad5" stroke-width="3"/>'+words(290,55,'+')+words(290,112,'−')+
   smd(158,211,'RG')+smd(340,211,'RF'),
   path('M58 76H394V120H306V221H470V120H394M394 221V245M532 212H580V256')+
   smd(142,76,'RS')+smd(310,76,'R1')+smd(306,170,'C1',true)+smd(470,170,'RL',true)+ground+chip(180,212,'BUF')
 ]
 return `<svg class="fh-board" viewBox="0 0 620 278" aria-hidden="true">
 <defs><pattern id="fh-grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.3" fill="#caffed" opacity=".16"/></pattern></defs>
 <rect width="620" height="278" rx="16" fill="url(#fh-grid)"/>
 ${[20,600].map(x=>[20,258].map(y=>`<circle cx="${x}" cy="${y}" r="9" stroke="#d9b675" stroke-width="3" fill="#081e2b"/>`).join('')).join('')}
 <g stroke="#8cc6ab44" stroke-width="4" fill="none"><path d="M25 232V146H107L118 135H193M28 29H83L101 11H250M224 266H85L68 249H44M394 15H516L533 32H578"/></g>
 ${scenes[k]}</svg>`
}
const inRange=(v,len)=>Number.isInteger(v)&&v>=0&&v<len
const fresh=old=>{
 const choices=Array.from({length:12},(_,i)=>i).filter(i=>i%3!==old%3)
 return {id:choices[Math.floor(Math.random()*choices.length)],stage:0,seen:[[],[]],extended:[false,false],answer:['','',''],pick:[-1,-1],errors:0}
}
function readings(k,a){
 const fault=a.id%3
 return {...work[k].model(fault,Math.floor(a.id/3)),fault,k}
}
const value=s=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s.trim().replace('−','-'))?Number(s.replace('−','-')):NaN
const phaseFields=(m,s)=>s?[['最小裕量',m.post[2][1]==='Vpp'?'mVpp':'mV',m.margin,.5]]:m.fields
function grade(m,a,step){
 const tests=phaseFields(m,step)
 const values=tests.map((t,i)=>value(a.answer[step?2:i]))
 if(a.pick[step]<0||values.some(x=>!Number.isFinite(x)))return {block:'请选出判断并按标注单位填入十进制数值，允许负数。'}
 const need=step?m.verify:m.k===0?[a.pick[0],a.pick[0]+1,3]:m.need
 if(!need.every(i=>a.seen[step].includes(i)))return {block:step?'还缺验收依据。请采集任务要求的两处读数。':'测点还不足以支撑诊断。请按工单补齐测量，故障段的两端要分别实测。'}
 const misses=tests.filter(([,,target,tolerance],i)=>Math.abs(values[i]-target)>tolerance+1e-9)
 const choice=a.pick[step]===(step?Number(m.margin<0):m.fault)
 if(misses.length)return {issue:`请复核${misses.map(([name])=>'「'+name+'」').join('和')}。${step?'两档都要核对，超出上限时裕量为负。':'检查单位与测点，计算中途不要过早取整。'}`}
 if(!choice)return {issue:step?'裕量正确，请按是否达到零裕量判定能否放行。':'数值正确，根因与测量不符。请逐项对比实测值和标称值。'}
 return {ok:true}
}
function restore(k,old){
 if(!inRange(old?.id,12))return fresh()
 const a=fresh()
 a.id=old.id
 a.seen=[0,1].map(i=>Array.isArray(old.seen?.[i])?[...new Set(old.seen[i].filter(x=>inRange(x,6)))]:[])
 a.extended=[0,1].map(i=>old.extended?.[i]===true||a.seen[i].length>(i?2:4))
 a.answer=[0,1,2].map(i=>typeof old.answer?.[i]==='string'?old.answer[i].slice(0,18):'')
 a.pick=[0,1].map(i=>inRange(old.pick?.[i],3-i)?old.pick[i]:-1)
 a.errors=inRange(old.errors,1000)?old.errors:0
 const m=readings(k,a)
 if(inRange(old.stage,3))while(a.stage<old.stage&&grade(m,a,a.stage).ok)a.stage++
 return a
}
const meter=x=>Number(x.toFixed(5))
const pretty=x=>Number(x.toFixed(3))
const verdict=['两档都能放行','至少一档不合格，调整设计后重测']
const tabNum=i=>String(i+1).padStart(2,'0')
const merit=a=>!a.errors&&!a.extended.some(Boolean)
const serial=(k,a)=>work[k].tag+'-'+(110+37*a.id+29*k)
function report(k,a,m){
 const item=work[k],log=[item.title+' · '+serial(k,a),item.spec,item.task]
 for(const s of [0,1]){
  const data=s?m.post:m.pre
  log.push('',(s?'返修复测':'故障取证')+'　'+m.columns[s].join('　'))
  for(const n of a.seen[s]){
   const [label,unit,v,w]=data[n]
   log.push(`${labels[n]} ${label}（${unit}）　${meter(v)}　${meter(w)}`)
  }
  log.push(...phaseFields(m,s).map(([name,unit,x])=>`${name}　${pretty(x)} ${unit}`))
  log.push(s?verdict[a.pick[1]]:item.parts[m.fault])
  if(!s)log.push(item.explain,'',item.repair)
 }
 log.push('',`共测 ${a.seen.flat().length} 点，提交错误 ${a.errors} 次。仅为模拟测试记录。`)
 return log.join('\r\n')
}
window.HWFault=(root,api)=>{
 const prior=api.load(old=>({logs:work.map((_,i)=>fresh(old?.logs?.[i]?.id))}))
 const logs=work.map((_,i)=>restore(i,prior?.logs?.[i]))
 let k=inRange(api.task-1,4)?api.task-1:inRange(prior?.k,4)?prior.k:0
 let confirm=false,note='',last=-1
 const holder=document.createElement('div')
 holder.className='fh'
 root.replaceChildren(holder)
 const save=()=>api.save({k,logs},k+1)
 const $=s=>holder.querySelector(s)
 const tabs=()=>`<div class="fh-tabs">${work.map((w,i)=>`<button type="button" data-job="${i}" aria-pressed="${k===i}"><span>${tabNum(i)}</span>${w.title}${api.marks().includes(String(i+1))?' ✓':''}</button>`).join('')}</div>`
 function draw(){
  const a=logs[k],s=Number(a.stage>0),done=a.stage===2,m=readings(k,a),job=work[k]
  const seen=a.seen[s],data=s?m.post:m.pre,cap=s?2:4,limit=a.extended[s]?6:cap
  const btn=(name,caption,style='alt')=>`<button class="ws-action ${style}" type="button" data-fh="${name}">${caption}</button>`
  const locked=done||seen.length>=limit
  const budget=locked&&!done&&limit<6?btn('more','追加测点'):''
  const map=coordinates.map(([x,y],i)=>{
   const read=seen.includes(i)
   return `<button type="button" data-probe="${i}" class="fh-pin ${read?'fh-read':''} ${last===i?'fh-recent':''}" style="left:${100*x/620}%;top:${100*y/278}%" aria-label="${labels[i]} ${data[i][0]}，${read?'已测':'未测'}" ${locked||read?'disabled':''}><b>${labels[i]}</b></button>`
  }).join('')
  const measurement=(phase,history=false)=>{
   const list=phase?m.post:m.pre
   return `<table class="fh-data"><thead><tr><th>测点</th>${m.columns[phase].map(name=>`<th>${name}</th>`).join('')}<th>单位</th></tr></thead>
    <tbody>${list.map(([name,u,x,y],i)=>{
      const taken=a.seen[phase].includes(i)
      if(history&&!taken)return ''
      return `<tr class="${!history&&last===i?'fh-new':''}"><th><button type="button" data-probe="${i}" ${history||locked||taken?'disabled':''}><b>${labels[i]}</b>${name}</button></th>
      <td>${taken?meter(x):'—'}</td><td>${taken?meter(y):'—'}</td><td>${u}</td></tr>`
    }).join('')}</tbody></table>`
  }
  const evidence=`<div class="fh-boardbox"><div class="fh-line"><b>${s?'返修复测':job.mode}</b><span>${done?'工单完成':`已测 ${seen.length} / ${limit} 点`}</span></div>
    <div class="fh-map">${board(k)}${map}</div>
    <div class="fh-line fh-key"><span><i></i>可测　<i></i>已测</span><span>${serial(k,a)} · SIM</span></div></div>
    <div class="fh-log"><div class="fh-line"><b>${done?'验收记录':'测量记录'}</b><span>${s?'返修后':'返修前'}</span></div>
    ${measurement(s)}
    ${s?`<details><summary>对照返修前读数</summary>${measurement(0,true)}</details>`:''}
    <div class="fh-line fh-budget" role="status"><small>${done?'返修前后均为仿真读数。':budget?'测点已用完，可直接提交或追加。':locked?'本轮已采集完毕，可以提交结果。':'点金色焊盘或表内测点，一次采集两档。'}</small>${budget}</div></div>`
  const conclusion=`<div class="fh-summary"><b>定位成功 · ${job.parts[m.fault]}</b><p>${m.fields.map(([name,u,x])=>`${name} ${pretty(x)} ${u}`).join('，')}。</p><p>${job.explain}</p></div>`
  const final=`<div class="ws-ok"><b>${merit(a)?'精准排故 · 一次通过':'工单通过'}</b>
   <p>最小裕量 ${pretty(m.margin)} ${k===3?'mVpp':'mV'}。${verdict[a.pick[1]]}。</p>
   <p>共测 ${a.seen.flat().length} 点，提交错误 ${a.errors} 次。</p></div>
   ${conclusion}
   <div class="ws-row">${btn('download','导出工单')}${btn('next',api.marks().length===4?'回到工程实训':'下一张工单','')}</div>`
  const fields=phaseFields(m,s).map(([name,u,,tol],i)=>{
   const j=s?2:i
   return `<label>${name} · ${u}<input class="ws-field" data-reading="${j}" autocomplete="off" maxlength="18" placeholder="允许 ±${tol}" value="${api.esc(a.answer[j])}"></label>`
  }).join('')
  const form=`<form>
    <label>${s?'复测结论':'最可能的单一故障'}<select class="ws-field" name="pick"><option value="-1">选择判断</option>${(s?verdict:job.parts).map((p,j)=>`<option value="${j}" ${a.pick[s]===j?'selected':''}>${p}</option>`).join('')}</select></label>
    <div class="fh-entries">${fields}</div>
    <div role="status" class="fh-note" ${!note?'hidden':''}>${note}</div>
    <button class="ws-action" type="submit">${s?'提交验收':'提交诊断并模拟返修'}</button>
   </form>
   <details><summary>${s?'复测提示':'查看排查思路'}</summary><p>${s?'先核对返修后的测量条件，再比较每档的限值与实测值。两档裕量均不小于零才能放行。':job.hint}</p></details>`
  holder.innerHTML=`${tabs()}
   <div class="fh-head"><div><span class="fh-label">模拟工单 ${tabNum(k)}</span><h2>${job.title}</h2></div>
   <div class="ws-row">${confirm?`<small>换板会重置本单作答，保留通关记录。</small>${btn('confirm','确认换板','')}${btn('cancel','取消')}`:btn('replace','换一块板')}</div></div>
   <p class="fh-spec">${job.spec}</p>
   ${done?'':`<p class="fh-guide">${s?job.repair:job.task}</p>`}
   <div class="fh-grid">
    <section class="fh-measure">${evidence}</section>
    <section class="ws-box fh-case">
     <div class="fh-steps"><span class="${s?'fh-ok':'fh-active'}">${s?'✓':'01'} 取证诊断</span><span class="${done?'fh-ok':s?'fh-active':''}">${done?'✓':'02'} 返修验收</span></div>
     <h3>${done?'排故复盘':s?'已模拟返修，重新采集两档数据':'定位故障，提交测量依据'}</h3>
     <p class="${done?'':'fh-desktop'}">${s?job.repair:job.task}</p>
     ${done?final:form}
     ${!done&&s?conclusion:''}
     <a class="link" href="#lesson/${job.lesson}/1">回顾对应原理 →</a>
    </section>
   </div>
   <div class="fh-foot">每块板仅有一处故障。诊断最多测 4 点、复测最多测 2 点，且两个阶段均一次答对，可获「精准排故」。可追加测点或重新提交。每张工单通过任一板即可计入进度。</div>`
  if(!done){
   const clear=()=>{note='';$('.fh-note').hidden=true;save()}
   holder.querySelectorAll('input[data-reading]').forEach(b=>b.oninput=()=>{a.answer[b.dataset.reading]=b.value;clear()})
   $('select').onchange=e=>{a.pick[s]=Number(e.target.value);clear()}
   $('form').onsubmit=e=>{
    e.preventDefault()
    const result=grade(m,a,s)
    if(!result.ok){
     if(result.issue){
      a.errors=Math.min(999,a.errors+1)
      api.attempt?.(k+1,false)
      save()
     }
     note=result.block||result.issue
     $('.fh-note').textContent=note
     $('.fh-note').hidden=false
     $('.fh-note').scrollIntoView({block:'nearest'})
     return
    }
    a.stage++
    if(s){api.attempt?.(k+1,true);api.complete(k+1)}
    reset()
    $(s?'.fh-case':'.fh-spec').scrollIntoView({block:'start'})
   }
  }
 }
 function reset(){confirm=false;last=-1;note='';save();draw()}
 holder.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||b.type==='submit')return
  const {job,probe,fh}=b.dataset
  if(job!=null){k=Number(job);reset();return}
  const a=logs[k],s=Number(a.stage>0)
  if(probe!=null){
   if(a.stage===2||a.seen[s].includes(+probe)||a.seen[s].length>=(a.extended[s]?6:s?2:4))return
   last=+probe
   a.seen[s].push(last)
   note=''
   save()
   const viaTable=b.closest('table')
   draw()
   const scope=viaTable?'.fh-data':'.fh-map'
   if(!e.detail)$(scope+' button:enabled, .fh-budget button, select')?.focus({preventScroll:true})
   return
  }
  if(fh==='replace'){
   if((!a.seen[0].length&&a.answer.every(x=>!x)&&a.pick[0]===-1)||a.stage===2){logs[k]=fresh(a.id);reset();return}
   confirm=true
  }
  if(fh==='cancel')confirm=false
  if(fh==='confirm'){logs[k]=fresh(a.id);reset();return}
  if(fh==='more'){a.extended[s]=true;note='';save()}
  if(fh==='download')return api.download('排故工单-'+serial(k,a)+'.txt',report(k,a,readings(k,a)))
  if(fh==='next'){
   const passed=api.marks()
   if(passed.length===4){location.hash='#studio';return}
   do k=(k+1)%4
   while(passed.includes(String(k+1)))
   reset()
   holder.scrollIntoView({block:'start'})
   return
  }
  draw()
 }
 draw()
}
})()
