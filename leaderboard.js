;(() => {
'use strict'
const tabs=[
 ['xp','综合积分','XP','trophy'],
 ['courses','完成课程','节','book'],
 ['labs','实验达标','个','lab']
]
const format=n=>n.toLocaleString('zh-CN')
function stats(db){
 const courses=db.done.length,labs=db.lab.length,solved=db.solved.length,project=!!db.project.passed
 return {courses,labs,solved,project,xp:courses*100+labs*50+solved*50+(project?500:0)}
}
function mount(root,ctx){
 const {ic,esc,db,next,client,user,avatar,total,toast}=ctx
 const logged=!!(ctx.ready&&client&&user)
 const scope=new AbortController()
 const on=(el,t,fn)=>el.addEventListener(t,fn,{signal:scope.signal})
 let metric='xp',page=1,data=null,busy=false,error='',changing=false,seq=0,refreshLater=false
 let recent=0,timer
 root.innerHTML='<div class="wrap rankPage"></div>'
 const host=root.firstElementChild
 const gone=()=>scope.signal.aborted||!host.isConnected
 const label=()=>tabs.find(t=>t[0]===metric)[1]
 const action=(id,body,css='btn',title='')=>`<button type="button" class="${css}" data-rank-action="${id}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${(busy||changing)&&id!=='login'?'disabled':''}>${body}</button>`
 function banner(me){
  const level=1+Math.floor(me.xp/600)
  const place=me.rank!=null?'第 '+format(me.rank)+' 名':!logged?'未登录':!data?'—':data.joined?'待上榜':'未参加'
  const sync=!logged?'保存在本机':ctx.status()
  return `<header class="rkBanner"><div class="rkIntro">
   <div class="rkTitle"><h1>学习排行榜</h1><span>LV.${String(level).padStart(2,'0')}</span></div>
   <div class="rkWho">${logged?avatar(me.avatar??ctx.profile?.avatar):'<img width="26" height="26" src="art/avatar.svg" alt="">'}<bdi>${logged?esc(me.nickname||ctx.profile?.nickname||'硬件学习者'):'游客学习'}</bdi><i></i><span ${logged?'data-sync-label':'class="rkLocal"'}>${esc(sync)}</span></div>
   <dl class="rkMine">
    <div><dt>我的排名</dt><dd class="rkPlace" title="${label()}">${place}</dd></div>
    <div><dt>${logged?'我的积分':'本机积分'}</dt><dd>${format(me.xp)} <small>XP</small></dd></div>
    <div><dt>完成课程</dt><dd>${me.courses}<small> / ${total}</small></dd></div>
    <div><dt>实验达标</dt><dd>${me.labs}<small> / ${total}</small></dd></div>
   </dl></div><img class="rkArt" src="art/rank.svg" width="300" height="170" alt=""></header>`
 }
 function details(me){
  const max=total*150+800
  const left=Math.min(600-me.xp%600,max-me.xp)
  const nextLevel=left>0?(me.xp+left===max?'距满分':'距下一级'):'已达满分'
  const ratio=left>0?(me.xp%600)/(me.xp%600+left):1
  const sources=[['book','完成课程',100,me.courses,'#home'],['lab','实验达标',50,me.labs,'#labs'],['target','排故成功',50,me.solved,'#clinic'],['chip','通过毕业设计',500,Number(me.project),'#project']]
  const finished=me.courses===total
  return `<aside class="rkSide"><section class="rkPoints panel">
   <div class="rkLine"><h2>我的积分明细</h2><a href="#awards">成就中心 ${ic('right',14)}</a></div>
   <div class="rkGoal"><span>${nextLevel} ${left>0?'还差 <b>'+left+' XP</b>':''}</span><strong>${format(me.xp)} XP</strong></div>
   <div class="rkProgress"><span style="width:${100*ratio}%"></span></div>
   <div class="rkSources">${sources.map(([icon,t,value,count,href])=>`<a href="${href}"><span>${ic(icon,17)}</span><b>${t}</b><small>${count} × ${value}</small><strong>${format(value*count)}</strong></a>`).join('')}</div>
   <p>每项只计一次。实验达标得 50 XP，通过随堂测验后完成该课，另得 100 XP。</p>
  </section>
  <a class="rkNext panel" href="${finished?'#practice':'#lesson/'+next.id}"><div><span>${ic('play',14)}${finished?'巩固练习':db.step[next.id]||db.done.length?'继续学习':'开始学习'}</span>
  <b>${finished?'挑战分阶段题库':next.number+' · '+esc(next.title)}</b></div>${ic('arrow',20)}</a></aside>`
 }
 function notice(){
  if(!logged||!data||error)return ''
  const joined=data.joined
  return `<div class="rkOpt ${joined?'hasJoined':''}"><div>
   <b>${joined?(data.me.xp?'已参加排行榜':'已加入，获得积分后上榜'):'自愿参加，随时可退出'}</b>
   <p>${joined?'退出后不再展示排名，保留学习记录。':'加入后，登录学员可看到你的昵称、头像、积分和各项完成数量。'}</p></div>
   ${joined?action('leave',changing?'退出中…':'退出榜单','rkLeave'):action('join',changing?'加入中…':'加入榜单')}
  </div>`
 }
 function badge(rank){
  return rank<=3?`<span class="rkMedal nth${rank}"><b>${rank}</b></span>`:`<span class="rkNumber">${format(rank)}</span>`
 }
 function table(){
  const order=[...tabs.filter(t=>t[0]!==metric),tabs.find(t=>t[0]===metric)]
  return `<table class="rkTable" aria-label="${label()}排行"><thead><tr>
   <th scope="col">排名</th><th scope="col">学员</th>${order.map(([key,t])=>`<th scope="col" class="${key===metric?'primary':'extra'}">${t}</th>`).join('')}</tr></thead>
   <tbody>${data.rows.map(row=>`<tr class="rkEntry${row.mine?' rkYou':''}">
    <td>${badge(row.rank)}</td>
    <th scope="row"><div class="rkIdentity">${avatar(row.avatar)}<bdi>${esc(row.nickname)}</bdi>${row.mine?'<em>我</em>':''}</div></th>
    ${order.map(([key,,unit])=>`<td class="${key===metric?'primary':'extra'}">${format(row[key])}<small> ${unit}</small></td>`).join('')}
   </tr>`).join('')}</tbody></table>
   ${data.total>20?`<div class="rkPages">${page>1?action('prev',ic('left',15)+' 上一页','rkPageBtn'):''}
   <span>第 ${page} / ${Math.ceil(data.total/20)} 页</span>
   ${page*20<data.total?action('next','下一页 '+ic('right',15),'rkPageBtn'):''}</div>`:''}`
 }
 function placeholder(icon,title,body,button=''){
  return `<section class="rkEmpty"><div>${ic(icon,31)}</div><h2>${title}</h2><p>${body}</p>${button}</section>`
 }
 function contents(){
  if(!logged)return placeholder('trophy','登录后查看'+label()+'榜','登录后可先浏览同学们的学习进度，再决定是否参加。',action('login','登录查看 '+ic('arrow',17)))
  if(error)return placeholder('repeat','暂时无法加载榜单',error,action('retry','重新加载','btn secondary'))
  if(!data)return '<div class="rkLoading" role="status">正在读取学习排名…</div>'
  if(!data.total){
   if(data.joined)return placeholder('lab','完成第一个实验，上榜吧','实验达标就能获得 50 XP。同步后，排名会显示在这里。','<a class="btn secondary" href="#labs">去做实验 '+ic('arrow',17)+'</a>')
   return placeholder('flag','还没有学员上榜','加入榜单并获得学习积分，就能在这里看到自己的排名。')
  }
  return table()
 }
 function draw(restore){
  if(gone())return
  const me=data?.me||stats(db)
  const active=document.activeElement
  const marker=host.contains(active)?active.dataset.rankMetric||active.dataset.rankAction:''
  const state=logged&&data&&!error?`共 ${format(data.total)} 人上榜 · 同分并列`:'累计成绩 · 同分并列'
  host.innerHTML=banner(me)+`<div class="rkGrid"><section class="rkBoard panel" aria-busy="${busy||changing}">
   <div class="rkTop"><div class="rkTabs" role="group" aria-label="排行方式">${tabs.map(([key,t,,icon])=>`<button data-rank-metric="${key}" aria-pressed="${metric===key}" ${changing?'disabled':''}>${ic(icon,18)}${t}</button>`).join('')}</div>
    ${logged?action('refresh',ic('repeat',18),'rkRefresh','刷新排行榜'):''}
   </div>
   ${notice()}${contents()}
   <div class="rkFoot" role="status">${busy?'正在更新…':state}<span>${logged?'按已同步的学习记录统计':'游客进度只保存在本机'}</span></div>
  </section>${details(me)}</div>`
  if(marker){
   const el=Array.from(host.querySelectorAll('button')).find(el=>el.dataset.rankMetric===marker||el.dataset.rankAction===marker)
   if(el&&!el.disabled)el.focus({preventScroll:true})
  }
  if(restore)host.querySelector('.rkBoard').scrollIntoView({block:'start'})
 }

 async function call(name,params){
  const request=client.rpc(name,params)
  const ac=new AbortController()
  const abort=()=>ac.abort()
  scope.signal.addEventListener('abort',abort,{once:true})
  const timeout=setTimeout(abort,15000)
  try{
   const res=await (request.abortSignal?request.abortSignal(ac.signal):request)
   if(res.error)throw res.error
   return res.data
  }finally{
   scope.signal.removeEventListener('abort',abort)
   clearTimeout(timeout)
  }
 }
 function validRow(row){
  return !!row&&typeof row.nickname==='string'&&Number.isInteger(row.avatar)&&
   [row.xp,row.courses,row.labs,row.solved].every(n=>Number.isSafeInteger(n)&&n>=0)&&
   (row.rank==null||Number.isSafeInteger(row.rank))
 }
 async function load(target=page,move=false){
  if(!logged||changing||gone())return
  const ticket=++seq
  busy=true;error=''
  draw()
  try{
   const nextBoard=await call('get_leaderboard',{metric,page_no:target})
   if(gone()||ticket!==seq)return
   if(!nextBoard||!Number.isSafeInteger(nextBoard.total)||!Number.isSafeInteger(nextBoard.page)||
    typeof nextBoard.joined!=='boolean'||!validRow(nextBoard.me)||!Array.isArray(nextBoard.rows)||
    !nextBoard.rows.every(validRow))throw Error('invalid response')
   data=nextBoard
   page=data.page
   recent=Date.now()
  }catch(e){
   if(gone()||ticket!==seq)return
   data=null
   error=e?.code==='42501'?'账号验证未通过，请重新登录。':'请检查网络后再试。学习进度仍会正常保存到本机。'
  }finally{
   if(!gone()&&ticket===seq){
    busy=false
    draw(move)
    if(refreshLater){refreshLater=false;refresh()}
   }
  }
 }
 async function visibility(visible){
  if(!logged||!data||busy||changing||data.joined===visible)return
  changing=true
  draw()
  try{
   const result=await call('set_leaderboard_visibility',{visible,expected_user:user.id})
   if(gone())return
   if(result!==visible)throw Error('not applied')
   toast(visible?'已加入学习排行榜':'已退出榜单，学习记录已保留')
  }catch{
   if(gone())return
   toast('操作未确认，正在重新检查上榜状态')
  }finally{
   if(!gone()){changing=false;data=null;load(1)}
  }
 }
 function refresh(){
  if(!logged||gone()||document.hidden)return
  if(busy||changing){refreshLater=true;return}
  clearTimeout(timer)
  timer=setTimeout(()=>load(),200)
 }
 on(host,'click',ev=>{
  const b=ev.target.closest('button')
  if(!b||b.disabled)return
  const key=b.dataset.rankMetric
  if(key&&metric!==key&&tabs.some(t=>t[0]===key)){
   metric=key;page=1;data=null
   if(logged)load(1)
   else draw()
   return
  }
  switch(b.dataset.rankAction){
   case 'login':ctx.login();break
   case 'refresh':case 'retry':load();break
   case 'join':visibility(true);break
   case 'leave':visibility(false);break
   case 'prev':load(page-1,true);break
   case 'next':load(page+1,true);break
  }
 })
 if(logged){
  on(window,'hw-progress-synced',refresh)
  on(window,'online',refresh)
  on(document,'visibilitychange',()=>{if(Date.now()-recent>30000)refresh()})
  load(1)
 }else draw()
 return ()=>{seq++;clearTimeout(timer);scope.abort();data=null}
}
window.learningRanks={stats,mount}
})()
