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
window.HWBuild=(root,api)=>{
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
 function evidence(p,d){
   const [,unit,min,max]=p.evidence
   if(!d.src)return '未声明测量来源，不计作验收结果。'
   if(!num(d.result)||+d.result<0||id===2&&!nIn(+d.result,0,60))return id===2?'请输入 0 至 60 之间的整数。':'请填写有效的非负读数。'
   return `${sources[d.src]} · ${d.result} ${unit}，${+d.result>=min&&+d.result<=max?'本项读数在目标内。':'超出目标，请检查测试条件并复测。'}`
 }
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
       ${schematic(p)}<p>${p.detail}</p><div class="ws-row">${p.links.map(([title,href])=>`<a class="ws-action alt" href="#${href}">${title} →</a>`).join('')}</div></section>
     <section class="ws-box"><span class="ws-tag">02　线上核算</span><h2>计算与排查</h2>
       ${p.fields.map(([label,target,err,hint],i)=>`<label>${label}<input class="ws-field" data-field="${'ab'[i]}" maxlength="50" placeholder="${err===0?'填写整数':'填写数值，可保留两位小数'}" value="${esc(d['ab'[i]])}"></label>
        <details ${d.tried&&!scores[i]?'open':''}><summary>${d.tried?(scores[i]?'✓ 数值正确':'请复核数值和单位'):'查看思路'}</summary><p>${hint}</p></details>`).join('')}
       <label>${p.review[0]}<select data-field="pick" class="ws-field"><option value="-1">选择排查方法</option>${options(p.review[1],d.pick)}</select></label>
       <button data-build="verify" class="ws-action">提交线上核算</button>
       <div class="hpj-feedback" role="status">${d.tried?`<p class="${passed(p,d)?'ws-ok':'ws-warn'}">${passed(p,d)?'线上核算已通过。':'请检查计算和排查选择。'}${d.pick<0?'请先选择排查方法。':(p.review[2]===d.pick?'排查方向正确。':'排查方向需要调整。')+p.review[3]}</p>`:''}</div>
       <small class="ws-muted">两项计算与排查题均正确即记录进度。实物验收另行记录。</small></section>
    </div><div class="ws-two">
     <section class="ws-box"><span class="ws-tag">03　制作与装配</span><h2>首板检查单</h2><p>${p.assembly}</p><p>${fabrication}</p>
       ${checklist.map((c,i)=>`<label class="hpj-tick"><input type="checkbox" data-tick="${i}" ${d.checks[i]?'checked':''}>${c}</label>`).join('')}
       <p class="ws-warn">请在有经验者指导下操作隔离、限流的低压直流电路。断电改线，先检查电源与地，遇发热或过流立即断电。</p>
     </section>
     <section class="ws-box"><span class="ws-tag">04　验收与复盘</span><h2>测试记录</h2><p>${p.test}</p>
       <div class="hpj-pair"><label>数据来源<select class="ws-field" data-field="src">${options(sources,d.src)}</select></label>
       <label>${p.evidence[0]}（${p.evidence[1]}）<input class="ws-field" data-field="result" value="${esc(d.result)}" maxlength="50"></label></div>
       <div class="hpj-evidence ws-muted" role="status">${esc(evidence(p,d))}</div>
       <label>测试条件与原始记录<textarea class="ws-field" rows="3" data-field="log" maxlength="1000" placeholder="${p.evidence[4]}">${esc(d.log)}</textarea></label>
       <label>复盘与改版计划<textarea class="ws-field" rows="2" data-field="notes" maxlength="1000" placeholder="下一版改哪里，怎么验证？">${esc(d.notes)}</textarea></label>
       <button data-build="export" class="ws-action alt">导出本项目记录</button>
     </section>
    </div></div>`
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
 const prior=api.load()
 const state={batch:nIn(prior?.batch,1,1000)?prior.batch:100,spare:nIn(prior?.spare,0,20)?prior.spare:5,
  codes:items.map((it,i)=>nIn(prior?.codes?.[i],0,it[3].length-1)?prior.codes[i]:0)}
 root.innerHTML=`<div class="hpj"><section class="ws-box">
 <div class="ws-row"><span class="ws-tag">采购练习</span><a href="#studio/build">返回项目实战 →</a></div>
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
})()
