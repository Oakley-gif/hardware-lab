;(()=>{
'use strict'
// Numerical facts are keyed to the linked TI datasheet revisions. These are
// short reading exercises, never a substitute for checking the full conditions.
const docs=[
 ['TMP117','温度传感器','SNOSD82D','Electrical Characteristics / Temperature Register',58,[
  ['Accuracy','−20…50 °C','±0.1 °C max'],
  ['Accuracy','−55…125 °C','±0.25 °C max'],
  ['Resolution','Signed 16-bit','7.8125 m°C/LSB'],
  ['Reset value','Before first result','0x8000']
 ],[
  ['记录板要覆盖 −30 至 110 °C。表中可覆盖整个区间的最大误差是多少？',['±0.1 °C','±0.25 °C','±0.0078125 °C'],1,1,'先看保证区间，再看最大误差。分辨率只说明两个相邻读数相差多少。'],
  ['温度寄存器读到 0x0C80，十进制为 3200。实际读数是多少？',['3.2 °C','32 °C','25 °C'],2,2,'每格 7.8125 毫摄氏度。3200 × 0.0078125 = 25 °C。负数还要按 16 位补码处理。'],
  ['复位后第一次读到 0x8000，应怎样处理？',['等待转换完成后重读','写入 −256 °C 的记录','立即更换芯片'],0,3,'复位值会保持到首次转换及平均完成。可检查数据就绪标志。']
 ]],
 ['SN74HC74','双 D 触发器','SCLS094F','Recommended Operating Conditions',51,[
  ['Supply VCC','Operating','2…6 V'],
  ['VIH min','VCC = 4.5 V','3.15 V'],
  ['VIL max','VCC = 4.5 V','1.35 V'],
  ['VIH min','VCC = 6 V','4.2 V']
 ],[
  ['芯片用 4.5 V 供电。前级最差高电平为 3.0 V，保证的高电平噪声裕量是多少？',['+1.65 V','−0.15 V','+0.15 V'],1,1,'VOH(min) − VIH(min) = 3.0 − 3.15 = −0.15 V。高电平识别没有保证。'],
  ['同样用 4.5 V 供电，前级低电平最高为 0.4 V。还剩多少低电平裕量？',['0.95 V','1.75 V','2.75 V'],0,2,'低电平裕量要用 VIL(max) − VOL(max)，即 1.35 − 0.4 = 0.95 V。'],
  ['改成 6 V 供电后，前级保证 3.3 V 高电平。该怎样评审？',['只要能触发一次就可以','沿用 3.15 V 门限','需重新做电平匹配'],2,3,'6 V 条件下要求至少 4.2 V。想直接连接，必须先满足两端电平规格。']
 ]],
 ['LM358','双运算放大器','SLOS068AB','Absolute Maximum Ratings / Recommended Operating Conditions',8,[
  ['Supply, LM358','Absolute max','32 V'],
  ['Supply, LM358','Recommended','3…30 V'],
  ['Supply, LM358B','Recommended','3…36 V'],
  ['Input VCM','Recommended','V− … V+ − 2 V']
 ],[
  ['普通 LM358 单电源供电，计划长期工作在 31 V。该看哪一项决定能否采用？',['32 V 绝对最大值','36 V 推荐上限','30 V 推荐上限'],2,1,'31 V 超过 LM358 的推荐上限。绝对最大额定值不承诺正常运行。'],
  ['换成 LM358B 后，手册给出的推荐供电上限是多少？',['36 V','30 V','32 V'],0,2,'同一份手册包含多种型号。对照完整后缀，再检查温度、封装和电气特性。'],
  ['单电源 0 至 5 V 时，两输入端都在 3.6 V 附近。按推荐条件，允许的共模上限是多少？',['5 V','3 V','3.6 V'],1,3,'V+ − 2 V = 3 V。3.6 V 已经超出推荐共模范围，另需核对输出摆幅。']
 ]]
]
window.HWSheets=(root,api)=>{
 const done=api.marks()
 let page=Math.max(0,Array.from({length:9},(_,i)=>i).find(i=>!done.includes(String(i+1)))??0)
 function render(){
  const idx=Math.floor(page/3),[part,title,rev,section,id,rows,questions]=docs[idx]
  const [question,choices,correct,row,why]=questions[page%3]
  root.innerHTML=`<div class="ws-row sr-modes">${docs.map(([t,desc],i)=>`<button class="ws-action alt" aria-pressed="${idx===i}" data-sheet="${i*3}">${t} · ${desc}</button>`).join('')}</div>
  <div class="ws-two">
  <section class="ws-box sr-paper"><div class="ws-row"><span class="ws-tag">${rev}</span><small>${section}</small></div>
  <h2>${part} · ${title}</h2><p class="ws-muted">根据 TI 原厂资料整理的练习表。先找题目适用的条件，确认对应的数值。</p>
  <table><thead><tr><th>Parameter</th><th>Condition</th><th>Value</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td><button data-row="${i}" aria-pressed="false">${r[0]}</button></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
  <div class="ws-row"><a class="link" target="_blank" rel="noopener noreferrer" href="https://www.ti.com/lit/ds/symlink/${part.toLowerCase()}.pdf">打开 TI 原文 ↗</a><a class="link" href="#lesson/${id}/1">复习对应课程 →</a></div>
  <details><summary>英文速查</summary><p>min / max 指最小值和最大值。Recommended 指推荐工作条件。Absolute max 指绝对最大额定值。LSB 表示最低有效位，VCM 表示共模电压。</p></details></section>
  <section class="ws-box sr-test"><div class="ws-row">${questions.map((q,i)=>`<button class="ws-action alt" data-sheet="${idx*3+i}" aria-pressed="${page%3===i}">练习 ${i+1}${done.includes(String(idx*3+i+1))?' ✓':''}</button>`).join('')}</div>
  <h3>${question}</h3><p class="ws-muted">点击表格中的参数名标记依据，再选一个答案。</p>
  ${choices.map((c,i)=>`<button data-pick="${i}">${c}</button>`).join('')}
  <div role="status" class="sr-status"></div></section></div>`
  let selected=-1
  const msg=root.querySelector('.sr-status')
  root.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.sheet);render()})
  root.querySelectorAll('tbody tr').forEach((tr,i)=>{
   tr.onclick=()=>{
    selected=i
    root.querySelectorAll('[data-row]').forEach((b,n)=>{
     b.setAttribute('aria-pressed',n===i);b.closest('tr').classList.toggle('sr-selected',n===i)
    })
    msg.textContent='已选 '+rows[i][0]+' · '+rows[i][1]+'，请选择答案。'
   }
  })
  root.querySelectorAll('[data-pick]').forEach((b,i)=>b.onclick=()=>{
   if(selected!==row){msg.innerHTML=`<div class="ws-warn">${selected===-1?'先点表格中的参数名，标出这道题的直接依据。':'再确认型号、条件和单位。找一行能直接给出所需数值的参数。'}</div>`;return}
   const ok=correct===i
   if(ok&&!done.includes(String(page+1))){done.push(String(page+1));api.complete(page+1)}
   msg.innerHTML=`<div class="${ok?'ws-ok':'ws-warn'}">${ok?'判断正确。':'依据找对了，答案还需要调整。'}${why}</div>${ok?'<button class="ws-action" data-next>'+(done.length===9?'查看能力雷达':'下一道未完成的题')+'</button>':''}`
   if(ok)msg.querySelector('button').onclick=()=>{
    if(done.length===9){location.hash='#studio/radar';return}
    do{page=(page+1)%9}while(done.includes(String(page+1)))
    render()
   }
  })
 }
 render()
}
window.HWRadar=(root,api)=>{
 const {db,bank,courses,stages,idsByStage,esc}=api
 const labels=['电路','元件','模电','数电','单片机','电源 PCB','单板','FPGA 入门','FPGA 进阶','高速信号']
 const record=idsByStage.map((ids,i)=>{
  const tally=field=>ids.filter(id=>db[field].includes(id)).length
  const tests=bank.map((q,n)=>ids.includes(q.lesson)?n:-1).filter(n=>n>=0)
  const wrong=tests.filter(x=>db.wrong.includes(x))
  const counts=[tally('pass'),tally('lab'),tests.filter(x=>db.right.includes(x)).length]
  const max=[ids.length,ids.length,tests.length]
  const ratios=counts.map((v,j)=>v/max[j])
  const score=(ratios[0]+ratios[1]+ratios[2])/3
  const target=wrong.length?bank[wrong[0]].lesson:ids.find(id=>db.quizWrong.includes(id))||ids.find(id=>!db.done.includes(id))
    ||bank[tests.find(n=>!db.right.includes(n))]?.lesson
  const to=target?(wrong.length||db.done.includes(target)||db.quizWrong.includes(target)||db.lab.includes(target)?3:2):1
  return {i,target:target||ids[0],to,counts,max,ratios,score,wrong:wrong.length+tally('quizWrong'),started:counts.some(Boolean)||wrong.length||tally('quizWrong')}
 })
 const pct=n=>Math.round(n*100)+'%'
 let mode=0,idx=(record.find(r=>r.wrong)||record.filter(r=>r.started&&r.score<1).sort((a,b)=>a.score-b.score)[0]||record.find(r=>!r.started)||record[0]).i
 function draw(){
  const metric=r=>mode?r.ratios[mode-1]:r.score
  const point=(i,rad)=>[213+rad*Math.sin(i*Math.PI/5),189-rad*Math.cos(i*Math.PI/5)]
  const poly=r=>record.map(({i})=>point(i,typeof r==='function'?r(i):r).join(',')).join(' ')
  const desc=['综合','测验','实验','练习'],r=record[idx]
  root.innerHTML=`<div class="ws-two"><section class="ws-box"><div class="ws-row sr-modes">${desc.map((d,i)=>`<button class="ws-action alt" aria-pressed="${mode===i}" data-mode="${i}">${d}</button>`).join('')}</div>
  <svg class="sr-radar" viewBox="0 0 426 378" role="img" aria-label="各阶段${desc[mode]}完成比例，详细数据见下方列表">
  ${[1,.75,.5,.25].map(s=>`<polygon points="${poly(136*s)}" fill="#eff5ff" stroke="#c2d5f5"/>`).join('')}
  ${labels.map((s,i)=>{const [x,y]=point(i,136),[tx,ty]=point(i,172);return `<path d="M213 189 L${x} ${y}" stroke="${i===idx?'#2961cd':'#c2d5f5'}"/><text x="${tx}" y="${ty+5}" fill="${i===idx?'#1556d4':'#405777'}" font-size="14" font-weight="650" text-anchor="middle">${s}</text>`}).join('')}
  <polygon points="${poly(i=>metric(record[i])*136)}" fill="#2473f441" stroke="#285deb" stroke-width="2.4"/>
  ${record.map((v,i)=>{const [x,y]=point(i,metric(v)*136);return `<circle cx="${x}" cy="${y}" r="4" fill="#245eea"><title>${labels[i]} ${pct(metric(v))}</title></circle>`}).join('')}
  </svg><p class="ws-muted">综合值是随堂测验通过率、实验完成率和已答对练习占比的平均数。空白方向表示暂无完成记录，图中不计自评和项目分数。</p>
  </section><section class="ws-box"><h2>选择方向，查看下一步</h2><div class="sr-bars">${record.map((v,i)=>`<button data-direction="${i}" aria-pressed="${idx===i}"><span>${stages[i]}</span><span><i style="width:${pct(metric(v))}"></i></span><b>${pct(metric(v))}</b></button>`).join('')}</div></section></div>
  <section class="ws-box sr-plan"><div><h2>${stages[idx]} · ${r.score===1?'本阶段已完成':r.wrong?'先复习错题':r.started?'继续练习':'从这里开始'}</h2>
  <p class="ws-muted">${r.counts.map((v,i)=>desc[i+1]+' '+v+' / '+r.max[i]).join('　')}　待订正 ${r.wrong} 道</p></div>
  <div class="ws-row"><a class="ws-action" href="#lesson/${r.target}/${r.to}">${esc(courses[r.target-1].title)} →</a><a class="ws-action alt" href="#practice/set/${idx===9?'si':idx+1}/0">阶段练习</a><button class="ws-action alt" data-report>导出记录</button></div></section>`
  root.querySelectorAll('[data-mode]').forEach((b,i)=>b.onclick=()=>{mode=i;draw()})
  root.querySelectorAll('[data-direction]').forEach((b,i)=>b.onclick=()=>{idx=i;draw();if(innerWidth<750)root.querySelector('.sr-plan').scrollIntoView({block:'nearest'})})
  root.querySelector('[data-report]').onclick=()=>api.download('阶段学习记录.csv',['方向,综合,测验,实验,练习,待订正',...record.map(v=>[stages[v.i],pct(v.score),...v.ratios.map(pct),v.wrong].join(','))].join('\r\n'),'text/csv')
 }
 draw()
}
})()
