;(() => {
'use strict'
// 每个方向四道题，难度、关联课程 ID、情境、三项独立的核对依据。
const groups=['电路与器件','模拟与采样','电源与热设计','单片机与通信','PCB 与调试','FPGA 与时序']
const levels=['基础','进阶','综合']
const bank=[
 [0,1,'LED 限流','3.3 V 供电，红灯正向压降按 1.9 V，要求电流不超过 5 mA。只有 270 Ω 和 330 Ω，如何选？',
 '先算电阻上的压降 3.3 − 1.9 = 1.4 V，所需阻值至少 280 Ω。',
 '选 330 Ω，标称电流约 4.24 mA。270 Ω 时约 5.19 mA，已超目标。',
 '若要保证量产上限，还得用最高电源电压、最低正向压降和最小实际阻值复算。'],
 [0,3,'分压器带载','两只 10 kΩ 电阻把 6 V 对半分。接入一台输入阻抗 10 kΩ 的仪表，读到 2 V。仪表坏了吗？',
 '仪表接在中点与地之间，其输入阻抗和下臂并联，等效为 5 kΩ。',
 '带载电压是 6 × 5 ÷ (10 + 5) = 2 V，读数符合模型。',
 '换高输入阻抗仪表复测，或加缓冲级。减小分压电阻也可减轻误差，但耗电增加。'],
 [1,75,'高侧开关关不掉','PMOS 源极接 5 V，栅极由 3.3 V GPIO 直接拉高，负载仍有电流。先测哪里？',
 '以源极为参考量栅压。GPIO 拉高时 VGS = 3.3 − 5 = −1.7 V。',
 '负的 VGS 可能使管子部分导通。结合器件特性和负载电流判断，不能只看逻辑高低。',
 '考虑由耐压合适的开漏级拉低栅极，栅源间上拉到 5 V 关断。复核栅压限值和上电默认状态。'],
 [2,71,'黑盒电源建模','某线性电源空载 8 V，接 3 kΩ 时降到 6 V。再改接 1 kΩ，会读到多少？如何验证假设？',
 '把端口等效为 8 V 理想电压源串联一个未知电阻。第一次负载电流为 2 mA。',
 '内阻等于 (8 − 6) V ÷ 2 mA = 1 kΩ。换 1 kΩ 负载后，输出约 4 V、4 mA。',
 '在允许负载范围内用多个负载点核对 V 和 I 的线性关系。限流、保护或温升可能使等效失效。'],

 [0,8,'运放的增益','同相放大器，反馈电阻 30 kΩ，反相端到地 10 kΩ。输入是 0.4 V 直流，如何估算输出？',
 '在线性负反馈条件下，两输入端电压近似相等。',
 '闭环增益约为 1 + 30 ÷ 10 = 4，输出应接近 1.6 V。',
 '核实输入共模范围与给定负载下的输出摆幅是否容许这些数值。'],
 [1,43,'波形顶部被削平','传感器输出在 0.1–0.8 V 之间，同相增益为 5。运放在当前负载下只能输出 0.05–3.0 V。为什么峰值不对？',
 '理想输出范围是 0.5–4.0 V，上端已超过可用摆幅。',
 '输入超过 3.0 ÷ 5 = 0.6 V 后，输出可能饱和，丢失的信息无法靠软件除以增益恢复。',
 '可将增益降到 3，使峰值为 2.4 V，再检查噪声、ADC 量程及实际波形。'],
 [1,4,'采样前的等待时间','一阶 RC 电路中 R 为 10 kΩ、C 为 100 nF。输入从 0 阶跃到 3 V，等 1 ms 可以认为误差小于 1% 吗？',
 '时间常数 RC 正好是 1 ms，等待了一个时间常数。',
 '残余误差比例为 exp(−t/RC)，此时仍有约 36.8%，电压约为 1.90 V。',
 '要低于 1% 需等待超过 4.605 个时间常数，可先选 5 ms，再核对容差与负载。'],
 [2,45,'采样后冒出的低频','以 10 kS/s 等间隔采样，发现 1 kHz 分量。输入附近有 9 kHz 干扰，如何排除误判？',
 '9 kHz 已超过 5 kHz 奈奎斯特频率，可能折叠到 |10 − 9| = 1 kHz。',
 '保持信号源不变，将采样率改成 12 kS/s。该干扰会移到 3 kHz，真实 1 kHz 分量不动。',
 '按有用带宽和带外衰减要求设计采样前的模拟滤波器，再对照原始波形验证。'],

 [0,53,'峰值与平均电流','常开支路 30 mA。另一路每秒工作 100 ms，工作时取 200 mA，其余时间忽略。你会给电源和电池各报什么数？',
 '两个支路同时工作时总电流为 230 mA，供电路径需按峰值和瞬态能力核对。',
 '占空比为 10%，平均电流约 30 + 200 × 10% = 50 mA。',
 '续航还需计入电源转换损耗、静态电流和电池有效容量，先明确电流测量所在电压轨。'],
 [1,9,'LDO 发热估算','5 V 降到 3.3 V，连续输出 200 mA。假定板上结到环境热阻为 80 °C/W，环境为 45 °C，估计结温。',
 '忽略较小的静态电流，耗散为 (5 − 3.3) × 0.2 = 0.34 W。',
 '稳态温升约 27.2 °C，结温估算约 72.2 °C。',
 '对照允许结温并留余量。实际铜面积、环境风速和输入电压变化都会影响结果，须热测试。'],
 [1,7,'MOS 管损耗','MOS 管导通时流过 2 A，占空比 50%，热态导通电阻为 80 mΩ，关断电流忽略。平均导通损耗有多大？',
 '电阻损耗与电流的平方相关，不能直接用平均电流 1 A 的平方。',
 '导通时耗散 2² × 0.08 = 0.32 W，平均导通损耗为 0.16 W。',
 '总损耗还要计开关过程等贡献，并核实给定栅压和温度下的导通电阻。'],
 [2,60,'突发负载使系统重启','3.3 V 轨存在 50 mA、100 μs 的电流缺口。允许跌落 0.2 V，如何估算所需局部电容并验证？',
 '电流缺口对应电荷 0.05 × 0.0001 = 5 μC，理想电容至少为 5 μC ÷ 0.2 V = 25 μF。',
 '要按偏压下的有效容值选型，还要给 ESR 压降、走线阻抗和容差留余量。',
 '在芯片电源脚附近用短回路探测，以跌落触发并对照负载启动和复位时刻，改动后同条件复测。'],

 [0,13,'串口乱码','两块板标称都用 115200 波特，仍满屏乱码。怎么把问题缩小？',
 '确认接口电平兼容、参考地可靠，TX 接对端 RX，先排除接线和电平标准问题。',
 '两侧逐项比对波特率、数据位、校验与停止位。发送重复 0x55 便于观察交替边沿。',
 '一个位宽应约为 8.68 μs。测量位宽并从起始位手工解一帧，区分时钟偏差和解析配置错误。'],
 [1,62,'I²C 地址差一倍','器件的 7 位地址是 0x48，逻辑分析仪显示首字节 0x90。是不是发错地址？',
 '地址占首字节高 7 位，最低位用于读写方向。',
 '0x48 左移一位得到 0x90，表示写。读操作首字节为 0x91。',
 '先确认分析仪显示的是地址还是原始字节，再查驱动实参格式，并在第九个时钟检查应答。'],
 [1,15,'SPI 数据错一位','SPI 读回数据像是整体错了一位，降低时钟后偶尔恢复。你会同时观察哪些信号？',
 '同时采集片选、时钟和数据，先从空闲时钟电平判断极性。',
 '按器件时序图确定首位何时有效、在哪个边沿采样，核对主从相位配置。',
 '在接收端量数据建立和保持时间，同时检查片选时序及位序。降速成功也不能直接断定是时钟模式错误。'],
 [2,14,'上拉电阻怎么选','某 I²C 设计用 3.3 V，总线 200 pF。规定上升时间 ≤300 ns，近似为 0.85RC。器件下拉 3 mA 时保证低电平不超过 0.4 V。2.2 kΩ 合适吗？',
 '上升时间要求给出 R ≤ 300 ns ÷ (0.85 × 200 pF) ≈ 1.76 kΩ。',
 '低电平驱动能力给出 R ≥ (3.3 − 0.4) V ÷ 3 mA ≈ 0.97 kΩ。',
 '2.2 kΩ 的上升时间约 374 ns，不满足要求。可试 1.5 kΩ，再核对并联上拉、容差和实测波形。'],

 [0,59,'首板的测试点','温度记录板要留测试点，空间只够先安排一批。你会优先考虑什么？',
 '按能否上电、能否启动、能否通信拆解故障，先留电源入口、关键电源轨和就近地。',
 '安排复位和调试接口，传感器总线留时钟线和数据线，便于核对启动和应答。',
 '确认装配后可触及、丝印与图纸编号一致，敏感信号避免引入过长支线。'],
 [1,93,'跨缝布线','一条快速时钟跨过参考平面的开槽。原理图连接正确，为什么还要改线？',
 '快速边沿的高频回流倾向沿走线附近的参考平面流动。',
 '开槽迫使回流绕行，回路面积和寄生电感增加，可能带来串扰和辐射。',
 '优先改到连续参考面上方。换层且前后均参考地平面时，在信号过孔附近提供地回流过孔。'],
 [1,92,'时钟的串联端接','时钟源输出阻抗估算为 18 Ω，走线 50 Ω，末端为高阻单负载。串联电阻如何初选、放在哪里？',
 '源端匹配让驱动器输出阻抗加串联电阻接近走线特性阻抗。',
 '先估算 50 − 18 = 32 Ω，可选接近的 33 Ω 放在驱动端附近。',
 '在接收端比较过冲、振铃和边沿时间，并核对采样裕量。多负载拓扑需单独评估。'],
 [2,60,'测量本身造成振铃','同一测试点，两个人测出的时钟尖峰差一倍。你准备怎样做一次有说服力的对照？',
 '统一测试点、工作状态、衰减比、带宽和采样设置，记录原始波形。',
 '检查探头补偿，用同一探头比较长地线和短地弹簧，缩小探测回路可减少寄生电感影响。',
 '若尖峰随接地方式大幅变化，说明测量方式有贡献。用合适带宽和低负载探头复核后再决定是否修改电路。'],

 [0,22,'组合逻辑里出现锁存器','用组合过程写选择器，只在 sel 为 1 时给 y 赋值。为什么综合报告里出现了锁存器？',
 'sel 为 0 时没有给出新的 y，语义要求保留旧值。',
 '在过程开始给 y 一个默认值，或用完整的 if / else 覆盖两条路径。',
 '仿真中让 sel 从 1 变为 0 并改变输入，同时复查综合报告中是否还有意外锁存器。'],
 [1,23,'两个寄存器同时更新','同一个时钟沿执行 a <= b 和 b <= a。若原先 a 为 0、b 为 1，更新后是什么？',
 '非阻塞赋值会先取右侧的旧值，然后安排更新。',
 '更新后 a 为 1，b 为 0，两者交换。这里假定没有其他过程写这两个寄存器。',
 '若在同一过程依次写阻塞赋值 a = b、b = a，第二句会读到新 a，这个例子中两者都会变为 1。'],
 [1,28,'频率降了仍报时序错误','时钟周期从 5 ns 加到 10 ns，一条保持时间违例没有改善。为什么？',
 '同一时钟域的常规单周期建立检查关心数据能否赶上下一个采样沿，周期变长通常有帮助。',
 '保持检查关心当前采样沿之后数据是否变化得太早，单纯拉长周期通常无效。',
 '检查最短数据路径、时钟偏斜与约束。通过实现工具调整路径延迟后，重新检查建立和保持裕量。'],
 [2,29,'跨时钟域丢事件','源域输出一个 10 ns 高脉冲，目的时钟周期为 40 ns。经过两级触发器，为什么仍会丢事件？',
 '脉冲可能完全落在目的域两个采样沿之间，两级同步器不能恢复未被采到的脉冲。',
 '两级同步降低亚稳态传播概率。稀疏事件可用翻转位同步后检测变化，并限制事件间隔。',
 '要求逐次确认时可用请求与应答握手，源端等待返回确认。连续数据流可考虑异步 FIFO，并验证吞吐与复位。']
]


const indices=bank.map((_,i)=>i),topic=i=>i>>2
const sample=arr=>arr[Math.floor(Math.random()*arr.length)]
const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<max
const cut=t=>typeof t==='string'?t.replace(/[\u0000-\u0008\u000b-\u001f]/g,'').slice(0,560):''
const count=m=>m<0?0:(m&1)+(m>>1&1)+(m>>2&1)
const missed=(i,m)=>bank[i].slice(4).filter((_,j)=>!(m&(1<<j)))
const button=(id,l,primary=false)=>`<button type="button" class="ws-action${primary?'':' alt'}" data-iv="${id}">${l}</button>`
const link=i=>`<a class="iv-link" href="#lesson/${bank[i][1]}/1">回到对应课程 →</a>`
const serial=i=>String(i+1).padStart(2,'0')
const meta=i=>`<span class="ws-tag">第 ${serial(i)} 题</span><span>${groups[topic(i)]} · ${levels[bank[i][0]]}</span>`
window.HWInterview=(root,api)=>{
 const raw=api.load()||{}
 const ids=Array.isArray(raw.ids)?[...new Set(raw.ids.filter(i=>valid(i,24)))]:[]
 const marked=api.marks()
 const st={
  scores:indices.map(i=>valid(raw.scores?.[i],8)?raw.scores[i]:marked.includes(String(i+1))?7:-1),
  notes:indices.map(i=>cut(raw.notes?.[i])),
  ids, draft:ids.map((_,n)=>cut(raw.draft?.[n])),
  pos:valid(raw.pos,ids.length)?raw.pos:0,
  mock:!!raw.mock,
  phase:['speak','check','report'].includes(raw.phase)?raw.phase:'speak',
  paused:!!raw.paused,mask:valid(raw.mask,8)?raw.mask:0,
  dir:valid(raw.dir,7)?raw.dir:0,level:valid(raw.level,4)?raw.level:0,weak:!!raw.weak
 }
 const weak=i=>st.scores[i]>=0&&st.scores[i]!==7
 const pool=()=>indices.filter(i=>(!st.dir||topic(i)===st.dir-1)&&(!st.level||bank[i][0]===st.level-1)&&(!st.weak||weak(i)))
 const selector=(key,labels)=>`<select class="ws-field" data-iv-filter="${key}" aria-label="${labels[0]}">${labels.map((label,n)=>`<option value="${n}" ${st[key]===n?'selected':''}>${label}</option>`).join('')}</select>`
 const prior=i=>st.scores[i]<0?'<span>未自评</span>':weak(i)?`<span class="iv-weak">待重练 · ${count(st.scores[i])}/3</span>`:'<span class="iv-strong">✓ 已讲全</span>'
 function home(){
  const seen=indices.filter(i=>st.scores[i]>=0).length
  const waiting=indices.filter(weak).length
  const shown=pool()
  return `<div class="iv-lead">
   <div><h2>六个方向，一场模拟面试</h2><p>每个方向随机抽 1 题，先连续作答 6 题，再逐题对照答案自评。每题讲全 3 个要点即记为完成。</p></div>
   ${button('mock','开始模拟面试')}</div>
   ${st.ids.length?`<div class="ws-row iv-resume">${button('resume',st.phase==='report'?'查看上次报告':`继续${st.mock?'模拟面试':'上次练习'} · ${st.pos+1}/${st.ids.length}`,true)}<span class="ws-muted">开始新一轮将替换当前轮次，已自评的记录保留。</span></div>`:''}
   <div class="ws-box"><div class="ws-row iv-top"><h3>选题练习</h3><span class="ws-muted">已自评 ${seen} / 24　·　待重练 ${waiting} 题</span></div>
   <div class="ws-row">${selector('dir',['全部方向',...groups])}${selector('level',['全部难度',...levels])}
   <label class="iv-filter"><input type="checkbox" data-iv-filter="weak" ${st.weak?'checked':''}>只看待重练</label>
   ${shown.length?button('sample','随机抽一题',true)+button('all','按顺序练习 · '+shown.length+' 题'):''}
   ${waiting?button('retry','重练全部错题'):''}</div>
   <div class="iv-catalog">${shown.map(i=>`<button type="button" data-iv="pick:${i}"><span class="iv-no">${serial(i)}</span><span><b>${bank[i][2]}</b><small>${groups[topic(i)]} · ${levels[bank[i][0]]}</small></span>${prior(i)}</button>`).join('')||'<p>没有符合条件的题目。可切换方向或取消「只看待重练」。</p>'}</div>
   <div class="ws-row">${button('reset','清除筛选')}${seen?button('export','导出全部复盘'):''}</div></div>`
 }
 function question(){
  const i=st.ids[st.pos],review=st.phase==='check',item=bank[i],last=st.pos===st.ids.length-1
  const label=st.mock?(review?'模拟复盘':'模拟面试'):'选题练习'
  const answer=api.esc(st.draft[st.pos])
  return `<div class="ws-row iv-top">${button('home','← 返回题库')}<b>${label}　${st.pos+1} / ${st.ids.length}</b></div>
   <div class="iv-progress"><span style="width:${(st.pos+1)*100/st.ids.length}%"></span></div>
   <div class="ws-two">
   <section class="ws-box"><div class="ws-row">${meta(i)}</div>
    <h2 class="iv-question">${item[3]}</h2>
    ${review?`<h3>我的回答</h3><p class="iv-answer">${answer||'本题采用口述。'}</p>${st.mock?'':button('back','修改回答')}`:`
    <label for="iv-draft"><b>记录思路</b>　也可以直接口述</label>
    <textarea id="iv-draft" class="ws-field" maxlength="560" rows="6" placeholder="先给结论，再解释依据，最后说怎样验证。">${answer}</textarea>
    <p class="ws-muted"><span id="iv-size">${st.draft[st.pos].length}</span> / 560 字 · 随学习进度保存，请勿填写保密项目细节。</p>
    <div class="ws-row">${st.mock&&st.pos?button('prev','上一题'):''}${button('answer',st.mock?(last?'完成作答，开始复盘':'讲完了，下一题'):'讲完了，核对答案',true)}</div>`}
   </section>
   ${review?`<section class="ws-box"><h3>参考答案与评分要点</h3>
    <p class="ws-muted">按原回答勾选讲到的内容，每项 1 分。未勾全会加入待重练。</p>
    ${item.slice(4).map((answer,j)=>`<label class="iv-criterion"><input type="checkbox" data-iv-bit="${j}" ${st.mask&(1<<j)?'checked':''}><span>${api.esc(answer)}</span></label>`).join('')}
    ${st.notes[i]?`<details><summary>对照上次回答</summary><p class="iv-answer">${api.esc(st.notes[i])}</p></details>`:''}
    <div class="ws-row iv-top"><b id="iv-score" aria-live="polite">自评 ${count(st.mask)} / 3</b>${link(i)}</div>
    ${button('score',last?'保存自评，查看报告':'保存自评，下一题',true)}</section>`:
    `<aside class="ws-box iv-guide"><h3>回答建议</h3><p><b>01　先说明条件</b>把已知量和缺失的信息分开，明确单位与参考点。</p>
     <p><b>02　说出判断依据</b>用公式、信号路径或时序说明结论，注意边界条件。</p>
     <p><b>03　给出验证办法</b>说明测哪里、怎样对照，以及什么现象会让你改变判断。</p>
     <span class="ws-tag">${st.mock?'完成全部题目后将显示参考答案':'回答后按三个要点自评'}</span></aside>`}
   </div>`
 }
 function report(){
  const total=st.ids.reduce((sum,i)=>sum+count(st.scores[i]),0)
  const todo=st.ids.filter(weak)
  return `<div class="iv-lead"><div><h2>${st.mock?'模拟面试':'本轮练习'} · 自评 ${total} / ${st.ids.length*3}</h2><p>要点齐全 ${st.ids.length-todo.length} 题，建议重练 ${todo.length} 题。按下方遗漏逐项复习。</p></div>${button('report','导出本轮复盘')}</div>
  <div class="ws-row iv-top">${button('home','返回题库')}${todo.length?button('miss','重练本轮错题',true):button('mock','再来一场模拟面试',true)}</div>
  <div class="iv-results">${st.ids.map(i=>`<section class="ws-box">
   <div class="ws-row">${meta(i)}${prior(i)}</div><h3>${bank[i][2]}</h3>
   ${weak(i)?`<div class="ws-warn"><b>回答中遗漏的要点</b>${missed(i,st.scores[i]).map(t=>`<p>${api.esc(t)}</p>`).join('')}</div>`:'<p class="ws-ok">三个要点都已覆盖。</p>'}
   <details><summary>查看题目、原回答与参考答案</summary><b>${api.esc(bank[i][3])}</b><p class="iv-answer">${api.esc(st.notes[i])||'本题采用口述。'}</p>${bank[i].slice(4).map(t=>`<p>${api.esc(t)}</p>`).join('')}</details>
   ${link(i)}</section>`).join('')}</div>`
 }
 function download(list){
  const sheet=list.map(i=>[`${serial(i)}  ${groups[topic(i)]} · ${bank[i][2]}`,bank[i][3],'我的回答',st.notes[i]||'口述','自评 '+count(st.scores[i])+' / 3',...bank[i].slice(4).map((t,j)=>(st.scores[i]&(1<<j)?'✓  ':'待复习  ')+t)].join('\n')).join('\n\n')
  api.download('硬件面试复盘.txt','硬件研习社 · 硬件面试\n\n'+sheet,'text/plain')
 }
 function draw(scroll=false){
  root.innerHTML=`<div class="iv-room">${!st.ids.length||st.paused?home():st.phase==='report'?report():question()}</div>`
  if(scroll)root.scrollIntoView({block:'start'})
 }
 function start(list,mock=false){
  if(!list.length)return
  Object.assign(st,{ids:list,draft:list.map(()=>''),mock,phase:'speak',pos:0,mask:0,paused:false})
 }
 root.onclick=e=>{
  const hit=e.target.closest('[data-iv]')
  if(!hit)return
  const [act,arg]=hit.dataset.iv.split(':')
  if(act==='pick')start([+arg])
  else if(act==='mock')start(groups.map((_,n)=>sample(indices.filter(i=>topic(i)===n))),true)
  else if(act==='sample')start([sample(pool())])
  else if(act==='all')start(pool())
  else if(act==='retry')start(indices.filter(weak))
  else if(act==='miss')start(st.ids.filter(weak))
  else if(act==='home')st.paused=true
  else if(act==='resume')st.paused=false
  else if(act==='export')return download(indices.filter(i=>st.scores[i]>=0))
  else if(act==='report')return download(st.ids)
  else if(act==='reset')Object.assign(st,{dir:0,level:0,weak:false})
  else if(act==='prev')st.pos=Math.max(0,st.pos-1)
  else if(act==='back')st.phase='speak'
  else if(act==='answer'){
   if(st.mock&&st.pos+1<st.ids.length)st.pos++
   else{if(st.mock)st.pos=0;st.phase='check';st.mask=0}
  }else if(act==='score'){
   const i=st.ids[st.pos]
   st.scores[i]=st.mask;st.notes[i]=st.draft[st.pos]
   if(st.mask===7)api.complete(String(i+1))
   st.mask=0
   if(st.pos+1<st.ids.length){st.pos++;st.phase=st.mock?'check':'speak'}
   else st.phase='report'
  }
  api.save(st);draw(true)
 }
 root.oninput=e=>{
  if(e.target.id!=='iv-draft')return
  st.draft[st.pos]=cut(e.target.value)
  root.querySelector('#iv-size').textContent=st.draft[st.pos].length
  api.save(st)
 }
 root.onchange=e=>{
  const el=e.target,key=el.dataset.ivFilter,j=el.dataset.ivBit
  if(key){
   st[key]=key==='weak'?el.checked:+el.value
   api.save(st);draw();root.querySelector(`[data-iv-filter="${key}"]`)?.focus({preventScroll:true})
  }else if(j!=null){
   st.mask=el.checked?st.mask|(1<<j):st.mask&~(1<<j)
   root.querySelector('#iv-score').textContent=`自评 ${count(st.mask)} / 3`
   api.save(st)
  }
 }
 draw()
}

})()
