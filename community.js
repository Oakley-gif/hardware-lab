// One mounted room owns its queries, subscriptions, and ephemeral message cache.
(() => {
'use strict'
const fields='id,user_id,room,recipient_id,body,reply_to,created_at,deleted'
const profileFields='id,nickname,avatar,muted_until'
const uuid=id=>/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)
const pageSize=35
// Fallback for embedders without the account inbox.
let unreadOwner=''
const unread=new Set()
const clip=(s,n=65)=>{const t=Array.from((s||'').replace(/\s+/g,' '));return t.length>n?t.slice(0,n).join('')+'…':t.join('')}
const chatIcon=(name,n=21)=>{
 const icons={
  lobby:'M4 4h16v13h-9l-5 4v-4H4zM8 9h8m-8 4h5',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7',
  send:'M3 3l18 9-18 9 3-9zM6 12h15',
  shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6',
  reply:'M10 6l-7 6 7 6v-4q8-1 11 4-1-10-11-8z'
 }
 return `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" aria-hidden="true"><path d="${icons[name]}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
async function result(request){
 const {data,error}=await request
 if(error)throw error
 return data
}
function friendly(e,fallback){
 const message=e?.message||''
 if(/rate_limited/i.test(message))return '发得有点快，请稍后再试。'
 if(/muted/i.test(message))return '当前账号暂时无法发言，请稍后再试。'
 if(/invalid_reply/i.test(message))return '原消息已经失效，请取消引用后重发。'
 if(/invalid_report/i.test(message))return '这条消息已失效，无法提交举报。'
 if(/invalid_recipient/i.test(message))return '这位同学暂时无法接收私信。'
 if(e?.code==='23505')return '这条消息已经举报过了。'
 if(/jwt expired/i.test(message))return '登录已过期，请重新登录。'
 return fallback
}
const dateLabel=x=>new Date(x).toLocaleDateString('zh-CN',{month:'long',day:'numeric',year:'numeric'})
const timeLabel=x=>new Date(x).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
function mount(root,room,ctx){
 const {client,user,ic,esc,lessons,ready}=ctx
 let mod=ctx.mod
 const me=user?.id
 const lesson=lessons.find(x=>'lesson:'+x.id===room)
 const peer=room.startsWith('dm:')?room.slice(3):''
 const direct=uuid(peer)&&peer!==me
 if(room!=='lobby'&&!lesson&&!direct){
  root.innerHTML='<div class="wrap hwc"><div class="panel hwc-empty"><h3>这个对话无法打开</h3><p>请检查课程或私信对象，重新选择对话。</p><a class="btn" href="#chat">返回交流大厅</a></div></div>'
  return ()=>{}
 }
 const roomKey=direct?'dm':lesson?room:'lobby'
 const enabled=!!(ready&&client&&me)
 const inbox=enabled&&ctx.inbox
 const subscriptions=[]
 const names=new Map(),rows=new Map(),parents=new Map()
 if(unreadOwner!==me){unread.clear();unreadOwner=me}
 if(!inbox&&direct)unread.delete(peer)
 if(ctx.profile&&me)names.set(me,ctx.profile)
 const name=id=>names.get(id)?.nickname||'同学'
 const avatar=id=>`<span class="hwc-face">${ctx.avatar(Number(names.get(id)?.avatar)||0)}</span>`
 const nameTag=id=>`<bdi>${esc(name(id))}</bdi> <small>· ${esc(id.slice(0,6))}</small>`
 const controller=new AbortController()
 const listen=(el,type,fn,capture=false)=>el.addEventListener(type,fn,{capture,signal:controller.signal})
 let disposed=false,channel=null,live=false,older=false,loading=false,hydrating=true,refreshQueued=false,loadFailed=false,reply=null,sending=false,newCount=0
 let recents=[],recentsError=false,dialogVersion=0,searchTimer,poll,channelWait,muteTimer,lastRefresh=0
 let dialogMode='',memberQuery='',recentVersion=0,reportLimit=20
 let searchIds=null,readFrame=0,confirmedThrough=null,requestedThrough=0
 const out=()=>disposed||!host.isConnected
 function alert(msg){if(!disposed)ctx.toast(msg)}
 function title(){
  return direct?(names.has(peer)?name(peer)+' · '+peer.slice(0,6):'一对一私信'):lesson?('第 '+lesson.serial+' 课 · '+lesson.title):'交流大厅'
 }
 const descriptor=direct?'仅双方可见。被举报的消息可由管理员查看。':lesson?'这节课的提问和解答，所有登录学员可见。':'和同学聊电路、调试经验和硬件学习方法。'
 const modButton=`<button class="hwc-navItem" data-cmd="mod">${chatIcon('shield')}<span>举报处理</span></button>`
 const navItems=`<a class="hwc-navItem" href="#chat" ${roomKey==='lobby'?'aria-current="page"':''}>${chatIcon('lobby')}<span>交流大厅</span></a>
 <button class="hwc-navItem" data-cmd="lessons" ${lesson?'aria-current="page"':''}>${ic('book',21)}<span>课程讨论</span>${ic('right',15)}</button>
 <button class="hwc-navItem" data-cmd="people" ${direct?'aria-current="page"':''}>${chatIcon('mail')}<span>私信</span><span class="hwc-count" hidden></span>${ic('right',15)}</button>
 ${mod&&enabled?modButton:''}`
 root.innerHTML=`<div class="wrap hwc">
 <div class="hwc-frame panel">
  <div class="hwc-rail">
   <h1>学习交流</h1>
   <div class="hwc-nav">${navItems}</div>
   ${enabled?`<div class="hwc-recents"><div class="hwc-recentTitle">最近私信<button data-cmd="people" aria-label="找同学">${ic('search',16)}</button></div><div class="hwc-recentList">正在读取…</div></div>
   <div class="hwc-me">${avatar(me)}<span>${nameTag(me)}</span></div>`:''}
  </div>
  <section class="hwc-room">
    <div class="hwc-top">
     <div class="hwc-heading"><h2></h2><p>${descriptor}</p></div>
     <div class="hwc-topTools">
       ${lesson?`<a class="hwc-course" href="#lesson/${lesson.id}/1">${ic('back',15)}回到课程</a>`:''}
       ${enabled?`<button class="hwc-status" data-cmd="refresh" title="刷新对话" aria-label="刷新对话"><i></i><span>连接中</span>${ic('repeat',16)}</button>`:''}
     </div>
    </div>
    <div class="hwc-flow">
      <div class="hwc-scroll" role="region" tabindex="0" aria-label="对话记录"><div class="hwc-history"></div></div>
      <button class="hwc-jump" data-cmd="bottom" hidden></button>
    </div>
    ${enabled?`<form class="hwc-composer">
     <div class="hwc-quote" hidden><span></span><button type="button" aria-label="取消回复" data-cmd="clear">${ic('close',18)}</button></div>
     <textarea name="body" rows="2" maxlength="1000" aria-label="消息内容" placeholder="${direct?'写一条私信':lesson?'说说哪一步没有看懂，或分享你的解法':'分享一次调试，或问一个具体问题'}"></textarea>
     <div class="hwc-bottom"><span class="hwc-help">Enter 发送，Shift + Enter 换行</span><span class="hwc-meter">0 / 1000</span><button class="btn" type="submit" disabled>${chatIcon('send',17)}发送</button></div>
     <p class="hwc-error" role="status" hidden></p>
    </form>`:''}
    <span class="hwc-sr" aria-live="polite"></span>
  </section>
 </div>
 <dialog aria-labelledby="hwc-dialogTitle"><div class="hwc-dHead"><h2 id="hwc-dialogTitle"></h2><button aria-label="关闭" data-cmd="close">${ic('close',21)}</button></div><div class="hwc-dBody"></div></dialog>
 </div>`
 const host=root.querySelector('.hwc'),$=s=>host.querySelector(s),all=s=>[...host.querySelectorAll(s)]
 const history=$('.hwc-history'),scroll=$('.hwc-scroll'),dlg=$('dialog'),dBody=$('.hwc-dBody')
 const form=$('.hwc-composer'),input=$('textarea'),submit=$('[type=submit]')
 $('.hwc-heading h2').textContent=title()
 function popup(mode,text,html){
  dialogMode=mode;dialogVersion++
  $('#hwc-dialogTitle').textContent=text
  dBody.innerHTML=html;dlg.scrollTop=0
  if(!dlg.open)dlg.showModal()
 }
 function close(){dialogVersion++;dialogMode='';dlg.close();dBody.replaceChildren()}
 function dialogError(e,fallback){
  const el=$('.hwc-dBody .hwc-error')
  if(el){el.textContent=friendly(e,fallback);el.hidden=false}
 }
 function empty(heading,info,buttons=''){
  return `<div class="hwc-empty"><span>${lesson?ic('book',31):chatIcon(direct?'mail':'lobby',33)}</span><h3>${esc(heading)}</h3><p>${esc(info)}</p>${buttons}</div>`
 }
 function guest(){
  history.innerHTML=ready?empty('登录后参与交流','用账号参与讨论、查看历史消息，或向同学发送私信。','<button class="btn" data-cmd="login">登录后继续</button>'):empty('交流服务尚未启用','你可以先继续学习课程，学习记录会保存在当前浏览器。','<a class="btn" href="#home">返回学习路线</a>')
 }
 function repaintNames(){
  if(out())return
  const follow=atEnd()
  $('.hwc-heading h2').textContent=title()
  if($('.hwc-me'))$('.hwc-me').innerHTML=avatar(me)+'<span>'+nameTag(me)+'</span>'
  if(follow)bottom()
 }
 async function getProfiles(ids,force=false){
  const missing=[...new Set(ids)].filter(id=>uuid(id)&&(force||!names.has(id)))
  for(let off=0;off<missing.length;off+=35){
   const data=await result(client.from('profiles').select(profileFields).in('id',missing.slice(off,off+35)))
   if(disposed)return
   data.forEach(p=>names.set(p.id,p))
  }
 }
 function searchInput(placeholder){return `<label class="hwc-find">${ic('search',17)}<input autocomplete="off" type="search" aria-label="${placeholder}" placeholder="${placeholder}" maxlength="60"></label><div class="hwc-hits"></div>`}
 function lessonsList(){
  popup('lessons','选择要讨论的课程',searchInput('输入课序或知识点'))
  const field=$('.hwc-find input')
  const normal=s=>s.normalize('NFKC').replace(/\s/g,'').toLowerCase()
  function list(){
   const q=normal(field.value)
   const items=lessons.filter(c=>normal(c.serial+' '+c.title).includes(q))
   $('.hwc-hits').innerHTML=items.map(c=>`<a class="hwc-courseRow" href="#chat/lesson/${c.id}"><small>${esc(c.serial)}</small><span>${esc(c.title)}</span>${ic('right',15)}</a>`).join('')||'<p>没有找到课程，试着缩短关键词。</p>'
  }
  field.oninput=list;list();field.focus()
 }

 const unreadPeers=()=>inbox?inbox.peers().filter(id=>uuid(id)&&id!==me):[...unread]
 const badgeText=n=>n>99?'99+':String(n)
 function peers(list,tools=false){
  return list.filter(id=>uuid(id)&&id!==me).map(id=>{
   const muted=Date.parse(names.get(id)?.muted_until)>Date.now()
   const count=inbox?inbox.count(id):0
   const badge=count?`<span class="hwc-personCount" aria-label="${esc(count)} 条未读私信">${esc(badgeText(count))}</span>`:!inbox&&unread.has(id)?'<i aria-label="新私信"></i>':''
   return `<div class="hwc-peer"><a href="#chat/dm/${id}" ${id===peer?'aria-current="page"':''}>${avatar(id)}<span>${nameTag(id)}</span>${badge}</a>${tools&&mod?`<button class="hwc-warning" data-mute="${id}">${muted?'解禁':'禁言'}</button>`:''}</div>`
  }).join('')
 }
 function recentContent(tools){
  const ids=[...new Set([...unreadPeers(),...recents])]
  return peers(ids,tools)||(recentsError?'未能读取私信。<button class="link" data-cmd="recent">重试</button>':'还没有私信。<button class="link" data-cmd="find">搜索同学</button>')
 }
 function searchContent(){
  const matches=new Set(searchIds)
  const ids=[...new Set([...unreadPeers().filter(id=>matches.has(id)),...matches])]
  return peers(ids,true)||'<p>没有匹配的同学，试着缩短昵称。</p>'
 }
 function recentView(){
  if(out())return
  $('.hwc-recentList').innerHTML=recentContent(false)
  const c=$('.hwc-count'),count=inbox?inbox.count():unread.size
  c.hidden=!count
  c.textContent=count?badgeText(count):''
  c.setAttribute('aria-label',inbox?count+' 条未读私信':count+' 位同学发来新私信')
  if(dialogMode==='people'){
   if(!$('.hwc-find input').value.trim())$('.hwc-hits').innerHTML=recentContent(true)
   else if(searchIds)$('.hwc-hits').innerHTML=searchContent()
  }
 }
 function countsChanged(){
  if(out())return
  recentView()
  const missing=unreadPeers().filter(id=>!names.has(id))
  if(missing.length)getProfiles(missing).then(recentView).catch(()=>{})
  catchUp()
  scheduleRead()
 }
 function catchUp(){
  if(!direct||!inbox?.latest||loading||loadFailed||confirmedThrough===null)return
  const id=Number(inbox.latest(peer))
  // A summary can arrive without its Realtime event. Fetch once per missing ID.
  if(id>confirmedThrough&&id>requestedThrough&&!rows.has(String(id))){
   requestedThrough=id
   load()
  }
 }
 async function getRecent(){
  const seq=++recentVersion
  try{
   const data=await result(client.rpc('recent_chats'))
   if(disposed||seq!==recentVersion)return
   const ids=data.map(m=>m.peer_id).filter(uuid)
   if(direct&&!ids.includes(peer))ids.unshift(peer)
   await getProfiles([me,...ids,...unreadPeers()],true)
   if(disposed||seq!==recentVersion)return
   recents=ids;recentsError=false
   repaintNames();compose()
  }catch{recentsError=true}
  if(seq===recentVersion)recentView()
 }
 function people(){
  if(!enabled){if(ready)ctx.login();else alert('交流服务尚未启用');return}
  searchIds=null
  popup('people','私信',searchInput('输入昵称查找同学'))
  const field=$('.hwc-find input'),list=$('.hwc-hits')
  list.innerHTML=recentContent(true)
  let seq=0
  field.oninput=()=>{
   const q=field.value.trim(),v=++seq
   searchIds=null
   clearTimeout(searchTimer)
   if(!q){list.innerHTML=recentContent(true);return}
   list.textContent='正在搜索…'
   searchTimer=setTimeout(async()=>{
    try{
     const match=q.replace(/[\\%_]/g,'\\$&')
     const data=await result(client.from('profiles').select(profileFields).neq('id',me).ilike('nickname','%'+match+'%').order('nickname').limit(25))
     if(disposed||v!==seq||!list.isConnected)return
     data.forEach(p=>names.set(p.id,p))
     searchIds=data.map(p=>p.id)
     list.innerHTML=searchContent()
    }catch{if(v===seq)list.textContent='搜索失败，请重新输入昵称。'}
   },320)
  }
  field.focus()
 }
 function matches(m){
  if(!m||!m.id||!uuid(m.user_id)||m.room!==roomKey)return false
  return direct?(m.user_id===me&&m.recipient_id===peer)||(m.user_id===peer&&m.recipient_id===me):m.recipient_id==null
 }
 function messages(){
  let q=client.from('messages').select(fields).eq('room',roomKey)
  if(direct)q=q.or(`and(user_id.eq.${me},recipient_id.eq.${peer}),and(user_id.eq.${peer},recipient_id.eq.${me})`)
  return q
 }
 function get(id){return rows.get(String(id))||parents.get(String(id))}
 function remember(m,index=rows){
  if(!matches(m))return
  const key=String(m.id),prev=get(key)
  // A delayed history request must not revive a removed message.
  index.set(key,prev?.deleted&&!m.deleted?prev:m)
  if(index===rows)parents.delete(key)
 }
 function renderItem(m){
  const own=m.user_id===me,id=esc(m.id),sent=timeLabel(m.created_at)
  const who=own?'我':nameTag(m.user_id)
  const reference=m.reply_to&&get(m.reply_to)
  const quote=!m.deleted&&m.reply_to?`<div class="hwc-cite">${!reference?'引用的消息暂不可用':reference.deleted?'引用的消息已删除':`<bdi>${esc(name(reference.user_id))}</bdi>　${esc(clip(reference.body))}`}</div>`:''
  const actions=m.deleted?'':`<div class="hwc-actions">
   <button data-reply="${id}">${chatIcon('reply',14)}回复</button>
   ${!own&&!direct?`<a href="#chat/dm/${m.user_id}">私信</a>`:''}
   ${!own?`<button data-report="${id}">举报</button>`:''}
   ${own||mod&&!direct?`<button data-remove="${id}">删除</button>`:''}
   ${mod&&!own?`<button data-mute="${m.user_id}">${Date.parse(names.get(m.user_id)?.muted_until)>Date.now()?'解禁':'禁言'}</button>`:''}
  </div>`
  return `<article class="hwc-msg${own?' mine':''}" data-mid="${id}">${avatar(m.user_id)}<div class="hwc-msgMain">
   <div class="hwc-by"><span>${who}</span><time>${esc(sent)}</time></div>
   ${m.deleted?'<div class="hwc-gone">消息已删除</div>':`<div class="hwc-bubble">${quote}<div dir="auto">${esc(m.body)}</div></div>`}
   ${actions}</div></article>`
 }
 function atEnd(){return scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<2}
 // A badge change alone is not proof that the corresponding message is on screen.
 function scheduleRead(){
  if(!inbox||!direct||readFrame||out())return
  readFrame=requestAnimationFrame(()=>{
   readFrame=0
   if(out()||hydrating||loading||refreshQueued||loadFailed||!atEnd()||!scroll.clientHeight)return
   if(document.visibilityState!=='visible'||!document.hasFocus()||document.querySelector('dialog[open]'))return
   const box=scroll.getBoundingClientRect()
   if(box.bottom<=0||box.top>=window.innerHeight)return
   let latest=0
   for(const m of rows.values()){
    if(!m.deleted&&m.user_id===peer&&m.recipient_id===me)latest=Math.max(latest,Number(m.id))
   }
   if(!latest||!Number.isSafeInteger(latest)||latest<Number(inbox.latest?.(peer)))return
   if(!history.querySelector('[data-mid="'+latest+'"] .hwc-bubble'))return
   Promise.resolve(inbox.read(peer,latest)).catch(()=>{})
  })
 }
 function scrollState(){
  const jump=$('.hwc-jump')
  jump.hidden=atEnd()
  if(jump.hidden){newCount=0;scheduleRead()}
  else jump.textContent=newCount?newCount+' 条新消息 ↓':'回到最新 ↓'
 }
 function bottom(){
  scroll.scrollTop=scroll.scrollHeight
  scrollState()
 }
 function paint(options={}){
  if(out())return
  const follow=options.force||(!options.prepend&&atEnd())
  const box=scroll.getBoundingClientRect()
  const anchor=!follow&&all('[data-mid]').find(el=>el.getBoundingClientRect().bottom>box.top)
  const before=anchor&&anchor.getBoundingClientRect().top
  const items=[...rows.values()].sort((a,b)=>Number(a.id)-Number(b.id))
  if(!items.length){
   history.innerHTML=loadFailed?empty('暂时没有连上讨论区','请检查网络连接，再刷新对话。','<button class="btn secondary" data-cmd="refresh">重新加载</button>'):hydrating?empty('正在加载消息','请稍候…'):direct?empty('开始对话','你可以先介绍自己正在学习的内容。'):empty(lesson?'来问这节课的第一个问题':'打开话题，从手上的电路开始',lesson?'写下题目条件、你的思路和卡住的那一步，大家会更容易帮到你。':'你在做哪个实验？描述接法、测量结果和预期的差别，让大家一起排查。')
   return
  }
  let day='',html=older?`<button class="hwc-earlier" data-cmd="older" ${loading?'disabled':''}>${loading?'正在加载…':'查看更早消息'}</button>`:''
  const today=dateLabel(Date.now())
  items.forEach(m=>{
   const next=dateLabel(m.created_at)
   if(day!==next){day=next;html+='<div class="hwc-date">'+esc(next===today?'今天':next)+'</div>'}
   html+=renderItem(m)
  })
  history.innerHTML=html
  if(follow)bottom()
  else if(anchor){
   const same=all('[data-mid]').find(el=>el.dataset.mid===anchor.dataset.mid)
   if(same)scroll.scrollTop+=same.getBoundingClientRect().top-before
  }
  if(!follow){
   if(options.incoming)newCount++
   scrollState()
  }
 }
 async function hydrate(items){
  const need=[...new Set(items.map(m=>m.reply_to).filter(id=>id&&!get(id)))]
  if(need.length){
   try{
    const refs=await result(messages().in('id',need))
    if(out())return
    for(const m of refs)if(!rows.has(String(m.id)))remember(m,parents)
   }catch{/* The reply remains visible even if the original is unavailable. */}
  }
  try{
   await getProfiles(items.flatMap(m=>[m.user_id,get(m.reply_to)?.user_id]))
  }catch{/* A missing profile falls back to its short account identifier. */}
 }
 async function load(more=false){
  if(loading){if(!more)refreshQueued=true;return}
  if(out())return
  loading=true
  if(more&&$('.hwc-earlier'))$('.hwc-earlier').disabled=true
  const initial=hydrating
  try{
   let q=messages().order('id',{ascending:false}).limit(pageSize+1)
   if(more)q=q.lt('id',Math.min(...[...rows.keys()].map(Number)))
   const data=await result(q)
   if(out())return
   const list=data.slice(0,pageSize).filter(matches)
   // Fill gaps back to the last successful history fetch, not the newest live
   // event. Keep older pages in place, including the reader's scroll anchor.
   if(!more&&confirmedThrough!==null&&data.length>pageSize){
    let cursor=Number(data[pageSize-1].id)
    const limit=pageSize*4
    while(cursor>confirmedThrough){
     const chunk=await result(messages().lt('id',cursor).order('id',{ascending:false}).limit(limit))
     if(out())return
     for(const m of chunk)if(matches(m)&&Number(m.id)>confirmedThrough)list.push(m)
     const next=Number(chunk.at(-1)?.id)
     if(chunk.length<limit||next>=cursor)break
     cursor=next
    }
   }
   if(more||confirmedThrough===null)older=data.length>pageSize
   list.forEach(m=>remember(m))
   for(let i=0;i<list.length;i+=pageSize){
    await hydrate(list.slice(i,i+pageSize))
    if(out())return
   }
   if(!more)confirmedThrough=Math.max(confirmedThrough||0,Number(list[0]?.id)||0)
   lastRefresh=Date.now();loadFailed=false
  }catch{
   loadFailed=true
   if(rows.size)alert('暂时无法读取历史记录，请稍后刷新。')
  }finally{
   loading=false;hydrating=false
   if(!out()){
    paint({force:initial,prepend:more});status()
    if(refreshQueued){refreshQueued=false;load()}
    else catchUp()
   }
  }
 }

 function status(){
  const follow=atEnd()
  const label=$('.hwc-status')
  label.classList.toggle('live',live&&!loadFailed)
  label.querySelector('span').textContent=loadFailed?'刷新失败':live?'实时连接':channelWait?'连接中':'定时刷新'
  if(follow)bottom()
 }
 async function changed({new:m,eventType}){
  if(out()||!m||!m.id)return
  if(m.room==='dm'&&eventType==='INSERT'){
   const id=m.user_id===me?m.recipient_id:m.user_id
   if(!uuid(id)||!(m.user_id===me||m.recipient_id===me))return
   recents=[id,...recents.filter(x=>x!==id)]
   if(!inbox&&m.user_id!==me&&peer!==id){
    unread.add(id)
    alert('收到新私信，可在「私信」中查看。')
   }
   recentView()
   if(!names.has(id))getProfiles([id]).then(recentView).catch(()=>{})
  }
  if(!matches(m))return
  const id=String(m.id)
  const exists=rows.has(id),incoming=eventType==='INSERT'&&!exists&&m.user_id!==me
  if(eventType!=='INSERT'&&!exists){
   if(parents.has(id)){remember(m,parents);paint()}
   return
  }
  remember(m)
  if(reply&&String(reply.id)===id&&m.deleted)clearReply()
  await hydrate([m])
  if(out())return
  if(incoming)$('.hwc-sr').textContent='收到 '+name(m.user_id)+' 的新消息'
  paint({incoming})
 }
 function refresh(){
  if(out())return
  load();getRecent()
 }
 function connect(){
  channelWait=setTimeout(()=>{channelWait=null;if(!out())status()},10000)
  const track=filter=>channel.on('postgres_changes',{event:'*',schema:'public',table:'messages',filter},changed)
  try{
   channel=client.channel('hwc-'+Date.now()+'-'+Math.random().toString(36).slice(2))
   if(!direct)track('room=eq.'+roomKey)
   if(!inbox)track('recipient_id=eq.'+me)
   if(direct)track('user_id=eq.'+me)
   channel.subscribe(state=>{
    if(out())return
    clearTimeout(channelWait);channelWait=null
    live=state==='SUBSCRIBED';status()
    if(live)refresh()
   })
  }catch{clearTimeout(channelWait);channelWait=null;status()}
  poll=setInterval(()=>{if(!out()&&!document.hidden&&(!live||loadFailed))refresh()},30000)
  listen(document,'visibilitychange',()=>{
   if(document.hidden)return
   if(Date.now()-lastRefresh>20000)refresh()
   scheduleRead()
  })
  listen(window,'online',refresh)
 }
 function error(message=''){
  const el=$('.hwc-error')
  el.hidden=!message;el.textContent=message
 }
 function compose(){
  if(out())return
  const until=Date.parse(names.get(me)?.muted_until),muted=until>Date.now()
  clearTimeout(muteTimer)
  if(muted){
   muteTimer=setTimeout(getRecent,Math.min(2147483000,until-Date.now()+500))
   error('暂时无法发言，预计 '+new Date(until).toLocaleString('zh-CN')+' 恢复。')
  }else if($('.hwc-error').textContent.startsWith('暂时无法发言，预计'))error()
  submit.disabled=muted||sending||!input.value.trim()||input.value.length>1000
  input.readOnly=sending
  $('.hwc-meter').textContent=input.value.length+' / 1000'
 }
 function clearReply(){
  reply=null;$('.hwc-quote').hidden=true;$('.hwc-quote span').textContent=''
 }
 async function send(e){
  e.preventDefault()
  const body=input.value.trim()
  if(!body||sending||submit.disabled)return
  sending=true;compose();error()
  try{
   const values={room:roomKey,body,reply_to:reply?.id||null,recipient_id:direct?peer:null}
   const item=await result(client.from('messages').insert(values).select(fields).single())
   if(out())return
   remember(item);input.value='';clearReply()
   paint({force:true})
   if(direct){recents=[peer,...recents.filter(x=>x!==peer)];recentView()}
  }catch(e){
   if(out())return
   error(friendly(e,'发送未确认，请检查对话后再重试。'))
   if(/muted/i.test(e?.message))getRecent()
  }finally{
   sending=false
   if(!out()){compose();input.focus({preventScroll:true})}
  }
 }
 function confirmAction(title,detail,label,run){
  popup('confirm',title,`<form><p>${esc(detail)}</p><div class="hwc-options"></div><p class="hwc-error" role="status" hidden></p><div class="hwc-commands"><button type="button" data-cmd="close">取消</button><button type="submit" class="btn">${esc(label)}</button></div></form>`)
  const v=dialogVersion,button=dBody.querySelector('[type=submit]')
  dBody.querySelector('form').onsubmit=async e=>{
   e.preventDefault()
   if(button.disabled)return
   button.disabled=true
   try{
    const msg=await run(new FormData(e.target))
    if(out())return
    if(v===dialogVersion&&dlg.open)close()
    alert(msg)
   }catch(e){
    if(v===dialogVersion){dialogError(e,'操作未完成，请稍后再试。');button.disabled=false}
   }
  }
 }
 function remove(id){
  confirmAction('删除这条消息？','消息会从对话中移除，删除后无法恢复。','确认删除',async()=>{
   await result(client.rpc('remove_message',{message_id:id}))
   if(out())return
   const m=get(id)
   if(m){m.deleted=true;m.body='';if(reply&&String(reply.id)===id)clearReply();paint()}
   return '已删除消息'
  })
 }
 function report(id){
  confirmAction('举报消息','举报后管理员可查看这条消息和举报理由。'+(direct?'其余私信不会随本次举报提交。':''),'提交举报',async data=>{
   const reason=String(data.get('reason')).trim()
   if(!reason)throw new Error('empty')
   await result(client.from('reports').insert({message_id:id,reason}))
   return '已提交举报，等待管理员处理。'
  })
  $('.hwc-options').innerHTML='<textarea name="reason" rows="4" aria-label="举报理由" maxlength="300" required placeholder="请简要说明原因，最多 300 字"></textarea>'
  const note=$('.hwc-options textarea')
  note.oninput=()=>note.setCustomValidity(note.value.trim()?'':'请填写举报理由。')
  note.focus()
 }
 function mute(id){
  if(!uuid(id)||me===id||!mod)return
  const until=Date.parse(names.get(id)?.muted_until)
  confirmAction('管理发言权限',name(id)+' · '+id.slice(0,6)+(until>Date.now()?' 已禁言至 '+new Date(until).toLocaleString('zh-CN'):'，操作会影响所有聊天室和私信。'),'确认修改',async data=>{
   const hours=Number(data.get('hours'))
   await result(client.rpc('mute_user',{target_id:id,hours}))
   const p=names.get(id)
   if(p)p.muted_until=hours?new Date(Date.now()+hours*3600e3).toISOString():null
   paint();return hours?'已禁言 '+hours+' 小时':'已解除禁言'
  })
  $('.hwc-options').innerHTML=`<select name="hours" aria-label="禁言时长"><option value="1">禁言 1 小时</option><option value="24">禁言 24 小时</option><option value="168">禁言 7 天</option><option value="0" ${until>Date.now()?'selected':''}>解除禁言</option></select>`
 }
 async function moderation(){
  if(!mod||!enabled)return
  popup('mod','待处理的举报','<p>正在加载…</p>')
  const v=dialogVersion
  try{
   const reports=await result(client.from('reports').select('id,message_id,reported_user_id,reason,created_at').eq('resolved',false).order('id',{ascending:false}).limit(reportLimit+1))
   if(out()||v!==dialogVersion)return
   if(!reports.length){dBody.innerHTML='<p>暂无待处理的举报。</p>';return}
   const list=reports.slice(0,reportLimit),msgs=new Map()
   for(let i=0;i<list.length;i+=25){
    const records=await result(client.from('messages').select(fields).in('id',list.slice(i,i+25).map(r=>r.message_id)))
    if(out()||v!==dialogVersion)return
    records.forEach(m=>msgs.set(m.id,m))
   }
   await getProfiles(list.map(r=>r.reported_user_id),true)
   if(out()||v!==dialogVersion)return
   dBody.innerHTML=list.map(r=>{
    const m=msgs.get(r.message_id),id=r.reported_user_id
    return `<article class="hwc-review"><small>${esc(dateLabel(r.created_at)+' '+timeLabel(r.created_at))} · ${m?.room==='dm'?'私信':'对话'}</small>
     <p>举报理由　${esc(r.reason)}</p>
     <div><b>${uuid(id)?nameTag(id):'原作者'}</b><p>${m?(m.deleted?'消息已删除':esc(m.body)):'消息已隐藏或不存在'}</p></div>
     <div class="hwc-commands">${m&&!m.deleted?`<button data-remove="${esc(m.id)}">删除消息</button>`:''}
     ${uuid(id)&&me!==id?`<button data-mute="${id}">发言权限</button>`:''}<button data-resolve="${esc(r.id)}">标为已处理</button></div></article>`
   }).join('')+(reports.length>reportLimit?'<button class="link" data-cmd="moreReports">查看更多举报</button>':'')
  }catch{if(v===dialogVersion)dBody.innerHTML='<p>读取失败，请稍后再试。</p><button class="link" data-cmd="mod">重试</button>'}
 }

 listen(host,'click',async e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const d=b.dataset
  switch(d.cmd){
   case 'close':close();return
   case 'login':ctx.login();return
   case 'people':people();return
   case 'lessons':lessonsList();return
   case 'find':people();return
   case 'recent':getRecent();return
   case 'refresh':
    refresh()
    if(inbox)Promise.resolve(inbox.refresh()).catch(()=>{})
    return
   case 'older':load(true);return
   case 'bottom':bottom();return
   case 'clear':clearReply();input.focus();return
   case 'mod':reportLimit=20;moderation();return
   case 'moreReports':reportLimit+=20;moderation();return
  }
  if(!enabled)return
  if(d.reply){
   reply=get(d.reply)
   if(!reply||reply.deleted)return clearReply()
   $('.hwc-quote span').textContent='回复 '+name(reply.user_id)+'　'+clip(reply.body)
   $('.hwc-quote').hidden=false;input.focus()
  }else if(d.report)report(d.report)
  else if(d.remove)remove(d.remove)
  else if(d.mute)mute(d.mute)
  else if(mod&&d.resolve){
   b.disabled=true
   const v=dialogVersion
   try{
    await result(client.from('reports').update({resolved:true}).eq('id',d.resolve))
    if(v===dialogVersion&&!out()&&dlg.open)moderation()
   }catch{alert('未能更新举报状态，请稍后重试。');b.disabled=false}
  }
 })
 listen(dlg,'cancel',()=>{dialogMode='';dialogVersion++;dBody.replaceChildren()})
 listen(dlg,'click',e=>{
  if(e.target!==dlg)return
  const r=dlg.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 })
 if(enabled){
  if(ctx.identity)listen(window,'hw-profile-ready',()=>{
   const current=ctx.identity()
   if(out()||current.profile?.id!==me)return
   names.set(me,current.profile)
   mod=current.mod
   const button=$('.hwc-nav [data-cmd="mod"]')
   if(mod&&!button)$('.hwc-nav').insertAdjacentHTML('beforeend',modButton)
   if(!mod&&button)button.remove()
   repaintNames();recentView();paint()
  })
  listen(form,'submit',send)
  listen(input,'input',compose)
  listen(input,'keydown',e=>{
   if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229||matchMedia('(pointer:coarse)').matches)return
   e.preventDefault()
   if(!submit.disabled)form.requestSubmit()
  })
  listen(scroll,'scroll',scrollState)
  if(inbox){
   subscriptions.push(inbox.onMessage(changed),inbox.onCounts(countsChanged))
   if(inbox.onReconnect)subscriptions.push(inbox.onReconnect(refresh))
   if(direct){
    listen(window,'focus',scheduleRead)
    listen(window,'scroll',scheduleRead)
    listen(document,'close',scheduleRead,true)
    listen(window,'resize',scrollState)
   }
   recentView()
  }
  compose();paint();connect();refresh()
  if(ctx.openInbox)people()
 }else guest()
 return ()=>{
  disposed=true;controller.abort()
  if(readFrame)cancelAnimationFrame(readFrame)
  for(const unsubscribe of subscriptions)unsubscribe?.()
  clearTimeout(searchTimer);clearTimeout(channelWait);clearTimeout(muteTimer);clearInterval(poll)
  if(dlg.open)dlg.close()
  if(channel)Promise.resolve(client.removeChannel(channel)).catch(()=>{})
  rows.clear();parents.clear();names.clear()
 }
}
window.community={mount}
})()
