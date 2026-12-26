// One DC port, three independent load calculations. Units are V, kΩ, mA, mW.
(() => {
'use strict'
const fmt=x=>String(+x.toFixed(3)),v=x=>fmt(x)+' V',a=x=>fmt(x)+' mA',r=x=>fmt(x)+' kΩ'
const wire=(d,c='currentColor',w=2.6)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const text=(x,y,t,c='currentColor',size=17,anchor='middle')=>`<text x="${x}" y="${y}" font-weight="600" font-size="${size}" fill="${c}" text-anchor="${anchor}">${t}</text>`
const dot=(x,y,s=4,bg='currentColor')=>`<circle cx="${x}" cy="${y}" r="${s}" fill="${bg}" stroke="currentColor" stroke-width="2"/>`
const resistor=(x,y,vertical=false,c='currentColor')=>`<rect x="${x-(vertical?9:23)}" y="${y-(vertical?23:9)}" width="${vertical?18:46}" height="${vertical?46:18}" rx="2" fill="#fff" stroke="${c}" stroke-width="2.6"/>`
const green='#007b65'
function schematic(i,s){
 const {E,R1,R2,L,unloaded,R,U,I}=s
 const name=['原分压电路','戴维南电压源串联内阻','诺顿电流源并联内阻'][i]
 const input=wire('M44 106V45H225M44 106V165H225')+dot(44,105,21,'white')+
   (i===2?wire('M44 117V93M37 101L44 93L51 101'):wire('M37 98H51M44 91V105M37 114H51'))+
   text(52,192,i===2?a(I):v(i===1?U:E))
 const series=i===2?'':resistor(105,45)+text(105,23,(i===0?'R₁  ':'Rth  ')+r(i===0?R1:R))
 const shunt=i===1?'':wire('M170 45V165')+resistor(170,105,true)+dot(170,45)+dot(170,165)+
   text(114,100,i===0?'R₂':'Rn')+text(114,121,r(i===0?R2:R),'currentColor',16)
 const out=unloaded?text(283,111,'已断开','#71859e'):wire('M225 45H287V165H225',green)+resistor(287,105,true,green)+
  wire('M262 45l-9 -5m9 5l-9 5',green)+text(263,27,'IL',green,15)+
  text(260,110,'RL',green)+text(277,192,r(L),green)
 return `<svg viewBox="0 0 334 208" role="img" aria-label="${name}，A 为正端、B 为负端，${unloaded?'负载已断开':'负载为 '+r(L)}">
 <rect x="220" y="8" width="109" height="194" rx="12" fill="${unloaded?'#f1f5f9':'#e2f7ef'}"/>
 ${input+series+shunt+out+dot(225,45,5,'white')+dot(225,165,5,'white')+text(209,29,'A')+text(209,190,'B')+text(219,78,'+',green,19)+text(219,144,'−',green,19)}</svg>`
}
function evaluate(E,R1,R2,Rload,mode){
 const R=R1*R2/(R1+R2),U=E*R2/(R1+R2),I=E/R1
 const unloaded=mode==='open',L=mode==='match'?R:Rload
 // Original divider by KCL, Thévenin by KVL, Norton by current division.
 const Ua=(E/R1)/(1/R1+1/R2+(unloaded?0:1/L)),Ia=unloaded?0:Ua/L
 const Ib=unloaded?0:U/(R+L),Ub=U-Ib*R
 const Ic=unloaded?0:I*R/(R+L),Uc=(I-Ic)*R
 const results=[[Ua,Ia],[Ub,Ib],[Uc,Ic]]
 const equal=results.every(([u,i])=>Math.abs(u-Ua)<1e-9&&Math.abs(i-Ia)<1e-9)
 return {E,R1,R2,R,U,I,L,unloaded,results,equal,ua:Ua,ia:Ia,i1:(E-Ua)/R1,i2:Ua/R2,p:Ua*Ia,max:U**2/(4*R)}
}
function diagram(s,i){
 const [u,current]=s.results[i]
 const names=['原分压电路','戴维南等效','诺顿等效']
 const methods=['节点电流守恒','电压源串联电阻','电流源并联电阻']
 return `<article class="netModel model${i}"><div class="between"><h4>${names[i]}</h4><span>${methods[i]}</span></div>
 <div class="netCanvas">${schematic(i,s)}</div>
 <div class="netOutputs"><div><span>端口电压 U<sub>AB</sub></span><b>${v(u)}</b></div><div><span>负载电流 I<sub>L</sub></span><b>${a(current)}</b></div></div></article>`
}
function checks(s){
 const {E,R1,R2,L,U,R,I,i1,i2,ua,ia,p,max,unloaded}=s
 const model=unloaded?'端口开路，负载电流为零，A、B 两点之间仍有电压。':Math.abs(L-R)<1e-8?'负载电阻与内阻相等，端口电压恰好降到开路时的一半。':L>R?'负载电阻比内阻大。减小负载阻值，看看端口电压和电流分别怎样变。':'负载电阻比内阻小。电流虽然增大，负载上的电压却下降了。'
 const route=(id,label)=>`<a href="#lesson/${id}/1">${label} ↗</a>`
 return `<article class="netProof"><div><p>以 B 为 0 V，用 U 表示 A 点电压。电压用伏，电阻用千欧，电流就用毫安。显示值保留至多三位小数。</p></div>
 <div class="netLines">
 <section><h4><span>1</span>在 A 点列电流方程</h4><p>经过 R₁ 的电流分成两路，一路流入 R₂，另一路流向负载。</p>
 <code>(${E} − U) / ${R1} = U / ${R2} + ${unloaded?'0':'U / '+fmt(L)}</code>
 <p>I₁ ≈ ${a(i1)}，I₂ ≈ ${a(i2)}，I<sub>L</sub> ≈ ${a(ia)}。验证 I₁ = I₂ + I<sub>L</sub>。</p>${route(65,'基尔霍夫电流定律')}</section>
 <section><h4><span>2</span>沿左边的回路走一圈</h4><p>从 B 出发，跨过电源，再经过 R₁ 和 R₂ 回到 B。电位升降的代数和应为零。</p>
 <code>+${E} − ${fmt(E-ua)} − ${fmt(ua)} ≈ 0 V</code>
 <p>R₂ 与输出端相连，因此它的电压就是 U<sub>AB</sub> ≈ ${v(ua)}。</p>${route(66,'基尔霍夫电压定律')}</section>
 <section><h4><span>3</span>从 A、B 向里看</h4><p>先断开负载求开路电压。再在图纸上把独立电压源置零，R₁ 与 R₂ 就并联了。</p>
 <code>Uth = ${E} × ${R2} / (${R1} + ${R2}) ≈ ${v(U)}<br>Rth = ${R1} × ${R2} / (${R1} + ${R2}) ≈ ${r(R)}</code>
 <p>${unloaded?'开路时内阻上没有压降。':'接回负载，按 IL = Uth / (Rth + RL) 得到 '+a(ia)+'。'}</p></section>
 <section><h4><span>4</span>换成并联的电流源</h4><p>保持相同的开路电压和内阻。诺顿源向 A 注入电流，其中一部分经内阻返回 B。</p>
 <code>In = Uth / Rth ≈ ${a(I)}<br>Rn = Rth ≈ ${r(R)}</code>
 <p>${unloaded?'开路时电流全部流过并联内阻。':'分给负载的电流 IL = In × Rn / (Rn + RL) ≈ '+a(ia)+'。'}</p>${route(72,'下一课 · 诺顿定理')}</section>
 </div>
 <section class="netPower"><div class="between"><h4>负载功率</h4><b>${fmt(p)} / ${fmt(max)} mW</b></div>
 <div class="bar"><b style="width:${Math.min(100,p/max*100)}%"></b></div>
 <p>${model}这个直流电阻网络在 R<sub>L</sub> = ${r(R)} 时向负载交付最大功率。 ${route(73,'最大功率传输')}</p></section></article>`
}
window.networkLab=(main,{ic})=>{
 const fields=[['电源电压','V',1,18,1,12],['上臂 R₁','kΩ',1,12,1,3],['下臂 R₂','kΩ',1,12,1,6],['负载 RL','kΩ',0.5,18,0.5,6]]
 const modes=[['open','断开负载'],['load','接入负载'],['match','负载匹配']]
 let mode='load'
 const el=sel=>main.querySelector(sel)
 main.innerHTML=`<div class="netLab">
 <div class="between"><span class="mini">互动拓展 · 选做</span><button class="link" id="netReset">${ic('repeat',16)}恢复例题</button></div>
 <h3>同一负载，三种电路</h3>
 <p>先断开负载，读出开路电压。接回 6&nbsp;kΩ 负载，比较原图与戴维南等效图中绿色支路的读数。下一课会解释第三张图里的诺顿电流源。</p>
 <div class="netControls">
 <div class="seg">${modes.map(([key,t])=>`<button data-netmode="${key}">${t}</button>`).join('')}</div>
 <div class="netFields">${fields.map(([name,unit,min,max,step,x],i)=>`<label>${name}<output id="netOut${i}"></output><input type="range" min="${min}" max="${max}" step="${step}" value="${x}" aria-label="${name}，${unit}" id="netVar${i}">${i===3?'<small id="netModeHint"></small>':''}</label>`).join('')}</div></div>
 <div class="seg netTabs" aria-label="切换电路图">${['原图','戴维南','诺顿'].map((label,i)=>`<button data-netslide="${i}">${label}</button>`).join('')}</div>
 <div class="netModels"></div><div id="netMessage" role="status"></div>
 <details class="netWhy"><summary>展开验算过程与负载功率</summary><div id="netSteps"></div></details>
 <p class="netCaution">仅模拟理想直流电源和线性电阻。三种画法对外的电压、电流一致，内部电流和发热可能不同。请勿用导线直接短接实物电源。</p>
 <div class="sheetLinks"><a href="#lesson/64/1">${ic('book',16)}回顾节点和支路</a><a href="#daily/1/3">${ic('quiz',16)}电源与等效练习</a><a href="#manual/1/2">${ic('save',16)}记录到实训手册</a></div></div>`
 let visible=0
 function select(i){
  visible=i
  main.querySelectorAll('[data-netslide]').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
  main.querySelectorAll('.netModel').forEach((card,j)=>card.classList.toggle('showModel',i===j))
 }
 main.querySelectorAll('[data-netslide]').forEach((btn,i)=>btn.onclick=()=>select(i))
 const ranges=fields.map((_,i)=>el('#netVar'+i))
 function draw(){
  const s=evaluate(...ranges.map(f=>+f.value),mode)
  for(const [key] of modes)el('[data-netmode="'+key+'"]').setAttribute('aria-pressed',String(mode===key))
  ranges.forEach((f,i)=>{
   const out=el('#netOut'+i)
   out.textContent=i===0?v(+f.value):i===3?(s.unloaded?'开路':r(s.L)):r(+f.value)
   f.disabled=i===3&&mode!=='load'
   if(i===3){
     f.hidden=f.disabled
     el('#netModeHint').textContent=s.unloaded?'外部电流为零':mode==='match'?'自动取等效内阻':''
   }
   f.setAttribute('aria-valuetext',out.textContent)
  })
  el('.netModels').innerHTML=[0,1,2].map(i=>diagram(s,i)).join('')
  select(visible)
  el('#netMessage').innerHTML=ic(s.equal?'check':'flag')+`<div><b>${s.equal?'三种画法的端口读数一致':'请复查端口读数'}</b> ${v(s.ua)} · ${a(s.ia)} · ${fmt(s.p)} mW</div>`
  el('#netSteps').innerHTML=checks(s)
 }
 ranges.forEach(f=>f.oninput=draw)
 for(const [key] of modes)el('[data-netmode="'+key+'"]').onclick=()=>{mode=key;draw()}
 el('#netReset').onclick=()=>{mode='load';visible=0;ranges.forEach((f,i)=>f.value=fields[i][5]);draw()}
 draw()
}
})()
