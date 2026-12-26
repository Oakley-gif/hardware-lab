// Guided bench exercises. All measurements are reproducible teaching data.
(() => {
'use strict'
const nn=n=>String(n).padStart(2,'0')
const supply=(tag,v)=>[tag,v,v,'flat','flat']
const cases=[
 {name:'亮不起来的红灯',lesson:5,tag:'直流电压',goal:'5 V 供电，红灯前串联了 330 Ω。按下开关后仍不发光。开关后还有一个 100 kΩ 下拉电阻。',need:'按住按键，黑表笔接 GND。用红表笔依次测量三个位置，找出电压从哪里开始异常。',parts:['5 V','按键','330 Ω','LED'],points:[supply('电源','5.00 V'),['开关后','0.00 V','5.00 V','low','flat'],['灯阳极','0.00 V','2.00 V','low','mid']],test:2,
 tips:['电源有电，不代表电流能流过开关。','正常闭合时，开关两端电位应该接近。','开关后的下拉电阻让断路处保持低电平。'],
 options:[['将电阻换成 100 Ω','开关后的电压为零，减小串联电阻不能接通断开的电路。'],['断电后修复开关的虚焊点','开关两侧本应等电位。修好后，灯阳极约 2 V，估算灯电流为 (5 − 2) ÷ 330 ≈ 9.1 mA。'],['把 LED 反过来接','若只有 LED 装反，闭合开关后的电压仍应接近 5 V。先查丢失电源的节点。']],answer:1},
 {name:'一接入采集板，电压就变了',lesson:3,tag:'带载分压',goal:'3 V 电源通过两只 10 kΩ 电阻分压。接上输入阻抗为 10 kΩ 的采集板后，软件读数明显偏低。',need:'比较空载与接入采集板时的输出。同一分压点测两次，只有负载条件发生变化。',parts:['3 V','分压器','接口','采集板'],points:[supply('供电端','3.00 V'),['断开负载','1.50 V','1.50 V','mid','mid'],['接入负载','1.00 V','1.50 V','third','mid']],test:2,
 tips:['电源和空载读数能排除哪些问题？','空载电压恰好为供电的一半。','采集板的输入电阻与分压器的下臂并联。'],
 options:[['用合适的高输入阻抗缓冲器隔离负载','原下臂与采集板并联后只有 5 kΩ，输出为 3 × 5 ÷ 15 = 1 V。缓冲器让分压器近似空载，输出恢复到约 1.5 V。'],['把两只分压电阻都换成 100 kΩ','负载仍只有 10 kΩ。分压电阻增大后，负载的影响会更明显。'],['在采集板前串一个 10 kΩ 电阻','新增电阻还会与采集板输入阻抗分压，采集端得到的电压更低。']],answer:0},
 {name:'正弦波被削掉一截',lesson:43,tag:'运放削顶',goal:'输入在 0.1～0.7 V 间变化，同相放大器原设为 5 倍。供电 3.3 V，输出最高只能摆到 3.1 V，后级跟随器工作正常。',need:'用示波器沿信号链检查波形。找出第一次出现平顶的位置，再算输入峰值乘以增益。',parts:['信号源','放大器','跟随器','采集端'],points:[['原始信号','0.70 V 峰值','0.70 V 峰值','small','small'],['一级输出','3.10 V 平顶','2.80 V 峰值','clip','sine'],['末级输出','3.10 V 平顶','2.80 V 峰值','clip','sine']],test:1,
 tips:['波峰光滑，信号源没有失真。','0.7 V 放大 5 倍需要 3.5 V，超过了 3.1 V。','末级信号与一级输出形状相同。'],
 options:[['提高后级数字采样率','采样之前的模拟波形已经削顶。提高采样率不能补回被截掉的部分。'],['换一个更快的跟随器','跟随器输入已经有平顶，无法靠下一级恢复。'],['把第一级闭环增益改为 4 倍','新输出峰值为 2.8 V，距 3.1 V 上限还有 0.3 V。还应在实物上检查最低输出、带宽和负载。']],answer:2},
 {name:'加长排线后读不到温度',lesson:14,tag:'I²C 上升沿',goal:'总线运行在 400 kHz，要求上升时间不超过 300 ns。时钟线约 50 pF，数据线增加了支路后约 180 pF。两根线原先均用 4.7 kΩ 上拉到 3.3 V。',need:'比较从 30% 到 70% 电平的上升时间。低电平按 0.4 V 估算，器件允许吸收 3 mA。',parts:['3.3 V','上拉网络','排线','传感器'],points:[supply('上拉电源','3.30 V'),['SCL 时钟','199 ns','199 ns','fast','fast'],['SDA 数据','717 ns','275 ns','slow','edge']],test:2,
 tips:['上拉电源稳定，再查两条线。','时钟线的上升时间小于 300 ns。','估算上升时间约为 0.8473 × R × C。注意同时检查拉低时的电流。'],
 options:[['把 SDA 上拉增大到 10 kΩ','阻值越大，电容充电越慢，SDA 上升时间会进一步增加。'],['把 SDA 上拉调至 1.8 kΩ','按标称值计算，上升时间降至约 275 ns，低电平电流约 1.61 mA。量产前要核对容差与实际总线电容。'],['把 SDA 上拉调至 470 Ω','上升沿会变快，但拉低时需吸收约 6.17 mA，已超出题设 3 mA。']],answer:1},
 {name:'一启动采样就重启',lesson:20,tag:'瞬态压降',goal:'MCU 的欠压复位阈值为 2.9 V。采样模块启动瞬间，芯片旁有 80 mA、100 μs 的电流缺口，局部有效电容只有 10 μF。',need:'示波器记录同一启动时刻的最低电压。逐段检查 5 V 输入、稳压器输出与芯片供电引脚，注意长供电线的影响。',parts:['5 V','稳压器','长走线','MCU'],points:[['电源输入','4.98 V','4.98 V','flat','flat'],['稳压输出','3.30 V','3.30 V','flat','flat'],['芯片引脚','2.50 V','3.10 V','sag','safe']],test:2,
 tips:['板端输入保持稳定。','稳压器输出稳定，检查从稳压器到芯片的路径。','按 ΔV ≈ I × Δt ÷ C 估算。加大芯片附近的储能能否缩小跌落？'],
 options:[['在负载旁把有效电容增至 40 μF','简化模型中，电压跌落从 0.8 V 降为 0.2 V。最低 3.1 V，高于复位阈值。实物还应检查供电路径阻抗、稳压器稳定性和浪涌。'],['把串口波特率减半','故障发生在供电路径上，串口配置无法改善瞬时供电。'],['只在 5 V 插座旁增加电容','输入端已经稳定。长供电线限制了瞬时电流，应优先处理芯片附近的供电环路。']],answer:0},
 {name:'时钟尖峰是真的吗',lesson:60,tag:'测量误差',goal:'测试 3.3 V 时钟时发现高电平上有尖峰。先不改电路，比较同一测试点在不同探测条件下的波形。',need:'固定带宽、探头倍率与测试点。A 和 B 对比同一根探头的接地方式，C 是已校验的短接地探头读数。',parts:['时钟','测点','探头','示波器'],points:[['长地线','4.35 V 峰值','3.38 V 峰值','ring','clean'],['接地弹簧','3.38 V 峰值','3.38 V 峰值','clean','clean'],['参考探头','3.40 V 峰值','3.40 V 峰值','clean','clean']],test:0,
 tips:['长地线与探头构成的环路可能引入振铃。','只改接地方式，尖峰显著减小。','独立参考探头与接地弹簧的结果接近。'],
 options:[['直接在信号线上串入大电阻','两组短接地读数已经接近。先固定可信的测量方式再决定是否改板。'],['打开带宽限制直到波形变平','滤波可能同时隐藏真实的快速边沿，无法验证尖峰的来源。'],['把 A 的长地线换成短接地弹簧','相同板、相同节点、不同探测环路的对照结果支持测量伪影。仍应依据器件规格评估剩余过冲。']],answer:2}
]
const letter=i=>'ABC'[i]
function trace(kind){
 const shape={
  flat:x=>.76,mid:x=>.47,third:x=>.32,low:x=>.03,
  small:x=>.11+.08*Math.sin(4*Math.PI*x),clip:x=>Math.min(.77,.5+.375*Math.sin(4*Math.PI*x)),sine:x=>.4+.3*Math.sin(4*Math.PI*x),
  slow:x=>.85*(1-Math.exp(-Math.max(0,x-.08)*2.13)),fast:x=>.85*(1-Math.exp(-Math.max(0,x-.08)*7.66)),edge:x=>.85*(1-Math.exp(-Math.max(0,x-.08)*5.55)),
  sag:x=>.82-.34*Math.max(0,1-Math.abs(x-.5)*5),safe:x=>.82-.085*Math.max(0,1-Math.abs(x-.5)*5),
  ring:x=>x<.2?.05:.66+.28*Math.cos((x-.2)*85)*Math.exp((.2-x)*6),clean:x=>x<.2?.05:.66+.025*Math.cos((x-.2)*85)*Math.exp((.2-x)*12)}
 const d=Array.from({length:301},(_,i)=>[i,Math.round(91-86*shape[kind](i/300))].join(',')).join(' ')
 return `<svg viewBox="0 0 300 100" aria-hidden="true"><polyline points="${d}" fill="none" stroke="#5ff1de" stroke-width="2.5"/></svg>`
}
function board(c,id,seen,focus,fixed=false){
 const inner=c.parts.map((t,i)=>{
 const x=14+136*i
 return `<g transform="translate(${x},80)">
 <rect x="1" y="4" rx="8" width="96" height="46" fill="#0c1d40"/>
 <path d="M14 0v-7m15 7v-7m15 7v-7m15 7v-7m15 7v-7M14 46v7m15-7v7m15-7v7m15-7v7m15-7v7" stroke="#a1bbd9" stroke-width="5"/>
 <rect rx="8" width="96" height="46" stroke="#8ea9cd" fill="#173660"/><text x="48" y="30" fill="#fff" text-anchor="middle" font-weight="600" font-size="18">${t}</text></g>`
 }).join('')
 const nodes=c.points.map(([label],i)=>{
 const x=130+136*i,connected=focus===i
 return `<path d="M${x} 102v-53" stroke="#ffda62" stroke-width="3"/><circle cx="${x}" cy="102" r="6" fill="#ffda62"/>
 <circle cx="${x}" cy="37" r="19" fill="${connected?'#ffda62':seen.has(i)?'#80ebda':'#f1f7ff'}" stroke="${connected?'#fff':'#7ac3f4'}" stroke-width="2"/>
 <text x="${x}" y="44" text-anchor="middle" font-size="20" font-weight="bold" fill="#132642">${letter(i)}</text>`
 }).join('')
 return `<div class="eng-board"><svg viewBox="0 0 532 184" aria-label="测点沿信号或电源路径排列的示意图">
 <path d="M30 103H502M28 157h115l13-13h80m250 14h-90l-14-14h-60" fill="none" stroke="#80e0dd" stroke-width="4"/>
 ${inner}${nodes}
 <text x="266" y="170" text-anchor="middle" font-size="14" letter-spacing="2" fill="#8fc3ff">TP · ${nn(id)}</text>
 </svg>${c.points.map((p,i)=>`<button class="eng-probe" data-tp="${i}" aria-label="测量 ${letter(i)} ${fixed&&id===6&&!i?'换接弹簧':p[0]}" style="left:${(130+136*i)/5.32}%"></button>`).join('')}</div>`
}
function clinic(root,sub,ctx){
 const {ic,db,save,esc,lessonLink}=ctx
 const id=Number(sub),c=cases[id-1]
 if(!Array.isArray(db.solved))db.solved=[]
 if(!c){
 root.innerHTML=`<div class="wrap sub eng"><div class="pageTitle between"><div><h1>故障诊所</h1><p>先找异常测点，再选修复方法。复测合格，才算解决问题。</p></div><span class="pill">${ic('check')}已结案 ${db.solved.length} / 6</span></div>
 <div class="eng-cards">${cases.map((entry,i)=>`<a class="panel eng-case" href="#clinic/${i+1}"><div class="between"><span class="mini">CASE ${nn(i+1)}</span>${db.solved.includes(i+1)?`<span class="passed">${ic('check',15)}已结案</span>`:entry.tag}</div><h3>${entry.name}</h3>
 <div class="eng-trace">${trace(entry.points[entry.test][3])}<span>${entry.tag}</span></div>
 <p>${entry.goal}</p><span class="link">${db.solved.includes(i+1)?'重新排查':'进入排查'} ${ic('arrow',17)}</span></a>`).join('')}</div></div>`
 return
 }
 const seen=new Set()
 let focus=-1,fix=-1,retest=false
 root.innerHTML=`<div class="wrap sub eng">
 <div class="crumb"><a href="#clinic">${ic('back',17)}故障诊所</a>${ic('right',15)} CASE ${nn(id)}</div>
 <div class="pageTitle between"><div><h1>${c.name}</h1><p>${c.goal}</p></div><button class="btn secondary" id="engRestart">${ic('repeat',16)}重新排查</button></div>
 <div class="eng-cols"><section class="panel eng-pad"><div class="mini">01 · 采集证据</div><h3>点击 A、B、C 测量</h3><p>${c.need}</p><div id="engDiagram"></div>
 <div id="engPoints"></div>
 <div id="engMeter" aria-live="polite"></div></section>
 <section class="panel eng-pad"><div class="mini">02 · 比较读数</div><h3>哪项措施能解决问题？</h3>
 <div id="engFixes">${c.options.map(([t],i)=>`<button class="eng-answer" data-fix="${i}"><b>${letter(i)}</b>${esc(t)}</button>`).join('')}</div>
 <div id="engAdvice" aria-live="polite"></div>
 <div class="mini">03 · 复测确认</div>
 <div id="engCheck" aria-live="polite"></div>
 <a class="link" href="${lessonLink(c.lesson)}">${ic('book',16)}回顾相关原理</a></section></div></div>`
 const $=sel=>root.querySelector(sel)
 $('#engRestart').onclick=()=>clinic(root,sub,ctx)
 function paint(){
 const fixed=fix===c.answer,done=seen.size===3
 const label=i=>id===6&&fixed&&!i?'换接弹簧':c.points[i][0]
 $('#engDiagram').innerHTML=board(c,id,seen,focus,fixed)
 $('#engPoints').innerHTML=c.points.map((pt,i)=>`<button class="eng-node" data-tp="${i}" aria-pressed="${focus===i}"><span>${letter(i)} · ${label(i)}</span><b>${retest&&i===c.test?pt[2]:seen.has(i)?pt[1]:'待测'}</b></button>`).join('')
 root.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{
 focus=+b.dataset.tp;seen.add(focus)
 if(fixed&&focus===c.test){retest=true;if(!db.solved.includes(id)){db.solved.push(id);save()}}
 paint()
 if(retest&&focus===c.test)$('#engCheck').scrollIntoView({block:'nearest'})
 })
 const pt=c.points[focus],useNew=fixed&&focus===c.test&&retest
 $('#engMeter').innerHTML=pt?`<div class="eng-trace">${trace(pt[useNew?4:3])}<span>${letter(focus)} · ${label(focus)}　${pt[useNew?2:1]}</span></div><p>${useNew?'复测符合预期。':c.tips[focus]} <small>模拟读数，波形仅示意形状。</small></p>`:`<p class="eng-prompt">先点测点 A，查看第一组模拟读数。</p>`
 root.querySelectorAll('[data-fix]').forEach(b=>{b.disabled=!done||fixed;b.setAttribute('aria-pressed',String(+b.dataset.fix===fix));b.onclick=()=>{fix=+b.dataset.fix;paint()}})
 $('#engAdvice').innerHTML=fix<0?`<p class="eng-prompt">${done?'三处已测完，请选择修复措施。':`已测 ${seen.size} / 3 处。先测完再作判断。`}</p>`:`<div class="callout ${fixed?'good':'warning'}"><div><b>${fixed?'已模拟修复':'再想一想'}</b><p>${c.options[fix][1]}</p></div></div>`
 $('#engCheck').innerHTML=retest?`<div class="callout good">${ic('check',20)}<div><b>故障已排除</b><p>${letter(c.test)} 点由 ${c.points[c.test][1]} 变为 ${c.points[c.test][2]}。</p></div></div><a class="btn" href="${id<6?'#clinic/'+(id+1):'#project'}">${id<6?'下一组排查':'挑战温度记录板'} ${ic('arrow',16)}</a>`:fixed?`<p>保持相同测试条件，比较修复前后的读数。</p><button class="btn" id="engRetest">复测 ${letter(c.test)} 点 ${ic('target',16)}</button>`:'<p>选好修复措施后，回到关键测点复测。</p>'
 if($('#engRetest'))$('#engRetest').onclick=()=>$('[data-tp="'+c.test+'"]').click()
 }
 paint()
}

// TMP117 register format, address and timing match TI SNOSD82D, tables 7-1, 7-2 and register map.
const tabs=['电源与选型','通信联调','整机验收','实物记录','考核与报告']
const pages=[
 ['电源能否稳定带动整板？','先看所有支路同时工作时的电流，再核对输入最低、输出最高的情况。候选器件仅用作计算练习。'],
 ['让电脑收到正确的温度','传感器在 3.3 V 下工作，ADD0 接地。MCU 等待新数据就绪后，通过 I²C 读取温度，再从 3.3 V 逻辑电平 UART 发给电平匹配的 USB 串口转换器。'],
 ['一份日志能证明整机合格吗？','下面给出了四份模拟测试记录。请分别检查供电、通信、记录完整性和异常恢复。此处的指标属于本项目。'],
 ['把实测值留在报告里','有实物时再填写。只做低压直流实验，改动接线前断电。记录应包含测试条件、仪器设置、实测值、结论和证据文件名。'],
 ['提交线上考核','每个检查点 1 分，共 12 分。全部通过才标记为完成，修改后可再次提交。实物记录可选，不计入在线成绩。']
]
const fmt=(n,d=2)=>Number(n.toFixed(d))
const eq=n=>s=>Number(s)===n
const safety=r=>[(3.135-2.2-.2)*1e3/(1.05*r),(3.465-1.8)*1e3/(.95*r)]
const bus=r=>[(3.465-.4)/(.95*r),.8473*160*1.05*r]
const positive=r=>Number.isFinite(+r)&&+r>0&&+r>=.001&&+r<=1e7
const questions=[
 {name:'合并电流预算',lesson:53,
 body:'MCU、外设和其余支路的峰值分别按 42、12、6 mA 计算。规定稳压器至少比合计峰值多留 25%。所需的最低额定输出电流是多少？',
 hint:'先将三个支路电流相加。预留 25% 就是把合计值乘以 1.25。',unit:'mA',ok:eq(75),why:'合计 60 mA。60 × 1.25 = 75 mA，这个数值是选型下限。'},
 {name:'比较三种稳压器',lesson:9,
 body:'输入 5 V ±5%，要求输出 3.3 V ±5%。额定电流满足上题要求时，最大压差还要小于最低输入减去最高输出。其他条件视为满足。',
 options:['额定 65 mA，最大压差 0.20 V','额定 120 mA，最大压差 0.35 V','额定 300 mA，最大压差 1.40 V'],
 hint:'输入最低为 5 × 0.95，输出最高为 3.3 × 1.05。留给稳压器的压差只有两者之差。',ok:eq(1),
 why:'可用压差为 4.75 − 3.465 = 1.285 V。第一款电流不够，第三款压差过大，第二款符合两项要求。'},
 {name:'给状态灯选电阻',lesson:1,
 body:'从 3.3 V 电源经电阻、红灯接到 GPIO，输出低电平点亮。电源误差 ±5%，灯压降 1.8～2.2 V，GPIO 低电平 0～0.2 V。选一只 ±5% 的电阻，最暗仍有 0.8 mA，最亮不超过 2.2 mA。',
 unit:'Ω',hint:'最小电流用最低电源、最大灯压降、最大低电平电压和最大电阻计算。最大电流取相反的极端。',
 ok:s=>positive(s)&&safety(+s)[0]>=.8&&safety(+s)[1]<=2.2,
 live:s=>positive(s)?'最暗 '+fmt(safety(+s)[0],3)+' mA　最亮 '+fmt(safety(+s)[1],3)+' mA':'请填正的电阻值。',
 why:'最小电流为 0.735 V ÷ (1.05 R)，最大电流为 1.665 V ÷ (0.95 R)。用 820 Ω 时约为 0.854～2.137 mA。'},
 {name:'给 SDA 和 SCL 分别上拉',lesson:14,
 body:'两根 I²C 线各有 160 pF 电容，各选一只相同的 ±5% 上拉电阻。100 kHz 总线允许上升时间至多 1000 ns。电源最大 3.465 V，低电平按 0.4 V 核算，灌电流不超过 3 mA。',
 unit:'kΩ',hint:'电流取最大值时用最小电阻，I = (3.465 − 0.4) ÷ R。上升时间取最大值时用最大电阻，t ≈ 0.8473 × R × C。用 kΩ 和 pF 相乘直接得到 ns。',
 ok:s=>positive(s)&&bus(+s)[0]<=3&&bus(+s)[1]<=1000,live:s=>positive(s)?'最慢上升 '+fmt(bus(+s)[1],1)+' ns　最大灌电流 '+fmt(bus(+s)[0],3)+' mA':'请填正的电阻值。',
 why:'比如每根用 4.7 kΩ，最慢上升约 669 ns，最大灌电流约 0.69 mA。两项都应核查。'},
 {name:'认出正确的传感器地址',lesson:58,body:'MCU 的 I²C 接口要求填写 7 位从机地址。TMP117 的地址脚 ADD0 已接地，驱动中应该使用哪一个数？',
 options:['0x90','0x91','0x48'],hint:'查手册表 7-2。1001000 后面的 x 代表额外的方向位，驱动会自动添加。',
 ok:eq(2),why:'七位二进制 1001000 为 0x48。左移一位后再加读写位，才得到线上写地址字节 0x90 和读地址字节 0x91。'},
 {name:'按顺序读温度寄存器',lesson:62,body:'要先明确写入寄存器指针，再用重复起始读取温度。哪个简化序列正确？下面用 W 表示写，R 表示读。',
 options:['W → 指针 0x00 → 重复起始 → R → 高字节 → 低字节','W → 指针 0x01 → 重复起始 → R → 高字节 → 低字节','W → 指针 0x00 → 重复起始 → R → 低字节 → 高字节'],
 hint:'0x00 是温度结果，0x01 是配置。寄存器的两个字节按高位在前传输。',ok:eq(0),
 why:'先写指针 0x00，再发重复起始和读地址。主机读取高字节后应答，读取低字节后不应答，再发停止。'},
 {name:'把低温原始码换成摄氏度',lesson:58,
 body:'温度寄存器返回高字节 FF、低字节 40。两个字节组成 16 位二补码，每个计数代表 1/128 ℃。这一帧是几摄氏度？',
 unit:'℃',hint:'0xFF40 无符号值是 65344。最高位为 1，先减去 65536 还原符号，再除以 128。',ok:eq(-1.5),why:'65344 − 65536 = −192。−192 ÷ 128 = −1.5 ℃。字节顺序、符号和比例要分别核对。'},
 {name:'串口能在下一秒前发完吗',lesson:13,body:'每秒输出一行，含换行符共 24 字节。串口为 9600 波特、8N1。忽略字节之间的额外空闲间隔，发完一行需多少毫秒？',
 unit:'ms',hint:'每帧含 1 位起始、8 位数据、1 位停止。先求总位数，再除以每秒传输的位数。',ok:eq(25),why:'24 × 10 ÷ 9600 = 0.025 s，即 25 ms。有充足的时间在下一个采样周期前发送完。'},
 {name:'验证最坏供电情况',lesson:59,body:'额定 3.3 V，允许 ±5%。上电稳定后，在 MCU 电源脚测到负载切换时最低 3.12 V，最高 3.39 V。判定这组测试。',
 options:['平均值仍在允许范围内，可以通过','不通过，检查瞬态下陷和供电路径','不通过，峰值超出允许上限'],
 hint:'分别比较最小和最大值。最低允许值为 3.3 × 0.95。',ok:eq(1),
 why:'允许范围为 3.135～3.465 V。3.12 V 已经跌破下限，不能只看平均值。修复后要按原触发和负载条件复测。'},
 {name:'读示波器记录',lesson:60,body:'对 100 kHz 标准模式 I²C，项目要求两根线的 30%～70% 上升时间均不超过 1000 ns。短接地探头测得 SCL 为 640 ns，SDA 为 1.08 μs。下一步做什么？',
 options:['两根都合格，继续发货','只要时钟线合格，数据线没有限制','检查数据线的负载电容与上拉，整改后复测'],
 hint:'先把 μs 换成 ns，再逐根比较。',ok:eq(2),
 why:'1.08 μs 是 1080 ns。数据线超限，需要检查真实电容、并联上拉、接线以及探头带来的额外负载。'},
 {name:'统计漏掉的温度记录',lesson:61,body:'记录区间从 0 秒开始，到 3600 秒之前结束。正常每秒一条。按秒序号去重后得到 3597 条有效记录，缺失多少条？',
 unit:'条',hint:'秒序号从 0 到 3599，首尾都算。',ok:eq(3),why:'期望 3600 条，缺 3 条。日志应连续编号，并将缺失原因记录为异常，不能复制前一条读数冒充新数据。'},
 {name:'验收故障恢复策略',lesson:61,body:'要求一次读数失败后留下可追查的记录，传感器恢复可用后自动继续采集。哪种方案符合要求？',
 options:['限次重试，失败标明时间和错误码，后续周期继续读取','反复等待应答，直到成功才允许其他任务运行','重复上次温度并标成有效新样本'],
 hint:'日志既要能区分缺测和有效读数，又要避免系统被故障一直阻塞。',ok:eq(0),
 why:'有限重试与异常标志保留了证据，后续周期重新尝试让系统有机会自行恢复。验收时还应验证恢复所需时间。'}
]
const notes=[
 ['样机信息与接线','记录板号、固件版本、传感器地址脚和供电方案。'],
 ['上电与负载测试','记录限流设置、静态电流、采集瞬间最低电压、测量点和截图编号。'],
 ['传感器与串口','记录两根线的上升时间、原始字节、换算温度与串口日志样例。'],
 ['长测与故障恢复','记录持续时间、有效行数、缺测序号、故障注入方式、恢复时间和结论。']
]
function project(root,sub,ctx){
 const {db,save,esc,ic,toast,lessonLink}=ctx
 let p=db.project
 if(!p||typeof p!=='object'||Array.isArray(p)){p={};db.project=p}
 if(!Array.isArray(p.answers))p.answers=[]
 if(!Array.isArray(p.notes))p.notes=[]
 if(!Array.isArray(p.checked))p.checked=[]
 if(!Number.isInteger(p.score)||p.score<0||p.score>12)p.score=null
 const tab=Number.isInteger(+sub)&&+sub>=1&&+sub<=5?+sub-1:0
 const $=sel=>root.querySelector(sel)
 const value=i=>typeof p.answers[i]==='string'?p.answers[i].trim():''
 const filled=i=>value(i)!==''
 const good=i=>filled(i)&&/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(value(i))&&questions[i].ok(value(i))
 const score=()=>questions.reduce((sum,_,i)=>sum+Number(good(i)),0)
 if(p.score!==null)p.score=score()
 p.passed=p.score===questions.length
 const count=()=>questions.filter((_,i)=>filled(i)).length
 const note=i=>typeof p.notes[i]==='string'?p.notes[i].slice(0,1500):''
 const display=i=>filled(i)?questions[i].options?.[+value(i)]??(value(i)+' '+(questions[i].unit||'')):'未作答'
 const preview=i=>p.checked[i]&&good(i)
 const state=i=>Array.from({length:4},(_,j)=>i*4+j).filter(preview).length
 const progress=()=>{
 $('#engProjectStatus').textContent=p.passed?'线上考核已通过':`已填 ${count()} / 12 项`
 root.querySelectorAll('[data-en-tab]').forEach(b=>{const i=+b.dataset.enTab;b.textContent=i<3?state(i)+' / 4':i===3?notes.filter((_,j)=>note(j).trim()).length+' / 4':p.score==null?'待提交':p.score+' / 12'})
 }
 const response=i=>{
 const q=questions[i],target=$('#engFeedback'+i)
 if(!target)return
 target.innerHTML=p.checked[i]?`<div class="callout ${good(i)?'good':'warning'}">${ic(good(i)?'check':'bulb',19)}<div><b>${good(i)?'通过':'还需调整'}</b><p>${esc(q.why)}</p></div></div>`:''
 if(q.live)$('#engReadout'+i).textContent=filled(i)?q.live(value(i)):'输入数值后显示两项最坏条件。'
 }
 const question=(q,i)=>`<section class="panel eng-pad eng-task" id="engItem${i}">
 <div class="mini">检查点 ${nn(i+1)}</div><h3>${q.name}</h3>
 <p>${q.body}</p>
 ${q.options?`<div class="eng-select" role="group" aria-label="${q.name}">${q.options.map((text,j)=>`<button class="eng-answer" data-eq="${i}" data-choice="${j}" aria-pressed="${value(i)===String(j)}"><b>${letter(j)}</b>${esc(text)}</button>`).join('')}</div>`:
 `<div class="eng-input"><input type="text" inputmode="${i===6?'text':'decimal'}" maxlength="24" autocomplete="off" data-eq="${i}" placeholder="填写数字" aria-label="${q.name}，单位${q.unit}" value="${esc(value(i))}"><span>${q.unit}</span></div>${q.live?`<div id="engReadout${i}" class="eng-live" aria-live="polite"></div>`:''}`}
 <details class="hint"><summary>${ic('bulb',17)}给我提示</summary><p>${q.hint}</p></details>
 <div id="engFeedback${i}" aria-live="polite"></div>
 <div class="between"><a class="link" href="${lessonLink(q.lesson)}">${ic('book',16)}复习原理</a><button class="btn secondary" data-echeck="${i}">检查本项</button></div></section>`
 const review=()=>{
 if(!$('#engResults'))return
 $('#engResults').innerHTML=`<div class="eng-score"><div><span class="mini">${p.passed?'本次考核已通过':p.score==null?'待提交':'本次成绩'}</span>
 <h2>${p.score==null?count()+' / 12 已填':p.score+' / 12 分'}</h2></div><button class="btn" id="engSubmit">${p.score==null?'提交考核':'再次评分'} ${ic('flag',17)}</button></div>
 <div class="eng-report">${questions.map((q,i)=>`<button data-ejump="${i}"><span>${nn(i+1)} · ${q.name}</span>
 <b class="${preview(i)?'eng-ok':''}">${!filled(i)?'未填写':preview(i)?'通过':p.checked[i]?'需修改':'待检查'} ${ic('right',15)}</b></button>`).join('')}</div>
 ${p.passed?'<div class="callout good">线上设计已通过。实物供电、通信波形与长测结果应另行记录和验收。</div>':''}`
 $('#engSubmit').onclick=()=>{
 p.checked=questions.map((_,i)=>filled(i));p.score=score();p.passed=p.score===questions.length;save();progress();review()
 toast(p.passed?'温度记录板线上考核通过':`得分 ${p.score} / 12。点击下方检查点修改。`)
 }
 root.querySelectorAll('[data-ejump]').forEach(btn=>btn.onclick=()=>{
 const i=+btn.dataset.ejump;location.hash='#project/'+(Math.floor(i/4)+1)
 window.addEventListener('hashchange',()=>requestAnimationFrame(()=>$('#engItem'+i)?.scrollIntoView({block:'start'})),{once:true})
 })
 }
 root.innerHTML=`<div class="wrap sub eng">
 <a class="link" href="#home">${ic('back',16)}回到学习路线</a>
 <div class="pageTitle between"><div><h1>毕业设计 · 温度记录板</h1><p>给桌面温度记录板设计供电、读出每秒的温度并保存到电脑。无需实物也可以完成线上设计。</p></div>
 <button id="engDownload" class="btn secondary">${ic('save',18)}导出报告</button></div>
 <section class="panel eng-sys"><div class="between"><b>系统连接</b><span id="engProjectStatus"></span></div>
 <div class="eng-flow">${[['5 V','直流输入'],['3.3 V','LDO 稳压'],['TMP117','温度传感器'],['MCU','读取与换算'],['电脑','串口日志']].map(([t,d],i)=>`${i?`<span>${['','供电','供电','I²C','UART'][i]}${ic('arrow',19)}</span>`:''}<div><b>${t}</b>${d}</div>`).join('')}</div>
 <p>3.3 V 同时供给 MCU 和传感器。串口经 USB 转换器接电脑。全部答案与实物记录自动存入本机草稿。</p></section>
 <div class="eng-tabs">${tabs.map((t,i)=>`<a href="#project/${i+1}" aria-current="${i===tab?'page':'false'}"><b>${t}</b><small data-en-tab="${i}"></small></a>`).join('')}</div>
 <div class="panel eng-pad eng-info"><h2>${pages[tab][0]}</h2><p>${pages[tab][1]}</p>
 ${tab<=1?`<a class="link" target="_blank" rel="noopener" href="https://www.ti.com/lit/ds/symlink/tmp117.pdf">${ic('book',16)}查阅 TI TMP117 手册 · 地址与温度寄存器</a>`:''}</div>
 ${tab<3?`<div class="eng-taskGrid">${questions.map((q,i)=>Math.floor(i/4)===tab?question(q,i):'').join('')}</div>`:
 tab===3?`<div class="eng-taskGrid">${notes.map(([t,desc],i)=>`<label class="panel eng-pad eng-note"><b>${t}</b><span>${desc}</span><textarea maxlength="1500" rows="5" data-enote="${i}" placeholder="尚未实测">${esc(note(i))}</textarea></label>`).join('')}</div>`:
 '<div class="panel eng-pad" id="engResults" aria-live="polite"></div>'}
 <div class="between eng-bottom">${tab?`<a class="link" href="#project/${tab}">${ic('left',16)}上一步</a>`:'<span></span>'}
 ${tab<4?`<div class="eng-next">${tab===2?'<a class="link" href="#project/4">填写实物记录</a>':''}<a class="btn" href="#project/${tab===2?5:tab+2}">${tabs[tab===2?4:tab+1]} ${ic('arrow',16)}</a></div>`:`<a class="link" href="#me">查看学习记录 ${ic('arrow',16)}</a>`}</div>
 </div>`
 function update(i,v){
 if(v===p.answers[i])return
 p.answers[i]=v;p.checked[i]=false;p.score=null;p.passed=false;save();response(i);progress()
 }
 root.querySelectorAll('input[data-eq]').forEach(el=>el.oninput=()=>update(+el.dataset.eq,el.value.replace(/[−－]/g,'-')))
 root.querySelectorAll('button[data-eq]').forEach(el=>el.onclick=()=>{
 const i=+el.dataset.eq
 update(i,el.dataset.choice)
 el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
 })
 root.querySelectorAll('[data-echeck]').forEach(btn=>btn.onclick=()=>{
 const i=+btn.dataset.echeck
 if(!filled(i)){toast('请先选择或输入答案');root.querySelector('[data-eq="'+i+'"]').focus();return}
 p.checked[i]=true;save();response(i);progress()
 })
 root.querySelectorAll('[data-enote]').forEach(el=>el.oninput=()=>{p.notes[+el.dataset.enote]=el.value;save();progress()})
 $('#engDownload').onclick=()=>{
 const text=['硬件研习社 · 温度记录板设计报告',new Date().toLocaleString('zh-CN'),
  '教学项目，在线成绩只反映所填写的设计与判断。实物验证另列。',
  '输入 5 V，经 LDO 向 TMP117 与 MCU 提供 3.3 V，I²C 读取，每秒一条 UART 日志。',
  '数据手册 https://www.ti.com/lit/ds/symlink/tmp117.pdf',
  p.score==null?'草稿，尚未提交当前方案':'线上考核 '+p.score+' / 12　'+(p.passed?'通过':'待调整'),
  ...questions.flatMap((q,i)=>['',nn(i+1)+' '+q.name,q.body,'作答　'+display(i),q.live&&filled(i)?q.live(value(i)):'',p.checked[i]?(good(i)?'通过':'需调整')+'　'+q.why:'未校验']),
  '','实物测试记录（用户填写）',...notes.map(([t],i)=>t+'\n'+(note(i).trim()||'未实测'))].join('\n')
 const a=document.createElement('a')
 a.download='温度记录板-设计报告.txt';a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 questions.forEach((_,i)=>response(i));progress();review()
}
window.engineering={clinic,project}
})()
