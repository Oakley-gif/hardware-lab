// Guided signal-integrity bench. Three deliberately bounded, analytic models.
// Only the current visit owns the settings and test results.
;(() => {
'use strict'
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const pos=n=>+n.toFixed(2)
const clamp=v=>Math.max(0,Math.min(1,v))
const cases=[
 {
  name:'时钟振铃',topic:'串联端接',lesson:92,
  intro:'接收器只需要 1.8 V，时钟上升后却反复越过目标电压。试着在驱动器旁边串一个电阻。',
  limit:'首次到达应落在 1.71–1.89 V',label:'首次到达电压',
  controls:[['源端串联电阻 Rs',['0 Ω','12 Ω','32 Ω','68 Ω']]],
  hint:'线的特性阻抗为 50 Ω。驱动器自身已有 18 Ω 输出电阻，把它和串联电阻加起来，看看离 50 Ω 还差多少。',
  model:'电压阶跃为 1.8 V，理想无损线的单程延迟为 1 ns，接收端近似开路，电压反射系数为 +1。首个台阶为 2 × 1.8 × 50 ÷ (50 + 18 + Rs)。后续每隔 2 ns 增加一个台阶，幅度为前次增量乘以源端反射系数 (18 + Rs − 50) ÷ (18 + Rs + 50)。未计管脚电容和保护钳位。',
  axes:['V','ns',3,10],axis:'TP1 · 接收端',channels:['当前','原板'],
  solve([r]){
   const rs=[0,12,32,68][r],z=18+rs,g=(z-50)/(z+50),first=1.8*(1-g)
   const ok=first>=1.71&&first<=1.89
   return {rs,ok,value:first.toFixed(2)+' V',info:'源端总阻抗 '+z+' Ω',band:[1.71,1.89],
    series:[t=>1.8*(1-Math.pow(g,Math.floor((t+1)/2)))],
    tip:ok?'反射回来的波在匹配的源端被吸收，接收端首个台阶就到达了 1.8 V。':z<50?'总阻抗偏小，首个台阶过高。增大串联电阻，观察橙色虚线和新波形的差距。':'总阻抗偏大，首个台阶偏低，电压得分几次才能升上去。试着减小串联电阻。'}
  }
 },
 {
  name:'邻线串扰',topic:'走线与串扰',lesson:94,
  intro:'上方时钟跳变时，下方本应安静的信号也冒出一个尖峰。调整两条线的相对位置，或放慢时钟边沿。',
  limit:'静线尖峰应不超过 50 mV',label:'静线峰值',
  controls:[['局部布线',['紧贴并行','拉开间距','缩短并行']],['上升时间',['0.5 ns','1.0 ns']]],
  hint:'两线靠得越近、并行越长，互电容通常越大。改变一个选项就观察一次峰值。放慢边沿前，还要核对接收器的时序要求。',
  model:'把一小段耦合区简化为互电容 Cm。三种布线假设提取值为 0.8、0.45、0.2 pF。时钟在 tr 内线性上升 1.8 V，静线通过 50 Ω 接地。时间常数 τ = 50 Ω × Cm，尖峰为 1.8 × τ/tr × (1 − exp(−tr/τ))，之后按 τ 衰减。这里只演示容性耦合，实际串扰还受互感、回流和端接影响。',
  axes:['mV','ns',160,2],axis:'TP2 · 静线',channels:['当前','原板'],
  solve([routing,slew]){
   const cm=[0.8,0.45,0.2][routing],tr=[0.5,1][slew],tau=0.05*cm
   const rising=t=>1800*tau/tr*(1-Math.exp(-t/tau))
   const peak=rising(tr),ok=peak<=50
   return {routing,cm,ok,value:peak.toFixed(1)+' mV',info:'等效互电容 '+cm+' pF',band:[0,50],
    series:[t=>t<0.25?0:t<=0.25+tr?rising(t-0.25):peak*Math.exp(-(t-0.25-tr)/tau)],
    tip:ok?'尖峰已降到本题预算以内。切回较快的边沿再比较，就能判断这条走线是否依赖慢边沿。':routing===0?'紧贴并行留下的互电容仍然太大。拉开间距或让两条线尽早分开。':'仅拉开间距还不够。可以进一步缩短并行段，或在接口允许时延长上升时间。'}
  }
 },
 {
  name:'差分偏斜',topic:'差分对布线',lesson:95,
  intro:'5 Gb/s 链路的 P 线和 N 线在接收端不同步。两线同层、单位长度延迟相同，把补偿长度加给先到的一侧。',
  limit:'对内偏斜应不超过 20 ps',label:'过零点时间差',
  controls:[['P 线增加长度',['0 mm','8 mm','16 mm','24 mm']],['N 线增加长度',['0 mm','8 mm','16 mm','24 mm']]],
  hint:'P 线原长 84 mm，N 线原长 100 mm。每多走 1 mm，就晚到 6 ps。看两条曲线穿过中间虚线的位置，哪条线先到？',
  model:'按二进制 NRZ 传输，1 UI = 1 ÷ 5 Gb/s = 200 ps。本题给对内偏斜分配 0.1 UI，即 20 ps。两边共用同一个发送时刻，接收电平相对共模归一化，跃迁用 80 ps 线性斜坡表示。偏斜等于两线长度差的绝对值乘以 6 ps/mm。真实走线还要考虑封装、过孔和蛇形线自耦。',
  axes:['归一化','ps',2,400],offset:440,axis:'TP3 · 差分输入',channels:['P 线','N 线'],
  solve([a,b]){
   const p=84+8*a,n=100+8*b,d=Math.abs(p-n)*6,ok=d<=20
   return {p,n,ok,value:d+' ps',info:'长度差 '+Math.abs(p-n)+' mm',band:[1,1],
    series:[t=>2*clamp((t+40-6*p)/80),t=>2-2*clamp((t+40-6*n)/80)],
    tip:ok?'两条线同时穿过共模电平。真实板子应优先减少绕路，并在失配位置附近补偿。':(p<n?'P':'N')+' 线先到。缩短较长的一线，或给先到的一线增加约 '+Math.abs(p-n)+' mm，检查两次过零能否重合。'}
  }
 }
]
const mint='#73f8cd',gold='#ffbf61',silver='#c2dcf6'
const path=(d,c,w=2,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}" stroke-linejoin="round" stroke-linecap="round"/>`
const txt=(x,y,label,c=silver,sz=17,at='middle')=>`<text x="${x}" y="${y}" text-anchor="${at}" fill="${c}" font-size="${sz}" font-weight="600">${label}</text>`
const rect=(x,y,w,h,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const pad=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function chip(x,who){
 return '<g transform="translate('+x+' 92)">'+range(4,i=>'<g transform="rotate('+i*90+')">'+range(9,j=>rect(j*8-35,-52,6,14,'#91a8a9',1)+rect(j*8-34,-50,4,11,'#c5d7db',1))+'</g>')+
 rect(-41,-41,82,82,'#395065',5)+rect(-40,-39,80,79,'#091424',5)+rect(-34,-34,68,68,'#142231',4)+pad(-25,-25,3,'#8b9eab')+txt(0,4,who,'#f1f6ff',21)+txt(0,23,who==='U1'?'TX':'RX','#8da9bd',14)+'</g>'
}
function board(k,m){
 const via=(x,y)=>pad(x,y,5,'#b1a36d')+pad(x,y,2.8,'#0c2734')
 const trace=(d,c)=>path(d,'#04232c',10)+path(d,c,6)+path(d,'#ffffff4d',1)
 let signal=''
 if(k===0){
  signal=trace('M112 92H182L204 70H347L369 92H450',mint)+rect(132,82,43,20,'#bdc5c9')+rect(138,81,31,22,'#101a20')+
   txt(153,98,m.rs,'white',16)+txt(154,63,'Rs',silver,16)+txt(276,52,'50 Ω · 1 ns',mint)+txt(280,130,'高阻接收端 →',silver,18)
 }else if(k===1){
  const quiet=['M112 100H450','M112 100H145L169 124H366L390 100H450','M112 100H126L162 136H210L240 106H260L294 140H362L402 100H450']
  signal=trace('M112 84H450',gold)+trace(quiet[m.routing],mint)
   +txt(280,59,'时钟 ↑',gold)+txt(282,165,'静线 · '+m.cm+' pF',mint)
 }else{
  const winding=(v,y,direction)=>'M112 '+y+'H180'+range(v,i=>`h12l8 ${direction*8}v${direction*25}l8 ${direction*8}h16l8 ${direction*-8}v${direction*-25}l8 ${direction*-8}`)+'H450'
  signal=trace(winding((m.p-84)/8,76,-1),mint)+trace(winding((m.n-100)/8,108,1),gold)+txt(273,23,'P · '+m.p+' mm',mint)+txt(273,174,'N · '+m.n+' mm',gold)
 }
 const ty=[92,100,76][k]
 const tap=y=>pad(426,y,8,'#fdd275')+pad(426,y,4,'#433426')
 return `<svg viewBox="0 0 560 184" role="img" aria-label="从发送芯片 U1 到接收芯片 U2 的 PCB 示意图，${m.info}">
 <defs><pattern id="sibDot" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1" fill="#3d8c95" opacity=".45"/></pattern></defs>
 ${rect(0,0,560,184,'#0a4249',12)+rect(0,0,560,184,'url(#sibDot)',12)}
 ${range(2,j=>'<g transform="'+(j?'translate(560 184) rotate(180)':'')+'">'+range(3,i=>path('M104 '+(60+i*7)+'h13l'+(45-i*4)+' -'+(45-i*4)+'h15','#18626a',3)+via(177-i*4,15+i*11))+
 range(3,i=>path('M101 '+(115+i*7)+'h20l'+(30-i*5)+' '+(30-i*5)+'h'+(10+i*16),'#196067',3)+via(161+i*11,145+i*2))+
 range(5,i=>rect(41+i*16,6,9,23,'#c1c8bc')+rect(40+i*16,10,11,15,'#ad8564'))+pad(17,17,9,'#cba956')+pad(17,17,6,'#082a34')+'</g>')}
 ${signal+tap(ty)+(k===2?tap(108):'')+path('M426 '+(ty-9)+'V47','#ffe38d',1.6,'4 4')+txt(426,37,'TP'+(k+1),'#ffe38d')+chip(70,'U1')+chip(490,'U2')}
 </svg>`
}
function scope(k,m,original){
 const {axes:[unit,time,high,span],offset=0}=cases[k],x=t=>60+480*t/span,y=v=>177-144*v/high
 const curve=(fn,c,dashed=false)=>{
  let d='M60 '+pos(y(fn(offset)))
  for(let i=1;i<=480;i++){
   const level=pos(y(fn(offset+i*span/480)))
   d+=(k===0?'H'+(60+i)+'V':'L'+(60+i)+' ')+level
  }
  return path(d,c,dashed?2.3:3,dashed?'6 6':'')
 }
 const [lo,hi]=m.band
 const grid=range(11,i=>path('M'+(60+i*48)+' 33V177','#26415f',1))+
  range(9,i=>path('M60 '+(33+i*18)+'H540','#26415f',1))+
  range(5,i=>txt(48,y(i*high/4)+5,k===2?i/2-1:pos(i*high/4),silver,15,'end'))+
  range(6,i=>txt(x(i*span/5),199,pos(offset+i*span/5),silver,15))
 const ref=hi!==lo?rect(60,y(hi),480,y(lo)-y(hi),'#12e99822',0)+path('M60 '+y(hi)+'H540','#46ae94',1.6,'3 5'):''
 const waves=m.series.map((fn,i)=>curve(fn,i?gold:mint)).join('')
 const arrows=k!==2?'': [m.p,m.n].map((len,i)=>pad(pos(x(len*6-offset)),y(1),i?3.5:6,i?gold:mint)).join('')
 return `<svg viewBox="0 0 560 208" role="img" aria-label="${cases[k].axis}波形，${cases[k].label}为 ${m.value}">
  ${grid+txt(55,20,unit,silver,15)+txt(541,20,'时间 / '+time,silver,15,'end')+ref}
  ${waves+(k===2?path('M60 105H540','#faffff',1,'4 6'):curve(original.series[0],gold,true))+arrows}
 </svg>`
}
function mount(root,{ic,lessonLink}){
 const states=cases.map(c=>({v:c.controls.map(()=>0),tested:false}))
 const solved=i=>states[i].tested&&cases[i].solve(states[i].v).ok
 const total=()=>cases.filter((_,i)=>solved(i)).length
 let k=0
 root.innerHTML=`<div class="wrap sub siBench">
  <div class="pageTitle between"><div><h1>高速链路调试台</h1><p>先看原板波形，再改一个参数。比较接收端读数，复测是否达标。</p></div>
  <a class="link" href="#highspeed">${ic('back',17)}返回模块导学</a></div>
  <div class="sibTabs" role="group" aria-label="选择调试任务">${cases.map((c,i)=>`<button type="button" data-sib-case="${i}"><span></span>${c.name}</button>`).join('')}</div>
  <div class="sibLayout">
   <section class="panel sibInstrument">
    <div class="sibBar"><h2>布线示意</h2><span>尺寸未按比例</span></div><div class="sibBoard"></div>
    <div class="sibBar"><h2 class="sibAxis"></h2><span class="sibLegend"></span></div><div class="sibWave"></div>
    <p class="sibInfo"></p>
   </section>
   <section class="panel sibRepair"></section>
  </div>
  <div class="sibFoot"><span>本次通过 <b></b> 项 · 离开调试台后重置</span><a href="${lessonLink(89)}" class="link">从上升时间学起 ${ic('right',16)}</a></div>
 </div>`
 const el=root.querySelector('.siBench'),$=s=>el.querySelector(s)
 function update(){
  const c=cases[k],state=states[k],m=c.solve(state.v),initial=c.solve(state.v.map(()=>0))
  const tested=state.tested,done=solved(k)
  const changed=state.v.some(Boolean)
  el.querySelectorAll('[data-sib-case]').forEach((b,i)=>{
   b.setAttribute('aria-pressed',k===i)
   b.classList.toggle('sibComplete',solved(i))
   b.querySelector('span').textContent=solved(i)?'✓':'0'+(i+1)
   b.setAttribute('aria-label',cases[i].name+(solved(i)?'，已通过':''))
  })
  el.querySelectorAll('[data-sib-option]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sibOption===state.v[+b.dataset.sibGroup]))
  $('.sibBoard').innerHTML=board(k,m)
  $('.sibWave').innerHTML=scope(k,m,initial)
  $('.sibInfo').textContent=k===2?'看穿过零电平的两个点，横向间隔就是偏斜。原板两点相隔 96 ps。':'橙色虚线保留原板读数，青色实线随选项更新。绿色区域是本题的目标范围。'
  $('.sibCurrent').textContent=m.value
  $('.sibDetails').textContent=m.info
  $('.sibFoot b').textContent=total()+' / 3'
  $('.sibResult').className='sibResult '+(tested?done?'sibPassed':'sibRetry':'')
  $('.sibResult').innerHTML=tested?
   '<b>'+(done?(total()===3?'三项复测全部通过':'复测通过'):'还需调整')+'</b><p>'+m.tip+'</p>':
   '<p>'+(changed?'已更新预测波形。点击复测，检查这组参数能否过关。':'当前为原板状态。先读上方目标，再尝试一种改法。')+'</p>'
  const next=$('[data-sib-next]')
  next.hidden=!done||total()===3
  $('[data-sib-review]').hidden=total()!==3
  $('[data-sib-test]').hidden=done
  $('[data-sib-reset]').disabled=!changed&&!tested
 }
 function render(){
  const c=cases[k],initial=c.solve(c.controls.map(()=>0))
  $('.sibAxis').textContent=c.axis
  $('.sibLegend').innerHTML='<i></i>'+c.channels[0]+'<i class="'+(k===2?'':'sibDashed')+'"></i>'+c.channels[1]
  $('.sibRepair').innerHTML=`<div class="between"><h2>${c.name}</h2><a class="link" href="${lessonLink(c.lesson)}">${ic('book',16)}${c.topic}</a></div>
   <p class="sibIntro">${c.intro}</p>
   <div class="sibRead"><div><small>原板</small><b>${initial.value}</b></div>${ic('arrow',20)}<div><small>当前${c.label}</small><b class="sibCurrent"></b></div></div>
   <div class="sibLimit">${ic('target',17)}${c.limit}</div>
   ${c.controls.map(([title,opts],j)=>`<fieldset><legend>${title}</legend><div>${opts.map((opt,i)=>`<button type="button" data-sib-group="${j}" data-sib-option="${i}">${opt}</button>`).join('')}</div></fieldset>`).join('')}
   <div class="sibHelper"><span class="sibDetails"></span><button type="button" data-sib-reset>恢复原板</button></div>
   <div class="sibButtons">
    <button class="btn" type="button" data-sib-test>${ic('repeat',17)}复测</button>
    <button class="btn" type="button" data-sib-next>下一项 ${ic('arrow',16)}</button>
    <a class="btn" data-sib-review href="${lessonLink(96)}">读懂眼图 ${ic('arrow',16)}</a>
   </div>
   <div role="status" class="sibResult"></div>
   <details><summary>如何判断？</summary><p>${c.hint}</p></details>
   <details><summary>计算方法与模型限制</summary><p>${c.model}</p><p>目标值只用于本练习，实际产品须按器件和接口规范仿真、测量。</p></details>`
  update()
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const d=b.dataset,state=states[k]
  if('sibCase' in d||'sibNext' in d){
   const next='sibNext' in d
   k=next?[1,2,3].map(i=>(k+i)%3).find(i=>!solved(i)):+d.sibCase
   render()
   if(next){
    $('[data-sib-case="'+k+'"]').focus({preventScroll:true})
    $('.sibTabs').scrollIntoView({block:'start'})
   }
  }else if('sibTest' in d){
   state.tested=true
   update()
   if(solved(k))$(total()===3?'[data-sib-review]':'[data-sib-next]').focus({preventScroll:true})
  }else if('sibOption' in d||'sibReset' in d){
   if('sibReset' in d)state.v.fill(0)
   else{
    if(state.v[+d.sibGroup]===+d.sibOption)return
    state.v[+d.sibGroup]=+d.sibOption
   }
   state.tested=false
   update()
   if('sibReset' in d)$('[data-sib-option]').focus({preventScroll:true})
  }
 })
 render()
}
window.signalBench={mount}
})()
