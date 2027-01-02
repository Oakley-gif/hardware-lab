;(() => {
'use strict'
const nIn=(n,l,r)=>Number.isInteger(n)&&n>=l&&n<=r
const num=x=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(x.trim())&&Number.isFinite(+x)
const sources=['尚未测量','仿真记录','实物自报']
const projects=[
 {
  title:'电源指示板',sub:'直流点亮',spec:'3.3 V ±5% 供电，红灯工作电流 2.5～5.5 mA。断电时能从丝印判断输入极性。',
  path:'M46 84h80m92 0h81m35 0h83v31m-18 0h36m-30 7h24m-17 7h10',
  marks:'<rect x="126" y="69" width="92" height="30" rx="3"/><path d="M299 65v38l35-19zM334 64v40M319 57l14-17h-8m8 0v8M339 57l14-17h-8m8 0v8"/><circle cx="46" cy="84" r="5"/>',
  labels:[[49,57,'J1 · 3V3'],[172,51,'R1 · 330 Ω'],[316,132,'D1 · 红灯'],[418,153,'GND']],
  detail:'J1 正端经 R1 接 D1 阳极，D1 阴极接地。选用 330 Ω ±5%、0.125 W 电阻，D1 按 1.8～2.2 V 评估。',
  assembly:'先搭面包板确认亮度。按实物封装画焊盘，标记电源极性与 LED 阴极，阴极就近接地。先焊电阻再核对方向焊灯。',
  test:'按 3.3 V 限流供电，直流电压档测 R1 压降。按实测阻值换算电流，确认灯亮。',
  fields:[['标称电流（mA），取灯压降 2.0 V',3.93939,.02,'(3.3 − 2.0) ÷ 330 × 1000'],['最大电流（mA），计入全部公差',5.311,.02,'(3.3 × 1.05 − 1.8) ÷ (330 × 0.95) × 1000']],
  review:['灯不亮且 R1 压降接近零。先做什么？',['直接短接 R1','断电核对 D1 极性和焊点','换更大功率电阻'],1,'R1 几乎没有电流，排查二极管反接或回路开路。短接电阻会失去限流保护。'],
  evidence:['换算电流','mA',2.5,5.5,'输入电压、R1 阻值和压降、灯的状态'],
  links:[['练习双层布线','studio/pcb'],['选择物料','studio/bom']]
 },
 {
  title:'RC 滤波板',sub:'交流测量',spec:'让 1 kHz 正弦信号通过一阶低通。输入 2.00 Vpp，输出目标 1.60～1.80 Vpp，使用高阻负载。',
  path:'M46 68h90m92 0h183M308 68v38m0 12v15m-19 0h38m-31 7h24m-17 7h10',
  marks:'<rect x="136" y="53" width="92" height="30" rx="3"/><path d="M283 106h50m-50 12h50"/><circle cx="46" cy="68" r="5"/><circle cx="411" cy="68" r="5"/><circle cx="308" cy="68" r="4" fill="currentColor"/>',
  labels:[[48,41,'IN'],[182,36,'R1 · 1 kΩ'],[411,41,'OUT'],[204,117,'C1 · 100 nF'],[373,148,'GND']],
  detail:'R1 串联 1 kΩ ±1%，输出对地接 100 nF ±5% 无极性电容。核对工作电压下的有效电容。引出 IN、OUT 和公共地。',
  assembly:'先搭建 RC 网络。布板时把 C1 靠近 OUT，旁边留接地测试点。分别标记输入与输出，核对接口朝向。装配后断电核对 R1 阻值与地线导通。',
  test:'信号源与示波器接同一低压电路公共地。正弦 1 kHz，偏置 0 V，高阻探头 CH1 核对输入峰峰值 2.00 V，CH2 读取输出。升高频率观察衰减。',
  fields:[['时间常数（μs）',100,.01,'R × C × 10⁶，电容按 F 输入'],['标称截止频率（Hz）',1591.549,1,'1 ÷ (2π × R × C)，R 用 Ω，C 用 F']],
  review:['输出幅度比预期低。先检查哪项？',['输出是否误接 50 Ω 终端','通道波形颜色','屏幕亮度'],0,'低阻终端与电容并联，会改变分压和截止频率。确认负载后再检查阻容值。'],
  evidence:['输出峰峰值','Vpp',1.6,1.8,'输入频率与幅度、探头倍率、两通道读数'],
  links:[['用虚拟仪器核对','studio/bench'],['查看 RC 计算器','tools']]
 },
 {
  title:'温度采集板',sub:'接口联调',spec:'用 MCU 开发板接 TMP117 模块。每秒输出一帧带时间戳的温度，连续 60 个采样周期无漏帧。',
  path:'M120 75h63m112 0h59M66 98v35h345v-35M239 98v35',
  marks:'<rect x="12" y="49" width="108" height="49" rx="8"/><rect x="183" y="49" width="112" height="49" rx="8"/><rect x="354" y="49" width="114" height="49" rx="8"/><path d="M133 69l-10 6 10 6M171 69l10 6-10 6M341 69l10 6-10 6"/>',
  labels:[[66,81,'TMP117'],[239,81,'MCU'],[411,81,'串口模块'],[151,37,'I²C'],[325,37,'TX → RX'],[238,157,'公共地']],
  detail:'接口示意，省略供电。选 3.3 V 模块，确认 ADD0 接地、上拉接 3.3 V，检查模块是否已带上拉。串口转换器逻辑电平匹配，只接收数据。',
  assembly:'先用跳线读取温度，再画转接板。核对排针顺序、间距与高度，预留 SDA、SCL、3V3 和 GND 测试点。传感器远离热源，隔开串口模块供电脚，避免反向供电。',
  test:'检查共地和供电后扫描七位地址，指向寄存器 0x00，等转换完成后先读高字节。每秒一次记录 60 个周期，核对序号、时间戳与温度，重复帧不计入有效数。',
  fields:[['七位地址的十进制值，ADD0 接地',72,0,'将二进制 1001000 转为十进制，不带读写位'],['原始字节 FF 40 对应温度（℃）',-1.5,.001,'0xFF40 转为 16 位有符号数，再除以 128']],
  review:['负温显示成数百摄氏度，先检查哪项？',['提高串口速率','上拉改接 5 V','字节合并后的有符号转换'],2,'最高位为 1 代表负值。按无符号数处理会多出 65536 ÷ 128，即 512 ℃。'],
  evidence:['60 周期内有效帧','帧',60,60,'地址、原始字节、时间戳、异常记录'],
  links:[['继续整机设计','project'],['阅读手册','studio/sheets']]
 }
]
function schematic(p){
 return `<svg class="hpj-schematic" role="img" aria-label="${p.detail}" viewBox="0 0 480 172"><g stroke="#73dfce" stroke-linejoin="round" stroke-linecap="round" stroke-width="3" fill="none"><path d="${p.path}"/><g stroke="#ffd38b" color="#ffd38b">${p.marks}</g></g><g fill="#ecf6ff" font-size="19" font-weight="600" text-anchor="middle">${p.labels.map(([x,y,t])=>`<text x="${x}" y="${y}">${t}</text>`).join('')}</g></svg>`
}
const fabrication='导出铜层、阻焊、丝印、板框 Gerber 和钻孔文件，用独立查看器叠层核孔位与尺寸。归档原理图、PCB、BOM 和装配图。代工贴片另附坐标文件。'
const checklist=['已核对原理图、额定值和封装','已通过 ERC、DRC 并复核生产文件','已复核装配与极性，完成断电检查']
const options=(list,k)=>list.map((a,i)=>`<option value="${i}" ${k===i?'selected':''}>${a}</option>`).join('')
function evidence(p,d){
   const [,unit,min,max]=p.evidence
   if(!d.src)return '未声明测量来源，不计作验收结果。'
   if(!num(d.result)||+d.result<0||unit==='帧'&&!nIn(+d.result,0,60))return unit==='帧'?'请输入 0 至 60 之间的整数。':'请填写有效的非负读数。'
   return `${sources[d.src]} · ${d.result} ${unit}，${+d.result>=min&&+d.result<=max?'本项读数在目标内。':'超出目标，请检查测试条件并复测。'}`
 }
function assemblyLog(p,d,esc,optional){
 return `<div class="ws-two">
     <section class="ws-box"><span class="ws-tag">${optional?'可选 · ':'03　'}制作与装配</span><h2>首板检查单</h2><p>${p.assembly}</p><p>${fabrication}</p>
       ${checklist.map((c,i)=>`<label class="hpj-tick"><input type="checkbox" data-tick="${i}" ${d.checks[i]?'checked':''}>${c}</label>`).join('')}
       <p class="ws-warn">请在有经验者指导下操作隔离、限流的低压直流电路。断电改线，先检查电源与地，遇发热或过流立即断电。</p>
     </section>
     <section class="ws-box"><span class="ws-tag">${optional?'可选 · ':'04　'}验收与复盘</span><h2>测试记录</h2><p>${p.test}</p>
       <div class="hpj-pair"><label>数据来源<select class="ws-field" data-field="src">${options(sources,d.src)}</select></label>
       <label>${p.evidence[0]}（${p.evidence[1]}）<input class="ws-field" data-field="result" value="${esc(d.result)}" maxlength="50"></label></div>
       <div class="hpj-evidence ws-muted" role="status">${esc(evidence(p,d))}</div>
       <label>测试条件与原始记录<textarea class="ws-field" rows="3" data-field="log" maxlength="1000" placeholder="${p.evidence[4]}">${esc(d.log)}</textarea></label>
       <label>复盘与改版计划<textarea class="ws-field" rows="2" data-field="notes" maxlength="1000" placeholder="下一版改哪里，怎么验证？">${esc(d.notes)}</textarea></label>
       <button data-build="export" class="ws-action alt">导出本项目记录</button>
     </section>
    </div>`
}
window.HWBuild=(root,api)=>{
 if(api.hard!==false)return buildCases(root,api)
 const prior=api.load(),{esc}=api
 let id=nIn(prior?.id,0,2)?prior.id:0
 const drafts=projects.map((p,i)=>{
   const d=prior?.drafts?.[i]
   const t=(k,n=50)=>typeof d?.[k]==='string'?d[k].slice(0,n):''
   return {a:t('a'),b:t('b'),pick:nIn(d?.pick,0,2)?d.pick:-1,
    checks:checklist.map((_,k)=>d?.checks?.[k]===true),src:nIn(d?.src,0,2)?d.src:0,
    result:t('result'),log:t('log',1000),notes:t('notes',1000),tried:d?.tried===true}
 })
 const save=()=>api.save({id,drafts})
 const assess=(p,d)=>p.fields.map(([,target,error],i)=>num(d['ab'[i]])&&Math.abs(+d['ab'[i]]-target)<=error+1e-9)
 const passed=(p,d)=>assess(p,d).every(Boolean)&&p.review[2]===d.pick
 const report=(p,d)=>api.download(`${p.title}-工程记录.txt`,[
   p.title,p.spec,p.detail,p.assembly,fabrication,p.test,'',
   '线上核算　'+(passed(p,d)?'通过':'未通过'),
   ...p.fields.map(([q],i)=>q+'　'+(d['ab'[i]]||'未填')),
   p.review[0]+'　'+(p.review[1][d.pick]||'未选'),
   ...checklist.map((c,i)=>(d.checks[i]?'[✓] ':'[ ] ')+c),
   '记录类型　'+sources[d.src],p.evidence[0]+'　'+(d.result||'未填')+' '+p.evidence[1],evidence(p,d),
   '测试条件与原始记录',d.log||'未填','复盘与改版计划',d.notes||'未填',
   '制作清单和实物记录为自报，未独立验证。'
 ].join('\r\n'))
 function render(){
   const p=projects[id],d=drafts[id],marks=api.marks(),scores=assess(p,d)
   root.innerHTML=`<div class="hpj">
    <div class="hpj-tabs">${projects.map((a,i)=>`<button type="button" data-build="${i}" aria-pressed="${id===i}"><small>0${i+1}　${a.sub}</small><b>${a.title}${marks.includes(String(i+1))?' ✓':''}</b></button>`).join('')}</div>
    <div class="ws-two">
     <section class="ws-box"><span class="ws-tag">01　设计输入</span><h2>${p.title}</h2><p>${p.spec}</p>
       ${schematic(p)}<p>${p.detail}</p><div class="ws-row">${p.links.map(([title,href])=>`<a class="ws-action alt" href="#${href}${href.startsWith('studio/')?'/warmup':''}">${title} →</a>`).join('')}</div></section>
     <section class="ws-box"><span class="ws-tag">02　线上核算</span><h2>计算与排查</h2>
       ${p.fields.map(([label,target,err,hint],i)=>`<label>${label}<input class="ws-field" data-field="${'ab'[i]}" maxlength="50" placeholder="${err===0?'填写整数':'填写数值，可保留两位小数'}" value="${esc(d['ab'[i]])}"></label>
        <details ${d.tried&&!scores[i]?'open':''}><summary>${d.tried?(scores[i]?'✓ 数值正确':'请复核数值和单位'):'查看思路'}</summary><p>${hint}</p></details>`).join('')}
       <label>${p.review[0]}<select data-field="pick" class="ws-field"><option value="-1">选择排查方法</option>${options(p.review[1],d.pick)}</select></label>
       <button data-build="verify" class="ws-action">提交线上核算</button>
       <div class="hpj-feedback" role="status">${d.tried?`<p class="${passed(p,d)?'ws-ok':'ws-warn'}">${passed(p,d)?'线上核算已通过。':'请检查计算和排查选择。'}${d.pick<0?'请先选择排查方法。':(p.review[2]===d.pick?'排查方向正确。':'排查方向需要调整。')+p.review[3]}</p>`:''}</div>
       <small class="ws-muted">两项计算与排查题均正确即记录进度。实物验收另行记录。</small></section>
    </div>${assemblyLog(p,d,esc,false)}</div>`
 }
 root.oninput=e=>{
   const el=e.target,key=el.dataset.field,d=drafts[id]
   if(el.dataset.tick!==undefined)d.checks[+el.dataset.tick]=el.checked
   else if(key){
     d[key]=key==='pick'||key==='src'?+el.value:el.value
     if(key==='a'||key==='b'||key==='pick'){
       if(d.tried){
         root.querySelectorAll('.hpj details summary').forEach(n=>n.textContent='查看思路')
         root.querySelector('.hpj-feedback').textContent=''
       }
       d.tried=false
     }
     if(key==='src'||key==='result')root.querySelector('.hpj-evidence').textContent=evidence(projects[id],d)
   }
   save()
 }
 root.onclick=e=>{
   const action=e.target.closest('[data-build]')?.dataset.build
   if(action===undefined)return
   const d=drafts[id],p=projects[id]
   if(action==='export')return report(p,d)
   if(action==='verify'){
     d.tried=true
     if(passed(p,d))api.complete(String(id+1))
   }else id=+action
   save();render()
   root.querySelector('[data-build="'+action+'"]')?.focus({preventScroll:true})
 }
 render()
}
// Electrical parameters, stock and prices belong to this exercise. Prices in cents.
const items=[
 ['R1','限流电阻','0805',[
  ['RA','220 Ω ±5% 125 mW','0805',2800,1,3,220,.05],
  ['RB','330 Ω ±5% 125 mW','0805',1800,10,4,330,.05],
  ['RC','330 Ω ±1% 100 mW','0603',3000,10,2,330,.01],
  ['RD','330 Ω ±1% 125 mW','0805',900,1,6,330,.01]
 ]],
 ['D1','红色 LED','0805',[
  ['DA','1.8～2.2 V · 10 mA','0805',48,1,9,1.8,2.2,10],
  ['DB','1.8～2.2 V · 20 mA','0805',1600,5,12,1.8,2.2,20],
  ['DC','1.8～2.2 V · 20 mA','1206',2500,1,10,1.8,2.2,20],
  ['DD','1.8～2.2 V · 4 mA','0805',2000,1,11,1.8,2.2,4]
 ]],
 ['J1','两针直插座','2.54 mm',[
  ['JA','2P · 1 A','2.54 mm',2200,1,25],
  ['JB','2P · 1 A','2.00 mm',1800,1,19],
  ['JC','2P · 2 A','2.54 mm',2000,1,57]
 ]]
]
function estimate(s){
 const need=Math.ceil(s.batch*(100+s.spare)/100)
 const rows=items.map(([ref,title,foot,choices],i)=>{
   const part=choices[s.codes[i]], [code,spec,pack,stock,lot,price]=part
   const q=Math.ceil(need/lot)*lot,issues=[]
   if(pack!==foot)issues.push('封装不匹配')
   if(stock<q)issues.push('缺 '+(q-stock)+' 件')
   return {ref,title,foot,part,code,spec,pack,stock,lot,price,q,total:q*price,issues}
 })
 const r=rows[0].part,d=rows[1].part
 const low=(3.3*.95-d[7])*1000/(r[6]*(1+r[7]))
 const high=(3.3*1.05-d[6])*1000/(r[6]*(1-r[7]))
 if(low<2.5||high>5.5)rows[0].issues.push('电流越界')
 if(d[8]<high)rows[1].issues.push('额定电流不足')
 const sum=rows.reduce((a,x)=>a+x.total,0),budget=sum<=s.batch*65
 return {rows,need,sum,budget,low,high,ok:budget&&rows.every(row=>!row.issues.length)}
}
const cash=n=>(n/100).toFixed(2)
// Only fixed catalog entries and verified numbers can be exported.
const csvRow=row=>row.map(v=>'"'+String(v).replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')
window.HWBom=(root,api)=>{
 if(api.hard!==false)return procure(root,api)
 const prior=api.load()
 const state={batch:nIn(prior?.batch,1,1000)?prior.batch:100,spare:nIn(prior?.spare,0,20)?prior.spare:5,
  codes:items.map((it,i)=>nIn(prior?.codes?.[i],0,it[3].length-1)?prior.codes[i]:0)}
 root.innerHTML=`<div class="hpj"><section class="ws-box">
 <div class="ws-row"><span class="ws-tag">采购练习</span><a href="#studio/build/warmup">返回项目实战 →</a></div>
 <h2>电源指示板 · 备料</h2><p>每板各用一件。输入 3.3 V ±5%，电流须在 2.5～5.5 mA 内。含备料的三种元件成本平均每板最多 ¥0.65。价格与库存均为教学样例，不含板费、运费和装配。</p>
 <div class="hpj-pair"><label>生产板数（1～1000）<input class="ws-field" data-bom="batch" type="number" min="1" max="1000" step="1" value="${state.batch}"></label>
 <label>备料比例（0～20%）<input class="ws-field" data-bom="spare" type="number" min="0" max="20" step="1" value="${state.spare}"></label></div>
 <div class="hpj-items">${items.map(([ref,name,foot,choices],i)=>`<div><label>${ref}　${name} · ${foot}<select data-bom="${i}" class="ws-field">${options(choices.map(([code,spec,pack])=>code+' · '+spec+' · '+pack),state.codes[i])}</select></label><div data-bom-row="${i}"></div></div>`).join('')}</div>
 <div class="hpj-summary" role="status"></div>
 <div class="ws-row"><button data-verify class="ws-action">检查备料方案</button><button data-csv class="ws-action alt">导出样例 BOM · CSV</button></div>
 <details><summary>如何核算与选替代料？</summary><p>先按生产板数乘以 1 加备料比例，再按每种料的包装倍数向上取整。最小电流用最低电源、最高灯压降、最大电阻。最大电流用最高电源、最低灯压降、最小电阻。这里假设候选电阻功率均足够。实际换料还需核对引脚、极性、机械尺寸、温度、降额与交期。</p></details></section></div>`
 const find=q=>root.querySelector(q)
 const summary=find('.hpj-summary'),verify=find('[data-verify]'),csv=find('[data-csv]')
 function paint(changed){
   const b=+find('[data-bom="batch"]').value,sp=find('[data-bom="spare"]').value
   const invalid=!nIn(b,1,1000)||sp===''||!nIn(+sp,0,20)
   verify.disabled=csv.disabled=invalid
   state.codes=items.map((_,i)=>+find(`[data-bom="${i}"]`).value)
   if(!invalid){state.batch=b;state.spare=+sp}
   if(changed)api.save(state)
   const v=estimate(state)
   v.rows.forEach((a,i)=>{
    find(`[data-bom-row="${i}"]`).innerHTML=`<small>库存 ${a.stock} · ${a.lot} 件一包 · ¥${cash(a.price)}/件</small>${invalid?'':`<p>采购 ${a.q} 件　<b>¥${cash(a.total)}</b></p><div class="${a.issues.length?'ws-warn':'ws-ok'}">${a.issues.join(' · ')||'本项符合要求'}</div>`}`
   })
   summary.innerHTML=invalid?'<p class="ws-warn">请在给定范围内填写整数。</p>':`<p>每种料至少 ${v.need} 件 · 预计电流 ${v.low.toFixed(2)}～${v.high.toFixed(2)} mA</p><p class="${v.ok?'ws-ok':'ws-warn'}">样例总计 ¥${cash(v.sum)} · 每板 ¥${(v.sum/(100*b)).toFixed(3)} · ${!v.budget?'超出预算':v.ok?'可提交检查':'请调整选型'}</p>`
 }
 root.oninput=paint
 verify.onclick=()=>{
   if(!estimate(state).ok)return api.toast('请更换有冲突的物料，检查库存与单板成本。')
   api.complete('1');api.toast('选型、备料和预算检查通过。')
 }
 csv.onclick=()=>{
   const v=estimate(state)
   const rows=[['教学样例位号','名称','样例代号','参数','封装','每板用量','板数','备料百分比','包装倍数','采购量','样例库存','单价元','小计元','检查结果'],
     ...v.rows.map(a=>[a.ref,a.title,a.code,a.spec,a.pack,1,state.batch,state.spare,a.lot,a.q,a.stock,cash(a.price),cash(a.total),a.issues.join('；')||'合格']),
     ['含备料总计元',cash(v.sum),'方案',v.ok?'达标':'待调整']]
   api.download('指示板-BOM-教学样例.csv',rows.map(csvRow).join('\r\n'),'text/csv')
 }
 paint()
}
// Two independent design briefs per project. All limits below are exercise assumptions.
const parallel=(a,b)=>a*b/(a+b)
const fixed=(x,d=3)=>Number(x.toFixed(d))
function ledCase(b){
 const [v,t,imin,imax,w,ambient,vf,vk,amp]=b?[3.3,.05,2,4.75,63,105,1.92,.732,1.80]:[5,.04,7.2,10.5,125,95,1.96,.09,6.25]
 const lo=v*(1-t)-2.2-.18,hi=v*(1+t)-1.8-.05
 const min=hi*1000/(imax*.99),max=lo*1000/(imin*1.01)
 const candidates=[270,300,330,360,390],r=candidates.find(a=>a>=min&&a<=max)
 const power=hi**2*1000/(r*.99),margin=w*(155-ambient)/85*.5-power
 const fault=(v-vf-vk)*1000/amp
 return {...projects[0],sub:'电流与热设计',
   spec:`指示灯改为低侧开关驱动。电源 ${v} V ±${t*100}%，红灯压降 1.80～2.20 V，开关导通时 K 点对地 0.05～0.18 V。全工况连续电流须在 ${imin}～${imax} mA。各公差独立。`,
   path:'M46 84h80m92 0h81m35 0h70v17m0 25v10m-16 0h32m-27 6h22m-16 6h10',
   marks:'<rect x="126" y="69" width="92" height="30" rx="3"/><path d="M299 65v38l35-19zM334 64v40M319 57l14-17h-8m8 0v8M339 57l14-17h-8m8 0v8M404 126l-8-25"/><circle cx="46" cy="84" r="5"/><circle cx="404" cy="84" r="4" fill="currentColor"/>',
   labels:[[49,57,`J1 · ${v} V`],[172,51,'R1 · ±1%'],[316,132,'D1'],[404,64,'K'],[445,120,'Q1']],
   detail:`R1 可选 ${candidates.join(' / ')} Ω，总偏差 ±1%。70 ℃ 时额定 ${w} mW，此后线性降至 155 ℃ 时的零功率。设计要求仅用当温额定值的 50%，板内环境最高 ${ambient} ℃。`,
   trace:`首板异常 · 电源实测 ${v} V，灯压降 ${vf} V，K 点 ${vk} V，支路电流 ${amp} mA。单一故障，忽略线损。`,
   fields:[
    ['R1 标称下限 · Ω',min,.1,'检查最大可用压差与电阻负偏差。'],
    ['R1 标称上限 · Ω',max,.1,'检查最小可用压差与电阻正偏差。'],
    ['选用的标称阻值 · Ω',r,0,'标称值须同时满足电流上下界。'],
    ['最小工作电流 · mA',lo*1000/(r*1.01),.01,'采用选中阻值，计入开关压降。'],
    ['最大工作电流 · mA',hi*1000/(r*.99),.01,'确认各极限能在同一工况出现。'],
    ['R1 最大耗散 · mW',power,.02,'电阻两端电压和电流必须来自同一工况。'],
    ['降额后剩余功率 · mW',margin,.02,'先做温度插值再按设计占比扣减。'],
    ['异常板反推 R1 · Ω',fault,.1,'本项只使用首板实测记录。']
   ],
   review:['首板第一步应如何复核？',['检查 Q1 驱动，实测导通压降超限','重筛 LED，实测正向压降超限','断电隔离 R1，复核实装阻值与料号','调整供电，实测电压超出容差'],b?0:2,
    b?'实测 R1、灯压降和输入电压均正常。开关导通压降过高，应先确认驱动电平与引脚连接。':`Q1、D1 和输入电压均在规格内。实测 R1 约 ${fixed(fault,1)} Ω，与 ${r} Ω ±1% 不符。`],
   solution:`电阻压降边界为 ${fixed(lo)}～${fixed(hi)} V。用最大压降除以电流上限及 0.99 得标称下限，用最小压降除以电流下限及 1.01 得标称上限。最大耗散为 ${fixed(hi)}² ÷ (${r} × 0.99) W。降额可用 ${fixed(power+margin)} mW。`,
   assembly:'标注 J1 极性，核对 Q1 引脚和 D1 阴极方向，在 K 点与两端留测试点。核对散热条件后再装配。',
   test:'限流上电并使开关导通，核对 K 点与灯压降，结合 R1 两端压差及实测电阻求电流。',
   evidence:['导通电流','mA',imin,imax,'输入电压、K 点电压、灯压降、R1 实测阻值']
 }
}
function filterCase(b){
 const [rs,r,l,c,v,pass,stop,dc]=b?[100,1200,6800,68,1.8,1.32,.35,.401417]:[50,1000,4700,100,2,1.4,.34,.044998]
 const s=rs+r,low=rs+r*.99,high=rs+r*1.01,ll=l*.95,lh=l*1.05
 const tauMax=parallel(high,lh)*c*1.1*1e-9,tauMin=parallel(low,ll)*c*.9*1e-9
 const out=(a,load,cap,f)=>v/Math.hypot(1+a/load,2*Math.PI*f*a*cap*1e-9)
 const minV=out(high,ll,c*1.1,1000),maxV=out(low,lh,c*.9,10000)
 const extra=1/((1/dc-1)/s-1/l)
 return {...projects[1],sub:'带载滤波与瞬态',
   spec:`信号源开路幅度 ${v.toFixed(2)} Vpp，内阻 Rs = ${rs} Ω。带载后，1 kHz 正弦输出须 ≥ ${pass.toFixed(2)} Vpp，10 kHz 残余须 ≤ ${stop.toFixed(2)} Vpp。按所有独立公差组合做签核。`,
   path:'M40 68h46m60 0h51m60 0h173M312 68v38m0 12v18M389 68v20m0 36v12M312 136h77m-39 0v8m-18 0h36m-30 6h24m-17 6h10',
   marks:'<rect x="86" y="56" width="60" height="24"/><rect x="197" y="56" width="60" height="24"/><rect x="378" y="88" width="22" height="36"/><path d="M287 106h50m-50 12h50"/><circle cx="40" cy="68" r="5"/><circle cx="430" cy="68" r="5"/>',
   labels:[[40,40,'Vs'],[116,40,'Rs'],[227,40,'R1'],[429,40,'OUT'],[243,119,'C1'],[431,116,'RL']],
   detail:`Rs 无偏差，R1 = ${r} Ω ±1%，C1 = ${c} nF ±10%，RL = ${l} Ω ±5%。探头理想。截止频率相对本电路的直流增益定义。阶跃从 0 V 起，要求进入最终变化量的 ±1% 误差带。`,
   trace:`排障 · 改用开路 1.000 V 的直流源，保留 Rs。元件均为标称值，OUT 稳定在 ${dc.toFixed(6)} V。已确认额外并入一路纯电阻负载。`,
   fields:[
    ['标称直流增益 · V/V',l/(s+l),.001,'直流稳态下电容开路。'],
    ['最低截止频率 · Hz',1/(2*Math.PI*tauMax),1,'求电容看到的最大等效电阻。'],
    ['最高截止频率 · Hz',1/(2*Math.PI*tauMin),1,'注意只有 R1 带公差，Rs 固定。'],
    ['1 kHz 最低输出 · Vpp',minV,.002,'极限幅值和极限截止频率的负载角点不同。'],
    ['10 kHz 最高残余 · Vpp',maxV,.002,'用幅值传递函数检查最轻负载，避免忽略直流分压。'],
    ['最慢阶跃建立时间 · μs',-Math.log(.01)*tauMax*1e6,.2,'按指数衰减反推残差降到 1% 的时间。'],
    ['额外并联负载 · Ω',extra,.2,'先反推并联总负载，再扣除原负载的电导。']
   ],
   review:['哪些量产验收指标无法保证？',['仅 10 kHz 阻带','通带和阻带均不达标','两项均有保证','仅 1 kHz 通带'],b?0:3,
    `1 kHz 最低 ${fixed(minV)} Vpp，10 kHz 最高 ${fixed(maxV)} Vpp。${b?'应加大高频衰减，随后复核通带。':'应减小通带损失，随后复核阻带。'}`],
   solution:'记 S = Rs + R1。τ = (S ∥ RL) C1，f₋₃dB = 1/(2π τ)，建立时间为 ln(100) τ。增益幅值为 1 / √[(1 + S/RL)² + (2π f S C1)²]，最大损失对应 S 和 C1 最大、RL 最小。额外负载的电导为 (1/Vout − 1)/S − 1/RL，电压按 1 V 直流输入归一。',
   assembly:'把电容和负载靠近 OUT，保留公共地测试点。先确认源内阻与端接设置，再做频响和阶跃测试。',
   test:`按开路幅度 ${v.toFixed(2)} Vpp 设置正弦信号，接入额定负载，核对两频点的输出。此处单独记录 1 kHz。`,
   evidence:['1 kHz 输出','Vpp',pass,v,'源内阻、开路幅度、负载、各频点读数']
 }
}
function sensorCase(b){
 const [fixedR,cap,raw,frame,baud]=b?[10000,240,0xf7a0,46,19200]:[4700,185,0xfad0,62,9600]
 const min=(3.3*1.05-.4)/.003,max=300e3/(Math.log(7/3)*cap)
 const ext=(eq,scale)=>1/(scale/eq-1/fixedR)
 const candidates=[1200,1500,1600,1800,2200,2700,3000,3300]
 const r=candidates.filter(a=>a>=ext(min,.95)&&a<=ext(max,1.05)).at(-1)
 const eq=parallel(r,fixedR)
 const bits=raw.toString(16).toUpperCase()
 return {...projects[2],sub:'总线与时延预算',
  spec:`每根 I²C 线都已有 ${fixedR} Ω 上拉，拟各并一颗同值电阻。两种上拉各自偏差 ±5%。电源 3.3 V ±5%，单线电容上限 ${cap} pF。要求 30%→70% 上升时间 ≤ 300 ns，低电平为 0.40 V 时灌电流 ≤ 3.00 mA。`,
  detail:`忽略漏电，按一阶 RC 建模。从 ${candidates.join(' / ')} Ω 中选达标的最大并联标称阻值。每秒取一帧，温度寄存器为有符号 16 位补码，每个最低有效位代表 1/128 ℃。`,
  trace:`联调 · 原始高低字节 ${bits.slice(0,2)} ${bits.slice(2)}。一次 I²C 读含 45 个时钟，400 kHz。随后 UART 以 ${baud} bit/s、8N1 串行发 ${frame} 字节。读取与发送之间固定处理 2 ms，无额外开销。换长线额外增加 45 pF 后偶发丢帧。`,
  fields:[
   ['等效实际上拉下限 · Ω',min,.1,'低电平时先找出最大可能的上拉压差。'],
   ['等效实际上拉上限 · Ω',max,.1,'上升时间从 30% 算起，按自然对数计算。'],
   ['新增电阻标称下限 · Ω',ext(min,.95),.2,'两支电阻同时负偏时等效阻值最小。'],
   ['新增电阻标称上限 · Ω',ext(max,1.05),.2,'先求标称等效阻值，再扣除原有支路电导。'],
   ['所选新增电阻 · Ω',r,0,'请在给定离散档位中选最大的可用值。'],
   ['原线最慢上升时间 · ns',Math.log(7/3)*eq*1.05*cap/1000,.1,'使用选定档位和最高电阻。'],
   ['允许再增加的线容 · pF',300e3/(Math.log(7/3)*eq*1.05)-cap,.1,'先用上升时间限制反推最高允许总电容。'],
   ['读得温度 · ℃',(raw-65536)/128,.001,'先按高字节在前拼接，再按 16 位有符号数换算。'],
   ['读开始到发送完成 · ms',45/400+2+frame*10000/baud,.01,'8N1 要计入起始位、停止位，并累加各阶段时长。']
  ],
  review:['增加 45 pF 后，给定档位中最大的可用新增电阻是？',['1200 Ω','1500 Ω','1800 Ω','2200 Ω','没有可用档位'],b?4:2,
   `加长线后，新增电阻的标称区间缩至 ${fixed(ext(min,.95),1)}～${fixed(ext(300e3/(Math.log(7/3)*(cap+45)),1.05),1)} Ω。${b?'1200 Ω 会使最坏灌电流越界，其余档位上升过慢。':'最大可用值为 1800 Ω。'}改版后应复测总线边沿和灌电流。`],
  solution:`实际上拉下限为 (3.465 − 0.4) ÷ 0.003 Ω，上限由 tᵣ = ln(7/3) R C 决定。新增电阻极限为 1 ÷ (偏差因子 / 实际等效极限 − 1/${fixedR})。温度码先减去 65536 再除以 128，每个串口字节连帧头尾共 10 位。`
 }
}
const briefs=[ledCase,filterCase,sensorCase].map(fn=>[fn(false),fn(true)])
function buildCases(root,api){
 const prior=api.load(old=>({variant:briefs.map((_,i)=>old?.variant?.[i]===1?0:1)})),{esc}=api
 let id=api.task?api.task-1:nIn(prior?.id,0,2)?prior.id:0
 const variant=briefs.map((_,i)=>prior?.variant?.[i]===1?1:0)
 const drafts=briefs.map((group,i)=>group.map((p,j)=>{
   const d=prior?.drafts?.[i]?.[j],str=(v,n=50)=>typeof v==='string'?v.slice(0,n):''
   return {values:p.fields.map((_,k)=>str(d?.values?.[k])),pick:nIn(d?.pick,0,p.review[1].length-1)?d.pick:-1,
    checks:checklist.map((_,k)=>d?.checks?.[k]===true),src:nIn(d?.src,0,2)?d.src:0,
    result:str(d?.result),log:str(d?.log,1000),notes:str(d?.notes,1000),tried:d?.tried===true}
 }))
 const save=()=>api.save({id,variant,drafts},id+1)
 const current=()=>[briefs[id][variant[id]],drafts[id][variant[id]]]
 const assess=(p,d)=>p.fields.map(([,target,error],i)=>near(d.values[i],target,error))
 const passed=(p,d)=>assess(p,d).every(Boolean)&&p.review[2]===d.pick
 function report(p,d){
   const ok=d.tried&&passed(p,d)
   api.download(`${p.title}-${variant[id]?'B':'A'}-工程记录.txt`,[
    p.title+' · 工况 '+(variant[id]?'B':'A'),p.spec,p.detail,p.trace,p.assembly,fabrication,p.test,'',
    '设计审查　'+(ok?'通过':d.tried?'待复核':'未提交'),
    ...p.fields.map(([q],i)=>q+'　'+(d.values[i]||'未填')),
    p.review[0]+'　'+(p.review[1][d.pick]||'未选'),...(ok?[p.solution,p.review[3]]:[]),
    ...checklist.map((c,i)=>(d.checks[i]?'[✓] ':'[ ] ')+c),
    '记录类型　'+sources[d.src],p.evidence[0]+'　'+(d.result||'未填')+' '+p.evidence[1],evidence(p,d),
    '测试条件与原始记录',d.log||'未填','复盘与改版计划',d.notes||'未填',
    '制作清单和实物记录为自报，未独立验证。'
   ].join('\r\n'))
 }
 function render(){
   const [p,d]=current(),marks=api.marks(),scores=assess(p,d),ok=passed(p,d)
   root.innerHTML=`<div class="hpj hpj-pro">
    <div class="hpj-tabs">${briefs.map(([a],i)=>`<button type="button" data-build="${i}" aria-pressed="${id===i}"><small>0${i+1}　${a.sub}</small><b>${a.title}${marks.includes(String(i+1))?' ✓':''}</b></button>`).join('')}</div>
    <div class="ws-two">
     <section class="ws-box"><div class="ws-row hpj-mode">${['A','B'].map((s,k)=>`<button class="ws-action alt" data-case="${k}" aria-pressed="${variant[id]===k}">工况 ${s}${drafts[id][k].tried&&passed(briefs[id][k],drafts[id][k])?' ✓':''}</button>`).join('')}<small>任选一套通过，另一套可复练</small></div>
       <h2>${p.title} · ${p.sub}</h2><p>${p.spec}</p>
       ${schematic(p)}<p>${p.detail}</p><p class="hpj-trace">${p.trace}</p>
       <div class="ws-row">${p.links.map(([title,href])=>`<a class="ws-action alt" href="#${href}">${title} →</a>`).join('')}</div></section>
     <section class="ws-box"><span class="ws-tag">设计审查 · ${p.fields.length} 项计算 + 1 项判断</span>
       <p class="ws-muted">各项均需通过。中间步骤不取整，填写数值即可。</p>
       <div class="hpj-metrics">${p.fields.map(([label,target,err,hint],i)=>`<label>${label}<input class="ws-field" data-val="${i}" maxlength="50" placeholder="${err===0?'精确值':'容差 ±'+err}" value="${esc(d.values[i])}"${d.tried&&!scores[i]?' aria-invalid="true"':''}>
        ${d.tried?`<small class="hpj-grade ${scores[i]?'':'bad'}">${scores[i]?'✓ 通过':'复核 · '+hint}</small>`:''}</label>`).join('')}</div>
       <label>${p.review[0]}<select data-field="pick" class="ws-field"${d.tried&&d.pick!==p.review[2]?' aria-invalid="true"':''}><option value="-1">选择结论</option>${options(p.review[1],d.pick)}</select></label>
       <button data-build="verify" class="ws-action">提交设计审查</button>
       <div class="hpj-feedback" role="status">${d.tried?ok?`<div class="ws-ok"><b>工况 ${variant[id]?'B':'A'} 已通过</b><p>${p.solution}</p>${p.review[3]}</div>`:`<p class="ws-warn">通过 ${scores.filter(Boolean).length} / ${scores.length} 项计算。${d.pick===p.review[2]?'判断正确。':'请对照工况和实测数据，复核判断。'}</p>`:''}</div></section>
    </div>${assemblyLog(p,d,esc,true)}</div>`
 }
 root.oninput=e=>{
   const el=e.target,{field,val,tick}=el.dataset,[p,d]=current()
   if(tick!==undefined)d.checks[+tick]=el.checked
   else if(val!==undefined)d.values[+val]=el.value
   else if(field){
     d[field]=field==='pick'||field==='src'?+el.value:el.value
     if(field==='src'||field==='result')root.querySelector('.hpj-evidence').textContent=evidence(p,d)
   }
   if(val!==undefined||field==='pick'){
     d.tried=false
     root.querySelector('.hpj-feedback').textContent=''
     el.removeAttribute('aria-invalid')
     el.parentElement.querySelector('.hpj-grade')?.remove()
   }
   save()
 }
 root.onclick=e=>{
   const btn=e.target.closest('[data-build],[data-case]')
   if(!btn)return
   const action=btn.dataset.build,[p,d]=current()
   if(action==='export')return report(p,d)
   if(action==='verify'){
     d.tried=true
     if(d.pick>=0&&d.values.every(v=>v.trim()))api.attempt(id+1,passed(p,d))
   }else if(action!==undefined)id=+action
   else variant[id]=+btn.dataset.case
   save();render()
   const target=action==='verify'?root.querySelector('[aria-invalid]'):null
   const focus=target||root.querySelector(action===undefined?`[data-case="${variant[id]}"]`:`[data-build="${action}"]`)
   focus?.focus({preventScroll:true})
   if(target)target.scrollIntoView({block:'center'})
   else if(action==='verify')root.querySelector('.hpj-feedback').scrollIntoView({block:'nearest'})
 }
 render()
}
const near=(x,target,tolerance)=>num(x)&&Math.abs(+x-target)<=tolerance+1e-9
// Price per part in cents. Evaluate every valid purchasing plan including vendor fees.
const fees={甲:1200,乙:1800}
const supply=[
 {ref:'R1～R4',name:'电阻',qty:4,spare:3.5,loss:12,foot:'0805',parts:[
  ['RA','乙','0805',5000,100,4,3500,3,330,.05,125],
  ['RB','乙','0805',4100,200,5,4000,4,330,.01,125],
  ['RC','甲','0805',4000,100,4,3800,2,330,.01,63],
  ['RD','甲','0805',3900,100,6,3900,4,330,.01,125],
  ['RE','甲','0603',8000,200,4,3500,3,330,.01,125]
 ]},
 {ref:'D1～D4',name:'红灯',qty:4,spare:6,loss:12,foot:'0805',parts:[
  ['DA','甲','0805',4100,100,14,4000,13,1.8,2.2,16],
  ['DB','乙','0805',5000,50,12,3900,10,1.7,2.2,16],
  ['DC','乙','0805',4200,50,15,3900,13,1.8,2.2,15],
  ['DD','甲','0805',3980,200,13,3800,11,1.8,2.2,16],
  ['DE','乙','0805',5000,100,13,3950,12,1.8,2.2,12]
 ]},
 {ref:'J1',name:'插座',qty:1,spare:1.5,loss:0,foot:'2.54 mm',parts:[
  ['JA','乙','2.00 mm',1400,100,21,950,17,1],
  ['JB','乙','2.54 mm',1000,50,26,950,23,1],
  ['JC','甲','2.54 mm',1800,100,25,1000,21,1],
  ['JD','甲','2.54 mm',1100,50,23,900,19,.5]
 ]}
]
function quote(parts){
 const rows=parts.map((part,i)=>{
  const line=supply[i],[code,vendor,foot,stock,pack,base,tier,discount]=part
  const need=Math.ceil(920*line.qty*(100+line.spare)/100)+line.loss
  const buy=Math.ceil(need/pack)*pack,price=buy>=tier?discount:base
  const problems=[]
  if(buy>stock)problems.push('整包采购超过库存')
  if(foot!==line.foot)problems.push('封装不符')
  return {line,code,vendor,foot,need,buy,price,total:buy*price,problems}
 })
 const [[,,,,,,,,r,t,w],[,,,,,,,,vfLo,vfHi,ma],[,,,,,,,,amps]]=parts
 const hi=5.2-vfLo-.05,low=(4.8-vfHi-.18)*1000/(r*(1+t)),high=hi*1000/(r*(1-t))
 if(low<7.2||high>10.5)rows[0].problems.push('极限电流越界')
 if(hi**2*1000/(r*(1-t))>w*60/85*.5)rows[0].problems.push('高温降额不足')
 if(high>ma*.8)rows[1].problems.push('LED 电流余量不足')
 if(amps<1)rows[2].problems.push('接口额定值不足')
 const freight=[...new Set(rows.map(r=>r.vendor))].reduce((s,k)=>s+fees[k],0)
 const total=rows.reduce((s,r)=>s+r.total,freight)
 return {rows,freight,total,low,high,ok:rows.every(r=>!r.problems.length)}
}
function procure(root,api){
 const prior=api.load(),{esc}=api
 const text=x=>typeof x==='string'?x.slice(0,32):''
 const metrics=[['最小支路电流 · mA',.01],['最大支路电流 · mA',.01],['含运费总额 · 元',0],['缺料后总额增加 · 元',0]]
 const state={codes:supply.map((s,i)=>nIn(prior?.codes?.[i],0,s.parts.length-1)?prior.codes[i]:-1),
  amounts:supply.map((_,i)=>text(prior?.amounts?.[i])),values:metrics.map((_,i)=>text(prior?.values?.[i])),tried:prior?.tried===true}
 const plans=[]
 for(const r of supply[0].parts)for(const d of supply[1].parts)for(const j of supply[2].parts){
  const plan=quote([r,d,j])
  if(plan.ok)plans.push(plan)
 }
 plans.sort((a,b)=>a.total-b.total)
 const best=plans[0],backup=plans.find(v=>v.rows[0].code!==best.rows[0].code)
 const spec=(i,[,,,,,,,,a,b,c])=>[`${a} Ω ±${fixed(b*100)}% · ${c} mW`,`${a}～${b} V · ${c} mA`,`${a} A`][i]
 const control=(k,i,v,hint)=>`<input class="ws-field" data-${k}="${i}" placeholder="${hint}" value="${esc(v)}" maxlength="32">`
 root.innerHTML=`<div class="hpj hpj-pro"><section class="ws-box">
 <span class="ws-tag">试产订单 · 920 块</span><h2>四路指示板 · 成本与断供演练</h2>
 <div class="ws-two"><div><h3>电气与机械约束</h3><p>每路独立串联一颗 R、一颗红灯和主机上的低侧开关。电源 5 V ±4%，开关导通压降 0.05～0.18 V。各偏差独立，电流须始终在 7.2～10.5 mA，且不超过灯额定电流的 80%。</p>
 <p>电阻额定功率从 70 ℃ 至 155 ℃ 线性减到零。在 95 ℃ 环境只允许用当温额定值的 50%。插座须为 2.54 mm，额定至少 1 A。</p></div>
 <div><h3>下单与断供规则</h3><p>每行需求量 = 整批用量 × (1 + 备料率)，向上取整后再加试机损耗件数。按最少完整包数买齐，不得凑单或拆单。达到阶梯件数后整行用优惠价。</p>
 <p>每家一次运费，甲 ¥12、乙 ¥18。提交含运费最低的合格订单，再假设所选电阻缺货，允许重选三行，求新最优总额比原方案增加多少。报价与库存为练习数据。</p></div></div>
 ${supply.map((line,i)=>`<section class="hpj-line"><h3>${line.ref} · ${line.name} · ${line.foot}</h3>
 <p class="ws-muted">每板 ${line.qty} 件 · 备料 ${line.spare}% · 试机另加 ${line.loss} 件</p>
 <div class="hpj-catalog"><div class="hpj-head"><span>选用</span><span>规格和封装</span><span>库存 / 每包</span><span>原价 / 件</span><span>阶梯价 / 件</span></div>
 ${line.parts.map((part,k)=>{
  const [code,vendor,foot,stock,pack,base,tier,discount]=part
  return `<label><span><input name="item${i}" data-part="${i}" type="radio" ${state.codes[i]===k?'checked':''} value="${k}"> ${code} · ${vendor}</span><span>${spec(i,part)} · ${foot}</span><span>${stock} / ${pack}</span><span>¥${cash(base)}</span><span>≥ ${tier} 件　¥${cash(discount)}</span></label>`
 }).join('')}</div>
 <label class="hpj-count">${line.name}采购量 · 件${control('amount',i,state.amounts[i],'完整包内的总件数')}</label></section>`).join('')}
 <div class="hpj-metrics">${metrics.map(([name,err],i)=>`<label>${name}${control('value',i,state.values[i],err?'容差 ±'+err:'精确到分')}</label>`).join('')}</div>
 <div class="ws-row"><button data-verify class="ws-action">提交采购评审</button><button data-csv class="ws-action alt" disabled>通过后导出 BOM · CSV</button></div>
 <div class="hpj-summary" role="status"></div></section></div>`
 const summary=root.querySelector('.hpj-summary'),csv=root.querySelector('[data-csv]')
 function verify(record=false){
   const issues=[]
   if(state.codes.some(x=>x<0))issues.push('每行选择一种物料。')
   else {
    const q=quote(state.codes.map((k,i)=>supply[i].parts[k]))
    q.rows.forEach((row,i)=>{
     if(!near(state.amounts[i],row.buy,0))issues.push(`${row.line.name}件数需复核备料、试机损耗和整包取整。`)
     if(row.problems.length)issues.push(row.code+' · '+row.problems.join('、'))
    })
    if(q.ok&&q.total>best.total)issues.push('选型合规，但仍能降低含运费总额。请同时比较跨店与合单。')
    if(!near(state.values[0],q.low,.01)||!near(state.values[1],q.high,.01))issues.push('复核当前阻值、偏差和灯压降对应的最小与最大电流。')
    if(!near(state.values[2],q.total/100,0))issues.push('总价与当前选材不符。按整包数量套用整行阶梯价格，再加各店运费。')
    if(q.ok&&q.total===best.total&&!near(state.values[3],(backup.total-q.total)/100,0))issues.push('断供应急差额有误。换用其他电阻后，重新比较单店和跨店采购。')
   }
   const ok=!issues.length
   csv.disabled=!ok
   csv.textContent=ok?'导出双方案 BOM · CSV':'通过后导出 BOM · CSV'
   if(record&&state.codes.every(k=>k>=0)&&[...state.amounts,...state.values].every(v=>v.trim()))api.attempt(1,ok)
   summary.innerHTML=ok?`<div class="ws-ok"><b>采购评审通过</b>${[best,backup].map((q,i)=>`<p>${i?'断供应急':'首选方案'} · ${q.rows.map(r=>r.code+' × '+r.buy+' 件 ¥'+cash(r.total)).join(' + ')} + 运费 ¥${cash(q.freight)} = ¥${cash(q.total)}</p>`).join('')}重新组合后需追加 ¥${cash(backup.total-best.total)}。两套订单都满足电流、降额、封装与库存要求。</div>`:`<div class="ws-warn"><b>采购评审待复核</b>${issues.map(x=>`<div>${x}</div>`).join('')}</div>`
 }
 root.oninput=e=>{
  const {part,amount,value}=e.target.dataset
  if(part!==undefined)state.codes[+part]=+e.target.value
  else if(amount!==undefined)state.amounts[+amount]=e.target.value
  else if(value!==undefined)state.values[+value]=e.target.value
  if(state.tried){
   summary.textContent=''
   csv.disabled=true
   csv.textContent='通过后导出 BOM · CSV'
   state.tried=false
  }
  api.save(state)
 }
 root.querySelector('[data-verify]').onclick=()=>{
  state.tried=true;api.save(state);verify(true)
  summary.scrollIntoView({block:'nearest'})
 }
 csv.onclick=()=>{
  if(csv.disabled)return
  const rows=[['教学方案','位号','名称','物料','供应商','规格','封装','每板数量','板数','备料百分比','试机损耗','所需件数','包装倍数','采购件数','库存','单价元','小计元']]
  for(const [i,q] of [best,backup].entries()){
   const name=i?'断供应急':'首选方案'
   q.rows.forEach(({line,code,vendor,foot,need,buy,price,total},j)=>{
    const part=line.parts.find(p=>p[0]===code)
    rows.push([name,line.ref,line.name,code,vendor,spec(j,part),foot,line.qty,920,line.spare,line.loss,need,part[4],buy,part[3],cash(price),cash(total)])
   })
   rows.push([name,'运费元',cash(q.freight),'含运费总额元',cash(q.total)])
  }
  api.download('四路指示板-双方案-BOM.csv',rows.map(csvRow).join('\r\n'),'text/csv')
 }
 if(state.tried)verify()
}
})()
