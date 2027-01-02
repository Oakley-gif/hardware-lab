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
const link=(i,lesson=bank[i][1])=>`<a class="iv-link" href="#lesson/${lesson}/1">回到对应课程 →</a>`
const serial=i=>String(i+1).padStart(2,'0')
const meta=i=>`<span class="ws-tag">第 ${serial(i)} 题</span><span>${groups[topic(i)]} · ${levels[bank[i][0]]}</span>`
window.HWInterview=(root,api)=>{
 if(api.hard)return proInterview(root,api)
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

// 情境限值属于本题设计条件。两项计算、一项判断、一项验证独立计分。
// fields 的第三项为 true 时只接收精确整数。选项第 0 项为正确项，呈现时固定本轮随机顺序。
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const diagnosis=(correct,...choices)=>[choices[correct],...choices.filter((_,j)=>j!==correct)]
const make=(body,a,b,decision,proof,why)=>({body,fields:[a,b],picks:[decision,proof],why})
const proCases=[
 ['指示灯批量失效',v=>{
  const r=330+20*v,lo=2650/(1.05*r),hi=3500/(.95*r)
  return make(`5 V 电源容差 ±5%，LED 正向压降范围 1.75～2.10 V，串联 ${r} Ω ±5%。每项参数可独立变化。亮度验收要求 6.2～10 mA，电阻降额后最多耗散 40 mW。`,
   ['最小电流 / mA',lo],['电阻最大功耗 / mW',3.5*hi],
   diagnosis(hi>10?0:lo<6.2?1:2,'最亮端电流超限','最暗端电流不足','两端电流和功耗都合格'),
   ['分别组合高电源、低压降、小电阻和反向极限，测电流与电阻压降','固定电源为 5 V，只挑两端阻值测功耗','固定 LED 压降和阻值，仅扫描电源上下限'],
   `最低电流用 (4.75 − 2.10) / (1.05R)。最高电流为 3.5 / (0.95R)，约 ${fmt(hi)} mA，此时电阻损耗为 3.5² / (0.95R)。三项分散可能同时到达极限。`)
 }],
 ['分压采样的静态偏差',v=>{
  const rin=100+20*v,open=12*10/49,out=(12/39-.005)/(1/39+1/10+1/rin)
  return make(`12 V 经上臂 39 kΩ、下臂 10 kΩ 分压。采样模块等效为 ${rin} kΩ 对地，并从分压点额外吸收恒定 5 µA。已等待到稳态。与完全断开模块相比，允许下降 7%。`,
   ['接入后电压 / V',out],['下降幅度 / %',100*(1-out/open)],
   diagnosis(out<.93*open?0:1,'静态加载已超过偏差预算','静态偏差仍在预算内','分压点电压会高于空载值'),
   ['保持电阻不变，用高阻表比较接入和断开模块后的稳态电压','接入后将采样等待时间加倍，用一次读数判断静态加载','在分压点加大电容，检查首次采样是否改善'],
   '先算空载电压 12 × 10 / 49。用 kΩ 和 mA 列节点方程，接入后 V = (12/39 − 0.005) / (1/39 + 1/10 + 1/Rin)。增加电容只能改变过渡过程。')
 }],
 ['高侧开关关断延迟',v=>{
  const r=16+2*v,f=.015*r,t=2*r*Math.log((4.5-f)/(.5-f))
  return make(`PMOS 初始 VGS = −4.5 V。开漏驱动释放后，${r} kΩ 栅源电阻上拉，栅极仍有 15 µA 恒流漏向地。源极不变，等效栅源电容 2 nF。要求在 125 µs 内达到 VGS ≥ −0.5 V。`,
   ['最终 VGS / V',-f],['首次达到门限 / µs',t],
   diagnosis(t>125?1:0,'最终电平与关断时间都达标','最终电平达标，但关断超时','漏电使最终电平无法达到门限'),
   ['以源极为参考测 VGS，触发于释放沿，核对终值和过门限时刻','对地测漏极稳态电压，据此估算栅电容','只测开漏控制端的逻辑边沿和脉宽'],
   '栅源终值为 −I漏R，时间常数为 RC。用 VGS(t) = V∞ + (−4.5 − V∞) e^(−t/RC) 求门限时刻。漏电既影响终值，也改变到达门限所需的时间。')
 }],
 ['电源端口的非线性',v=>{
  const low=4.95-.03*v,r=(5.1-low)/.06
  return make(`同一板端两次稳态读数为 20 mA 时 5.10 V、80 mA 时 ${low.toFixed(2)} V。先按恒压源串联内阻外推。第三次在 200 mA 时只有 4.00 V，允许模型偏差 ±50 mV。`,
   ['等效内阻 / Ω',r],['200 mA 预测电压 / V',5.1-.18*r],
   ['原线性模型失效，尚不能锁定原因','三点在误差预算内共线','已能唯一确认稳压芯片热关断'],
   ['在额定范围内逐级扫载，同时记录源端与板端压差和温升','仅比较两种负载下的板端纹波峰峰值','换粗线后只测空载电压是否恢复'],
   '用两点间的电压差除以 60 mA，得出内阻。200 mA 时相对第一点多了 180 mA。新数据偏差超过 50 mV，需分开排查供电特性与连接压降。')
 }],

 ['增益容差挤占摆幅',v=>{
  const r=28+v,g=1+r*1.01/9.9,p=.722*g
  return make(`同相放大器反馈 ${r} kΩ，接地支路 10 kΩ，两电阻各 ±1%。传感器最高 720 mV，输入等效失调可达 ±2 mV，按输入相加。共模范围满足，输出线性上限为 3.00 V。`,
   ['最大闭环增益 / 倍',g],['上端余量 / mV（上限减理想峰值）',(3-p)*1000],
   diagnosis(p>3?1:0,'最坏峰值仍在线性范围内','某些批次可能出现削顶','仅在反馈电阻偏小时削顶'),
   ['用上限反馈电阻和下限接地电阻，缓慢扫过输入上端并比较斜率','用两只一起偏高的电阻做满量程测试','将输入短接到地，测失调后直接判定摆幅'],
   '增益随反馈电阻增大、接地电阻减小而升高。按 1 + 1.01Rf / 9.9 kΩ 计算，叠加正失调后理想输出为 0.722G。余量为负时线性模型已越界。')
 }],
 ['大信号失真与带宽',v=>{
  const f=110+10*v,s=2*Math.PI*f*1.8/1000
  return make(`运放线性模型在 ${f} kHz 时需输出 1.8 V 峰值正弦波。静态摆幅足够。闭环单极点带宽为 1 MHz，幅度下降预算为 2%。压摆率限值 1.50 V/µs，按目标峰值校核。`,
   ['所需压摆率 / V/µs',s],['单极点幅度下降 / %',100*(1-1/Math.hypot(1,f/1000))],
   diagnosis(s>1.5?0:1,'压摆率超限，带宽满足预算','两项均满足预算','仅带宽不满足预算'),
   ['固定频率改变输入幅度，比较归一化增益及最大输出斜率','固定输入幅度，只在直流下测量增益','只在小信号条件下找到 −3 dB 点'],
   '正弦最大斜率为 2πfVp，单位换算到每微秒。单极点幅度比为 1/√(1 + (f/fc)²)。小信号带宽造成的衰减不随输入幅度变化。')
 }],
 ['多路 ADC 建立时间',v=>{
  const r=5+v,t=(r+1)*15*Math.log(8192),cycles=Math.ceil(t/50)
  return make(`12 位 ADC 切换通道时承受满量程阶跃。信号源 ${r} kΩ，内部开关 1 kΩ，采样电容 15 pF。只计一阶指数建立，误差不得超过 0.5 LSB。采样时钟 20 MHz，当前设为 22 周期。`,
   ['最短建立时间 / ns',t],['最少完整采样周期',cycles,true],
   diagnosis(cycles>22?1:0,'当前配置有足够建立时间','当前配置的采样窗口不足','增加转换位数就能缩短建立时间'),
   ['交替采两个接近量程两端的电压，延长采样窗口后比较首样本偏差','保持采样窗口不变，延长数字结果读取间隔','连续采同一直流通道并丢弃最初十笔数据'],
   '残差比例不得超过 1 / 8192。时间常数为 (R源 + R开关)C，所需时间为 τ ln(8192)。一个时钟周期为 50 ns，周期数向上取整。')
 }],
 ['混叠峰的来源',v=>{
  const f=17+.4*v,peak=500/(1+(f/3)**2)
  return make(`采样率 20 kS/s，有用频带 0～4 kHz。滤波前有 ${f} kHz、500 mV 峰值的干扰，经过两个互不加载、各为 3 kHz 截止频率的一阶低通。折叠到带内的峰值上限为 13 mV。`,
   ['混叠频率 / kHz',20-f],['混叠峰值 / mV',peak],
   diagnosis(peak>13?0:1,'干扰折入带内且超过预算','干扰折入带内但未超预算','干扰落在带外，数字滤波即可去除'),
   ['保持模拟源不动，采样率改到 24 kS/s，观察谱峰是否移动','保持采样率不变，FFT 点数翻倍，观察频率分辨率','在当前混叠频率做数字陷波，观察峰是否消失'],
   '混叠频率取与最近采样频率整数倍的距离。每级幅度比为 1/√(1 + (f/3)²)，两级相乘。改变采样率会移动混叠峰，真实的带内信号频率保持不变。')
 }],

 ['突发负载与电池寿命',v=>{
  const t=60+20*v,mean=3.3*(20+180*t/1000)/(.9*3.7)+.6,h=1200*.8/mean
  return make(`电池等效为 3.7 V、1200 mAh，可用容量 80%。转换器输出 3.3 V，按恒定效率 90% 折算，输入另耗 0.6 mA。负载平时 20 mA，每秒有 ${t} ms 升至总计 200 mA。续航目标 24 h，电池侧限流 190 mA，不计储能缓冲。`,
   ['电池平均电流 / mA',mean],['忽略限流时的预计续航 / h',h],
   diagnosis(h>=24?0:1,'容量达标，瞬时供电能力不足','容量和瞬时供电能力均不足','只需扩大容量，峰值有余量'),
   ['在电池侧同步记录脉冲峰值及整周期电荷','在转换器输出侧测平均值直接除电池容量','只测休眠电流，用发射时间修正休眠占比'],
   '用占空比加权输出电流，再乘 3.3 / (0.9 × 3.7) 并叠加 0.6 mA。可用容量为 960 mAh。发射阶段同法折算约 198.8 mA，电池侧会触发限流。')
 }],
 ['稳压器的双重约束',v=>{
  const ta=44+4*v,heat=(110-ta)/82,lim=(heat-5.5*.002)/2.2*1000
  return make(`LDO 输入范围 3.65～5.50 V，输出 3.30 V、300 mA，静态电流 2 mA，压差要求 0.32 V。环境 ${ta} °C，板上稳态热阻 82 °C/W，结温上限 110 °C。假设在计算范围内压差不随电流变化。`,
   ['最高输入时结温 / °C',ta+82*(2.2*.3+5.5*.002)],['仅按热预算的最大输出电流 / mA',lim],
   diagnosis(lim<300?1:0,'全范围内压差和热预算都满足','低端压差满足，高端散热不足','高端散热满足，低端压差不足'),
   ['低输入满载测稳压，高输入满载热平衡后用已标定热模型复核结温','只在最低输入测压差和温升','最高输入空载测静态电流和壳温'],
   '最小可用压差为 0.35 V。最大耗散按 2.2I + 5.5 × 0.002 计算。以允许温升除以热阻，减去静态损耗后再除以 2.2 V，可反求热限电流。')
 }],
 ['开关器件损耗预算',v=>{
  const f=150+50*v,r=65+2*v,p=12*3*60*f/2000,cond=(9+1.2**2/12)*r*.4
  return make(`开关管在 12 V 系统中以 ${f} kHz 运行。导通占比 40%，导通期间电流从 2.4 A 线性升至 3.6 A，热态电阻 ${r} mΩ。开通和关断各按 3 A、30 ns 的三角重叠功率估算。两项合计预算 600 mW。`,
   ['平均导通损耗 / mW',cond],['两项平均损耗之和 / mW',p+cond],
   diagnosis(p+cond>600?0:1,'超预算，可先评估降低开关频率','预算满足，仍需另核算驱动损耗','仅导通损耗已超预算'),
   ['固定电流波形与热态电阻，扫频比较功耗随频率的增量','仅用周期平均电流的平方估算导通损耗','只测栅极高电平持续时间，推算每次开关能量'],
   '导通期间均方电流为 3² + 1.2² / 12，乘热态电阻和占空比。两个三角功率脉冲每周期合计 0.5 × 12 × 3 × 60 ns，乘频率得到开关损耗。')
 }],
 ['去耦阵列降额',v=>{
  const t=10+3*v,d=.6*(45+1000*t/(47*.5))
  return make(`0.6 A 的电流缺口持续 ${t} µs，允许下跌 120 mV。共用走线为 35 mΩ，单颗 47 µF 电容在偏压和容差下只剩 50%，ESR 为 45 mΩ。相同电容并联均流，忽略寄生电感和补充电流。现有 5 颗。`,
   ['5 颗时总压降 / mV',21+d/5],['最少并联颗数',Math.ceil(d/99),true],
   diagnosis(d/5>99?0:1,'现有阵列不够，增加并联颗数可改善','现有阵列满足跌落预算','共用走线已耗尽全部预算'),
   ['在负载端同步观察电流和电压，区分初始阶跃与后续斜坡','只在电源入口观察最低电压','用无偏压的小信号电容量验证负载端全部压降'],
   '共用走线先消耗 21 mV，余下 99 mV。单颗承担全电流时的 ESR 压降和 ΔIt/C 之和除以并联数，得到电容阵列贡献。最少颗数向上取整。')
 }],

 ['串口帧末漂移',v=>{
  const period=8.4+.08*v,drift=.15+9.5*(8.68-period)
  return make(`8N1 串口，发送位宽 ${period.toFixed(2)} µs，接收位宽 8.68 µs。接收端检测起始沿固定晚 0.15 µs，此后每位在预计中心采样，无重同步。帧间无空隙，要求停止位两边各留 2 µs。`,
   ['停止位采样偏差 / µs（晚为正）',drift],['到最近边界的距离 / µs',period/2-Math.abs(drift)],
   diagnosis(period/2-Math.abs(drift)<2?0:1,'停止位虽采到，抗抖动余量不足','停止位余量达标','停止位采样已落到下一帧'),
   ['连续发 0x55，同时标记接收采样时刻，比较帧首与帧末的偏移','单独测量空闲高电平和逻辑阈值','比较插入长帧间隔前后的有效吞吐量'],
   '从起始沿到停止位中心跨 9.5 个位宽。偏差为检测延迟加 9.5 倍位宽差，最近边界距离为半个发送位宽减偏差绝对值。')
 }],
 ['传感器轮询超时',v=>{
  const n=4+2*v,t=9*(3+n)*2.5+36,k=Math.floor(800/t)
  return make(`400 kHz 的 I²C 总线上，单次读依次发写地址、1 字节寄存器号、重复起始、读地址，再读 ${n} 字节。每字节含 1 个应答或非应答时钟。每笔另计起停、等待和时钟延展共 36 µs。每毫秒最多占用 80%，需完成 3 笔独立读。`,
   ['单笔总时长 / µs',t],['每毫秒最多完整笔数',k,true],
   diagnosis(k<3?1:0,'现有预算可完成轮询','轮询超出可用时间','仅凭地址值才可判断时长'),
   ['统计多轮从起始到停止的时间、应答位和 SCL 低电平延展，计入规定间隔','只量连续数据段的 SCL 周期','仅统计从机返回的数据字节数和软件回调次数'],
   '每笔时钟数为 9 × (3 + N)，重复起始的开销已在额外时间中。每个时钟为 2.5 µs，单笔时长还要加 36 µs。800 µs 除以单笔时长后向下取整。')
 }],
 ['SPI 回读时序闭合',v=>{
  const d=9+2*v,t=d+2+3+4+1
  return make(`SPI 时钟为 20 MHz、占空比 50%。从机在下降沿更新 MISO，主机在下一上升沿采样。时钟去程 2 ns，从机最大输出延时 ${d} ns，数据回程 3 ns，主机建立时间 4 ns，另扣 1 ns 抖动。只检查建立约束。`,
   ['当前建立余量 / ns（有余为正）',25-t],['允许的最高频率 / MHz',500/t],
   diagnosis(t>25?1:t===25?2:0,'当前频率尚有正余量','需降频或缩短数据路径','刚好压线，无额外余量'),
   ['在主机引脚对齐采样沿和数据稳定时刻，覆盖最慢工况','在从机引脚只观察更新沿到数据有效的时间','只核对空闲时钟极性和片选宽度'],
   '延时链包括时钟去程、从机输出、数据回程、建立和抖动。可用时间只有半周期 25 ns，因此上限频率为 500 除以总延时纳秒数，单位 MHz。')
 }],
 ['并联上拉的可行区间',v=>{
  const c=190+20*v,supply=3.39+.015*v,low=(supply-.4)/3/.95,high=300/(.85*c*1.05),r=4.7*2.2/6.9
  return make(`总线最大电容 ${c} pF，电源最高 ${supply.toFixed(3)} V，低电平 0.4 V 时允许灌电流 3 mA。按 tr = 0.85RC，要求 tr ≤ 300 ns。板上 4.7 kΩ 和扩展板 2.2 kΩ 上拉并联，各自 ±5%。请反推并联等效电阻的标称窗口。`,
   ['标称下限 / kΩ',low],['标称上限 / kΩ',high],
   diagnosis(r>high?0:1,'现有上拉偏弱，最慢边沿不达标','现有上拉满足两项要求','现有上拉过强，灌电流超限'),
   ['在最大电容和高阻角量上升时间，在最高电压和低阻角量低电平','拔掉扩展板，只检查板上电阻在常温的阻值','用标称电压下的下降时间估算灌电流和上升时间'],
   '最低实际电阻由 (最高电源电压 − 0.4 V) / 3 mA 决定，再除以 0.95。最高实际电阻由上升时间决定，再除以 1.05，注意 kΩ × pF = ns。并联标称约 1.499 kΩ，两只电阻可能同向偏差。')
 }],

 ['采样电阻的四线取样',v=>{
  const r=.3+.2*v,p=3*(10+2*r)*80
  return make(`3 A 直流流经 10 mΩ 分流器，放大器两根取样线各向外多跨了一段 ${r.toFixed(1)} mΩ 的载流铜箔。增益 80，零失调，ADC 上限 2.8 V。软件仍按理想分流器反推电流。`,
   ['放大器理想输出 / V',p/1000],['未截幅时电流读数偏高 / %',20*r],
   diagnosis(p>2800?0:1,'铜箔引入正偏差且 ADC 饱和','铜箔引入正偏差但未饱和','高阻输入消除了铜箔带来的偏差'),
   ['同一电流下比较焊盘内侧与现有取样点间的差分压降','零电流时比较两种取样位置的输出','只提高 ADC 参考电压并观察是否仍有削顶'],
   '差分输入跨过的总电阻为 10 + 2r 毫欧，两端载流铜箔都贡献压降。理想放大输出为 I × R总 × 80，未截幅相对误差为 2r / 10。')
 }],
 ['共享回流的地弹',v=>{
  const n=3+v,d=n*2.4*18/1.6
  return make(`同一时刻 ${n} 路输出切换，每路回流在 1.6 ns 内线性增加 18 mA。共享回流电感 2.4 nH，忽略电阻和互感。安静输入原有 180 mV 噪声余量，地弹按最坏方向叠加，要求至少保留 40 mV。`,
   ['瞬态地弹 / mV',d],['满足余量的最大共享电感 / nH',140*1.6/(n*18)],
   diagnosis(d>140?0:1,'同步切换吃掉过多余量','仍保留足够的噪声余量','切换只影响动态功耗，余量不变'),
   ['差分测本地地与参考地，改变同时切换路数并对齐瞬态尖峰','保持同时切换路数与边沿不变，只降低重复频率','只读电源入口的平均电流和直流电压'],
   '共享路径的电流变化率为各路之和。用 L × di/dt 估算瞬态。留给地弹的预算为 180 − 40 = 140 mV，反除总变化率得到允许电感。')
 }],
 ['末端二次台阶',v=>{
  const rs=30+8*v,k=(rs-50)/(rs+50),a=330/(rs+50),b=a*(1+k)
  return make(`3.3 V 理想阶跃经总源阻 ${rs} Ω 驱动无损 50 Ω 线，末端开路，单程 1 ns，初始全线 0 V。忽略钳位。接收上限为 3.6 V，第一平台须达到 2.9 V。`,
   ['末端 1.5 ns 电压 / V',a],['末端 3.5 ns 电压 / V',b],
   diagnosis(a>3.6?0:a<2.9?1:2,'第一台阶过冲，需要增大源阻','第一台阶过低，需要减小源阻','第一台阶在窗口内'),
   ['保持负载不变，扫描源端串阻并在末端检查相隔两个单程的台阶','只测源端的最终直流电平','延长两次翻转间隔，仅测稳定后末端电压'],
   '入射幅度为 3.3 × 50 / (Rs + 50)，开路端加倍。反射波回到源端后再乘 (Rs − 50) / (Rs + 50)，3 ns 时末端出现第二次叠加。')
 }],
 ['探头改变了边沿',v=>{
  const c=7+2*v,r=90+4*v,a=2.2*r*c/1000,b=Math.hypot(1.5,a,.7)
  return make(`节点等效源阻 ${r} Ω，探头增加 ${c} pF。新增 RC 对 10%～90% 上升时间的贡献按 2.2RC 估算。未接探头时边沿为 1.5 ns，示波器贡献 0.7 ns。按三项平方和开方估算，允许读数增幅 ≤ 80%。`,
   ['预计读数 / ns',b],['满足增幅的最大探头电容 / pF',Math.sqrt(2.7**2-1.5**2-.7**2)*1000/(2.2*r)],
   diagnosis(b>2.7?0:1,'当前探头超过误差预算','当前探头满足误差预算','仅示波器带宽就已耗尽预算'),
   ['同一点用更低电容探头复测，匹配带宽、接地和采样设置','只将同一探头的示波器衰减标记改为十倍','在原带宽下增加采样平均次数以消除电容效应'],
   '探头贡献为 2.2 倍节点源阻乘输入电容。上升时间限值为 1.5 × 1.8 ns，从其平方中减掉原边沿与示波器贡献的平方，再开方反推探头电容。')
 }],

 ['累加器静默溢出',v=>{
  const n=48+12*v,p=4095*n,bits=Math.ceil(Math.log2(p+1))
  return make(`一帧含 ${n} 个 12 位无符号样本，全部可能为最大码。从 0 开始逐个相加，现有寄存器为 18 位无符号，每次只保留低 18 位，无饱和。输出再交给除法器。`,
   ['不丢位所需最小位宽',bits,true],['满码帧实际寄存器终值（十进制）',p%262144,true],
   diagnosis(bits>18?0:1,'累加阶段可能回绕，除法无法恢复','现有位宽足够容纳最大和','只要除法器扩位即可恢复丢失的进位'),
   ['以满码帧驱动，逐拍和更宽参考累加器对比并检查被截掉的进位','只测试均值为半量程的随机输入','只在除法器输出端检查结果是否超出 12 位'],
   '最大和为 4095 × N。无符号寄存器可表示 0 到 2^W − 1，所以对最大和加一后取以 2 为底的对数并向上取整。终值取最大和对 262144 的余数。')
 }],
 ['突发 FIFO 的峰值积压',v=>{
  const n=12+2*v,p=24+3*(n-3)
  return make(`FIFO 初始为空。写端以每微秒 8 字匀速写 ${n} µs，随后停写。读端前 3 µs 停顿，此后每微秒匀速读 5 字直至清空。按连续流量估算，不考虑整拍相位。FIFO 可用 72 字，要求额外保留 4 字。`,
   ['不限深度时的峰值积压 / 字',p,true],['不限深度时停写至清空 / µs',p/5],
   diagnosis(p>72?0:p>68?1:2,'可能溢出，须增加深度或反压','没有溢出，但保留量不足','积压和保留量均满足要求'),
   ['重放最坏停顿和最长突发，记录水位峰值并按序号核对丢字','只测长时间平均读写速率','将读端提前启动并读空后检查空标志'],
   '前 3 µs 净写入 24 字，之后每微秒增加 3 字，到停写时达到峰值。停写后只有读出，清空时间为峰值除以 5。扣除保留量，有效预算为 68 字。')
 }],
 ['修复保持违例后的代价',v=>{
  const skew=.12+.04*v,setup=4+skew-3.85-.2-.1,hold=.24-skew-.1-.05
  return make(`同域周期 4 ns，捕获时钟比发射时钟晚 ${skew.toFixed(2)} ns。发射沿到数据抵达的最大和最小延时为 3.85 和 0.24 ns。建立与保持要求各为 0.20、0.10 ns，对应不确定度各扣 0.10、0.05 ns。可在数据路径加固定延时，两角增量相同。`,
   ['原建立余量 / ns（有余为正）',setup],['原保持余量 / ns（有余为正）',hold],
   ['仅加固定延时无法同时满足两项','只加足以消除保持违例的延时即可','缩短时钟周期即可解决保持违例'],
   ['在最小和最大延时角重跑静态时序，核实同一时钟偏斜的影响','只看最长数据路径的建立报告','将仿真时钟降频后只确认功能输出'],
   '建立余量 = 周期 + 偏斜 − 最大延时 − 建立要求 − 不确定度。保持余量 = 最小延时 − 偏斜 − 保持要求 − 不确定度。固定延时只能在两者之间转移余量，这里总和为负。')
 }],
 ['跨域握手的吞吐极限',v=>{
  const t=12+4*v,d=3*t+2*10
  return make(`跨域单笔握手，源时钟周期 10 ns，目的周期 ${t} ns。按保守预算，从接受到允许下一笔共耗 3 个目的周期和 2 个源周期，不再另计相位。生产者持续每 80 ns 发一笔请求，当前无队列且不能反压。`,
   ['预算内最小安全发送间距 / ns',d],['按该间距的吞吐率 / 百万笔每秒',1000/d],
   diagnosis(d>80?0:1,'握手可能忙时再来事件，长期吞吐不足','按给定预算可接纳每一笔','只要增加同步级数就能提高吞吐'),
   ['扫两域相位与应答延迟，用递增序号核对请求和接收笔数','仅发单个宽脉冲并观察同步输出','仅验证时钟频率比和复位后空闲电平'],
   '单笔占用时间为 3T目的 + 2T源。吞吐率是占用时间的倒数。若持续输入超过服务能力，有限深度的队列也只能延缓溢出。')
 }]
]

const fmt=x=>Number(x.toPrecision(6))
const variants=[0,1,2,3,4,5]
const rows=['计算一','计算二','工程判断','验证方案']
const levelsPro=['进阶','综合','压轴']
const tier=i=>[0,1,2,1,1,1,2,2,0,1,2,1,1,0,1,2,0,1,2,1,0,1,2,2][i]
function makeAttempt(prev){
 const v=sample(variants.filter(n=>n!==prev?.v))
 return {v,order:[sample(variants),sample(variants)],nums:['',''],picks:[-1,-1],note:''}
}
function restore(a){
 if(!valid(a?.v,6))return null
 return {v:a.v,order:[0,1].map(j=>valid(a.order?.[j],6)?a.order[j]:0),
  nums:[0,1].map(j=>cut(a.nums?.[j]).slice(0,24)),
  picks:[0,1].map(j=>valid(a.picks?.[j],3)?a.picks[j]:-1),note:cut(a.note)}
}
function numeric(s){
 const text=s.trim().replace('−','-')
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)?Number(text):NaN
}
const ready=a=>a&&a.nums.every(x=>Number.isFinite(numeric(x)))&&a.picks.every(n=>valid(n,3))
function evaluate(q,a){
 return [...q.fields.map(([,expected,integer],j)=>{
  const x=numeric(a.nums[j])
  return integer?x===expected:Math.abs(x-expected)<=Math.abs(expected)*.005+1e-10
 }),...a.picks.map(n=>n===0)]
}
function review(i,a){
 const q=proCases[i][1](a.v),bits=evaluate(q,a)
 const labels=[...q.fields.map(f=>f[0]),...rows.slice(2)]
 const answers=[...a.nums,...a.picks.map((n,j)=>q.picks[j][n])]
 const keys=[...q.fields.map(f=>fmt(f[1])),...q.picks.map(p=>p[0])]
 const result=labels.map((l,j)=>`${bits[j]?'✓':'✗'} ${l}　${answers[j]}${bits[j]?'':'　→ '+keys[j]}`)
 return {q,bits,result,score:bits.filter(Boolean).length}
}
function proInterview(root,api){
 const data=api.load()||{},esc=api.esc
 const ids=Array.isArray(data.ids)?[...new Set(data.ids.filter(i=>valid(i,24)))]:[]
 const history=indices.map(i=>restore(data.history?.[i])).map(a=>ready(a)?a:null)
 const st={ids,history,round:ids.map((i,n)=>restore(data.round?.[n])||makeAttempt(history[i])),
  pos:valid(data.pos,ids.length)?data.pos:0,paused:!!data.paused,mock:!!data.mock,
  done:!!data.done,dir:valid(data.dir,7)?data.dir:0,level:valid(data.level,4)?data.level:0,weak:!!data.weak}
 if(st.done&&!st.round.every(ready))st.done=false
 // A direct case link never replaces an in-progress mock or practice session.
 const focus=api.task-1
 const single=focus>=0
 const {round,pos,mock,paused,done}=st
 const backup={ids,round,pos,mock,paused:single||paused,done}
 const solo=restore(data.solo?.attempt)
 const other=valid(data.solo?.id,24)&&solo&&!data.solo.done?{id:data.solo.id,attempt:solo}:undefined
 if(single){
  start([focus])
  if(other?.id===focus)st.round=[solo]
 }
 function persist(){
  if(single){
   api.save({...st,...backup,solo:st.done?undefined:{id:focus,attempt:st.round[0]}})
  }else api.save({...st,solo:other})
 }
 const weak=i=>st.history[i]&&review(i,st.history[i]).score<4
 const pool=()=>indices.filter(i=>(!st.dir||topic(i)===st.dir-1)&&(!st.level||tier(i)===st.level-1)&&(!st.weak||weak(i)))
 const selector=(k,labels)=>`<select class="ws-field" data-iv-filter="${k}" aria-label="${labels[0]}">${labels.map((label,n)=>`<option value="${n}" ${st[k]===n?'selected':''}>${label}</option>`).join('')}</select>`
 const caption=i=>`${groups[topic(i)]} · ${levelsPro[tier(i)]}`
 const meta=(i,a)=>`<span class="ws-tag">第 ${serial(i)} 题 · 工况 ${String.fromCharCode(65+a.v)}</span><span>${caption(i)}</span>`
 function home(){
  const waiting=indices.filter(weak),shown=pool(),seen=st.history.filter(Boolean).length
  const earned=api.marks()
  const last=i=>weak(i)?`<span class="iv-weak">重练 · ${review(i,st.history[i]).score}/4</span>`:earned.includes(String(i+1))?'<span class="iv-strong">✓ 已通过</span>':'<span>未挑战</span>'
  return `<div class="iv-lead">
   <div><h2>六个方向，六道工程追问</h2><p>每个方向随机抽一题，交卷后统一判分。两项计算、工程判断和验证方案全部正确才通过该题。重练时会更换工况。</p></div>
   ${button('mock','开始模拟面试')}</div>
   ${st.ids.length?`<div class="ws-row iv-resume">${button('resume',st.done?'查看上次报告':`继续${st.mock?'模拟面试':'上次练习'} · ${st.pos+1}/${st.ids.length}`,true)}<span class="ws-muted">新一轮会替换未提交的作答，保留已提交的记录。</span></div>`:''}
   <div class="ws-box"><div class="ws-row iv-top"><h3>案例库</h3><span class="ws-muted">已作答 ${seen} / 24　·　最近答错 ${waiting.length} 题</span></div>
   <div class="ws-row">${selector('dir',['全部方向',...groups])}${selector('level',['全部难度',...levelsPro])}
   <label class="iv-filter"><input type="checkbox" data-iv-filter="weak" ${st.weak?'checked':''}>只看待重练</label>
   ${shown.length?button('sample','随机抽一题',true)+button('all','按顺序练习 · '+shown.length+' 题'):''}
   ${waiting.length?button('retry','重练全部错题'):''}</div>
   <div class="iv-catalog">${shown.map(i=>`<button type="button" data-iv="pick:${i}"><span class="iv-no">${serial(i)}</span><span><b>${proCases[i][0]}</b><small>${caption(i)}</small></span>${last(i)}</button>`).join('')||'<p>没有符合条件的案例，试试其他筛选条件。</p>'}</div>
   <div class="ws-row">${button('reset','清除筛选')}${seen?button('export','导出全部复盘'):''}</div></div>`
 }
 function question(){
  const i=st.ids[st.pos],a=st.round[st.pos],q=proCases[i][1](a.v),last=st.pos===st.ids.length-1
  return `<div class="ws-row iv-top">${button('home','← 返回题库')}<b>${st.mock?'模拟面试':'选题练习'}　${st.pos+1} / ${st.ids.length}</b></div>
   <div class="iv-progress"><span style="width:${(st.pos+1)*100/st.ids.length}%"></span></div>
   <div class="ws-two">
    <section class="ws-box"><div class="ws-row">${meta(i,a)}</div>
     <h2 class="iv-question">${proCases[i][0]}</h2><p class="ivp-body">${esc(q.body)}</p>
     <h3>01　定量核算</h3>
     <p class="ws-muted">只填数值。标注整数的项须准确，其余允许相对误差 ±0.5%。判断时使用未舍入值。</p>
     ${q.fields.map(([label,,integer],j)=>`<label class="ivp-num">${label}${integer?'（整数）':''}<input class="ws-field" maxlength="24" autocomplete="off" data-iv-num="${j}" value="${esc(a.nums[j])}"></label>`).join('')}
     <details${a.note?' open':''}><summary>记录推导过程（选填，不计分）</summary>
      <textarea id="iv-draft" class="ws-field" maxlength="560" rows="3" placeholder="记录公式、单位和边界条件。">${esc(a.note)}</textarea>
      <p class="ws-muted">随进度保存，请勿填写保密项目细节。</p></details>
    </section>
    <section class="ws-box">
     ${q.picks.map((options,j)=>`<fieldset class="ivp-set"><legend>${j?'03　选择最直接的验证方案':'02　给出工程判断'}</legend>${orders[a.order[j]].map((n,k)=>`<label><input type="radio" name="ivp-${j}" data-iv-pick="${j}" value="${k}" ${a.picks[j]===n?'checked':''}><span>${esc(options[n])}</span></label>`).join('')}</fieldset>`).join('')}
     <p id="ivp-alert" role="alert"></p>
     <div class="ws-row">${st.pos?button('prev','上一题'):''}${button('answer',last?'提交并查看复盘':'保存，下一题',true)}
     ${!last?'<span class="ws-muted">整轮交卷后统一评分</span>':''}</div>
    </section>
   </div>`
 }
 function report(){
  const reviews=st.ids.map((i,n)=>review(i,st.round[n])),total=reviews.reduce((s,r)=>s+r.score,0)
  const todo=reviews.filter(r=>r.score<4).length
  return `<div class="iv-lead"><div><h2>${st.mock?'模拟面试':'本轮练习'} · 得分 ${total} / ${reviews.length*4}</h2><p>通过 ${reviews.length-todo} 题，待重练 ${todo} 题。展开复盘可核对推导过程。</p></div>${button('report','导出本轮复盘')}</div>
   <div class="ws-row iv-top">${button('home','返回题库')}${todo?button('miss','换工况重练错题',true):button('again','换工况再练一次',true)}</div>
   <div class="iv-results${reviews.length===1?' ivp-single':''}">${st.ids.map((i,n)=>{
    const {q,bits,result,score}=reviews[n],a=st.round[n]
    return `<section class="ws-box"><div class="ws-row">${meta(i,a)}</div><h3>${proCases[i][0]} · ${score}/4</h3>
     <div class="${score===4?'ws-ok':'ws-warn'}">${score===4?'四项均通过':'需复核'+rows.filter((_,j)=>!bits[j]).join('、')}</div>
     <details ${reviews.length===1?'open':''}><summary>查看作答与推导</summary><p>${esc(q.body)}</p>
     ${a.note?`<p class="iv-answer">${esc(a.note)}</p>`:''}
     ${result.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="iv-answer">${esc(q.why)}</p></details>
     ${link(i,window.HWStudio.tasks.find(t=>t.key==='interview'&&t.id===i+1).lesson)}</section>`
   }).join('')}</div>`
 }
 function download(list,current=false){
  const sheet=list.map((i,n)=>{
   const a=current?st.round[n]:st.history[i],{q,score,result}=review(i,a)
   return [`${serial(i)}  ${caption(i)} · ${proCases[i][0]} · ${score}/4`,q.body,a.note,...result,q.why].join('\n')
  }).join('\n\n')
  api.download('硬件面试挑战复盘.txt','硬件研习社 · 工程挑战\n\n'+sheet,'text/plain')
 }
 function draw(scroll=false){
  root.innerHTML=`<div class="iv-room">${!st.ids.length||st.paused?home():st.done?report():question()}</div>`
  if(scroll)root.scrollIntoView({block:'start'})
 }
 function start(list,mock=false){
  if(!list.length)return
  Object.assign(st,{ids:list,round:list.map(i=>makeAttempt(st.history[i])),mock,pos:0,done:false,paused:false})
 }
 function next(){
  const missing=st.round.findIndex((a,n)=>n<=st.pos&&!ready(a))
  if(missing>=0){
   if(st.pos!==missing){st.pos=missing;draw(true)}
   const a=st.round[st.pos],num=a.nums.findIndex(x=>!Number.isFinite(numeric(x)))
   root.querySelector('#ivp-alert').textContent=num>=0?'请填写两项有限数值，无需附单位。':'请完成工程判断和验证方案两项选择。'
   root.querySelector(num>=0?`[data-iv-num="${num}"]`:`[data-iv-pick="${a.picks.indexOf(-1)}"]`)?.focus()
   return false
  }
  if(st.pos+1<st.ids.length)st.pos++
  else{
   st.done=true
   st.ids.forEach((i,n)=>{
    st.history[i]=st.round[n]
    api.attempt(i+1,review(i,st.round[n]).score===4)
   })
  }
  return true
 }
 root.onclick=e=>{
  const hit=e.target.closest('[data-iv]')
  if(!hit)return
  const [act,arg]=hit.dataset.iv.split(':')
  if(single&&act==='home'){persist();location.hash='#studio/interview';return}
  if(act==='pick')start([+arg])
  else if(act==='mock')start(groups.map((_,n)=>sample(indices.filter(i=>topic(i)===n))),true)
  else if(act==='sample')start([sample(pool())])
  else if(act==='all')start(pool())
  else if(act==='retry')start(indices.filter(weak))
  else if(act==='again')start(st.ids,st.mock)
  else if(act==='miss')start(st.ids.filter((i,n)=>review(i,st.round[n]).score<4))
  else if(act==='home')st.paused=true
  else if(act==='resume')st.paused=false
  else if(act==='export')return download(indices.filter(i=>st.history[i]))
  else if(act==='report')return download(st.ids,true)
  else if(act==='reset')Object.assign(st,{dir:0,level:0,weak:false})
  else if(act==='prev')st.pos=Math.max(0,st.pos-1)
  else if(act==='answer'&&!next())return
  persist();draw(true)
 }
 root.oninput=e=>{
  const el=e.target,a=st.round[st.pos],j=el.dataset.ivNum,k=el.dataset.ivPick
  if(el.id==='iv-draft')a.note=cut(el.value)
  else if(j!=null)a.nums[j]=el.value.slice(0,24)
  else if(k!=null)a.picks[k]=orders[a.order[k]][+el.value]
  else return
  root.querySelector('#ivp-alert').textContent=''
  persist()
 }
 root.onchange=e=>{
  const el=e.target,key=el.dataset.ivFilter
  if(!key)return
  st[key]=key==='weak'?el.checked:+el.value
  persist();draw();root.querySelector(`[data-iv-filter="${key}"]`)?.focus({preventScroll:true})
 }
 draw()
}


})()
