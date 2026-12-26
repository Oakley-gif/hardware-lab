(() => {
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const wire=(d,c='#425d84',width=3)=>`<path d="${d}" stroke="${c}" stroke-width="${width}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
const label=(x,y,str,c='#142b4b',s=16)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="600" text-anchor="middle" fill="${c}">${str}</text>`
const node=(x,y,c='#2462ed',r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const cell=(v)=>wire('M95 43V92 M95 114V173M75 92H115M84 114H106')+label(67,91,'+','#dc4a26',20)+label(67,118,'−')+label(48,64,v+' V')
const res=(x,y,r)=>wire(`M${x-44} ${y}h8l6 -10 12 20 12 -20 12 20 12 -20 12 20 6 -10h8`,'#2057c7')+label(x,y-19,r)
const lamp=(on,reverse,i)=>`<g transform="translate(403 109) rotate(${reverse?180:0})">${node(0,0,on?'#ff634b':'#b7c9e0',26)}<circle r="37" fill="#ff5843" opacity="${Math.min(i/40,.34)}"/><path d="M-14 -12H14L0 11Z M-14 12H14" fill="#fff" stroke="#fff" stroke-width="3"/>${wire('M30 -15l12 -12m-7 0h7v7M36 -2l12 -12m-7 0h7v7',on?'#f56336':'#9babbc',2)}</g>`+label(465,147,'LED')
const intro=[
 {title:'点亮 LED',task:'闭合开关，给红色 LED 选一个电阻，让电流保持在 8～10 mA。',hint:'灯正向压降按 2 V 计算，电阻两端剩下 3 V。先选 330 Ω，再闭合开关。',controls:[['开关',['断开','闭合'],0],['灯的方向',['正向','反向'],0],['限流电阻','Ω',100,1000,10,470]],
 run:([on,rev,r],{svg})=>{
 const i=on&&!rev?3000/r:0,ok=i>=8&&i<=10,high=i>10
 return {figure:svg(cell(5)+wire('M95 43H149M201 43H234M322 43H403V85 M403 133V173H95')+res(278,43,r+' Ω')+wire(on?'M149 43h52':'M149 43l46 -22','#2462ed',4)+node(149,43)+node(201,43)+label(175,73,on?'闭合':'断开')+lamp(i>0,rev,i)+label(247,130,i.toFixed(1)+' mA',high?'#cd4326':'#235ae1',23)+(i?`<path d="M95 87V43H403V173H95V118" stroke="#169fc9" stroke-width="3" stroke-dasharray="3 14" fill="none"><animate attributeName="stroke-dashoffset" from="17" to="0" dur="${Math.max(.26,4/i)}s" repeatCount="indefinite"/></path>`:'')),metrics:[['电流',i.toFixed(2)+' mA'],['电阻压降',i?'3 V':'0 V'],['灯的状态',!i?'熄灭':high?'过流':'点亮']],ok,note:!on?'开关处断开，电流没有回路。试着闭合开关。':rev?'反向的 LED 在此模型中截止。试着换回正向。':high?'超过这颗灯的 10 mA 设计上限，请增大电阻。':ok?'灯亮了！电阻限制了电流。现在也可以反接灯，观察电流怎么变。':'电流偏小。减小电阻，看看灯的电流能否超过 8 mA。',formula:'正向导通时 I ≈ (5 V − 2 V) ÷ R'}
 }},
 {title:'电阻会过热吗',task:'在 12 V 电源上选择阻值，让电流不低于 18 mA，电阻功耗不超过 0.25 W。',hint:'P = U²/R，因此 R 至少 576 Ω。再用 I = U/R 检查电流。',controls:[['电源','V',3,15,1,9],['电阻','Ω',100,1200,10,330]],
 run:([u,r],{svg})=>{
 const i=u*1000/r,p=u*u/r,ok=u===12&&p<=.25&&i>=18
 return {figure:svg(cell(u)+wire('M95 43H216M304 43H420V173H95')+res(260,43,r+' Ω')+label(260,102,'额定功率占用 '+Math.round(400*p)+'%',p>.25?'#c94e21':'#1257de',20)+wire('M144 132h232','#dae6fb',13)+wire('M144 132h'+Math.min(232,p*928),p>.25?'#ed6722':'#2462ed',13)),metrics:[['电流',i.toFixed(1)+' mA'],['耗散功率',p.toFixed(3)+' W']],ok,note:u!==12?'请先把工作电压调到 12 V。':p>.25?'超过额定值。电压一定时，提高阻值会降低功耗。':ok?'两条条件都满足。实物设计还需要按温度和散热条件留余量。':'功率足够低，电流却不够了。试着稍稍减小阻值。',formula:'I = U / R　　P = U² / R'}
 }},
 {title:'分压器带载',task:'把 5 V 分到 2.5 V。保持上、下臂各 10 kΩ，调节负载，让输出达到 2.4 V 以上。',hint:'增大负载电阻可以减小它分走的电流。注意下臂与负载是并联的。',controls:[['下臂 R₂','kΩ',1,20,1,10],['负载 Rʟ','kΩ',5,200,5,10]],
 run:([r,l],{svg})=>{
 const a=r*l/(r+l),v=5*a/(10+a),ok=r===10&&v>2.4
 return {figure:svg(wire('M135 18V34l-9 6 18 10-18 10 18 10-9 6V126l-9 6 18 10-18 10 18 10-9 6V189H376V168l-9 -6 18 -10-18 -10 18 -10-9 -6V101H135M120 18h30M120 189h30')+label(90,25,'5 V')+label(83,60,'10 kΩ')+label(76,150,r+' kΩ')+label(437,150,l+' kΩ')+node(135,101)+node(376,101)+label(255,85,'Vout = '+v.toFixed(2)+' V','#275ce6',19)+label(89,195,'0 V')+label(435,120,'负载')),metrics:[['并联等效',a.toFixed(2)+' kΩ'],['输出电压',v.toFixed(3)+' V']],ok,note:r!==10?'为了和空载对比，先把下臂调回 10 kΩ。':ok?'负载电阻足够大，分压更接近空载的 2.5 V。':'负载把下臂的等效阻值拉低了。增大负载电阻再测。',formula:'Vout = 5 V × (R₂ ∥ Rʟ) / [10 kΩ + (R₂ ∥ Rʟ)]'}
 }},
 {title:'电容的充电和放电',task:'调节电阻和电容，使时间常数为 10 ms。移动橙色游标，找到充电至约 3.16 V 或放电至约 1.84 V 的时刻。切换两种接法，对比同一时刻的读数。',hint:'kΩ 乘 μF 得到 ms。经过一个时间常数，从 0 V 向 5 V 充电达到终值的 63.2%，从 5 V 通过电阻放电至地则剩下约 36.8%。',controls:[['电阻','kΩ',1,10,1,2],['电容','μF',1,10,1,2],['观察时刻','ms',0,50,1,5],['接法',['充电','放电'],0]],
 run:([r,c,t,discharge=0],{plot})=>{
 const tau=r*c,f=x=>5*(discharge?Math.exp(-x/tau):1-Math.exp(-x/tau)),ok=tau===10&&t===10
 const state=discharge?'从 5 V 通过电阻向地放电':'从 0 V 通过电阻向 5 V 充电'
 const note=tau!==10?'先改变 R 或 C，让两者的乘积为 10。':ok?'正好经过一个时间常数。保持游标不动，切换接法，看看 3.16 V 和 1.84 V 相加是多少。':t<10?'还没到目标时刻。把观察时刻往后移。':'已经越过目标时刻。向左移一点。'
 return {figure:plot(series(51,f),{x:'时间 / ms',y:'电容电压 / V',max:5,mark:t/50}),metrics:[['τ',tau+' ms'],['电容电压',f(t).toFixed(2)+' V'],[discharge?'剩余比例':'充电比例',(f(t)*20).toFixed(1)+'%']],ok,note:state+'。'+note,formula:discharge?'Vc(t) = 5 × e^(−t/RC) V':'Vc(t) = 5 × (1 − e^(−t/RC)) V'}
 }},
 {title:'万用表排查断路',task:'5 V 灯板不亮。用直流电压挡、黑笔接地，找到断开的开关两端中电势较低的一侧。',hint:'开关后端有 10 kΩ 下拉，断开时会被拉到 0 V。只用电压挡并联测量。',controls:[['万用表挡位',['关闭','直流电压'],0],['红表笔',['A 点','B 点','C 点'],0],['黑表笔',['GND','A 点'],0]],
 run:([on,k,ref],{svg})=>{
 const v=[5,0,0][k]-5*ref,ok=!!on&&k===1&&!ref
 return {figure:svg(wire('M65 148V61H166l52 -24 M230 61H365V94l-8 6 16 10-16 10 16 10-8 6V173H65 M230 61V100')+label(67,49,'5 V')+label(424,121,'10 kΩ')+label(91,197,'GND')+label(197,20,'断开')+node(166,61)+node(230,61)+wire('M65 148V152 M45 152H85 M55 163H75 M65 163V173')+label(142,48,'A')+label(250,48,'B')+label(246,106,'C')+wire('M194 135L'+[142,247,230][k]+' '+[61,61,100][k],'#e75749')+wire('M160 135L'+(ref?'142 61':'109 173'),'#162642')+label(185,157,on?v+'.00 V':'OFF','#2462ed',20)),metrics:[['电压读数',on?v+'.00 V':'关闭'],['红笔位置',['A','B','C'][k]]],ok,note:!on?'表还没有开启。选择直流电压挡。':ref?'先让黑表笔回到 GND，建立同一参考。':ok?'A 点为 5 V，B 点被下拉到 0 V，开关两端有完整的 5 V 压差。':k===2?'C 和 B 在同一条导线上。现在直接测开关的后端 B。':'测到了开关前的电源电压。再量开关另一端。'}
 }}
]

const senior=[
 {title:'抓出漏测的组合',task:'检查二选一电路 Y = S ? B : A。覆盖所有 8 种输入组合，找出错误实现并换回正确版本。',hint:'错误版本把 S = 1 的输出固定成 A。把向量数调到 8，再比较两个实现。',controls:[['测试向量数','组',1,8,1,2],['待测逻辑',['始终输出 A','按 S 选择'],0]],
 run:([n,m],{wave})=>{
 const seq=series(n,i=>i),bits=b=>seq.map(i=>(i>>b)&1),A=bits(1),B=bits(0),S=bits(2),Y=S.map((s,i)=>s?B[i]:A[i]),out=m?Y:A,bad=out.filter((y,i)=>y!==Y[i]).length
 return {figure:wave([['S',S],['A',A],['B',B],['EXPECT',Y],['DUT',out]]),metrics:[['覆盖率',n+'/8'],['不一致',bad+' 组']],ok:!!m&&n===8,note:bad?'现在有反例。S 为 1 且 A 与 B 不同时，DUT 没选到 B。':n<8?'目前都通过了，但有些输入没测。增加测试向量数。':'8 组输入全部通过。这里每一列代表一个测试向量。'}
 }},
 {title:'状态机识别序列',task:'检测输入 10101 中所有的 101，包括重叠出现的序列。选择命中后的状态，再推进到第 5 拍。',hint:'最后的 1 可以同时成为下一次匹配的开头。',controls:[['检测到 101 后',['回到初态','保留末位 1'],0],['推进时钟','拍',1,5,1,1]],
 run:([over,n],{wave})=>{
 let state='',hits=[],bits=[1,0,1,0,1]
 for(let bit of bits.slice(0,n)){
 let s=state+bit,hit=s==='101'
 hits.push(+hit);state=hit&&!over?'':s.endsWith('10')?'10':bit?'1':''
 }
 const sum=hits.reduce((a,b)=>a+b,0)
 return {figure:wave([['IN',bits.slice(0,n)],['HIT',hits]],{mark:n-1}),metrics:[['匹配前缀',state||'空'],['命中次数',sum+' 次']],ok:sum===2,note:n<5?'一步一步推进。每拍更新一次匹配前缀，HIT 显示本拍是否命中。':sum===2?'第 3 拍和第 5 拍都命中，第 3 拍的 1 位于序列的交界处。':'只命中一次。第一次命中后，最后读到的 1 也能作为新起点。'}
 }},
 {title:'修复负时序裕量',task:'在 200 MHz 下满足建立时间，仍要留下至少 0.5 ns 裕量。寄存器延迟、建立时间和不确定度合计 1 ns，忽略偏斜。',hint:'周期应为 5 ns。逻辑路径 6 ns，加一级流水线后，理想均分为两段。',controls:[['时钟频率','MHz',100,300,10,200],['额外流水级',['0 级','1 级','2 级'],0]],
 run:([f,p],{plot})=>{
 const delay=6/(p+1),slack=1000/f-1-delay,ok=f===200&&slack>=.5
 return {figure:plot(series(21,i=>1000/(100+i*10)-1-delay),{x0:100,x1:300,x:'频率 / MHz',y:'建立裕量 / ns',mark:(f-100)/200,min:-4,max:8}),metrics:[['周期',(1000/f).toFixed(2)+' ns'],['最长逻辑',delay.toFixed(2)+' ns'],['裕量',slack.toFixed(2)+' ns']],ok,note:f!==200?'降低频率也能改善裕量，但题设要求 200 MHz。':ok?'缩短了单级路径，代价是增加延迟。真实设计还要检查每条路径的保持时间。':'组合路径太长。插入寄存器，观察曲线上工作点的变化。',formula:'建立裕量 ≈ 周期 − 1 ns − 6 ns / (额外流水级 + 1)'}
 }},
 {title:'快脉冲能被采到吗',task:'目标时钟每 5 ns 采样一次。拖动相位观察漏采，再将脉冲展宽，让每个可选相位都能采到高电平，并至少留出 1 ns 余量。',hint:'把源脉冲展宽至超过 5 ns，给相邻采样沿留出时间。模型只检查离散相位。',controls:[['高电平宽度','ns',1,9,1,2],['相位偏移','ns',0,4,1,2]],
 run:([w,p],{wave})=>{
 const a=series(16,i=>+(i>=p+1&&i<=p+w)),b=series(16,i=>+(i%5<2)),seen=a.some((v,i)=>v&&i%5===0)
 return {figure:wave([['SRC',a],['CLK',b],['Q1',a.map((_,i)=>a[Math.floor(i/5)*5])],['Q2',a.map((_,i)=>i<5?0:a[Math.floor(i/5)*5-5])]]),metrics:[['本相位',seen?'可采到':'漏采'],['高电平覆盖',Math.min(w,5)+'/5 个相位']],ok:w>5,note:w>5?'五种相位均命中且宽度大于一个周期。真实异步事件还需要同步与裕量，不能丢失的事件应使用握手。':w===5?'按离散采样已能覆盖，但边界恰好撞上采样沿。多留 1 ns 余量再试。':seen?'这个相位恰好命中。换一个相位看一看。':'两个采样沿之间的短脉冲会被漏掉。尝试展宽。',formula:'每格 1 ns，Q1 和 Q2 在 CLK 上升沿采样。忽略建立、保持和亚稳态。'}
 }},
 {title:'发送第一个 UART 字节',task:'使用 50 MHz 时钟向 115200 波特的接收端发送 ASCII 字符 A（0x41）。选用误差最小的分频、低位先发和 1 位停止位。',hint:'50 000 000 ÷ 115200 ≈ 434.03。8N1 帧的两端分别是低电平起始位和高电平停止位。',controls:[['数据字节',['0x41','0x55','0xA5'],1],['发送顺序',['高位先发','低位先发'],0],['每位时钟数','拍',425,445,1,440]],
 run:([k,lsb,n],{wave})=>{
 const byte=[65,85,165][k],stream=series(8,i=>byte>>(lsb?i:7-i)&1),real=5e7/n,ok=!k&&!!lsb&&n===434,rx=stream.reduce((a,b,i)=>a+(b<<i),0)
 return {figure:wave([['TX',[1,0,...stream,1,1]],['DATA',[0,0,...Array(8).fill(1),0,0]]]),metrics:[['波特率',real.toFixed(0)+' Bd'],['误差',((real/115200-1)*100).toFixed(3)+'%'],['按低位解码','0x'+rx.toString(16).padStart(2,'0').toUpperCase()]],ok,note:k?'帧里的数据字节还不是字符 A。':!lsb?'接收端按低位在前解释，如果顺序不对就会收到别的字符。':n!==434?'调整每位占用的时钟数，让波特率误差的绝对值尽可能小。':'帧已对齐！DATA 标出了中间 8 位。上方 TX 含空闲、起始、数据、停止和空闲。',formula:'波特率 = 50 MHz / 每位时钟数　　8N1 帧时长 = 10 / 波特率'}
 }}
]
window.labs=[...intro,...(window.labSet2||Array(10)),...(window.labSet3||Array(10)),...senior]
})()
