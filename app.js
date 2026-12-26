(() => {
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const main=$('#app'),dialog=$('#modal'),key='hw-study-v1'
const icons={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 lab:'M9 3h6M10 3v6L4 19q-.7 2 2 2h12q2.7 0 2-2L14 9V3M8 13h8M11 17h.1M14 18h.1',
 quiz:'M13 5H5Q3 5 3 7v12q0 2 2 2h12q2 0 2-2v-8M18 3l3 3-10 10-4 1 1-4zM16 5l3 3',
 chart:'M4 20V9M11 20V4M18 20v-6M2 20h20', search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',arrow:'M4 12h16M14 6l6 6-6 6',check:'M4 12l5 5L20 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M4 5h.5M4 12h.5M4 19h.5M9 5h12M9 12h12M9 19h12',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 1v3M12 20v3M1 12h3M20 12h3',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2',close:'M6 6l12 12M6 18 18 6',
 flag:'M5 22V4q4-2 8 0t8-1v11q-4 3-8 1t-8 0',
 bulb:'M9 18h6M10 21h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z', back:'M20 12H4m6-6-6 6 6 6',repeat:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 mark:'M6 3h12v18l-6-4-6 4z',school:'M1 9l11-6 11 6-11 6zM5 12v5q7 5 14 0v-5M22 10v6',
 play:'M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1z',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 trophy:'M7 3h10v7a5 5 0 1 1-10 0zM7 5H3q0 6 4 6M17 5h4q0 6-4 6M12 15v5M7 21h10'
}
function ic(n,z=19){return `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="${n==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`}
const num=n=>String(n).padStart(2,'0'),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const courses=[...(window.fundamentals||[]),...(window.advanced||[])],bank=window.practice||[],labs=window.labs||[]
const stages=['电路基础','模拟电路与电源','数字电路与接口','单板设计与调试','FPGA 入门','FPGA 进阶实战']
const goals=['看懂电流路径，独立选择限流电阻并检查电路。','估算增益、损耗和电感纹波，为单板选择电源。','读懂逻辑电平与时序，定位串行接口的故障。','沿着时钟、电源和信号回路排查板级问题。','从逻辑门写到计数器，实现可调亮度的 LED。','验证时序与跨时钟域设计，完成 UART 发送器。']
const part=n=>Math.floor((n-1)/5), group=i=>Array.from({length:5},(_,j)=>i*5+j+1)
const nav=[['home','map','学习路线'],['labs','lab','互动实验室'],['practice','quiz','练习题库'],['me','chart','我的学习']]
const defaults=()=>({done:[],lab:[],pass:[],wrong:[],right:[],stars:[],last:1,step:{},values:{},view:'grid',start:1})
let saved=true,db=defaults(),ticker
try{db={...db,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{saved=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{if(saved)toast('浏览器未允许保存，请在离开前导出进度');saved=false}}
function add(arr,n){if(!arr.includes(n))arr.push(n)}
function remove(arr,n){if(arr.includes(n))arr.splice(arr.indexOf(n),1)}
function toast(t){clearTimeout(ticker);$('#notice').textContent=t;$('#notice').classList.add('show');ticker=setTimeout(()=>$('#notice').classList.remove('show'),2500)}
const current=()=>!db.done.includes(db.last)?db.last:courses.map((_,i)=>(i+db.last)%30+1).find(n=>!db.done.includes(n))||30
function progress(v,max){return `<div class="bar"><b style="width:${100*v/max}%"></b></div>`}
function head(active){
 $('#mast').innerHTML=`<div class="wrap top"><a href="#home" class="logo"><img src="art/logo.svg" width="39" height="39" alt="">硬件研习社</a><nav>${nav.map(([id,icon,name])=>`<a href="#${id}" ${active===id?'aria-current="page"':''}>${ic(icon,20)}${name}</a>`).join('')}</nav><div class="tools"><button class="search" data-act="search" aria-label="搜索课程、实验和术语">${ic('search')}<span>搜索知识点</span><kbd>/</kbd></button><button class="avatar" data-act="profile" aria-label="学习档案"><img src="art/avatar.svg" width="38" alt="">${ic('down',14)}</button></div></div>`
}
function hero(){
 const n=current(),active=db.step[n]||db.done.length||db.last!==1
 return `<section class="hero">
 <svg class="wiring" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#63a7ff" opacity=".26" stroke-width="1.5"><path d="M540 0l65 65h114l68 68M590 0l47 47h111l40 40M860 0l60 60h124l60-60M1200 211h-68l-49 49h-117l-60 60M1200 230h-62l-48 48H981l-45 45M600 321l45-45h67l67-67M650 321l26-26h50l56-56M1161 0l-80 80h-58l-50 50"/><g fill="#194688" stroke-width="2"><circle cx="788" cy="87" r="4"/><circle cx="782" cy="239" r="4"/><circle cx="1063" cy="260" r="4"/><circle cx="1125" cy="36" r="4"/><circle cx="694" cy="47" r="4"/></g></g></svg>
 <div class="heroText"><div class="eyebrow">${ic('school',22)}硬件工程师成长计划</div>
 <h1>从零开始，<em>动手学硬件</em></h1>
 <p>${active?(db.done.length===30?'已完成全部课程，回到实验室继续探索。':`第 ${num(n)} 课 · ${courses[n-1]?.title}${db.done.length?'　已完成 '+db.done.length+' / 30 课':''}`):'从点亮第一颗 LED 到 FPGA 实战，跟着 30 个互动实验逐步进阶。'}</p>
 <div class="actions"><a class="btn primary" href="${db.done.length===30?'#labs':'#lesson/'+n}">${ic('play',16)}${active?(db.done.length===30?'再做实验':'继续学习'):'开始第一课'}</a><button data-act="diagnose" class="btn ghost">${ic('target')}起点测试</button></div></div>
 <div class="hardware"><img src="art/board.svg" width="508" height="281" alt="带有 FPGA、LED 和排针的开发板"><span class="glow"></span>
 <svg class="wires" viewBox="0 0 508 281" aria-hidden="true"><g fill="none" stroke="#a8ceff" stroke-width="1.1"><path d="M402 92l29-39h45M169 53l-27-31H84M241 145l-79 83H91"/><g fill="#ffdf66" stroke="#ffdf66"><circle cx="402" cy="92" r="3"/><circle cx="169" cy="53" r="3"/><circle cx="241" cy="145" r="3"/></g></g><path d="M37 59h12m-6-6v12m419 108h10m-5-5v10M322 251h9m-4.5-4.5v9M271 10h8m-4-4v8" stroke="#81c4ff" stroke-width="1.6" opacity=".8"/></svg>
 <button class="tag led" data-act="part1">LED</button><button class="tag cap" data-act="part4">C1</button><button class="tag fp" data-act="part21">FPGA</button></div></section>`
}
function row(n){
 const c=courses[n-1]||{},done=db.done.includes(n),cur=n===current()&&!done
 return `<a href="#lesson/${n}${done?'/1':''}" class="row ${cur?'now':''} ${done?'done':''}"><span class="index">${done?ic('check',16):cur?ic('play',12):num(n)}</span><span>${esc(c.title||'')}</span>${cur?`<small>${db.step[n]?'继续':'开始'}</small>`:`<small>${c.minutes} 分钟</small>`}${ic('right',15)}</a>`
}
function home(){
 const list=db.view==='list'
 main.innerHTML=`<div class="wrap homepage">${hero()}
 <div class="sectionHead"><h2>学习路线</h2><span class="count">6 个阶段 <i>·</i> 30 节课</span>
 <div class="total"><span>总进度 <b>${Math.round(db.done.length/30*100)}%</b></span>${progress(db.done.length,30)}</div>
 <div class="seg view">${['grid','list'].map((v,i)=>`<button data-act="${v}" aria-label="${i?'列表':'卡片'}视图" aria-pressed="${db.view===v}">${ic(v,18)}</button>`).join('')}</div></div>
 <div class="stages ${list?'compact':''}">${stages.map((t,i)=>{
 const ids=group(i),co=ids.filter(n=>db.done.includes(n)).length
 return `<article class="stage s${i}" id="stage${i}"><div class="stageTop"><div><div class="stageNum">STAGE ${num(i+1)}</div><h3>${t}</h3><div class="meta">${ic('book',16)}5 节课 <i></i>${ic('time',15)}${ids.reduce((s,n)=>s+(courses[n-1]?.minutes||0),0)} 分钟</div></div><img src="art/stage${i+1}.svg" alt=""></div><div class="rows">${list?`<div class="context">${goals[i]}</div>`:''}${ids.map(row).join('')}</div>${co?`<div class="edge" style="width:${co*20}%"></div>`:''}</article>`
 }).join('')}</div></div>`
}

const svg=contents=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 210" role="img" aria-label="实验实时示意图">${contents}</svg>`
const txt=(x,y,t,col='#4f6380',anc='middle',sz=15)=>`<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${sz}" fill="${col}">${esc(t)}</text>`
const line=(d,c,w=2,more='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-width="${w}" ${more}/>`
function plot(data,{x='',y='',mark,min=0,max=Math.max(...data),x0=0,x1=data.length-1}={}){
 const X=t=>+(65+t*425).toFixed(2),Y=v=>+(166-(v-min)*124/((max-min)||1)).toFixed(2),fmt=v=>+v.toFixed(3)
 let out=txt(20,24,y,'#183057','start',16)+txt(272,199,x,'#183057','middle',16)
 for(let t of [0,.5,1]){
 const v=min+t*(max-min)
 out+=txt(55,Y(v)+5,fmt(v),undefined,'end',14)+txt(X(t),185,fmt(x0+t*(x1-x0)),undefined,'middle',14)+line(`M65 ${Y(v)}H490M${X(t)} 42V166`,'#c8d6ed',1)
 }
 if(min<0&&max>0)out+=line(`M65 ${Y(0)}H490`,'#9badc9',1.5)
 out+=line('M65 42V166H490','#7d99bf',1.5)+line('M'+data.map((v,i)=>X(i/(data.length-1))+' '+Y(v)).join('L'),'#2462ed',3)
 if(mark!=null){
 const u=X(mark),v=Y(data[Math.round(mark*(data.length-1))])
 out+=line(`M${u} 36V166`,'#ec820e',1.6,'stroke-dasharray="4 3"')+`<circle cx="${u}" cy="${v}" r="5" fill="#ec820e" stroke="white" stroke-width="2"/>`
 }
 return svg(out)
}
function wave(rows,{mark}={}){
 const h=Math.min(64,184/rows.length),t=(210-h*rows.length)/2,n=rows[0][1].length,w=404/n
 let out=''
 for(let i=0;i<=n;i++)out+=line(`M${90+i*w} 16V194`,'#ccd9eb',1,'stroke-dasharray="4 4"')
 if(mark!=null)out+=`<rect x="${90+mark*w}" y="12" width="${w}" height="186" fill="#ffca48" opacity=".27"/>`
 rows.forEach(([name,bits],i)=>{
 const y=t+i*h,clr=['#225de6','#009c88','#8754df','#e76f17','#237eaf'][i]
 out+=txt(79,y+h/2+5,name,clr,'end',16)+line(`M90 ${y+h*.8}H494`,'#c8d4eb',1)
 out+=line('M90 '+bits.map((b,k)=>(k?'V':'')+(y+h*(+b?.2:.8))+'H'+(90+w*(k+1))).join(' '),clr,3)
 })
 return svg(out)
}
function blocks(pairs,high=-1){
 const w=500/pairs.length
 return svg(pairs.map(([a,b],i)=>{
 let u=i*w+w/2+10,c=i===high?'#e47d0f':'#2462ed'
 return `<rect x="${u-w/2+12}" y="61" width="${w-24}" height="86" rx="10" stroke="${c}" stroke-width="2" fill="${i===high?'#fff6de':'#ebf2ff'}"/>`+txt(u,96,a,'#132642','middle',16)+txt(u,125,b,c,'middle',16)+(i<pairs.length-1?line(`M${u+w/2-11} 104h19l-5 -5m5 5-5 5`,'#7d93b6'):'')
 }).join(''))
}
const viz={svg,plot,wave,blocks},seed=l=>l.controls.map(c=>c.at(-1))
function mountLab(n){
 const l=labs[n-1],root=$('#experiment')
 if(!l||!root)return
 let vals=db.values[n]?.slice()||seed(l)
 function controls(){
 root.innerHTML=`<div class="between"><h3>${l.title}</h3><button class="link" id="resetLab">${ic('repeat',16)}重置</button></div><p class="task"><b>任务</b>${l.task}</p>
 <div class="labCanvas"><div id="diagram"></div><div id="metrics"></div></div>
 <div class="controls">${l.controls.map(([t,u,m,M,step],i)=>`<div class="control"><label ${typeof u==='string'?`for="ctrl${i}"`:''}>${t}<output id="out${i}"></output></label>${Array.isArray(u)?`<div class="seg">${u.map((v,j)=>`<button data-key="${i}" data-val="${j}">${v}</button>`).join('')}</div>`:`<input id="ctrl${i}" data-range="${i}" type="range" min="${m}" max="${M}" step="${step}" value="${vals[i]}">`}</div>`).join('')}</div>
 <div class="formula" id="labFormula"></div><div aria-live="polite" id="response"></div>
 <details class="hint"><summary>${ic('bulb')}查看实验提示</summary><p>${l.hint}</p></details>`
 $('#resetLab').onclick=()=>{vals=seed(l);controls();update()}
 root.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{vals[+b.dataset.key]=+b.dataset.val;update()})
 root.querySelectorAll('input').forEach(el=>el.oninput=()=>{vals[+el.dataset.range]=+el.value;update()})
 }
 function update(){
 const r=l.run(vals,viz)
 db.values[n]=vals.slice()
 if(r.ok&&!db.lab.includes(n)){add(db.lab,n);markDone(n);toast(db.done.includes(n)?'实验和测验都已通过，本课已完成':saved?'实验达标，进度已保存':'实验达标')}
 save()
 root.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',String(vals[+b.dataset.key]===+b.dataset.val)))
 l.controls.forEach(([,u],i)=>{if(typeof u==='string')$('#out'+i).textContent=vals[i]+' '+u})
 $('#diagram').innerHTML=r.figure
 $('#metrics').innerHTML=r.metrics.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')
 $('#labFormula').textContent=r.formula||''
 $('#response').innerHTML=`<div class="callout ${r.ok?'good':''}">${ic(r.ok?'check':'target',21)}<div><b>${r.ok?'实验达标':'观察结果'}</b><p>${r.note}</p></div></div>`
 if($('#labBtn'))$('#labBtn').textContent=db.lab.includes(n)?'进入测验':'先试试测验'
 }
 controls();update()
}
function markDone(n){
 if(db.lab.includes(n)&&db.pass.includes(n))add(db.done,n)
 save()
}
function codeBlock(c){return c?`<div class="codeblock"><button class="copy">复制</button><pre><code>${esc(c)}</code></pre></div>`:''}
// Each prediction changes a single variable. It does not submit any lab work.
const contrasts=[
 ['断开','闭合',[0,0,470],[1,0,470],'合上开关后，为什么有电流了？','电源、限流电阻和灯形成了闭合回路。蓝点表示约定的电流方向。'],
 ['6 V','12 V',[6,330],[12,330],'电压翻倍，发热功率也只翻倍吗？','相同电阻上，电压翻倍，电流也翻倍。单位时间转化成热的电能变为四倍。'],
 ['轻载','重载',[10,200],[10,5],'把负载从 200 kΩ 换成 5 kΩ，输出会怎样？','负载接在下臂两端。负载电阻减小，下半部分的等效电阻也减小，输出下降。'],
 ['2 μF','8 μF',[2,2,5],[2,8,5],'同样充 5 ms，哪个电容电压更高？','同一电阻下，电容越大，电压爬升越慢。橙色圆点标出了 5 ms 时刻。'],
 ['开关前','开关后',[1,0,0],[1,1,0],'开关断开，红表笔移过开关会看到什么？','开关前接电源，开关后通过电阻接地。断开时，两边的电压相差 5 V。'],
 ['半波','全波',[0,1],[1,1],'看相邻波峰，两种整流哪个补电更频繁？','全波整流同时利用正负半周。峰与峰之间的时间减半，电容放电的时间更短。'],
 ['1.8 V','3.3 V',[0,1],[2,1],'同样通过 1 A，栅极驱动对发热有什么影响？','这个示例中，较高的栅源电压能让导通电阻更低。橙点是当前工作点。'],
 ['Rf = 20 kΩ','Rf = 60 kΩ',[20,10],[60,10],'放大倍数增大，波峰为什么变平了？','输出的电压范围有限。超过上限的部分会削顶，失去输入波形的细节。'],
 ['90 ℃/W','35 ℃/W',[500,90],[500,35],'电流不变，改善散热会改变芯片温度吗？','相同耗散功率下，热阻越小，芯片结温越接近环境温度。'],
 ['300 kHz','600 kHz',[1,300],[1,600],'电感不变，开关更快，电流纹波怎样变化？','在这个理想连续导通模型里，开关周期变短，每次电流上升和下降的幅度都会减小。'],
 ['或门','异或门',[1,0],[2,0],'当两个输入同时为 1，哪一种门输出 0？','或门只要有一个输入为 1 就输出 1。异或门只在两输入不同时输出 1。'],
 ['下拉','上拉',[0,10],[1,10],'按键松开时，什么决定输入的默认状态？','松开时，输入电平受外部电阻影响。上拉提供默认高电平，下拉提供默认低电平。'],
 ['0x55','0x41',[1,85],[1,65],'换一个字符，UART 帧的哪些位会改变？','波形中间是按低位在前排列的 8 个数据位，起始位和停止位的作用相同。'],
 ['1 kΩ','4.7 kΩ',[100,1],[100,4.7],'同一条总线，哪个上拉电阻能让电压更快升高？','电阻越小，对总线寄生电容充电越快。但输出拉低时也要承受更大的电流。'],
 ['第一沿','第二沿',[0,0,0],[0,1,0],'保持空闲低电平，采样脉冲会对准哪一个边沿？','在这个极性下，第一沿是上升沿，第二沿是下降沿。SAMPLE 标出了采样位置。'],
 ['等 3 ms','等 6 ms',[1,3],[1,6],'外部晶振未稳定就释放复位，启动检查会通过吗？','要等电源与时钟都稳定，再满足示例指定的 1 ms 提前量。'],
 ['8 kS/s','16 kS/s',[6,8],[6,16],'同一组橙点为什么能对应两条不同频率的曲线？','采样太慢时，6 kHz 波形看起来也可能是 2 kHz。提高采样率能消除这里的歧义。'],
 ['地有槽','地连续',[1,0],[1,1],'电容已经紧靠引脚，为什么还要看参考平面？','回流遇到开槽会绕行，增大环路面积。完整路径和电容位置都很重要。'],
 ['0 Ω','35 Ω',[0,0],[0,35],'串联电阻会怎样影响反射回源端的波？','源端总阻抗接近走线特性阻抗时，返回源端的波被更好地吸收。'],
 ['慢读数','边沿触发',[0,20],[1,20],'为什么读数看起来正常，单板仍然复位？','短暂的电压下陷可能被慢速读数忽略。触发后才能分辨复位发生前的细节。'],
 ['00 00','01 10',[0,0],[1,2],'改变四个表项，硬件能实现什么新逻辑？','表项按 00、01、10、11 排列。只让中间两项输出 1，就实现了异或。'],
 ['2 位','4 位',[1,1],[1,3],'选中 1101 后，输出线太窄会丢掉哪些位？','两位输出只保留最低两位 01。选择信号正确，位宽不足仍会造成错误。'],
 ['使能关','使能开',[0,3],[1,3],'使能打开后，Q2 为什么比 Q1 晚一拍？','在同一时钟沿，Q2 读取的是更新前的 Q1。比较两行波形的第一个上升沿。'],
 ['复制使能','到点翻转',[3,0],[3,1],'每 4 拍触发一次，输出方波一个周期是几拍？','翻转两次才构成一个完整周期，所以翻转输出的频率只有使能频率的一半。'],
 ['第 4 步','第 16 步',[50,4],[50,16],'点亮时间越来越长，底部蓝格的数量怎样变化？','每个蓝格代表一个高电平时间片。16 格全满时，亮度达到模型中的最大值。'],
 ['2 组','8 组',[2,0],[8,0],'同一个错误的选择器，为什么前两组测试能通过？','前两组没有触发错误分支。测遍八种组合后，期望输出和实际输出才会出现差异。'],
 ['清空','保留 1',[0,5],[1,5],'序列 10101 能找出几次 101？','第 3 拍的 1 可以同时作为下一次匹配的开头。保留它，才不会漏掉重叠的序列。'],
 ['原路径','增加一级',[200,0],[200,1],'相同频率下，插入一个寄存器能改变什么？','把一段组合逻辑拆成两段后，每段需要在一拍内走完的路径更短，建立裕量增大。'],
 ['偏移 2 ns','偏移 3 ns',[2,2],[2,3],'为什么同样宽的脉冲，有时采得到，有时采不到？','目标时钟只在有效边沿采样。短脉冲可能完全落在两个边沿之间。'],
 ['高位先发','低位先发',[0,0,434],[0,1,434],'发送 0x41，交换位序后接收端会读到什么？','按低位在前解码，先发最高位会把 0x41 读成 0x82。DATA 高电平标出了 8 个数据位。']
]
function predict(n){
 const l=labs[n-1],root=$('#predict'),[a,b,u,v,q,answer]=contrasts[n-1]
 const terms=window.glossary.filter(t=>t[2]===n)
 root.innerHTML=`<div class="preview"><div class="between"><span class="mini">${ic('bulb')}先猜一猜</span><div class="seg"><button aria-pressed="true">${a}</button><button aria-pressed="false">${b}</button></div></div><p>${q}</p><div class="sketch"></div><div class="explain" aria-live="polite"></div></div>
 <div class="words">本课术语 ${terms.map(([name])=>`<button>${name.split(' · ')[0]} ${ic('right',14)}</button>`).join('')}</div>`
 root.querySelectorAll('.words button').forEach((btn,i)=>btn.onclick=()=>pop(terms[i][0],`<p>${esc(terms[i][1])}</p><div class="actions"><button data-act="close" class="btn">继续阅读</button><button class="link" data-act="glossary">查其他术语</button></div>`))
 const buttons=[...root.querySelectorAll('.seg button')]
 const choose=(i,reveal)=>{
 const result=l.run(i?v:u,viz)
 buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
 root.querySelector('.sketch').innerHTML=result.figure+`<div>${result.metrics.map(([k,val])=>`<span>${esc(k)}<b>${esc(val)}</b></span>`).join('')}</div>`
 root.querySelector('.explain').textContent=reveal?answer:'切换到「'+b+'」，对比图和读数。'
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>choose(i,true));choose(0,false)
}


function explain(n){
 const c=courses[n-1]
 return `<div class="principle"><p class="intro">${esc(c.intro)}</p><div id="predict"></div>${c.steps.map(({title,body,formula,code},i)=>`<section class="step"><h3><b>${i+1}</b>${esc(title)}</h3><p>${esc(body)}</p>${formula?`<div class="formula">${esc(formula)}</div>`:''}${codeBlock(code)}</section>`).join('')}
 <div class="worked"><div class="mini">${ic('quiz')}例题推演</div><h3>${esc(c.example.title)}</h3><p>${esc(c.example.body)}</p>${codeBlock(c.example.code)}</div>
 <div class="callout warning">${ic('bulb',23)}<div><b>常见误区</b><p>${esc(c.pitfall)}</p></div></div>
 <details class="deep"><summary>${ic('chip')}深入一步 ${ic('down',16)}</summary><p>${esc(c.deep)}</p></details>
 <div id="rtlHost"></div></div>`
}
function permalink(n,s){return '#lesson/'+n+(s?'/'+s:'')}
function lesson(n,s){
 const c=courses[n-1],i=part(n)
 db.last=n;db.step[n]=s+1;save()
 main.innerHTML=`<div class="wrap sub"><div class="crumb"><a href="#home">${ic('back',17)}学习路线</a>${ic('right',14)}<span>${stages[i]}</span>${ic('right',14)}第 ${num(n)} 课</div>
 <div class="columns"><aside><article class="stage s${i}"><div class="stageTop"><div><div class="stageNum">STAGE ${num(i+1)}</div><h3>${stages[i]}</h3></div><img src="art/stage${i+1}.svg" alt=""></div><div class="rows">${group(i).map(row).join('')}</div></article>
 <div class="asideNote"><b>过关方法</b>先读原理，再完成实验和随堂测验。两项都通过后，本课会自动标为完成。<a class="link" href="#practice/lesson/${n}">同课加练 ${ic('arrow',16)}</a></div></aside>
 <div class="panel lesson"><div class="between"><span class="mini">LESSON ${num(n)} <i>·</i> ${ic('time',16)} ${c.minutes} 分钟</span><button data-star="${n}" class="link"></button></div>
 <h1>${esc(c.title)}</h1><p class="goal">${esc(c.goal)}</p>
 <div class="steps">${['学原理','动手实验','随堂测验'].map((t,j)=>`<a href="${permalink(n,j+1)}" aria-current="${s===j?'step':'false'}"><span>${[false,db.lab.includes(n),db.pass.includes(n)][j]?ic('check',14):j+1}</span>${t}</a>`).join('')}</div>
 ${s===0?explain(n):s===1?'<div id="experiment"></div>':'<div id="quiz"></div>'}
 <div class="between lessonNav"><a href="${s?permalink(n,s):n===1?'#home':permalink(n-1)}" class="link">${ic('left',16)}${s?['','学原理','动手实验'][s]:n===1?'学习路线':'上一课'}</a>
 ${s<2?`<a id="nextLink" class="btn" href="${permalink(n,s+2)}">${s?'<span id="labBtn">进入测验</span>':'动手做实验'}${ic('arrow',18)}</a>`:`<div id="quizNext"></div>`}</div></div></div></div>`
 const star=$('[data-star]')
 const starText=()=>{star.innerHTML=ic('mark',17)+(db.stars.includes(n)?'已收藏':'收藏');star.classList.toggle('marked',db.stars.includes(n))}
 starText();star.onclick=()=>{if(db.stars.includes(n))remove(db.stars,n);else add(db.stars,n);save();starText()}
 if(!s)predict(n)
 if(!s&&window.rtlMount&&n>=21&&n!==28)window.rtlMount($('#rtlHost'),n)
 if(s===1)mountLab(n)
 if(s===2){
 const onward=()=>{const finish=db.done.includes(n)
 $('#quizNext').innerHTML=finish?`<a class="btn" href="${n<30?permalink(n+1):'#me'}">${n<30?'下一课':'查看学习记录'}${ic('arrow',18)}</a>`:db.pass.includes(n)?`<a class="btn" href="${permalink(n,2)}">完成实验 ${ic('lab')}</a>`:''}
 onward()
 question($('#quiz'),c.quiz,(ok)=>{
 if(ok){add(db.pass,n);markDone(n);onward()}
 return ok?`<div class="afterQuiz">${db.done.includes(n)?'本课已完成。'+(n===30?'可以去学习记录查看整体进度。':'下一课将学习「'+courses[n].title+'」。'):'测验已通过，再完成实验即可过关。'} <a href="#practice/lesson/${n}" class="link">同课加练 ${ic('arrow',15)}</a></div>`:''
 },true)
 }
}
function question(root,q,answer,canRetry=false){
 root.innerHTML=`<h3 class="question">${esc(q.q)}</h3><div class="opts">${q.opts.map((v,i)=>`<button data-pick="${i}"><span>${'ABCD'[i]}</span>${esc(v)}</button>`).join('')}</div><details class="hint"><summary>${ic('bulb',18)}提示一下</summary><p>${esc(q.hint)}</p></details><div class="result" aria-live="polite"></div>`
 const btns=[...root.querySelectorAll('[data-pick]')],result=root.querySelector('.result')
 btns.forEach((b,i)=>b.onclick=()=>{
 const ok=i===q.a
 btns.forEach((el,j)=>{el.disabled=true;if(j===q.a)el.classList.add('correct');else if(j===i)el.classList.add('bad')})
 const extra=answer(ok,i)
 result.innerHTML=`<div class="callout ${ok?'good':'warning'}">${ic(ok?'check':'bulb',22)}<div><b>${ok?'回答正确':'正确答案为 '+ 'ABCD'[q.a]}</b><p>${esc(q.why)}</p></div></div>${extra||''}${!ok&&canRetry?'<button class="btn retry">再试一次</button>':''}`
 if(!ok&&canRetry)root.querySelector('.retry').onclick=()=>question(root,q,answer,true)
 })
}

function titleBar(t,desc,button=''){return `<div class="pageTitle between"><div><h1>${t}</h1><p>${desc}</p></div>${button}</div>`}
function laboratory(stage=0){
 const filters=['全部',...stages]
 main.innerHTML=`<div class="wrap sub">${titleBar('互动实验室','先预测结果，再调一个参数。实验达标后会同步到对应课程。',`<span class="pill">${ic('lab')}已达标 ${db.lab.length} / 30</span>`)}
 <div class="filters">${filters.map((f,i)=>`<a class="${i===stage?'active':''}" href="#labs/${i}">${f}</a>`).join('')}</div>
 <div class="stages labgrid">${labs.map((l,i)=>{
 const n=i+1
 if(!l||stage&&part(n)!==stage-1)return ''
 return `<a class="panel labCard" href="#lesson/${n}/2"><div class="between"><span class="mini">LAB ${num(n)}</span>${db.lab.includes(n)?`<span class="passed">${ic('check',16)}已达标</span>`:ic('arrow')}</div><h3>${esc(l.title)}</h3><div class="thumb">${l.run(db.values[n]||seed(l),viz).figure}</div><p>${esc(l.task)}</p></a>`
 }).join('')}</div></div>`
}
function practice(){
 main.innerHTML=`<div class="wrap sub">${titleBar('练习题库','60 道原创练习，每课各有一道基础题和一道进阶题。答错的题会自动进入错题本。',`<span class="pill">${ic('quiz')}已答对 ${db.right.length} / 60</span>`)}
 <div class="practiceTop"><a class="panel day" href="#practice/day"><div><div class="mini">${ic('bolt')}每日一练</div><h2>今天的 5 道题</h2><p>跨阶段混合练习，每天更新一组。</p></div><span class="btn primary">开始练习 ${ic('arrow')}</span></a>
 <a class="panel wrong" href="#practice/wrong"><div><div class="mini">${ic('repeat')}错题本</div><h2>${db.wrong.length} 道待巩固</h2><p>再次答对后自动移出。</p></div>${ic('arrow',26)}</a></div>
 <div class="sectionHead"><h2>分阶段练习</h2></div><div class="stages">
 ${stages.map((t,i)=>{
 const count=db.right.filter(id=>part(bank[id].lesson)===i).length
 return `<article class="stage s${i}"><div class="stageTop"><div><div class="stageNum">STAGE ${num(i+1)}</div><h3>${t}</h3><span class="meta">已答对 ${count} / 10 题</span></div><img alt="" src="art/stage${i+1}.svg"></div>
 <div class="flex drills">${['基础','进阶','全部'].map((a,j)=>`<a href="#practice/set/${i+1}/${(j+1)%3}">${a} ${j===2?10:5} 题</a>`).join('')}</div></article>`
 }).join('')}</div></div>`
}
function exercise(type,section,level){
 let ids=bank.map((_,i)=>i),title='练习题库'
 if(type==='set'&&section>=1&&section<=6){ids=ids.filter(id=>part(bank[id].lesson)===section-1&&(!level||bank[id].level===level));title=stages[section-1]}
 else if(type==='wrong'){ids=[...db.wrong];title='错题本'}
 else if(type==='lesson'&&courses[section-1]){ids=ids.filter(id=>bank[id].lesson===section);title=courses[section-1].title}
 else if(type==='day'){
 const d=new Date(),day=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
 ids=Array.from({length:5},(_,i)=>(day*7+i*13)%60);title='每日一练'
 }else return practice()
 let index=0,misses=[]
 main.innerHTML=`<div class="wrap narrow sub"><a class="link" href="#practice">${ic('back')}返回练习题库</a><div class="panel exercise" id="exercise"></div></div>`
 const box=$('#exercise')
 function show(){
 window.scrollTo(0,0)
 if(!ids.length){box.innerHTML=`<h2>还没有待复习的错题</h2><p>答错的练习会收在这里，答对后自动移出。</p><a class="btn" href="#practice/day">试试每日一练</a>`;return}
 if(index===ids.length){
 box.innerHTML=`<div class="mini">${ic('trophy')}本组练习完成</div><h2>答对 ${ids.length-misses.length} / ${ids.length} 题</h2><p>${misses.length?'回到对应课程补一补，再试一次。':'全部答对！继续下一组练习，或回到学习路线。'}</p>${[...new Set(misses.map(id=>bank[id].lesson))].map(row).join('')}<div class="actions"><button id="again" class="btn">${misses.length?'重做本组错题':'再练一遍'}</button><a class="btn secondary" href="${type==='lesson'?permalink(section):'#practice'}">${type==='lesson'?'回到课程':'其他练习'}</a></div>`
 $('#again').onclick=()=>{if(misses.length)ids=misses;misses=[];index=0;show()}
 return
 }
 const id=ids[index],q=bank[id]
 box.innerHTML=`<div class="between"><span class="mini">${title} · ${q.level===1?'基础':'进阶'}</span>${index+1} / ${ids.length}</div>${progress(index+1,ids.length)}<div id="doQuestion"></div><div class="between endQuestion"></div>`
 question($('#doQuestion'),q,ok=>{
 if(ok){add(db.right,id);remove(db.wrong,id)}else{remove(db.right,id);add(db.wrong,id);misses.push(id)}
 save()
 $('.endQuestion').innerHTML=`<a class="link" href="#lesson/${q.lesson}" target="_blank" rel="noopener">${ic('book',16)}复习第 ${q.lesson} 课</a><button class="btn" id="nextQ">${index===ids.length-1?'查看结果':'下一题'}${ic('arrow',17)}</button>`
 $('#nextQ').onclick=()=>{index++;show()}
 })
 }
 show()
}
function dashboard(){
 const n=current(),complete=db.done.length===30
 main.innerHTML=`<div class="wrap sub">${titleBar('我的学习',saved?'你的课程、实验和练习记录保存在本机浏览器。':'此浏览器无法保存进度，离开前请导出备份。',`<button data-act="backup" class="btn secondary">${ic('save')}备份与恢复</button>`)}
 <div class="panel stats">${[['完成课程',db.done.length,30],['实验达标',db.lab.length,30],['练习答对',db.right.length,60],['待复习',db.wrong.length,60]].map(([t,v,m],i)=>`<a href="${['#home','#labs','#practice','#practice/wrong'][i]}"><div class="between">${t} ${ic('right',17)}</div><h2>${v}<small> / ${m}</small></h2>${progress(v,m)}</a>`).join('')}</div>
 <div class="panel resume between"><div><div class="mini">${ic(complete?'trophy':'flag')}${complete?'全部课程已完成':'接下来学'}</div><h3>${complete?'再挑战一次 UART 发送器':num(n)+' · '+courses[n-1].title}</h3><p>${courses[n-1].goal}</p></div><a class="btn" href="#lesson/${n}">${complete?'回顾项目':'继续学习'} ${ic('arrow',16)}</a></div>
 <div class="duo"><div class="panel"><h3>阶段进度</h3>${stages.map((s,i)=>{
 const ids=group(i),co=ids.filter(k=>db.done.includes(k)).length
 return `<a class="row" href="#lesson/${ids.find(k=>!db.done.includes(k))||ids[0]}"><span class="index">${num(i+1)}</span>${s}<small>${co} / 5</small>${ic('right',16)}</a>`
 }).join('')}</div><div class="panel"><h3>收藏的课程</h3>${db.stars.map(row).join('')||'<p>点课程标题旁的「收藏」，就能在这里快速回顾。</p>'}<h3>学习工具</h3><button class="link" data-act="diagnose">${ic('target')}重新测测起点</button><button class="link" data-act="glossary">${ic('book')}查阅术语词典</button></div></div></div>`
}
function pop(title,content){
 dialog.innerHTML=`<div class="between modalHead"><h2 id="popTitle">${title}</h2><button class="close" data-act="close" aria-label="关闭">${ic('close',23)}</button></div><div class="modalBody">${content}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function diagnose(){
 let step=0,firstGap=null
 const test=[
 [2,'一个 1 kΩ 电阻两端电压为 3 V，电流是多少？',['3 mA','3 A','300 mA'],0,'1 kΩ 等于 1000 Ω。用电压除以电阻得到 0.003 A。'],
 [9,'5 V 输入的 LDO 输出 3 V、0.2 A。忽略静态电流，芯片发热功率是多少？',['0.6 W','1 W','0.4 W'],2,'线性稳压器的主要损耗等于压差乘以电流。'],
 [14,'常规 I²C 的开漏输出释放 SDA 后，谁把线拉到高电平？',['器件强推高电平','外接上拉电阻','时钟线'],1,'开漏输出只能主动拉低，释放后需要上拉。'],
 [18,'高速信号下方的参考平面有一条横跨走线的长缝，主要风险是什么？',['回流绕行，环路变大','直流电源电压翻倍','时钟频率自动减半'],0,'高频回流倾向沿走线下方的连续参考平面返回。'],
 [23,'时钟上升沿同时执行 a <= d 和 b <= a，b 采到什么？',['本次更新后的 a','永远为 0','该沿到来前的 a'],2,'非阻塞赋值先取右侧旧值，再更新左侧寄存器。']
 ]
 function ask(){
 if(step===test.length){
 const n=firstGap===null?26:firstGap*5+1
 pop('你的学习起点',`<div class="recommend"><div class="mini">建议从阶段 ${num(part(n)+1)} 开始</div><h2>${stages[part(n)]}</h2><p>${firstGap===null?'五个前置知识点都已掌握，可以开始进阶项目。':'从第一个还不熟悉的知识点所在阶段学起。'}${goals[part(n)]}</p><div class="actions"><a class="btn" href="#lesson/${n}">开始第 ${n} 课 ${ic('arrow',16)}</a><a href="#lesson/1" class="link">从零开始</a></div></div>`);return
 }
 const [,q,opts,a,why]=test[step]
 pop('起点测试 · '+(step+1)+' / 5',`<div class="testNote">每题对应一个阶段的基础知识，可以选择「还没学过」。</div><div id="placement"></div><div id="adv"></div>`)
 question($('#placement'),{q,opts:[...opts,'还没学过'],a,why,hint:'这一题考查「'+courses[test[step][0]-1].title+'」。不确定时可以选最后一项。'},ok=>{
 if(!ok&&firstGap===null)firstGap=step
 $('#adv').innerHTML=`<button class="btn">${step===4?'查看学习建议':'下一题'}${ic('arrow',16)}</button>`
 $('#adv button').onclick=()=>{step++;ask()}
 })
 }
 ask()
}

function lookup(showWords=false){
 pop('知识搜索',`<div class="find">${ic('search',21)}<input id="needle" placeholder="搜索课程、实验或术语，例如 I2C" autocomplete="off" aria-label="关键词"></div>
 <div class="filters" id="categories">${['全部','课程','实验','术语'].map((t,i)=>`<button data-filter="${i}">${t}</button>`).join('')}</div><div id="matches"></div>`)
 const input=$('#needle'),res=$('#matches'),norm=t=>t.normalize('NFKC').toLowerCase().replace(/[\s·_−-]/g,'')
 const list=[...courses.map((c,i)=>[c.title,c.goal,i+1,1,c.steps.map(s=>s.body).join('')]),...labs.map((l,i)=>[l.title,l.task,i+1,2,'']),...(window.glossary||[]).map(g=>[...g,3,''])]
 let filter=showWords?3:0
 function find(){
 const q=norm(input.value)
 $$('#categories button').forEach(b=>b.classList.toggle('active',filter===+b.dataset.filter))
 const rank=([t,v,,,body])=>norm(t).includes(q)?3:norm(v).includes(q)?2:norm(body).includes(q)?1:0
 const hit=list.filter(x=>(!filter||x[3]===filter)&&rank(x)).sort((a,b)=>rank(b)-rank(a))
 res.innerHTML=hit.map(([t,v,n,type])=>`<a href="${permalink(n,type===2?2:1)}"><span class="mini">${['','课程','实验','术语'][type]} · ${num(n)}</span><b>${esc(t)}</b><p>${esc(v)}</p></a>`).join('')||'<p>没有匹配结果，试试「时钟」「电阻」或「PWM」。</p>'
 }
 $$('#categories button').forEach(b=>b.onclick=()=>{filter=+b.dataset.filter;find()})
 input.oninput=find;input.focus();find()
}
function backup(){
 pop('备份与恢复',`<p>将课程、实验参数、收藏和答题进度保存为 JSON。换设备时，可以在新浏览器中导入。代码编辑器里的临时修改请另行复制。</p><div class="actions"><button class="btn" id="export">${ic('save')}导出进度</button><button class="btn secondary" id="import">导入备份</button><input type="file" hidden id="file" accept=".json"></div><div id="importInfo" role="status"></div>`)
 $('#export').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({format:key,data:db})],{type:'application/json'}))
 a.href=url;a.download='hardware-lab-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
 }
 $('#import').onclick=()=>$('#file').click()
 $('#file').onchange=async e=>{
 const file=e.target.files[0],info=$('#importInfo')
 if(!file)return
 try{
 if(file.size>1e6)throw Error()
 const {format,data}=JSON.parse(await file.text()),next=defaults(),valid=(n,lo=1,hi=30)=>Number.isInteger(n)&&n>=lo&&n<=hi
 if(format!==key||!valid(data.last))throw Error()
 for(const k of ['lab','pass','wrong','right','stars']){
 const isQ=['wrong','right'].includes(k)
 if(!Array.isArray(data[k])||!data[k].every(n=>isQ?valid(n,0,59):valid(n)))throw Error()
 next[k]=[...new Set(data[k])]
 }
 next.done=next.lab.filter(n=>next.pass.includes(n));next.last=data.last;next.view=data.view==='list'?'list':'grid'
 for(let n=1;n<=30;n++){
 if(valid(data.step[n],1,3))next.step[n]=data.step[n]
 let v=data.values[n],c=labs[n-1].controls
 if(Array.isArray(v)&&v.length===c.length&&v.every((x,i)=>{
 const [,u,lo,hi,step]=c[i]
 return Array.isArray(u)?valid(x,0,u.length-1):Number.isFinite(x)&&x>=lo&&x<=hi&&Math.abs((x-lo)/step-Math.round((x-lo)/step))<1e-6
 }))next.values[n]=v
 }
 info.innerHTML=`<p>备份中已完成 ${next.done.length} 课。确认后将覆盖本浏览器的学习进度。</p><button class="btn" id="restore">确认恢复</button>`
 $('#restore').onclick=()=>{db=next;save();dialog.close();go('#me');toast('学习进度已恢复')}
 }catch{info.textContent='无法读取这个备份，请选择从本站导出的 JSON 文件。'}
 }
}
function sources(){
 const refs=[
 ['SparkFun · LED 限流与电阻分压','https://learn.sparkfun.com/tutorials/resistors/example-applications'],
 ['TI · Buck 功率级的计算','https://www.ti.com/lit/an/slva477b/slva477b.pdf'],
 ['TI · I²C 上拉电阻的选择','https://www.ti.com/lit/an/slva689a/slva689a.pdf'],
 ['Analog Devices · UART 帧与波特率','https://www.analog.com/en/resources/analog-dialogue/articles/2020/11/24/18/10/uart-a-hardware-communication-protocol.html'],
 ['Analog Devices · 采样与混叠','https://www.analog.com/media/en/training-seminars/tutorials/MT-002.pdf'],
 ['TI · 高速电路板布局指南','https://www.ti.com/lit/an/scaa082a/scaa082a.pdf'],
 ['AMD · 查找表 LUT','https://docs.amd.com/r/en-US/ug474_7Series_CLB/Look-Up-Table'],
 ['AMD · 单比特跨时钟域同步器','https://docs.amd.com/r/en-US/ug1344-versal-architecture-libraries/XPM_CDC_SINGLE'],
 ['Icarus Verilog · 编译与仿真','https://steveicarus.github.io/iverilog/'],
 ['课程形式参考 · 硬件工坊','https://melody-ly.github.io/hardware-workshop/'],
 ['仿真器开源许可与源码说明','rtl/NOTICE']]
 pop('参考资料',`<p>课程围绕元器件、电源、接口、单板与数字设计展开。练习按知识点原创编写，用于自测。实验使用简化模型，实物设计请查阅具体器件的数据手册。</p><div class="sources">${refs.map(([t,u])=>`<a href="${u}" rel="noopener noreferrer" target="_blank">${t}${ic('arrow',16)}</a>`).join('')}</div>`)
}
function profile(){
 pop('学习档案',`<div class="profile"><img src="art/avatar.svg" width="62" alt=""><div><h3>已完成 ${db.done.length} / 30 课</h3>${progress(db.done.length,30)}</div></div><div class="sources"><a href="#me">我的学习 ${ic('right')}</a><button data-act="glossary">术语词典 ${ic('book')}</button><a href="#practice/wrong">错题本（${db.wrong.length}） ${ic('quiz')}</a><button data-act="backup">备份与恢复 ${ic('save')}</button></div>`)
}
function partInfo(n){
 const [t,v]=({1:['LED · 发光二极管','有方向的指示灯。改变串联电阻，能让流经它的电流发生变化。'],4:['C1 · 电容','原理图中的 C 代表电容，1 是元件序号。试着改变电阻和电容，看看充电速度如何变化。'],21:['FPGA · 现场可编程门阵列','这颗芯片里有能配置的查找表、寄存器和连线。学习如何把一个逻辑函数变成硬件。']})[n]
 pop(t,`<p>${v}</p><div class="actions"><a class="btn" href="#lesson/${n}">学习第 ${n} 课</a><a class="btn secondary" href="#lesson/${n}/2">动手实验</a></div>`)
}
function go(hash){if(location.hash===hash)route();else location.hash=hash}
function route(){
 if(dialog.open)dialog.close()
 const [p,a,b,c]=location.hash.slice(1).split('/'),n=Number(a),valid=Number.isInteger(n)&&n>=1&&n<=30
 const active=nav.find(x=>x[0]===p)||nav[0]
 head(active[0]);document.title=(p==='lesson'&&valid?courses[n-1].title:active[2])+' · 硬件研习社'
 if(p==='lesson'&&valid)lesson(n,([1,2,3].includes(+b)?+b:(db.done.includes(n)?1:db.step[n]||1))-1)
 else if(p==='labs')laboratory(valid&&n<=6?n:0)
 else if(p==='practice'&&a)exercise(a,+b,+c)
 else if(p==='practice')practice()
 else if(p==='me')dashboard()
 else home()
 window.scrollTo(0,0)
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a'),b=e.target.closest('button')
 if(a&&a.hash&&a.getAttribute('href').startsWith('#')&&!a.target&&!e.ctrlKey&&!e.metaKey){if(dialog.open)dialog.close();if(a.hash===location.hash){e.preventDefault();route()}}
 if(!b)return
 if(b.matches('.copy')){
 const code=b.nextElementSibling.textContent
 try{await navigator.clipboard.writeText(code);toast('代码已复制')}catch{const range=document.createRange();range.selectNodeContents(b.nextElementSibling);window.getSelection().removeAllRanges();window.getSelection().addRange(range);toast('代码已选中，请复制')}
 return
 }
 const act=b.dataset.act
 if(!act)return
 if(act==='close')dialog.close()
 else if(act==='search'||act==='glossary')lookup(act==='glossary')
 else if(act==='list'||act==='grid'){db.view=act;save();home()}
 else if(act==='diagnose')diagnose()
 else if(act==='backup')backup()
 else if(act==='sources')sources()
 else if(act==='profile')profile()
 else if(act.startsWith('part'))partInfo(+act.slice(4))
})
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
document.onkeydown=e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!dialog.open&&!e.target.closest('input,textarea,[contenteditable]')){e.preventDefault();lookup()}}
window.addEventListener('hashchange',route)
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{db={...db,...JSON.parse(e.newValue)};if(['','#home','#me','#practice'].includes(location.hash))route()}catch{}}})
history.scrollRestoration='manual'
route()
})()

