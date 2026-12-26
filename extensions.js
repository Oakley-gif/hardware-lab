// Optional guided exercises, independent of the scored lab for each lesson.
(() => {
  'use strict'
  window.extensionTerms = [
    ['PN 结 · 硅整流二极管','P 型与 N 型半导体相接形成 PN 结。普通硅整流管利用它的单向导电特性。正向压降随电流、温度而变。',38],
    ['肖特基二极管 · Schottky','金属与半导体形成势垒。常见低压肖特基管正向压降较小，选型还要检查反向漏电和耐压。',38],
    ['稳压二极管 · 齐纳管 Zener','在规定的反向电流范围内，击穿电压变化较小。常与串联电阻一起限制节点电压。',38],
    ['NPN 三极管','低侧开关常把发射极接地。基极电位比发射极高约一个正向结压降时，基极电流可以流入管内。',39],
    ['PNP 三极管','高侧开关常把发射极接正电源。将基极经电阻拉低，电流从基极流出，管子可以导通。',39],
    ['基极电阻 · Rb','串在控制端和基极之间，限制基极电流。按电阻两端的电压差及需要的基极电流计算。',39],
    ['反相放大器 · Inverting amplifier','输入经 Rin 接反相端，输出经 Rf 反馈至反相端。同相端接地且在线性区时，增益约为 −Rf ÷ Rin。',8],
    ['电压跟随器 · Buffer','输出直接反馈到反相端，信号接同相端。线性工作时输出跟随输入，常用来减轻前级负担。',8],
    ['虚地 · Virtual ground','当同相端接地且负反馈正常时，反相端电位接近 0 V。它并未直接接地，不能当成供电回路的地线。',8],
    ['卡诺图 · Karnaugh map','把真值表按相邻格只改变一位的顺序排好。把输出为 1 的相邻格圈成组，可消去变化的变量。',49],
    ['格雷码 · Gray code','相邻编码只改变一位。例如两位格雷码 00、01、11、10。卡诺图按这个次序排列列标。',49],
    ['最小项 · Minterm','给定一组变量，由每个变量的原值或取反值各取一个作与运算，结果只在一种输入组合下为 1。',49]
  ]

  const navy='#1a365d', blue='#2358bc', green='#08735f', dim='#71829c', amber='#b14f0b'
  const v=x=>String(+x.toFixed(2)).replace('-','−')
  const label=(x,y,s,c=navy,size=15,anchor='middle')=>
    `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-size="${size}" font-weight="600">${s}</text>`
  const path=(d,c=navy,w=2.4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  const dot=(x,y,c=blue)=>`<circle cx="${x}" cy="${y}" fill="${c}" r="4"/>`
  const ground=(x,y)=>path(`M${x} ${y}v5m-11 0h22m-18 5h14m-10 5h6`,navy,2)
  const res=(x,y,w=44,h=14)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#eff5ff" stroke="${navy}" stroke-width="2.2"/>`
  const arrow=(x,y,rot=0,c=green)=>`<g transform="translate(${x} ${y}) rotate(${rot})">${path('M-13 0H13 M7 -5L13 0L7 5',c)}</g>`
  const svg=(h,alt,body)=>`<svg viewBox="0 0 352 ${h}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`

  const diode={
    title:'普通硅管、肖特基管和稳压管',
    task:'把 6 V 输入限制在约 3.3 V。先换管子，再调它的方向。图中没有外接负载，R 限制流过二极管的电流。',
    controls:[['器件','普通硅管','肖特基管','稳压管'],['接法','正向 · A 接电阻','反向 · K 接电阻']],
    run:([kind,reverse])=>{
      const type=['普通硅管','肖特基管','稳压管'][kind]
      const ok=kind===2 && !!reverse
      const u=reverse?(ok?3.3:6):kind===1?0.3:0.7
      const i=6-u, col=i?green:dim
      const shape=kind===2?'M20 -20H12V20H4':kind===1?'M4 -13v-7h8v40h8v-7':'M12 -20V20'
      const drawing=svg(154,`${type}${reverse?'反接':'正接'}，电源经 1 kΩ 电阻接到二极管，再回地`,
        path('M26 73H63M107 73H201M225 73H320V102',col)+dot(26,73,col)+label(26,52,'+6 V')+
        res(63,66)+label(85,53,'1 kΩ')+ground(320,102)+dot(151,73)+path('M151 73V39',blue)+
        label(151,26,'输出 '+v(u)+' V',blue)+
        `<g transform="translate(213 73) rotate(${reverse?180:0})">${path('M-12 -17L12 0L-12 17Z'+shape,navy,2.7)}</g>`+
        label(181,62,reverse?'K':'A',navy,17)+label(245,62,reverse?'A':'K',navy,17)+
        label(213,119,type,navy,15)+(i?arrow(284,51):'')+label(85,111,'电流 '+v(i)+' mA',col))
      const design=['普通硅整流管的 PN 结由 P 型和 N 型半导体相接形成。正向加压能让电流容易通过，整流时常利用这一点。','肖特基管用金属和半导体形成势垒。在本例电流下，正向压降较小。选型时同时核对反向漏电和耐压。','稳压管的特殊用途在反向。反向电压达到规定范围后，电流增大而管压变化较小，这叫稳压。'][kind]
      const note=ok?'K 接电阻，A 接地。稳压管反向击穿，剩下的 2.7 V 落在限流电阻上。':reverse?'这只管子在 6 V 下反向截止。忽略漏电时，电阻没有压降，输出升到电源电压。':'正向导通时，输出只有一个正向压降。试试把阴极 K 接向电阻。'
      return {drawing,ok,note,design,math:`电流 ≈ (6 − ${v(u)}) V ÷ 1 kΩ = ${v(i)} mA`}
    },
    limits:'这里用固定压降近似。实际管压随电流和温度变化，稳压管还需核对最小工作电流、功耗和负载分流。'
  }

  const bipolar={
    title:'NPN 与 PNP，怎样用低电平打开负载？',
    task:'让控制端输出 0 V 时，330 Ω 负载也有电流。切换管型时，图中会同时调整负载的位置。沿发射极 E 上的箭头辨认管型。',
    controls:[['管型','NPN · 低侧','PNP · 高侧'],['控制端','0 V','3.3 V']],
    run:([p,high])=>{
      const on=high!==p, c=on?green:dim, q=p?'PNP':'NPN'
      const y=p?81:125, e=p?38:168, collector=p?124:82
      const drawing=svg(211,`${q} 管，负载位于${p?'下':'上'}方，${on?'导通':'截止'}`,
        path('M213 22V38M213 168V185',c)+label(213,15,'+3.3 V')+ground(213,185)+
        path(`M213 ${e}L158 ${y+(p?-13:13)} M213 ${collector}L158 ${y+(p?13:-13)}`,c,2.8)+
        path(`M158 ${y-25}v50`,navy,4)+
        `<g transform="translate(188 ${p?52:154}) rotate(${p?151:29})"><path d="M-8 -6L8 0L-8 6Z" fill="${navy}"/></g>`+
        label(229,e+4,'E',navy,17)+label(229,collector+4,'C',navy,17)+label(143,y-10,'B',navy,17)+
        res(205,p?124:38,16,44)+label(232,p?152:66,'330 Ω',navy,15,'start')+
        path(`M18 ${y}H68 M112 ${y}H158`,on?blue:dim)+dot(18,y,on?blue:dim)+res(68,y-7)+
        label(90,y-17,'1 kΩ')+label(26,y-17,high?'3.3 V':'0 V',blue)+
        (on?arrow(90,y+25,p?180:0,blue)+arrow(302,101,90):'')+
        label(90,y+48,on?'基极电流':'无基极电流',on?blue:dim,14)+label(301,137,on?'9.39 mA':'0 mA',c,15)+
        label(268,p?40:177,q,navy,17))
      const ok=!!p&&on
      const design=p?'PNP 的 E 接正电源，箭头指向基极。控制端拉低，电流从 E 流入，经 B 和电阻流向控制端，负载从集电极 C 取电。':'NPN 的 E 接地，箭头指向管外。控制端拉高，电流经电阻流入 B。负载电流从电源经过负载、C 和 E 回地。'
      const note=!on?'控制端与 E 等电位，基极没有驱动，开关截止。试试改变控制电平。':ok?'控制端吸收 2.5 mA，PNP 导通。把控制端拉到 3.3 V，负载就会断电。':'现在靠高电平打开负载。想让控制端在 0 V 时打开负载，试试把开关移到高侧。'
      const math=on?'基极电流 ≈ (3.3 − 0.8) V ÷ 1 kΩ = 2.5 mA。负载电流 ≈ (3.3 − 0.2) V ÷ 330 Ω = 9.39 mA。':'控制端与 E 相差 0 V，基极和负载电流都近似为 0。'
      return {drawing,ok,note,design,math}
    },
    limits:'假设控制端能输出或吸收 2.5 mA，导通时基极与发射极相差 0.8 V，饱和压降为 0.2 V。切换时连线也会改变。'
  }

  const amplifier={
    title:'把信号送到运放的哪一端？',
    task:'用同一颗运放把 +0.2 V 变成 −0.8 V。先选接法，再调反馈电阻 Rf。完成后再加大输入，观察输出何时碰到极限。',
    controls:[['接法','同相','反相','跟随器'],['输入','0.2 V','0.8 V','1.2 V'],['反馈电阻 Rf','10 kΩ','20 kΩ','40 kΩ']],
    run:([mode,a,b])=>{
      const follower=mode===2,invert=mode===1
      const u=[.2,.8,1.2][a],rf=[10,20,40][b],gain=[1+rf/10,-rf/10,1][mode]
      const goal=u*gain,out=Math.max(-4,Math.min(4,goal)),clipped=out!==goal
      const ok=a===0&&invert&&b===2, g=follower?'1':(invert?'−':'1 + ')+rf+' ÷ 10'
      const drawing=svg(194,['同相放大器，信号接正输入','反相放大器，信号经电阻接负输入','电压跟随器，输出直接接负输入'][mode],
        path('M146 60L246 120L146 180Z',navy,2.8)+label(164,99,'−',navy,22)+label(164,155,'+',navy,20)+
        path('M246 120H318',green)+dot(318,120,green)+label(297,146,v(out)+' V',clipped?amber:green,17)+
        path('M146 92H118V36H166 M210 36H270V120',blue)+dot(270,120)+
        (follower?path('M166 36H210',blue)+label(195,22,'直接反馈',blue):
          res(166,29)+label(188,18,'Rf = '+rf+' kΩ',blue)+dot(118,92)+
          path('M118 92H99 M55 92H23')+res(55,85)+label(76,72,(invert?'Rin':'Rg')+' 10 kΩ'))+
        path('M146 148H23')+
        (invert?ground(23,148)+dot(23,92)+label(23,115,v(u)+' V',blue):
          (follower?'':ground(23,92))+dot(23,148)+label(23,174,v(u)+' V',blue)))
      const design=['输出的一部分经两个电阻分压送回负端。输入接正端，输出和输入同向变化。','正端接地，在线性区负端也接近 0 V，这叫虚地。输入电流几乎全部流过 Rf，运放把输出拉到负电压才能满足这个条件。','输出直接接回负端，增益约为 1。前级只需提供很小的输入电流，后级由运放驱动。实际器件需支持单位增益稳定。'][mode]
      const note=clipped?`理想输出为 ${v(goal)} V，超出可用范围，实际只能到约 ${v(out)} V。此时虚短近似失效。`:ok?'反相使正电压变为负电压，40 kΩ 和 10 kΩ 让幅值变为 4 倍。':invert?'负号已经对了。让反馈电阻达到输入电阻的 4 倍，并把输入设为 0.2 V。':'目前输出与输入同号。观察信号接入哪个端子，再切换到反相接法。'
      const math=`线性区增益 G ≈ ${g}${follower?'':' = '+v(gain)}。理想输出为 ${v(u)} V × (${v(gain)}) = ${v(goal)} V。`
      return {drawing,ok,note,design,math,hide:follower?2:-1}
    },
    limits:'图中省略供电引脚。设正负电源分别为 +5 V、−5 V，实际输出范围按 −4 V 至 +4 V 近似。单电源电路未必能输出负电压。'
  }

  function circuit(root,lesson){
    const state=lesson.controls.map(()=>0)
    root.innerHTML=`<p>${lesson.task}</p><div class="lxControls">${lesson.controls.map(([key,...options],i)=>
      `<div class="lxGroup" role="group" aria-label="${key}"><b>${key}</b><div>${options.map((s,j)=>`<button type="button" data-lx="${i}-${j}">${s}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="lxDraw"></div><div class="lxRead" aria-live="polite"></div><p class="lxLimit">${lesson.limits}</p>`
    const buttons=root.querySelectorAll('[data-lx]')
    function draw(){
      const {drawing,ok,note,design,math,hide}=lesson.run(state)
      buttons.forEach(b=>{
        const [i,j]=b.dataset.lx.split('-').map(Number)
        b.setAttribute('aria-pressed',String(state[i]===j))
      })
      root.querySelectorAll('.lxGroup').forEach((el,i)=>el.hidden=i===hide)
      root.querySelector('.lxDraw').innerHTML=drawing
      root.querySelector('.lxRead').innerHTML=`<div class="lxMath">${math}</div><p>${design}</p><p class="lxNote ${ok?'lxOk':''}"><b>${ok?'目标达成':'试一试'}</b>${note}</p>`
    }
    buttons.forEach(b=>b.onclick=()=>{
      const [i,j]=b.dataset.lx.split('-').map(Number)
      state[i]=j
      draw()
    })
    draw()
  }

  const maps=[
    {name:'横向相邻',answer:[[1,3]],tip:'看第一行的两个 1。这一行的 A 为 0。第二、三列的 BC 分别为 01、11，只有 B 改变。'},
    {name:'跨越边界',answer:[[0,2,4,6]],tip:'想象把图卷成圆筒，让最左和最右两列贴在一起。把四个角一起选上，看看哪一位始终不变。'},
    {name:'重叠分组',answer:[[4,5,6,7],[2,3,6,7]],tip:'先圈满整条下排，再圈住右侧两列。两组可以共用格子，只要每一组都没有 0。'}
  ]
  const cells=[0,1,3,2,4,5,7,6]
  const binary=i=>i.toString(2).padStart(3,'0')
  function term(group){
    return ['A','B','C'].map((name,i)=>{
      const val=binary(group[0])[i]
      return group.every(j=>binary(j)[i]===val)?(val==='1'?name:'¬'+name):''
    }).filter(Boolean).join(' ∧ ')||'1'
  }
  function mapLab(root){
    let index=0,selected=[],stored=[]
    root.innerHTML=`<p>一格对应一行真值表。行标是 A，列标是 BC。相邻列的编码只改变一位，所以 11 排在 10 前面。试着圈出全部的 1，让式子尽量短。</p>
      <div class="lxGroup" role="group" aria-label="卡诺图练习"><div>${maps.map((m,i)=>`<button type="button" data-lx-map="${i}">${i+1} · ${m.name}</button>`).join('')}</div></div>
      <p class="lxGuide">点选格子，组成含 1、2、4 或 8 格的矩形。只圈 1，尽量圈大。左右边界相邻，已收下的格子可重复用。</p>
      <div class="lxMap"><b>A / BC</b>${['00','01','11','10'].map(c=>'<b>'+c+'</b>').join('')}${cells.map((id,k)=>
        (k%4===0?'<b>'+Number(k>0)+'</b>':'')+`<button type="button" data-lx-cell="${id}"></button>`).join('')}</div>
      <div class="lxKeys"><span>蓝色为选中</span><span>✓ 已收下</span></div>
      <div class="lxActions"><button type="button" class="lxKeep">收下这组</button><button type="button" class="lxUndo">清空选区</button><button type="button" class="lxAgain">重来</button></div>
      <div class="lxRead" aria-live="polite"></div><details><summary>看分组提示</summary><p></p></details>
      <p class="lxLimit">每个 1 对应一个最小项。组里变化的变量可以消去。保留不变的变量，恒为 0 的要取反。组内用与 ∧，组与组之间用或 ∨。</p>`
    const tabs=root.querySelectorAll('[data-lx-map]'),buttons=root.querySelectorAll('[data-lx-cell]')
    function draw(){
      const spec=maps[index],answer=spec.answer,ones=answer.flat(),done=stored.length===answer.length
      const match=answer.find(group=>group.length===selected.length&&selected.every(i=>group.includes(i)))
      const chosen=selected.map(binary).join('、')
      tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(index===i)))
      buttons.forEach(el=>{
        const id=+el.dataset.lxCell,bit=Number(ones.includes(id)),kept=stored.flat().includes(id)
        el.textContent=String(bit)
        el.setAttribute('aria-label',`ABC 为 ${binary(id)}，输出 ${bit}${kept?'，已收下':''}`)
        el.classList.toggle('lxStored',kept)
        el.setAttribute('aria-pressed',String(selected.includes(id)))
        el.disabled=done
      })
      let note=''
      if(done)note=['A 一直为 0，C 一直为 1。B 可为 0 或 1，所以 B 可以消去。','左右两列只差 B，上下两行只差 A。最后只剩下 C 始终为 0。','下排让 A 恒为 1，右两列让 B 恒为 1。用“或”合并，即使重复圈了两个格也不影响结果。'][index]
      else if(!selected.length)note=stored.length?'这组已收下。检查还没有 ✓ 的 1，允许和上一组重叠。':'先点一个 1，再找相邻的 1。每一格都能单独点选或取消。'
      else if(selected.some(i=>!ones.includes(i)))note='圈里有 0，会让某些输入得到错误的输出。再点一次 0，取消选择。'
      else if(stored.includes(match))note='这一组已经收下了。请找还没覆盖的 1。'
      else if(match)note='这组可以化成 '+term(match)+'。点「收下这组」保留它。'
      else if(answer.some(g=>selected.every(i=>g.includes(i))))note='这些格子还可以继续扩展。让这一组包含尽可能多的 1。'
      else note='这些 1 无法圈成一个只含 1 的矩形。分成两组试试，有些格子可以重复用。'
      const keep=root.querySelector('.lxKeep')
      keep.disabled=!match||stored.includes(match)
      keep.onclick=()=>{stored.push(match);selected=[];draw()}
      root.querySelector('.lxUndo').disabled=!selected.length
      root.querySelector('details p').textContent=spec.tip
      root.querySelector('.lxRead').innerHTML=`<div class="lxMath">${chosen?'选中 ABC 为 '+chosen+'<br>':''}已收下 ${stored.length} / ${answer.length} 组${stored.length?'　'+(done?'Y = ':'已得项　')+stored.map(term).join(' ∨ '):''}</div>
        <p class="lxNote ${done?'lxOk':''}"><b>${done?'化简成功':'看一看'}</b>${note}</p>`
    }
    function reset(){stored=[];selected=[];root.querySelector('details').open=false;draw()}
    tabs.forEach((el,i)=>el.onclick=()=>{index=i;reset()})
    buttons.forEach(el=>el.onclick=()=>{
      const id=+el.dataset.lxCell
      selected=selected.includes(id)?selected.filter(i=>i!==id):[...selected,id]
      draw()
    })
    root.querySelector('.lxUndo').onclick=()=>{selected=[];draw()}
    root.querySelector('.lxAgain').onclick=reset
    draw()
  }
  window.lessonExtra=(root,n)=>{
    if(!root)return
    const lesson={38:diode,39:bipolar,8:amplifier,49:{title:'三变量卡诺图，圈出能消掉的变量'}}[n]
    if(!lesson){root.replaceChildren();return}
    root.innerHTML=`<section class="lxPanel"><span class="mini">互动拓展 · 选做</span><h3>${lesson.title}</h3><div class="lxBody"></div></section>`
    const body=root.querySelector('.lxBody')
    if(+n===49)mapLab(body)
    else circuit(body,lesson)
  }
})()
