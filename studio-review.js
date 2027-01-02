;(()=>{
'use strict'
const stateNames={all:'全部',retry:'待订正',due:'到期复测',fresh:'未通关',passed:'已通过'}
const pad=n=>String(n).padStart(2,'0')
const date=day=>new Date(day*86400000).toISOString().slice(0,10)
const compact=day=>date(day).slice(5).replace('-','/')
const norm=s=>s.normalize('NFKC').replace(/\s/g,'').toLowerCase()
const when=t=>t?compact(window.HWStudio.dayOf(t))+' '+pad(new Date(t).getHours())+':'+pad(new Date(t).getMinutes()):'—'
const status=t=>t.state==='fresh'?'待挑战':stateNames[t.state]
const taskButton=t=>({retry:'去订正',due:'去复测',passed:'再练习',fresh:'去挑战'})[t.state]
const nextDate=t=>t.state==='retry'?'先订正':t.next?date(t.next):t.stage===4?'已完成三轮复测':''
function daily(records,today,dayOf){
 const buckets=Array.from({length:14},(_,i)=>({day:today-13+i,ok:0,miss:0}))
 for(const row of records){
  const lastByDay=new Map()
  for(const [time,ok] of row.events)lastByDay.set(dayOf(time),ok)
  for(const [day,ok] of lastByDay){
   const bucket=buckets[13+day-today]
   if(bucket)bucket[ok?'ok':'miss']++
  }
 }
 return buckets
}
function csv(records,api){
 const cells=[['模块','序号','任务','累计通过','复习状态','首次记录','最近提交','下次复测','对应课程','站内路径']]
 for(const t of records){
  const first=t.events[0]?.[1]
  cells.push([t.label,t.id,t.title,t.passed?'是':'否',status(t),first==null?'':first?'通过':'未通过',
    t.last?date(window.HWStudio.dayOf(t.last))+' '+when(t.last).slice(-5):'',nextDate(t),api.courses[t.lesson-1].title,t.href])
 }
 const quote=v=>'"'+String(v).replaceAll('"','""')+'"'
 return cells.map(row=>row.map(quote).join(',')).join('\r\n')
}
window.HWStudioReview=(root,api)=>{
 const {ic,db,serial,esc}=api
 const {plan,dayOf}=window.HWStudio
 const now=Date.now(),today=dayOf(now),records=plan(db,now)
 const buckets=daily(records,today,dayOf)
 const count=s=>records.filter(t=>s==='all'||matches(t,s)).length
 function matches(t,s){
  if(s==='passed')return t.passed
  if(s==='fresh')return !t.passed
  return t.state===s
 }
 const retry=count('retry'),due=count('due')
 const tracked=records.filter(t=>t.events.length)
 const first=tracked.filter(t=>t.events[0][1]).length
 const max=Math.max(1,...buckets.map(b=>b.ok+b.miss))
 const modules=[...new Map(records.map(t=>[t.key,t.label]))]
 const order={retry:0,due:1,fresh:2,passed:3}
 const sorted=records.slice().sort((a,b)=>order[a.state]-order[b.state]||
  (a.state==='due'?a.next-b.next:a.state==='retry'?a.last-b.last:b.last-a.last))
 const next=sorted[0]
 const headline=next.state==='retry'?'优先订正':next.state==='due'?'今天复测':next.state==='fresh'?'推荐挑战':'再练一题'
 const initial=Object.hasOwn(stateNames,api.sub)?api.sub:'all'
 let filter=initial,selectedDay=null
 const course=t=>`<a class="rv-lesson" title="${esc(api.courses[t.lesson-1].title)}" href="${api.lessonLink(t.lesson)}">${ic('book',15)} 第 ${serial(t.lesson)} 课</a>`
 root.innerHTML=`<div class="rv">
  <div class="rv-overview">
   <section class="rv-focus">
    <div>${ic('target',19)} ${headline}<small>${next.label}</small></div>
    <h2>${next.title}</h2>
    <p>${retry||due?`有 ${retry} 项需要订正，${due} 项到了复测日。`:'按你的进度推荐。可以从下方清单任选任务。'}</p>
    <div><a href="${next.practice}" class="ws-action">${taskButton(next)} ${ic('arrow',17)}</a>${course(next)}</div>
   </section>
   <section class="ws-box rv-week">
    <div class="rv-week-top"><h3>近 14 天</h3><small>练习 ${buckets.filter(b=>b.ok+b.miss).length} 天</small>
    <span>通过</span><span>未通过</span></div>
    <div class="rv-bars">${buckets.map(({day,ok,miss})=>`<button title="${compact(day)}　通过 ${ok} 项，未通过 ${miss} 项" aria-label="${compact(day)}　通过 ${ok} 项，未通过 ${miss} 项" aria-pressed="false" data-day="${day}" ${ok+miss?'':'disabled'}>
     <b>${ok+miss||''}</b><span><i style="height:${100*miss/max}%"></i><i style="height:${100*ok/max}%"></i></span><small>${day===today?'今':date(day).slice(-2)}</small>
    </button>`).join('')}</div>
    <p>每天每题取最后一次结果。点柱形可筛选当日练过的题。</p>
   </section>
  </div>
  <section class="rv-board ws-box">
   <div class="rv-head"><h2>挑战清单</h2><span>累计通过 <b>${count('passed')} / ${records.length}</b></span><span>首次提交通过 <b>${tracked.length?first+' / '+tracked.length:'暂无记录'}</b></span>
    <button class="link" data-export>${ic('save',16)} 导出全部 CSV</button></div>
   <div class="rv-controls">
    <div class="rv-filters">${Object.entries(stateNames).map(([s,label])=>`<button data-state="${s}">${label} <b>${count(s)}</b></button>`).join('')}</div>
    <select class="ws-field" aria-label="按实训模块筛选"><option value="">全部模块</option>${modules.map(([k,name])=>`<option value="${k}">${name}</option>`).join('')}</select>
    <label>${ic('search',18)}<input class="ws-field" type="search" placeholder="搜任务或课程" aria-label="搜索任务或课程"></label>
   </div>
   <details><summary>如何安排复测？</summary>
   <p>完成提交后，未通过的题进入「待订正」。通过后，分别间隔 1 天、3 天、7 天复测。提前练习不会推迟复测日或跳级，复测失败会重新开始。点题名可回到原题。已通过的题点「去复测」或「再练习」会从空白开始，原草稿保留。面试题会单独换一组工况，未交卷的单题可继续作答。</p>
   <p>清单按最近结果安排练习，已获得的通关记录一直保留，所以待订正与已通过可能重叠。仅统计工程挑战，按设备本地日期计算。每题保留首次和最近 31 次结果，旧版本的通关记录保留，未记录的历史提交不参与首次统计。</p></details>
   <div class="rv-match"><span role="status"></span><button class="link" data-clear>清除筛选</button></div>
   <div class="rv-list"></div>
  </section>
 </div>`
 const $=s=>root.querySelector(s)
 const select=$('select'),query=$('input')
 function update(){
  for(const b of root.querySelectorAll('[data-state]'))b.setAttribute('aria-pressed',b.dataset.state===filter)
  for(const b of root.querySelectorAll('[data-day]'))b.setAttribute('aria-pressed',+b.dataset.day===selectedDay)
  const text=norm(query.value)
  const hits=sorted.filter(t=>(filter==='all'||matches(t,filter))&&(!select.value||t.key===select.value)&&
   (!text||norm(t.label+t.title+api.courses[t.lesson-1].title).includes(text))&&
   (selectedDay===null||t.events.some(([ts])=>dayOf(ts)===selectedDay)))
  $('.rv-match span').textContent=(selectedDay!==null?date(selectedDay)+' 练过 · ':'')+`共 ${hits.length} 项`
  $('[data-clear]').hidden=!(text||select.value||filter!=='all'||selectedDay!==null)
  $('.rv-list').innerHTML=hits.map(t=>{
   const last=t.last?'最近 '+when(t.last):t.passed?'已有通关记录':'尚无提交记录'
   const info=t.state==='retry'&&t.passed?'曾通过':t.stage===4?'已完成三轮复测':t.next?'复测 '+compact(t.next):''
   return `<article data-id="${t.key}-${t.id}">
     <span class="rv-state rv-${t.state}">${status(t)}</span>
     <div class="rv-item"><small>${t.label} · ${pad(t.id)}</small><a href="${t.href}">${t.title}</a></div>
     <div class="rv-log"><small>${last}</small><span>${t.events.slice(-8).map(([time,ok])=>`<i class="${ok?'rv-win':'rv-loss'}" title="${when(time)} ${ok?'通过':'未通过'}" role="img" aria-label="${when(time)} ${ok?'通过':'未通过'}"></i>`).join('')}</span></div>
     <small class="rv-next">${info}</small>
     ${course(t)}<a class="rv-open" href="${t.practice}">${taskButton(t)} ${ic('right',15)}</a>
   </article>`
  }).join('')||`<div class="rv-empty">${ic('check',24)}<b>${filter==='retry'&&!retry?'当前没有需要订正的题':filter==='due'&&!due?'今天没有到期的复测':'没有符合条件的任务'}</b><button class="link" data-reset>查看全部挑战</button></div>`
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-export'))return api.download('工程实训复盘-'+date(today)+'.csv',csv(records,api),'text/csv')
  if(b.dataset.state)filter=b.dataset.state
  else if(b.dataset.day){
   selectedDay=selectedDay===+b.dataset.day?null:+b.dataset.day
   filter='all';query.value='';select.value=''
  }else if(b.hasAttribute('data-clear')||b.hasAttribute('data-reset')){
   query.value='';select.value='';selectedDay=null;filter='all'
  }else return
  update()
 }
 select.onchange=query.oninput=update
 update()
}
})()
