;(()=>{
'use strict'
// Numerical facts are keyed to the linked TI datasheet revisions. These are
// short reading exercises, never a substitute for checking the full conditions.
const docs=[
 ['TMP117','温度传感器','SNOSD82D','Electrical Characteristics / Temperature Register',58,[
  ['Accuracy','−20…50 °C','±0.1 °C max'],
  ['Accuracy','−55…125 °C','±0.25 °C max'],
  ['Resolution','Signed 16-bit','7.8125 m°C/LSB'],
  ['Reset value','Before first result','0x8000']
 ],[
  ['记录板要覆盖 −30 至 110 °C。表中可覆盖整个区间的最大误差是多少？',['±0.1 °C','±0.25 °C','±0.0078125 °C'],1,1,'先看保证区间，再看最大误差。分辨率只说明两个相邻读数相差多少。'],
  ['温度寄存器读到 0x0C80，十进制为 3200。实际读数是多少？',['3.2 °C','32 °C','25 °C'],2,2,'每格 7.8125 毫摄氏度。3200 × 0.0078125 = 25 °C。负数还要按 16 位补码处理。'],
  ['复位后第一次读到 0x8000，应怎样处理？',['等待转换完成后重读','写入 −256 °C 的记录','立即更换芯片'],0,3,'复位值会保持到首次转换及平均完成。可检查数据就绪标志。']
 ]],
 ['SN74HC74','双 D 触发器','SCLS094F','Recommended Operating Conditions',51,[
  ['Supply VCC','Operating','2…6 V'],
  ['VIH min','VCC = 4.5 V','3.15 V'],
  ['VIL max','VCC = 4.5 V','1.35 V'],
  ['VIH min','VCC = 6 V','4.2 V']
 ],[
  ['芯片用 4.5 V 供电。前级最差高电平为 3.0 V，保证的高电平噪声裕量是多少？',['+1.65 V','−0.15 V','+0.15 V'],1,1,'VOH(min) − VIH(min) = 3.0 − 3.15 = −0.15 V。高电平识别没有保证。'],
  ['同样用 4.5 V 供电，前级低电平最高为 0.4 V。还剩多少低电平裕量？',['0.95 V','1.75 V','2.75 V'],0,2,'低电平裕量要用 VIL(max) − VOL(max)，即 1.35 − 0.4 = 0.95 V。'],
  ['改成 6 V 供电后，前级保证 3.3 V 高电平。该怎样评审？',['只要能触发一次就可以','沿用 3.15 V 门限','需重新做电平匹配'],2,3,'6 V 条件下要求至少 4.2 V。想直接连接，必须先满足两端电平规格。']
 ]],
 ['LM358','双运算放大器','SLOS068AB','Absolute Maximum Ratings / Recommended Operating Conditions',8,[
  ['Supply, LM358','Absolute max','32 V'],
  ['Supply, LM358','Recommended','3…30 V'],
  ['Supply, LM358B','Recommended','3…36 V'],
  ['Input VCM','Recommended','V− … V+ − 2 V']
 ],[
  ['普通 LM358 单电源供电，计划长期工作在 31 V。该看哪一项决定能否采用？',['32 V 绝对最大值','36 V 推荐上限','30 V 推荐上限'],2,1,'31 V 超过 LM358 的推荐上限。绝对最大额定值不承诺正常运行。'],
  ['换成 LM358B 后，手册给出的推荐供电上限是多少？',['36 V','30 V','32 V'],0,2,'同一份手册包含多种型号。对照完整后缀，再检查温度、封装和电气特性。'],
  ['单电源 0 至 5 V 时，两输入端都在 3.6 V 附近。按推荐条件，允许的共模上限是多少？',['5 V','3 V','3.6 V'],1,3,'V+ − 2 V = 3 V。3.6 V 已经超出推荐共模范围，另需核对输出摆幅。']
 ]]
]
// Numeric limits from the TI revisions above. Board tolerances, budgets and
// measurement records are scenario inputs, not additional manufacturer limits.
const extraRows=[
 [['Accuracy','−40…100 °C','±0.2 °C max'],['Accuracy','−40…70 °C','±0.15 °C max']],
 [['tSU · D','4.5 V / 25 °C','需预留 ≥20 ns'],['tSU · D','4.5 V / 全温','需预留 ≥25 ns'],
  ['tPD · CLK→Q','4.5 V / 全温','44 ns max'],['tPD · CLK→Q','4.5 V / 25 °C','35 ns max'],
  ['tW · CLK 高、低','4.5 V / 全温','各需预留 ≥20 ns'],['fCLK','4.5 V / 全温','25 MHz max']],
 [['TA · LM358','Recommended','0…70 °C'],['TA · LM358B','Recommended','−40…85 °C']]
]
const reviewCases=[
 v=>{
  const [range,accuracy,row,board,cal,budget]=v?['−25…95',.2,4,.09,.05,.36]:['−30…110',.25,1,.12,.06,.4]
  const bound=accuracy+board+cal
  return {
   title:'冷链记录器的误差预算',
   task:`3.3 V 供电，工作范围 ${range} °C，整机误差上限 ±${budget} °C。板上温差和参考源分别贡献 ±${board} °C、±${cal} °C，两者与传感器误差可能同向。采用覆盖全程的最紧保证值，量化误差已计入，不再单列。`,
   rows:[row],values:[['最坏总误差幅值','°C',bound],['不改参考源，板上温差最多允许','°C',budget-accuracy-cal]],
   decisions:['按最坏误差可放行','需缩减温差或其他误差','增加采样次数即可保证达标'],answer:bound<=budget?0:1,
   tip:'取能覆盖冷热两端的精度档。最坏同向误差不能按均方根合成。',
   why:`精度取 ±${accuracy} °C。三项幅值相加，再用整机预算减去芯片与参考源的误差，剩下的才是温差预算。`
  }
 },
 v=>{
  const [raw,reference,uncertainty]=v?[0x1128,34.25,.025]:[0xf9b0,-12.55,.03]
  const t=(raw>=32768?raw-65536:raw)/128
  const dev=Math.abs(t-reference)+uncertainty
  return {
   title:'出厂比对与参考源不确定度',
   task:`3.3 V 供电，在 −15…45 °C 范围内抽检。原始码 0x${raw.toString(16).toUpperCase()}，参考温度 ${reference} °C，参考源误差界限 ±${uncertainty} °C。只考虑参考源的不确定度，求示值相对真值的最坏绝对偏差。仅当其不超过本温区最紧精度限值时放行本点。`,
   rows:[0,2],values:[['寄存器示值','°C',t],['最坏绝对偏差','°C',dev]],
   decisions:['可放行本测试点','偏差上界超限，需进一步复核','改按最大量程精度放行'],answer:dev<=.1?0:1,
   tip:'先按有符号补码解码，再考虑参考源向不利方向偏移。',
   why:'原始码的最高位为 1 时先减 65536。每格为 1/128 °C。把读数与参考值的差取绝对值，再加上参考源误差界限，和 0.1 °C 比较。'
  }
 },
 v=>{
  const [codes,limit]=v?[[0x8000,0xff9c,0x0018,0x0034],1.5]:[[0x8000,0xfec0,0xff10,0xfed0],.5]
  const ts=codes.slice(1).map(n=>(n>32767?n-65536:n)/128)
  const span=Math.max(...ts)-Math.min(...ts)
  return {
   title:'启动记录中出现异常低温',
   task:`复位后连续读取 ${codes.map(x=>'0x'+x.toString(16).padStart(4,'0').toUpperCase()).join('、')}。首帧尚未完成转换，其后每帧均为新结果。按有效数据计算均值和极差。极差超过 ${limit} °C 就重采。`,
   rows:[2,3],values:[['有效均值','°C',ts.reduce((a,b)=>a+b)/ts.length],['峰峰温差','°C',span]],
   decisions:['保留全部四帧参与计算','排除首帧，其余可接收','排除首帧，其余仍需重采'],answer:span>limit?2:1,
   tip:'先检查首帧的寄存器状态。极差需要比较真实温度的大小。',
   why:`0x8000 是首次结果前的复位值。有效读数依次为 ${ts.join('、')} °C。用三帧均值与最大值减最小值复核。`
  }
 },
 v=>{
  const [hi,lo,loss,bounce,threshold]=v?[3.67,.84,.15,.12,.2]:[3.52,.69,.18,.08,.15]
  const mh=hi-loss-bounce-3.15,ml=1.35-lo-loss-bounce
  return {
   title:'跨板信号的噪声预算',
   task:`接收端 4.5 V。驱动端在负载下 VOH 至少 ${hi} V、VOL 至多 ${lo} V。线束干扰幅值 ${loss} V，两板地电位差幅值 ${bounce} V，都可能向最坏方向叠加。要求高、低电平的剩余裕量各不少于 ${threshold} V。`,
   rows:[1,2],values:[['剩余高电平裕量','mV',mh*1000],['剩余低电平裕量','mV',ml*1000]],
   decisions:['两侧均满足','仅高电平侧不满足','仅低电平侧不满足','两侧均不满足'],answer:(mh<threshold?1:0)+(ml<threshold?2:0),
   tip:'接收端看见的最小高电平和最大低电平分别受两项扰动影响。留意单位。',
   why:'高电平裕量为 VOH(min) − VIH(min) 减两项扰动幅值，低电平裕量为 VIL(max) − VOL(max) 再减去相同幅值。'
  }
 },
 v=>{
  const [mhz,logic,early,jitter]=v?[10,16,3,2]:[12.5,11,2,1.5]
  const t=44+logic+25+early+jitter
  return {
   title:'两级触发器的建立时间',
   task:`4.5 V 全温，负载 50 pF。两级同频，前级 Q 到后级 D 另有 ${logic} ns 最大延时。采样沿最多提前 ${early} ns，另扣 ${jitter} ns 抖动预算。目标 ${mhz} MHz。只评估这条路径的建立时间，忽略其他限制。`,
   rows:[5,6],values:[['目标频率下的建立裕量','ns',1000/mhz-t],['该路径允许的最高频率','MHz',1000/t]],
   decisions:['建立时间满足，保持时间另核','建立时间不足，须缩短路径或降频','正裕量能同时证明保持时间合格'],answer:1000/mhz>=t?0:1,
   tip:'最坏角不能用室温数据。提前到达的采样沿会缩短可用时间。',
   why:`最短周期为 44 + ${logic} + 25 + ${early} + ${jitter} = ${t} ns。周期减该值得裕量，1000 除以该值得 MHz。保持检查需要另一组最短延时。`
  }
 },
 v=>{
  const [f,d,loss]=v?[18,42,2]:[22,55,1.8]
  const duty=Math.min(d,100-d)/100
  const margin=1000/f*duty-loss-20
  return {
   title:'时钟标称频率合格，能否签字？',
   task:`4.5 V 全温，时钟 ${f} MHz，高电平占比 ${d}%。隔离器让任一脉宽最坏缩短 ${loss} ns，周期不变。只核对器件频率和 CLK 高低脉宽，求最窄脉冲的裕量及保持相同占空比时的频率上限。`,
   rows:[8,9],values:[['最窄脉冲裕量','ns',margin],['综合最高频率','MHz',Math.min(25,1000*duty/(20+loss))]],
   decisions:['频率与脉宽均通过','频率通过，低脉宽不合格','频率通过，高脉宽不合格','仅标称频率超限'],answer:margin>=0?0:(d>50?1:2),
   tip:'查高低脉宽下限和频率上限。取占空比更小的半周。',
   why:`最短占比为 ${Math.round(duty*100)}%。脉宽裕量为周期乘此比例再减 ${loss} ns 和 20 ns。频率上限取 25 MHz 与脉宽限制中较低者。`
  }
 },
 v=>{
  const [s,tol,ripple]=v?[29.5,10,.35]:[29,6,.48]
  const peak=s*(1+tol/100)+ripple
  return {
   title:'批次偏差与绝对最大额定值',
   task:`LM358 电源标称 ${s} V，稳压精度 ±${tol}%，另叠加 ${ripple} V 正向纹波峰值。按最高瞬时电压分别核算距推荐上限和绝对最大值的有符号余量，只对供电上边界作判断。`,
   rows:[0,1],values:[['推荐余量','V',30-peak],['绝对最大值余量','V',32-peak]],
   decisions:['处于推荐范围','超过推荐上限，尚未达到绝对最大值','已超过绝对最大值'],answer:peak>32?2:peak>30?1:0,
   tip:'稳压偏差按标称值计算，正向峰值要另加。余量可以为负。',
   why:`供电上峰为 ${s} × ${1+tol/100} + ${ripple} V。分别用 30 V 和 32 V 减它。绝对最大额定值不能用于承诺功能。`
  }
 },
 v=>{
  const [ambient,rail,droop,vc]=v?[-25,30,1.4,26.8]:[78,32,1.6,28.1]
  const margin=rail-droop-2-vc
  return {
   title:'替代料在温度边界下的共模检查',
   task:`准备改用 LM358B，单电源最高 ${rail} V，最低比最高低 ${droop} V。环境 ${ambient} °C，两输入共模最高 ${vc} V、最低 1 V。只核对推荐供电、环境温度与输入共模。温度余量取距较近边界的距离。`,
   rows:[2,3,5],values:[['最小温度余量','°C',Math.min(ambient+40,85-ambient)],['共模上端最小余量','mV',margin*1000]],
   decisions:['三项条件均通过','供电范围不满足','共模越界','温度越界'],answer:margin<0?2:0,
   tip:'按后缀核对温区。共模上限随正电源变化，不能取最高供电来做保证。',
   why:'B 版推荐 3 至 36 V，温区 −40 至 85 °C。用最低正电源减 2 V，再减共模峰值。输出摆幅和负载仍需另外核对。'
  }
 },
 v=>{
  const [a,b,sensor,low]=v?[15,10,6.8,4.85]:[18,12,7,4.75]
  const ratio=b*1.01/(a*.99+b*1.01)
  return {
   title:'缓冲器输入的批量生产裕量',
   task:`LM358 跟随器前有对地分压，上臂 ${a} kΩ，下臂 ${b} kΩ，公差各 ±1% 且独立。传感器峰值 ${sensor} V，单电源 5 V 最低降至 ${low} V。忽略偏置电流，按推荐共模范围求最坏输入峰值和可保证的传感器峰值上限。`,
   rows:[3],values:[['分压后最坏峰值','V',ratio*sensor],['允许的传感器峰值上限','V',(low-2)/ratio]],
   decisions:['输入共模满足，仍需核对输出','输入共模越界，需降低分压比','输入共模越界，需增大分压比'],answer:ratio*sensor>low-2?1:0,
   tip:'上臂和下臂应分别取使输入峰值最大的公差方向。',
   why:`最坏分压比为 ${b}×1.01 / (${a}×0.99 + ${b}×1.01)。传感器峰值乘该比值得输入峰值，共模上限除以它得到允许的源峰值。`
  }
 }
]
function evaluateReview(q,attempt){
 const number=s=>typeof s==='string'&&/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s.trim().replace('−','-'))?Number(s.replace('−','-')):NaN
 const numbers=attempt.inputs.map(number)
 if(!attempt.rows.length||numbers.some(x=>!Number.isFinite(x))||!q.decisions[attempt.choice])return '请标出参数依据，填写两个十进制数值，并选择结论。'
 if(q.rows.length!==attempt.rows.length||!q.rows.every(i=>attempt.rows.includes(i)))return '依据有遗漏或多选。核对型号、温区、工作条件，只选计算和判断用到的行。'
 const wrong=q.values.filter(([,unit,n],i)=>Math.abs(numbers[i]-n)>.00050001)
 if(wrong.length)return `请复核${wrong.map(([name])=>'「'+name+'」').join('和')}。${q.tip}`
 if(q.answer!==attempt.choice)return '数值正确，请重新核对符号、规格边界与放行条件。'
 return ''
}
function reviews(root,api,done){
 const saved=api.load(old=>({variants:reviewCases.map((_,i)=>
  (old?.variants?.[i]??(i===old?.page?old.variant:0))===1?0:1)})),drafts={}
 let page=Number.isInteger(saved?.page)&&reviewCases[saved.page]?saved.page:Math.max(0,reviewCases.findIndex((_,i)=>!done.includes(String(i+1))))
 if(api.task)page=api.task-1
 const choices=reviewCases.map((_,i)=>saved?.variants?.[i]===1||(!saved?.variants&&saved?.variant===1&&i===saved.page)?1:0)
 let variant=choices[page]
 for(let i=0;i<18;i++){
  const a=saved?.drafts?.[i]
  const limit=docs[Math.floor(i/6)][5].length+extraRows[Math.floor(i/6)].length
  drafts[i]={
   rows:Array.from({length:limit},(_,n)=>n).filter(n=>Array.isArray(a?.rows)&&a.rows.includes(n)),
   choice:Number.isInteger(a?.choice)?a.choice:-1,
   inputs:[0,1].map(n=>typeof a?.inputs?.[n]==='string'?a.inputs[n].slice(0,18):''),
   submitted:a?.submitted===true
  }
 }
 const save=()=>{choices[page]=variant;api.save({page,variants:choices,drafts},page+1)}
 const jump=(n,v=choices[n])=>{page=n;variant=v;save();render();root.scrollIntoView({block:'start'})}
 function render(){
  const idx=Math.floor(page/3),[part,title,rev,section,id,base]=docs[idx]
  const rows=base.concat(extraRows[idx]),q=reviewCases[page](variant),attempt=drafts[2*page+variant]
  const nav=(n,text)=>`<button class="ws-action alt" type="button" aria-pressed="${page===n}" data-sheet="${n}">${text}${done.includes(String(n+1))?' ✓':''}</button>`
  root.innerHTML=`<div class="ws-row sr-modes">${docs.map(([t,desc],i)=>`<button class="ws-action alt" aria-pressed="${idx===i}" data-sheet="${i*3}">${t} · ${desc}</button>`).join('')}</div>
  <div class="sr-review ws-two">
   <form class="ws-box sr-test">
    <div class="ws-row">${[0,1,2].map(i=>nav(idx*3+i,'评审 '+(i+1))).join('')}</div>
    <div class="sr-case"><h3>${q.title}</h3><p>${q.task}</p></div>
    <div class="ws-row"><span class="ws-tag">工况 ${variant?'B':'A'}</span><button type="button" class="link" data-variant>切换至工况 ${variant?'A':'B'} ⇄</button><small class="ws-muted">完成任一工况即通过本题</small></div>
    <button type="button" class="sr-locate" data-evidence></button>
    <div class="sr-entry">${q.values.map(([label,u],i)=>`<label>${label}（${u}）<input class="ws-field" autocomplete="off" maxlength="18" data-calc="${i}" value="${api.esc(attempt.inputs[i])}"></label>`).join('')}</div>
    <label>评审结论<select class="ws-field" name="decision"><option value="-1">选择判断</option>${q.decisions.map((d,i)=>`<option value="${i}" ${i===attempt.choice?'selected':''}>${d}</option>`).join('')}</select></label>
    <p class="ws-muted">按标注单位作答，非整值保留至少三位小数。依据、计算与结论都正确才计入进度。</p>
    <button class="ws-action" type="submit">提交评审</button><div class="sr-status" role="status"></div>
   </form>
   <section class="ws-box sr-paper" id="sr-source"><h2>${part} · ${title}</h2>
   <div class="ws-row"><span class="ws-tag">${rev}</span><small>${idx===0?'§ 6.5 / 7.6.2 · 精度按 8 次平均、1 Hz 及手册其余测试条件':idx===1?'§ 6.3 / 6.7 / 6.9 · 全温为 −40…85 °C，延时负载 50 pF':section}</small></div>
   <p class="ws-muted">点击参数行，选出本题直接用到的全部依据。板级工况为练习设定。</p>
   <table><thead><tr><th>Parameter</th><th>Condition</th><th>Value</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td><button aria-label="${r.join(' ')}" data-row="${i}">${r[0]}</button></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
   <div class="ws-row"><button class="link sr-back" data-return>回到计算 →</button><a class="link" target="_blank" rel="noopener noreferrer" href="https://www.ti.com/lit/ds/symlink/${part.toLowerCase()}.pdf">TI 原文 ↗</a><a class="link" href="#lesson/${id}/1">对应课程 →</a></div></section>
  </div>`
  const $=s=>root.querySelector(s),msg=$('.sr-status')
  function report(){
   msg.replaceChildren()
   if(!attempt.submitted)return
   const err=evaluateReview(q,attempt)
   if(err){msg.innerHTML=`<div class="ws-warn">${err}</div>`;return}
   msg.innerHTML=`<div class="ws-ok"><b>通过 · ${q.decisions[q.answer]}</b><p>${q.why}</p>${q.values.map(([name,unit,n])=>`${name} ${+n.toFixed(5)} ${unit}`).join('，')}。</div>
   <button type="button" class="ws-action alt" data-next>${done.length===9?'回到工程实训':'下一项评审 →'}</button>`
   $('[data-next]').onclick=()=>{
    if(done.length===9){location.hash='#studio';return}
    let next=page
    do next=(next+1)%9
    while(done.includes(String(next+1)))
    jump(next)
   }
  }
  const changed=()=>{attempt.submitted=false;report();save()}
  function evidence(){
   $('[data-evidence]').textContent=`参数依据 · 已选 ${attempt.rows.length} 行　查看表格 ↓`
   root.querySelectorAll('[data-row]').forEach((b,i)=>{
    const active=attempt.rows.includes(i)
    b.setAttribute('aria-pressed',active)
    b.closest('tr').classList.toggle('sr-selected',active)
   })
  }
  $('[data-evidence]').onclick=e=>{e.preventDefault();$('#sr-source').scrollIntoView({block:'nearest'});$('[data-row]').focus({preventScroll:true})}
  $('[data-return]').onclick=()=>$('[data-calc]').focus()
  root.querySelectorAll('tbody tr').forEach((tr,i)=>tr.onclick=()=>{
   attempt.rows=attempt.rows.includes(i)?attempt.rows.filter(n=>n!==i):attempt.rows.concat(i)
   evidence();changed()
  })
  root.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=e=>{e.preventDefault();jump(Number(b.dataset.sheet))})
  $('[data-variant]').onclick=()=>jump(page,1-variant)
  root.querySelectorAll('[data-calc]').forEach((b,i)=>b.oninput=()=>{attempt.inputs[i]=b.value;changed()})
  $('select').onchange=e=>{attempt.choice=+e.target.value;changed()}
  $('form').onsubmit=e=>{
   e.preventDefault()
   attempt.submitted=true
   const ok=!evaluateReview(q,attempt)
   if(attempt.rows.length&&attempt.inputs.every(v=>v.trim())&&attempt.choice>=0)api.attempt(page+1,ok)
   if(ok&&!done.includes(String(page+1))){
    done.push(String(page+1))
    const tab=root.querySelector('.sr-test [aria-pressed=true]')
    if(tab)tab.textContent+=' ✓'
   }
   save();report()
   msg.scrollIntoView({block:'nearest'})
  }
  evidence();report()
 }
 render()
}
window.HWSheets=(root,api)=>{
 const done=api.marks()
 if(api.hard)return reviews(root,api,done)
 let page=Math.max(0,Array.from({length:9},(_,i)=>i).find(i=>!done.includes(String(i+1)))??0)
 function render(){
  const idx=Math.floor(page/3),[part,title,rev,section,id,rows,questions]=docs[idx]
  const [question,choices,correct,row,why]=questions[page%3]
  root.innerHTML=`<div class="ws-row sr-modes">${docs.map(([t,desc],i)=>`<button class="ws-action alt" aria-pressed="${idx===i}" data-sheet="${i*3}">${t} · ${desc}</button>`).join('')}</div>
  <div class="ws-two">
  <section class="ws-box sr-paper"><div class="ws-row"><span class="ws-tag">${rev}</span><small>${section}</small></div>
  <h2>${part} · ${title}</h2><p class="ws-muted">根据 TI 原厂资料整理的练习表。先找题目适用的条件，确认对应的数值。</p>
  <table><thead><tr><th>Parameter</th><th>Condition</th><th>Value</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td><button data-row="${i}" aria-pressed="false">${r[0]}</button></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
  <div class="ws-row"><a class="link" target="_blank" rel="noopener noreferrer" href="https://www.ti.com/lit/ds/symlink/${part.toLowerCase()}.pdf">打开 TI 原文 ↗</a><a class="link" href="#lesson/${id}/1">复习对应课程 →</a></div>
  <details><summary>英文速查</summary><p>min / max 指最小值和最大值。Recommended 指推荐工作条件。Absolute max 指绝对最大额定值。LSB 表示最低有效位，VCM 表示共模电压。</p></details></section>
  <section class="ws-box sr-test"><div class="ws-row">${questions.map((q,i)=>`<button class="ws-action alt" data-sheet="${idx*3+i}" aria-pressed="${page%3===i}">练习 ${i+1}${done.includes(String(idx*3+i+1))?' ✓':''}</button>`).join('')}</div>
  <h3>${question}</h3><p class="ws-muted">点击表格中的参数名标记依据，再选一个答案。</p>
  ${choices.map((c,i)=>`<button data-pick="${i}">${c}</button>`).join('')}
  <div role="status" class="sr-status"></div></section></div>`
  let selected=-1
  const msg=root.querySelector('.sr-status')
  root.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.sheet);render()})
  root.querySelectorAll('tbody tr').forEach((tr,i)=>{
   tr.onclick=()=>{
    selected=i
    root.querySelectorAll('[data-row]').forEach((b,n)=>{
     b.setAttribute('aria-pressed',n===i);b.closest('tr').classList.toggle('sr-selected',n===i)
    })
    msg.textContent='已选 '+rows[i][0]+' · '+rows[i][1]+'，请选择答案。'
   }
  })
  root.querySelectorAll('[data-pick]').forEach((b,i)=>b.onclick=()=>{
   if(selected!==row){msg.innerHTML=`<div class="ws-warn">${selected===-1?'先点表格中的参数名，标出这道题的直接依据。':'再确认型号、条件和单位。找一行能直接给出所需数值的参数。'}</div>`;return}
   const ok=correct===i
   if(ok&&!done.includes(String(page+1))){done.push(String(page+1));api.complete(page+1)}
   msg.innerHTML=`<div class="${ok?'ws-ok':'ws-warn'}">${ok?'判断正确。':'依据找对了，答案还需要调整。'}${why}</div>${ok?'<button class="ws-action" data-next>'+(done.length===9?'查看能力雷达':'下一道未完成的题')+'</button>':''}`
   if(ok)msg.querySelector('button').onclick=()=>{
    if(done.length===9){location.hash='#studio/radar';return}
    do{page=(page+1)%9}while(done.includes(String(page+1)))
    render()
   }
  })
 }
 render()
}
window.HWRadar=(root,api)=>{
 const {db,bank,courses,stages,idsByStage,esc}=api
 const labels=['电路','元件','模电','数电','单片机','电源 PCB','单板','FPGA 入门','FPGA 进阶','高速信号']
 const record=idsByStage.map((ids,i)=>{
  const tally=field=>ids.filter(id=>db[field].includes(id)).length
  const tests=bank.map((q,n)=>ids.includes(q.lesson)?n:-1).filter(n=>n>=0)
  const wrong=tests.filter(x=>db.wrong.includes(x))
  const counts=[tally('pass'),tally('lab'),tests.filter(x=>db.right.includes(x)).length]
  const max=[ids.length,ids.length,tests.length]
  const ratios=counts.map((v,j)=>v/max[j])
  const score=(ratios[0]+ratios[1]+ratios[2])/3
  const target=wrong.length?bank[wrong[0]].lesson:ids.find(id=>db.quizWrong.includes(id))||ids.find(id=>!db.done.includes(id))
    ||bank[tests.find(n=>!db.right.includes(n))]?.lesson
  const to=target?(wrong.length||db.done.includes(target)||db.quizWrong.includes(target)||db.lab.includes(target)?3:2):1
  return {i,target:target||ids[0],to,counts,max,ratios,score,wrong:wrong.length+tally('quizWrong'),started:counts.some(Boolean)||wrong.length||tally('quizWrong')}
 })
 const pct=n=>Math.round(n*100)+'%'
 let mode=0,idx=(record.find(r=>r.wrong)||record.filter(r=>r.started&&r.score<1).sort((a,b)=>a.score-b.score)[0]||record.find(r=>!r.started)||record[0]).i
 function draw(){
  const metric=r=>mode?r.ratios[mode-1]:r.score
  const point=(i,rad)=>[213+rad*Math.sin(i*Math.PI/5),189-rad*Math.cos(i*Math.PI/5)]
  const poly=r=>record.map(({i})=>point(i,typeof r==='function'?r(i):r).join(',')).join(' ')
  const desc=['综合','测验','实验','练习'],r=record[idx]
  root.innerHTML=`<div class="ws-two"><section class="ws-box"><div class="ws-row sr-modes">${desc.map((d,i)=>`<button class="ws-action alt" aria-pressed="${mode===i}" data-mode="${i}">${d}</button>`).join('')}</div>
  <svg class="sr-radar" viewBox="0 0 426 378" role="img" aria-label="各阶段${desc[mode]}完成比例，详细数据见下方列表">
  ${[1,.75,.5,.25].map(s=>`<polygon points="${poly(136*s)}" fill="#eff5ff" stroke="#c2d5f5"/>`).join('')}
  ${labels.map((s,i)=>{const [x,y]=point(i,136),[tx,ty]=point(i,172);return `<path d="M213 189 L${x} ${y}" stroke="${i===idx?'#2961cd':'#c2d5f5'}"/><text x="${tx}" y="${ty+5}" fill="${i===idx?'#1556d4':'#405777'}" font-size="14" font-weight="650" text-anchor="middle">${s}</text>`}).join('')}
  <polygon points="${poly(i=>metric(record[i])*136)}" fill="#2473f441" stroke="#285deb" stroke-width="2.4"/>
  ${record.map((v,i)=>{const [x,y]=point(i,metric(v)*136);return `<circle cx="${x}" cy="${y}" r="4" fill="#245eea"><title>${labels[i]} ${pct(metric(v))}</title></circle>`}).join('')}
  </svg><p class="ws-muted">综合值是随堂测验通过率、实验完成率和已答对练习占比的平均数。空白方向表示暂无完成记录，图中不计自评和项目分数。</p>
  </section><section class="ws-box"><h2>选择方向，查看下一步</h2><div class="sr-bars">${record.map((v,i)=>`<button data-direction="${i}" aria-pressed="${idx===i}"><span>${stages[i]}</span><span><i style="width:${pct(metric(v))}"></i></span><b>${pct(metric(v))}</b></button>`).join('')}</div></section></div>
  <section class="ws-box sr-plan"><div><h2>${stages[idx]} · ${r.score===1?'本阶段已完成':r.wrong?'先复习错题':r.started?'继续练习':'从这里开始'}</h2>
  <p class="ws-muted">${r.counts.map((v,i)=>desc[i+1]+' '+v+' / '+r.max[i]).join('　')}　待订正 ${r.wrong} 道</p></div>
  <div class="ws-row"><a class="ws-action" href="#lesson/${r.target}/${r.to}">${esc(courses[r.target-1].title)} →</a><a class="ws-action alt" href="#practice/set/${idx===9?'si':idx+1}/0">阶段练习</a>${api.hard?'<a class="ws-action alt" href="#studio/review">实训复盘</a>':''}<button class="ws-action alt" data-report>导出记录</button></div></section>`
  root.querySelectorAll('[data-mode]').forEach((b,i)=>b.onclick=()=>{mode=i;draw()})
  root.querySelectorAll('[data-direction]').forEach((b,i)=>b.onclick=()=>{idx=i;draw();if(innerWidth<750)root.querySelector('.sr-plan').scrollIntoView({block:'nearest'})})
  root.querySelector('[data-report]').onclick=()=>api.download('阶段学习记录.csv',['方向,综合,测验,实验,练习,待订正',...record.map(v=>[stages[v.i],pct(v.score),...v.ratios.map(pct),v.wrong].join(','))].join('\r\n'),'text/csv')
 }
 draw()
}
})()
