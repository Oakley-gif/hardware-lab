// Practice IDs follow the initial 45 exercises and the 10 circuit exercises.
window.deviceDrills=[
 [39,(a,b)=>[`三极管作开关，目标集电极电流 ${a*10} mA，设计取强迫电流放大倍数 ${b*5}。基极电流要多大？`,'mA',a*2/b,'强迫放大倍数是设计时选取的集电极电流与基极电流之比。',`IB = IC ÷ 倍数 = ${a*10} ÷ ${b*5}`]],
 [49,(a,b)=>[`一个逻辑电路有 ${a+b} 个二值输入。其中一个固定为 0，其余可以任意变化。只需检查多少组输入？`,'组',2**(a+b-1),'每个自由输入让可能组合数翻倍。',`2^(${a+b} − 1)`]],
 [50,(a,b)=>[`两个无符号数 ${a} 和 ${b} 相加，要求结果不丢失最高进位。两数之和最少用几位二进制数表示？`,'位',Math.floor(Math.log2(a+b))+1,'n 位无符号数最大为 2ⁿ − 1。',`${a} + ${b} = ${a+b}，即二进制 ${(a+b).toString(2)}，位数`]],
 [74,(a,b)=>[`栅极对地为 ${a+b} V，源极对地为 ${b} V。求 NMOS 管的 VGS。`,'V',a,'电压表的黑表笔接源极。',`VGS = ${a+b} − ${b}`]],
 [75,(a,b)=>[`PMOS 管源极为 ${a+b} V，栅极为 ${a} V。求带符号的栅源电压。`,'V',-b,'用栅极电位减去源极电位。',`VGS = ${a} − ${a+b}`]],
 [77,(a,b)=>[`若驱动器用恒定 ${b*100} mA 为栅极送入 ${a*10} nC 电荷，需要多长时间？`,'ns',a*100/b,'时间为电荷除以电流。用 nC 除以 A，得到 ns。',`t = ${a*10} ÷ ${b/10}`]],
 [79,(a,b)=>[`一只 MOS 管长期耗散 ${a} W，在给定板上结到环境热阻为 ${b*4} ℃/W。环境温度 25 ℃，估计稳态结温。`,'℃',25+a*b*4,'结温约等于环境温度加上功耗乘热阻。',`Tj ≈ 25 + ${a} × ${b*4}`]],
 [82,(a,b)=>[`D 触发器每个上升沿采样一次，没有复位或禁止。时钟为 ${a} MHz，连续 ${b} μs 的整数个周期中采样几次？`,'次',a*b,'每微秒的周期数等于以 MHz 为单位的频率值，每周期只有一个上升沿。',`${a} × ${b}`]],
 [84,(a,b)=>[`T 一直为 1，时钟频率为 ${2*(a+b)} MHz。稳定翻转后 Q 的频率是多少？`,'MHz',a+b,'两次翻转才完成一个周期。',`fQ = ${2*(a+b)} ÷ 2`]],
 [88,(a,b)=>[`一个 ${a+b} 位移位寄存器，每拍移入一位。输入第一位在第 1 拍进入首级，第几拍后到达末级？`,'拍',a+b,'先在首级占一拍，再向后移动剩下的级数。',`1 + ${a+b-1}`]]
]
;(()=>{
'use strict'
const id=s=>document.getElementById(s)
const choose=(name,options,pick)=>'<div class="devSwitch">'+options.map((t,j)=>`<button data-${name}="${j}" aria-pressed="${pick===j}">${t}</button>`).join('')+'</div>'
const table=(head,rows,index)=>`<table><thead><tr>${head.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr class="${index===i?'current':''}">${r.map(t=>'<td>'+t+'</td>').join('')}</tr>`).join('')}</tbody></table>`
function transistor(){
 let high=0,gate=0
 const vg=[0,3.3,5],done=new Set()
 function draw(){
 const g=vg[gate],s=high*5,v=+(g-s).toFixed(1),color='#245bc6',green='#008065',ink='#19355d'
 const on=Math.abs(v)>=3,off=v===0,c=on?green:off?ink:'#af5d00'
 const state=on?'可靠导通':off?'关断':'导通程度未知'
 const y=high?74:160,light=high?159:72
 const label=(x,y,t,c=ink,z=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="600" fill="${c}">${t}</text>`
 const path=(d,k=ink,b=3,dash='')=>`<path fill="none" stroke="${k}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" d="${d}"/>`
 const bulb=`<circle cx="238" cy="${light}" r="24" fill="${on?'#ffda63':off?'white':'#fff2de'}" stroke="${c}" stroke-width="3"/>`+path(`M222 ${light-16}l32 32m0 -32l-32 32`,c,2)+label(298,light+6,on?'灯亮':off?'灯灭':'待查',c)
 const route=path(`M238 27V${y-25}M238 ${y+25}V211`,c)+path('M213 27h50M218 211h40m-33 7h26m-20 7h14',ink,2.8)
 const lines=path(`M100 ${y}H${high?173:183} M183 ${y-22}v44`,color)
 + (high?`<circle cx="178" cy="${y}" r="5" fill="white" stroke="${color}" stroke-width="2"/>`:'')
 +path(`M238 ${y-25}H200v8M238 ${y+25}H200v-8`,ink)
 +path(`M200 ${y-17}v34`,c,5,on?'':off?'1 32':'3 6')
 const side=label(56,y+6,'G  '+g+' V',color)+label(270,y-20,high?'S':'D')+label(270,y+31,high?'D':'S')+label(145,y-35,high?'PMOS':'NMOS',color)
 const info=label(397,83,'源极 VS = '+s+' V')+label(397,120,'VGS = '+v+' V',color,20)+label(397,147,state,c,16)
 if(!high&&on)done.add(1)
 if(high&&off)done.add(2)
 if(high&&gate===1)done.add(3)
 const tip=off?'栅极和源极等电位，增强型 MOS 管关断。':on?(high?'源极接 5 V。栅极拉低，负的栅源电压使 PMOS 导通。':'源极接地。栅极拉高，正的栅源电压使 NMOS 导通。'):'栅极虽然已经到 3.3 V，却还比源极低 1.7 V。此时不能保证关断，也无法从给定数据判断灯的亮度。把栅极调到 5 V 试试。'
 id('devBody').innerHTML=`<section class="panel devBench"><div class="devTop"><h2>给灯泡接一个开关</h2>${choose('circuit',['低侧 NMOS','高侧 PMOS'],high)}</div>
 <div class="devGraph"><svg viewBox="0 0 500 237" role="img" aria-label="${state}，栅源电压 ${v} 伏">${route+lines+side+bulb+info+label(238,19,'+5 V')}</svg></div>
 <div class="devTop"><b>栅极对地电压</b>${choose('gate',vg.map(x=>x+' V'),gate)}</div>
 <div class="devRead" role="status"><b>VGS = VG − VS = ${g} − ${s} = ${v} V</b><p>${tip}</p></div>
 <p class="devFine">本例假设两只增强型样管在正确极性下，|VGS| 达到 3 V 即有足够低的导通电阻，零栅源电压时关断。其余区域需要查曲线。图中省略体二极管和驱动电路，栅极由独立电源控制。</p></section>
 <section class="panel devGuide"><h2>先预测，再动手</h2>
 <ol>${['选低侧，把栅极调高让灯亮。','换到高侧，找到能确定让灯灭的电压。','高侧栅极改为 3.3 V，还能保证关断吗？'].map((v,j)=>`<li class="${done.has(j+1)?'did':''}">${v}${done.has(j+1)?' ✓':''}</li>`).join('')}</ol>
 ${table(['VG','低侧 VGS','高侧 VGS'],vg.map(u=>[u+' V',u+' V',+(u-5).toFixed(1)+' V']),gate)}
 <h3>为什么看源极？</h3><p>栅极 G 控制漏极 D 和源极 S 之间的通路。低侧开关在灯和地之间，高侧开关在电源和灯之间。源极的电位会跟着接法改变。</p>
 <p>实际选型要看对应栅压下有保证的导通电阻。阈值电压只描述刚开始通过小电流的条件。</p></section>`
 }
 id('devBody').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-gate'))gate=+b.dataset.gate
 else high=+b.dataset.circuit
 draw();restoreFocus(b)
 }
 draw()
}
function restoreFocus(btn){
 const k=Object.keys(btn.dataset)[0]
 id('devBody').querySelector('[data-'+k+'="'+btn.dataset[k]+'"]')?.focus({preventScroll:true})
}
function clock(wave){
 const types=['D','RS','JK','T'],inputs=[['D'],['S','R'],['J','K'],['T']]
 const rules=[
 [['0','0','写入 0'],['1','1','写入 1']],
 [['00','Q','保持'],['01','0','复位'],['10','1','置位'],['11','—','禁用']],
 [['00','Q','保持'],['01','0','复位'],['10','1','置位'],['11','¬Q','翻转']],
 [['0','Q','保持'],['1','¬Q','翻转']]
 ]
 const tasks=['把 D 改为 1，先观察 Q，再给一拍。改回 0 后，试试先不给时钟。','先置位，再把两个输入都撤销。给一拍，检查记忆是否保留。','将 J、K 都置为 1，连续走四拍。对照 RS 的最后一行。','保持 T 为 1，连续走四拍。数一数 Q 完成了几个周期。']
 let type=0,rising=true,q=0,line=[0,0],history=[],message='',ticks=0
 const reset=()=>{q=0;line=[0,0];history=[];ticks=0;message='已从 Q = 0 开始。请先改变输入，再给一个时钟脉冲。'}
 function draw(){
 const pins=inputs[type],values=line.slice(0,pins.length),i=parseInt(values.join(''),2)
 const [_,result,verb]=rules[type][i],bad=result==='—',after=result==='Q'?q:result==='¬Q'?1-q:result
 const data=history
 // Display an input setup interval on both sides of the active edge.
 const names=['CLK',...pins,'Q'],series=names.map(name=>[name,[]])
 function sample(clk,v,state){
 ;[clk,...v,state].forEach((x,j)=>series[j][1].push(x))
 }
 const idle=rising?0:1
 for(const {a,b,v} of data){
 sample(idle,v,a);sample(1-idle,v,b);sample(1-idle,v,b);sample(idle,v,b)
 }
 sample(idle,values,q);sample(idle,values,q)
 const predicted=bad?'这组输入同时要求置位与复位。请先撤掉一个请求。':`下一个${rising?'上升':'下降'}沿会${verb}，Q 将变为 ${after}。`
 id('devBody').innerHTML=`
 <section class="panel devBench"><div class="devTop"><h2>手动时钟</h2>${choose('kind',types,type)}</div>
 <div class="devGraph">${wave(series,{mark:series[0][1].length-1})}</div>
 <div class="devTop devBits"><div>${pins.map((t,j)=>`<button class="devBit" data-bit="${j}" aria-pressed="${!!values[j]}">${t} = ${values[j]}</button>`).join('')}</div><b id="devQ">Q = ${q}</b></div>
 <div class="devTop devActions"><button class="btn" data-tick="1" ${bad?'disabled':''}>走一拍 ${rising?'↑':'↓'}</button><button class="link" data-demo="1">演示四拍</button><button class="link" data-zero="1">重置</button><span>已走 ${ticks} 拍</span></div>
 <div class="devRead" role="status"><b>${message}</b><p>${predicted}</p></div>
 <p class="devFine">点击输入按钮切换 0 和 1。波形从左往右，最多显示最近六拍，黄色为当前时刻。这里只模拟理想边沿采样，省略传播延迟。切换类型或有效边沿会重新开始。</p></section>
 <section class="panel devGuide"><h2>${types[type]} 触发器真值表</h2><p>Q 是当前存的位，Q⁺ 是下一个有效边沿后存的位。¬Q 表示取反。高亮行跟随输入变化。</p>
 ${table([pins.join(' '),'Q⁺','动作'],rules[type],i)}
 <div class="devTop"><b>有效边沿</b>${choose('edge',['上升沿 ↑','下降沿 ↓'],rising?0:1)}</div>
 <h3>试试看</h3><p>${tasks[type]}</p>
 <p>${['例如 SN74HC74 用上升沿采样 D。高电平透明的 D 锁存器在使能期间会一直跟随输入。','这里是高有效、按边沿采样的 RS 模型。基本 RS 锁存器会直接响应输入变化，详见下方第一课。','例如 SN74HC112 使用下降沿，可以切到下降沿试验。此处预置和清零端均无效。','T 为 1 时，每个有效边沿翻转一次。两个输入时钟周期对应一个完整的输出周期。'][type]}</p></section>`
 id('devBody').onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 const d=b.dataset
 if(d.kind!==undefined){type=+d.kind;reset()}
 if(d.edge!==undefined){rising=!+d.edge;reset()}
 if(d.zero)reset()
 if(d.demo){
 reset()
 const pattern=[[[1],[1],[0],[1]],[[1,0],[0,0],[0,1],[0,0]],[[1,1],[1,1],[1,1],[1,1]],[[1],[1],[1],[1]]][type]
 for(const v of pattern){
 const rule=rules[type][parseInt(v.join(''),2)][1]
 const next=rule==='Q'?q:rule==='¬Q'?1-q:+rule
 history.push({a:q,b:next,v})
 q=next;line=[...v];ticks++
 }
 message='四拍后的 Q 依次为 '+history.map(s=>s.b).join('、')+'。'+['试着改变 D，再走一拍。','第二拍和第四拍都在保持，Q 却不同。','每一拍都翻转一次。','输入四个周期，输出两个周期。'][type]
 }
 if(d.bit!==undefined){line[+d.bit]^=1;message='输入已改变，当前 Q 仍为 '+q+'。'}
 if(d.tick&&!bad){
 history.push({a:q,b:+after,v:values});if(history.length>6)history.shift();ticks++;q=+after
 message='第 '+ticks+' 拍 · '+pins.map((t,j)=>t+' = '+values[j]).join('，')+'，'+verb+'，Q = '+q+'。'
 }
 draw();restoreFocus(b)
 }
 }
 reset();draw()
}
window.deviceTopic=(main,key,{ic,titleBar,wave,row,group,stageOrder,db})=>{
 const mos=key==='mos',core=group(stageOrder(key)-1),further=mos?[80,87]:[23,24,29],devices=mos?[10,34,38]:[37,35,36,39]
 const n=core.find(n=>!db.done.includes(n))||core[0]
 main.innerHTML=`<div class="wrap sub devicePage"><div class="crumb"><a href="#home">${ic('back',17)}学习路线</a>${ic('right',14)}专题实验</div>
 ${titleBar(mos?'MOS 管开关实验':'触发器逐拍实验',mos?'把开关放在灯泡的两侧，看看同一个栅极电压为什么会产生不同效果。':'换一种触发器，用相同的输入走几拍。看看哪一种会保存、置位或翻转。',`<a class="btn" href="#lesson/${n}/1">进入课程 ${ic('arrow',16)}</a>`)}
 <div id="devBody"></div>
 <div class="devStudy"><section class="panel"><h2>按顺序学</h2>${core.map(row).join('')}</section><div><section class="panel"><h2>先认器件和符号</h2>
 <div class="devParts">${devices.map(d=>`<a href="#parts/${d}">${atlas.art(d)}<span>${atlas.items[d-1].name}</span></a>`).join('')}</div></section>
 <section class="panel"><h2>${mos?'再看放大与逻辑门':'在 FPGA 里试一试'}</h2>${further.map(row).join('')}</section>
 <div class="devMore"><a class="btn secondary" href="#daily/${key}">专项练习</a><a class="btn secondary" href="#manual/${key}">实训手册</a></div>
 </div></div></div>`
 if(mos)transistor();else clock(wave)
}
})()
