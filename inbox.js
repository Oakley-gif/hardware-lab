;(() => {
'use strict'
const uuid=v=>typeof v==='string'&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v)
const positive=v=>Number.isSafeInteger(Number(v))&&Number(v)>0
const badge=n=>n>99?'99+':String(n)
const bell='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 6.2 2.5 8H3.5C3.5 15.2 6 15 6 9M10 20a2.35 2.35 0 0 0 4 0M12 2V1"/></svg>'
const listenTo=(set,fn)=>{set.add(fn);return ()=>set.delete(fn)}
const emit=(set,arg)=>{for(const f of set)Promise.resolve().then(()=>{if(set.has(f))return f(arg)}).catch(()=>{})}

// A single recipient subscription survives navigation. Message bodies are
// handed to the current room only, never cached by the notification UI.
window.makeDMInbox=({client,user,avatar,ic,esc,pop,go})=>{
 const uid=user.id,abort=new AbortController(),$=s=>document.querySelector(s)
 const on=(target,t,fn)=>target.addEventListener(t,fn,{signal:abort.signal})
 const receivers=new Set(),listeners=new Set(),reconnects=new Set()
 const pending=new Map(),seen=new Map(),writing=new Set(),readIds=new Map(),profiles=new Map()
 const pref='hw-dm-desktop-v1:'+uid
 let channel,live=false,stopped=false,loaded=false,failed=false,ackFailed=false
 let running=false,rerun=false,change=0,lastCheck=0,lastAttempt=0
 let refreshTimer,interval,hideTimer,popupTimer,retryTimer,desktop,waiting,shown
 let requesting=false,fetchingNames=false,enabled=false
 const peers=()=>[...pending.keys()].sort((a,b)=>pending.get(b).id-pending.get(a).id)
 const count=id=>id?(pending.get(id)?.n||0):[...pending.values()].reduce((n,item)=>n+item.n,0)
 const dialogOpen=()=>!!$('#modal[open] #dmList')
 const canNotify=()=>window.isSecureContext&&typeof window.Notification==='function'&&typeof Notification.requestPermission==='function'
 const allowed=()=>canNotify()&&Notification.permission==='granted'
 try{enabled=allowed()&&localStorage.getItem(pref)==='1'}catch{}
 function button(){
  return `<button class="dmBell" data-dm-bell data-act="inbox" type="button" aria-haspopup="dialog" title="私信提醒" aria-label="私信提醒">${bell}<span class="dmBadge" hidden></span></button>`
 }
 function paintHeader(){
  const n=stopped?0:count()
  const control=$('[data-dm-bell]')
  if(control){
   const el=control.querySelector('.dmBadge')
   el.hidden=!n;el.textContent=n?badge(n):''
   control.title=n?'有 '+n+' 条未读私信':'私信提醒'
   control.setAttribute('aria-label',control.title)
  }
  const base=document.title.replace(/^\(\d+\+?\) /,'')
  const title=(n?'('+badge(n)+') ':'')+base
  if(document.title!==title)document.title=title
 }
 function dismiss(){
  clearTimeout(hideTimer)
  $('#dmAlert')?.remove();shown=null
 }
 function closeDesktop(){
  if(desktop){desktop.onclick=null;desktop.close();desktop=null}
 }
 function paintAlert(peer){
  const n=count(peer)
  if(!n||stopped)return
  const note=$('#dmAlert')||document.createElement('div')
  note.id='dmAlert';note.setAttribute('role','status')
  if(!note.isConnected)document.body.appendChild(note)
  note.innerHTML=`<a href="#chat/dm/${peer}"><span class="dmSignal">${ic('chat',22)}</span>
   <span><strong>收到${n>1?' '+n+' 条':''}新私信</strong><small>打开对话查看</small></span>${ic('arrow',17)}</a>
   <button type="button" aria-label="关闭私信提醒">${ic('close',16)}</button>`
  note.querySelector('button').onclick=dismiss
  note.querySelector('a').onclick=()=>{setTimeout(dismiss,0)}
  shown=peer
  clearTimeout(hideTimer);hideTimer=setTimeout(dismiss,8000)
 }
 function desktopAlert(peer){
  if(!enabled||!allowed()||stopped)return
  closeDesktop()
  try{
   // Shared tag coalesces multiple background tabs. No identity or text on lock screens.
   const notification=new Notification('硬件研习社',{body:'收到新私信，点击查看。',tag:'hwlab-private',icon:new URL('art/logo.svg',document.baseURI).href})
   desktop=notification
   notification.onclick=()=>{
    if(stopped||!pending.has(peer))return
    window.focus();go('#chat/dm/'+peer);closeDesktop()
   }
   notification.onclose=()=>{if(desktop===notification)desktop=null}
  }catch{enabled=false;renderSettings('当前浏览器暂不支持桌面通知，站内提醒仍可使用。')}
 }
 function scheduleAlert(peer){
  if(!peer||stopped)return
  waiting=peer
  clearTimeout(popupTimer)
  popupTimer=setTimeout(()=>{
   if(stopped||waiting!==peer||!pending.has(peer))return
   if((seen.get(peer)||0)>=pending.get(peer).id){waiting=null;return}
   if(document.hidden||!document.hasFocus()){
    desktopAlert(peer)
    return
   }
   if($('dialog[open]')){
    if(dialogOpen())waiting=null
    return
   }
   waiting=null
   paintAlert(peer)
  },500)
 }
 function renderSettings(message=''){
  const slot=$('#modal[open] #dmSetting')
  if(!slot)return
  const unsupported=!canNotify(),denied=!unsupported&&Notification.permission==='denied'
  const hint=message||(unsupported?'当前设备可使用站内提醒。':denied?'浏览器已阻止通知。可在网站权限中允许通知后重试。':'网页在后台打开时提醒你，不显示发件人和私信正文。')
  slot.innerHTML=`<div><b>桌面通知</b><p>${hint}</p></div>
   ${unsupported?'':`<button role="switch" type="button" aria-label="桌面通知" aria-checked="${enabled&&allowed()}" class="dmToggle" ${requesting||denied?'disabled':''}><i></i></button>`}`
  const ctrl=slot.querySelector('button')
  if(ctrl)ctrl.onclick=toggle
 }
 async function toggle(){
  if(requesting||!canNotify())return
  let note=''
  if(enabled){enabled=false;closeDesktop()}
  else{
   requesting=true
   try{
    const permission=allowed()?'granted':await Notification.requestPermission()
    if(stopped)return
    enabled=permission==='granted'
    if(!enabled)note='未开启桌面通知，站内提醒仍然有效。'
   }catch{note='无法开启桌面通知，站内提醒仍然有效。'}
   finally{requesting=false}
  }
  if(stopped)return
  try{localStorage.setItem(pref,enabled?'1':'0')}catch{note='此设置只在当前页面有效。'}
  renderSettings(note)
 }
 function renderList(){
  if(stopped||!dialogOpen())return
  const n=count(),list=$('#dmList')
  const active=list.contains(document.activeElement)?document.activeElement.hash:null
  $('#dmSummary').textContent=n?'共 '+n+' 条未读私信':'未读私信'
  $('#dmState').textContent=failed||ackFailed?'同步暂时中断，将自动重试':!loaded?'正在读取…':live?'实时更新':'定时更新'
  list.innerHTML=peers().map(peer=>{
   const p=profiles.get(peer)
   return `<a class="dmRow" href="#chat/dm/${peer}">${avatar(p?.avatar)}<span><bdi>${esc(p?.nickname||'同学')}</bdi><small> · ${peer.slice(0,6)}</small></span><b title="${count(peer)} 条未读">${badge(count(peer))}</b>${ic('right',16)}</a>`
  }).join('')||`<div class="dmEmpty"><div class="dmSignal">${failed?ic('repeat',22):bell}</div>
   <strong>${failed?'暂时无法获取私信':loaded?'没有未读私信':'正在检查私信…'}</strong>
   <p>${failed?'请检查网络连接后重试。':'收到私信时，这里会显示未读数量。'}</p></div>`
  if(active)([...list.querySelectorAll('a')].find(a=>a.hash===active)||$('.dmAll'))?.focus({preventScroll:true})
 }
 async function getNames(){
  if(fetchingNames||!dialogOpen()||stopped)return
  const ids=peers().filter(id=>!profiles.has(id))
  if(!ids.length)return
  fetchingNames=true
  try{
   for(let i=0;i<ids.length;i+=40){
    const {data,error}=await client.from('profiles').select('id,nickname,avatar').in('id',ids.slice(i,i+40))
    if(stopped||!dialogOpen()||error)return
    for(const p of data)if(pending.has(p.id))profiles.set(p.id,p)
   }
   renderList()
  }catch{}finally{fetchingNames=false}
 }
 function open(){
  if(stopped)return
  waiting=null;dismiss();closeDesktop()
  pop('私信提醒',`<div class="dmCenter">
   <div class="dmTop"><b id="dmSummary"></b><span id="dmState"></span><button class="dmRefresh" aria-label="刷新私信提醒">${ic('repeat',17)}</button></div>
   <div id="dmList"></div>
   <a href="#chat/inbox" class="dmAll">查看全部私信 ${ic('arrow',16)}</a>
   <div id="dmSetting"></div></div>`)
  $('.dmRefresh').onclick=()=>{profiles.clear();refresh();getNames()}
  profiles.clear();renderList();renderSettings();getNames();refresh()
 }
 function update(){
  if(stopped)return
  if(shown&&!pending.has(shown))dismiss()
  if(waiting&&!pending.has(waiting)){waiting=null;closeDesktop()}
  if(!pending.size)closeDesktop()
  paintHeader();renderList();getNames()
  emit(listeners)
 }

 // Reconcile the whole unread summary on connection or recovery. A snapshot
 // started before a new event must never resurrect an acknowledged message.
 async function rpc(name,params={}){
  const request=client.rpc(name,{expected_user:uid,...params})
  const ac=new AbortController(),cancel=()=>ac.abort()
  abort.signal.addEventListener('abort',cancel,{once:true})
  const timeout=setTimeout(cancel,13000)
  try{
   const res=await (request.abortSignal?request.abortSignal(ac.signal):request)
   if(res.error)throw res.error
   return res.data
  }finally{
   clearTimeout(timeout);abort.signal.removeEventListener('abort',cancel)
  }
 }
 function refresh(){
  if(stopped)return
  clearTimeout(refreshTimer)
  refreshTimer=setTimeout(pull,140)
 }
 async function pull(){
  if(stopped)return
  if(running){rerun=true;return}
  running=true
  const version=change
  lastAttempt=Date.now()
  try{
   const rows=await rpc('dm_unread')
   if(stopped)return
   if(change!==version){rerun=true;return}
   if(!Array.isArray(rows))throw Error()
   const before=peers().map(p=>[p,pending.get(p)])
   const old=new Map(before)
   pending.clear()
   let alertPeer=null
   for(const {peer_id:p,latest_id:i,unread_count:n} of rows){
    if(!uuid(p)||p===uid||!positive(i)||!positive(n)||Number(i)<=(readIds.get(p)||0))continue
    pending.set(p,{id:Number(i),n:Number(n)})
    if(!alertPeer&&Number(i)>(old.get(p)?.id||0))alertPeer=p
   }
   const initial=!loaded
   loaded=true;lastCheck=Date.now();failed=false
   const differs=old.size!==pending.size||before.some(([p,v])=>v.id!==pending.get(p)?.id||v.n!==pending.get(p)?.n)
   if(differs){
    update()
    if(alertPeer&&!initial)scheduleAlert(alertPeer)
   }else renderList()
   for(const [p] of pending)ack(p)
  }catch{
   if(!stopped){failed=true;renderList()}
  }finally{
   running=false
   if(rerun){rerun=false;refresh()}
  }
 }
 function received(payload){
  const m=payload.new
  if(stopped||m?.room!=='dm'||m.recipient_id!==uid||m.user_id===uid||!uuid(m.user_id)||!positive(m.id))return
  const p=m.user_id,id=Number(m.id)
  emit(receivers,payload)
  change++
  if(payload.eventType==='INSERT'&&!m.deleted){
   const prev=pending.get(p)
   if(id>Math.max(prev?.id||0,readIds.get(p)||0)){
    pending.set(p,{id,n:(prev?.n||0)+1})
    update();scheduleAlert(p);ack(p)
   }
  }
  if(m.deleted&&pending.get(p)?.id===id){
   if(waiting===p)waiting=null
   if(shown===p)dismiss()
   closeDesktop()
  }
  refresh()
 }
 function applyCursor(p,id){
  if(stopped||!uuid(p)||!positive(id)||id<=(readIds.get(p)||0))return
  readIds.set(p,id)
  change++
  if(pending.has(p)&&pending.get(p).id<=id){
   pending.delete(p);profiles.delete(p)
   update()
  }
  refresh()
 }
 async function ack(p){
  const id=seen.get(p)
  if(stopped||!id||!pending.has(p)||writing.has(p)||id<=(readIds.get(p)||0))return
  writing.add(p)
  let ok=false
  try{
   const cursor=Number(await rpc('mark_dm_read',{peer:p,through_id:id}))
   if(stopped)return
   if(!positive(cursor)||cursor<id)throw Error()
   ok=true;ackFailed=false
   applyCursor(p,cursor)
  }catch(e){
   if(stopped)return
   if(e?.message==='invalid_message'){
    if(seen.get(p)===id)seen.delete(p)
    refresh()
   }else{
    ackFailed=true;renderList()
    clearTimeout(retryTimer);retryTimer=setTimeout(refresh,10000)
   }
  }finally{
   writing.delete(p)
   if(!stopped&&ok&&seen.get(p)>id)ack(p)
  }
 }
 function read(peer,id){
  if(stopped||!uuid(peer)||!positive(id)||document.hidden||!document.hasFocus())return
  const num=Number(id)
  if(num<=(seen.get(peer)||0))return
  seen.set(peer,num)
  if(shown===peer&&num>=(pending.get(peer)?.id||0))dismiss()
  ack(peer)
 }
 function connect(){
  try{
   channel=client.channel('dm-inbox-'+Date.now()+'-'+Math.random().toString(36).slice(2))
   const filter='recipient_id=eq.'+uid
   channel.on('postgres_changes',{schema:'public',table:'messages',event:'*',filter},received)
   channel.on('postgres_changes',{schema:'public',table:'dm_reads',event:'*',filter},({new:row})=>{
    if(row?.recipient_id===uid)applyCursor(row.peer_id,Number(row.last_read_id))
   })
   channel.subscribe(state=>{
    if(stopped)return
    live=state==='SUBSCRIBED'
    if(live){refresh();emit(reconnects)}
    renderList()
   })
  }catch{live=false}
 }
 function resume(){
  if(stopped||document.hidden)return
  if(document.hasFocus()){
   closeDesktop()
   if(waiting)scheduleAlert(waiting)
  }
  if(Date.now()-lastCheck>6000||failed||ackFailed)refresh()
 }
 function stop(){
  if(stopped)return
  stopped=true;abort.abort()
  clearInterval(interval)
  ;[refreshTimer,popupTimer,retryTimer].forEach(clearTimeout)
  closeDesktop();dismiss()
  if(channel)Promise.resolve(client.removeChannel(channel)).catch(()=>{})
  ;[pending,seen,readIds,profiles,writing,listeners,receivers,reconnects].forEach(x=>x.clear())
  paintHeader()
  if(dialogOpen())$('#modal').close()
  const panel=$('#modal .dmCenter')
  if(panel)panel.remove()
 }
 on(document,'visibilitychange',resume)
 function resumeDialog(){if(waiting&&!$('dialog[open]'))resume()}
 // Dialog close events do not bubble.
 document.addEventListener('close',resumeDialog,{capture:true,signal:abort.signal})
 on(window,'focus',resume)
 on(window,'pageshow',resume)
 on(window,'online',refresh)
 on(window,'storage',e=>{
  if(e.key!==pref)return
  enabled=allowed()&&e.newValue==='1'
  if(!enabled)closeDesktop()
  renderSettings()
 })
 interval=setInterval(()=>{
  if(!stopped&&navigator.onLine!==false&&Date.now()-lastAttempt>=(live&&!failed&&!ackFailed?180000:25000)){
   refresh()
   if(!live&&!document.hidden)emit(reconnects)
  }
 },15000)
 connect();refresh()
 return {button,paintHeader,open,count,peers,read,refresh,stop,latest:peer=>pending.get(peer)?.id||0,
  onCounts:fn=>listenTo(listeners,fn),onMessage:fn=>listenTo(receivers,fn),onReconnect:fn=>listenTo(reconnects,fn)}
}
})()
