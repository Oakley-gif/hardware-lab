// Auth, session changes and learning records use independent namespaces.
;(() => {
'use strict'
const palette=[['#cfe3ff','#2258bc'],['#e1d9ff','#7648c6'],['#c6f5e8','#007762'],['#ffe5b7','#ad5c00'],['#c4ecfa','#06779f'],['#ffdce6','#bd4264'],['#e0ebba','#547026'],['#e2e7f0','#425372']]
function avatar(i){
 const j=Number.isInteger(i)&&i>=0&&i<8?i:0
 const [bg,ink]=palette[j]
 const extras=['M20 14V8m-2 0h4','M13 14L9 9M27 14l4-5','M17 14V9h6v5','M12 16V9l6 5m4 0 6-5v7','M15 14V9m10 5V9','M16 14l-2-4m6 4V7m4 7 2-4','M16 14l5-7 3 7','M10 17l-3-5m23 5 3-5']
 return `<span class="hwFace" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="${bg}"/><g stroke="${ink}" fill="none" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="${extras[j]}"/><rect x="8" y="14" width="24" height="16" rx="7" fill="white"/><path d="M5 20v4m30-4v4M15 20v3M25 20v3m-7 3h4"/></g></svg></span>`
}
const $=s=>document.querySelector(s)
const emptyProgress=o=>!o||(!o.done?.length&&!o.lab?.length&&!o.pass?.length&&!o.stars?.length&&!o.chapterStars?.length&&!o.right?.length&&!o.wrong?.length&&!o.partStars?.length&&!o.identify?.length&&!o.solved?.length&&!o.calcWrong?.length&&!['values','notes','manual','project','step','compare','drills','studio'].some(k=>Object.keys(o[k]||{}).length))
const storageKey='hwlab-session-v1'
const returnKey='hwlab-return-v1'
// OAuth provider tokens are unnecessary after the Supabase session is created.
const storage={
 getItem(k){return localStorage.getItem(k)},
 removeItem(k){localStorage.removeItem(k)},
 setItem(k,v){
  if(k===storageKey){
   const obj=JSON.parse(v)
   delete obj.provider_token;delete obj.provider_refresh_token
   v=JSON.stringify(obj)
  }
  localStorage.setItem(k,v)
 }
}
const ghLogo='<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.55v-2.17c-3.23.7-3.9-1.38-3.9-1.38-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.11-.75.41-1.26.74-1.55-2.57-.29-5.28-1.29-5.28-5.73 0-1.27.45-2.3 1.2-3.11-.12-.3-.52-1.48.12-3.07 0 0 .98-.31 3.19 1.19a11.2 11.2 0 0 1 5.80 0c2.21-1.5 3.18-1.19 3.18-1.19.65 1.59.25 2.77.13 3.07a4.49 4.49 0 0 1 1.2 3.11c0 4.46-2.71 5.43-5.3 5.72.42.37.79 1.08.79 2.18v3.18c0 .3.21.66.8.55A11.6 11.6 0 0 0 12 .7Z"/></svg>'
window.hwAccount=({pop,toast,esc,ic,change,replace,read,guest,redraw,go})=>{
 const cfg=window.hardwareCloud||{},modal=$('#modal')
 let client=null,user=null,profile=null,mod=false,sync=null,epoch=0,authError='',pending=null
 let profileRequest=0
 const ready=!!(window.supabase&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(cfg.url)&&/^sb_publishable_[\w-]+$/.test(cfg.key)&&cfg.github)
 const status=()=>user?(sync?.status()||'正在加载账号'):'进度保存在当前浏览器'
 const name=()=>profile?.nickname||'硬件学习者'
 const startHint=()=>{
  if(user&&sync){
   const state=status()
   if(['正在同步','尚未同步','有修改待同步'].includes(state))return '正在同步学习进度，可以先选课学习。'
   if(!['已同步','等待学习记录'].includes(state))return '当前显示本机进度。'+state+'。'
  }
  return '先认元件、接通第一条回路，再学模电、数电和 FPGA。'
 }
 function changed(text=status()){
  document.querySelectorAll('[data-sync-label]').forEach(el=>el.textContent=text)
  const hint=$('[data-start-hint]')
  if(hint)hint.textContent=startHint()
  const note=$('#accountStatus')
  if(text==='已同步'&&user&&location.hash==='#rank')window.dispatchEvent(new Event('hw-progress-synced'))
  if(note)note.textContent=user?'个人学习记录 · '+text:'进度保存在当前浏览器'
 }
 function header(){
  if(user)return `<button class="avatar" data-act="profile" aria-label="账号与学习档案">${avatar(profile?.avatar)}${ic('down',13)}</button>`
  return `<button class="hwSign" data-act="login">登录</button><button class="avatar" data-act="profile" aria-label="游客学习档案"><img src="art/avatar.svg" width="36" alt=""></button>`
 }
 function panel(){
  if(!user)return `<div class="hwBanner panel"><div>${avatar(0)}<div><b>游客学习</b><p>当前记录只存在这个浏览器。登录后可选择导入，换设备也能接着学。</p></div></div><button class="btn" data-act="login">登录</button></div>`
  return `<div class="hwBanner panel"><div>${avatar(profile?.avatar)}<div><b>${esc(name())}</b><p>学习记录 · <span data-sync-label>${esc(status())}</span></p></div></div><button class="btn secondary" data-act="profile">账号管理</button></div>`
 }
 function login(){
  if(user){show();return}
  pop('登录硬件研习社',`<section class="hwAuth"><div class="hwWelcome">${avatar(2)}${avatar(0)}${avatar(3)}</div><h3>和同学一起学硬件</h3><p>同步学习进度和笔记，参与课程讨论，也能给同学发私信。</p>
  ${ready?`<button id="ghStart" class="btn">${ghLogo}使用 GitHub 登录</button><p class="hwFine">首次授权会用 GitHub 身份和邮箱创建账号。其他学员看到的是站内昵称和头像。登录后学习记录会同步到云端，游客记录由你选择是否导入。</p>`:'<p class="hwWarn">账号服务尚未启用。你可以继续学习，进度会保存在本浏览器。</p>'}
  <p id="hwErr" role="alert">${esc(authError)}</p><button class="link" data-act="close">继续以游客身份学习</button></section>`)
  if($('#ghStart'))$('#ghStart').onclick=async e=>{
   e.currentTarget.disabled=true
   try{
    sessionStorage.setItem(returnKey,location.hash||'#me')
    const redirectTo=new URL('./',location.href).href
    const {error}=await client.auth.signInWithOAuth({provider:'github',options:{redirectTo}})
    if(error)throw error
   }catch{if($('#hwErr'))$('#hwErr').textContent='无法打开 GitHub，请确认网络和浏览器存储可用后重试。';if($('#ghStart'))$('#ghStart').disabled=false}
  }
 }
 function show(){
  if(!user)return login()
  pop('账号与学习档案',`<div class="hwUser"><div class="hwIdentity">${avatar(profile?.avatar)}<div><h3>${esc(name())}</h3><small>${mod?'社区管理员':'已登录'} · <span data-sync-label>${esc(status())}</span></small></div><button class="link" id="hwEdit">编辑资料</button></div>
   <div class="sources">
   <a href="#me">我的学习 ${ic('chart')}</a><a href="#chat">交流社区 ${ic('chat')}</a><a href="#awards">成就中心 ${ic('trophy')}</a><a href="#rank">学习排行榜 ${ic('chart')}</a><a href="#practice/wrong">错题本 ${ic('quiz')}</a>
   <button id="hwRefresh">刷新云端进度 ${ic('repeat')}</button>
   ${!emptyProgress(guest())?'<button id="hwBring">导入本机游客记录 '+ic('save')+'</button>':''}
   <button data-act="backup">备份与恢复 ${ic('save')}</button></div>
   <button class="link" id="hwLeave">退出此设备上的账号</button></div>`)
  $('#hwEdit').disabled=!profile
  $('#hwEdit').onclick=edit
  $('#hwRefresh').onclick=()=>{modal.close();sync?.refresh();fetchProfile(epoch)}
  if($('#hwBring'))$('#hwBring').onclick=bring
  $('#hwLeave').onclick=leave
 }
 function edit(){
  if(!user)return login()
  let choice=profile?.avatar||0
  const active=epoch
  pop('编辑个人资料',`<form id="hwDetails"><div class="hwGrid">${palette.map((_,i)=>`<button type="button" data-hw-face="${i}" aria-label="头像 ${i+1}" aria-pressed="${choice===i}">${avatar(i)}</button>`).join('')}</div>
   <label>社区昵称<input id="hwName" maxlength="24" required value="${esc(name())}" autocomplete="off"></label>
   <small>昵称和头像会显示在聊天、讨论和成员搜索中。请勿填写私人信息。</small><p id="hwErr" role="alert"></p>
   <div class="actions"><button type="submit" class="btn">保存资料</button><button type="button" class="link" data-act="close">取消</button></div></form>`)
  const choices=[...document.querySelectorAll('[data-hw-face]')]
  choices.forEach((el,j)=>el.onclick=()=>{choice=j;choices.forEach((b,k)=>b.setAttribute('aria-pressed',k===j))})
  $('#hwDetails').onsubmit=async e=>{
   e.preventDefault()
   const nick=$('#hwName').value.trim(),err=$('#hwErr'),btn=e.target.querySelector('[type=submit]')
   if(!nick||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(nick)){err.textContent='请填写有效昵称';return}
   btn.disabled=true
   try{
    const {data,error}=await client.from('profiles').update({nickname:nick,avatar:choice}).eq('id',user.id).select('id,nickname,avatar,muted_until').single()
    if(error||!data)throw error
    if(active!==epoch)return
    profileRequest++
    profile=data
    if(err.isConnected)modal.close()
    showProfile();toast('资料已更新')
   }catch{err.textContent='保存失败，请检查网络或重新登录。';btn.disabled=false}
  }
 }
 function bring(){
  const g=guest();if(!g)return
  pop('导入游客记录',`<p>本机游客已完成 ${g.done?.length||0} 课。将这份记录中的笔记、错题、实验参数、工程实训草稿和项目等合并到「${esc(name())}」的云端进度。原游客记录会保留在本机。</p><p class="hwFine">共用设备上请先确认这些记录属于你。</p><div class="actions"><button class="btn" id="hwMove">确认导入</button><button class="link" data-act="close">取消</button></div>`)
  $('#hwMove').onclick=()=>{modal.close();sync?.uploadGuest()}
 }
 function conflict(info){
  pending=info
  if(modal.open){return}
  pending=null
  const summary=(s,t)=>`<div><b>${t}</b> · ${s?.done?.length||0} 课 · ${Object.values(s?.notes||{}).filter(Boolean).length} 条笔记 · ${Object.keys(s?.studio||{}).length} 项实训记录</div>`
  pop('选择同步方式',`<p>${esc(info.reason)}</p><div class="hwDiff">${summary(info.local,'本机账号')}${summary(info.guest||info.remote,info.guest?'游客记录':'云端账号')}</div><div class="actions"><button class="btn" data-resolve="merge">合并两份</button><button class="link" data-resolve="cancel">暂不合并</button></div>${info.guest?'':'<details class="hwMore"><summary>用其中一份覆盖另一份</summary><button class="link" data-resolve="remote">用云端覆盖本机</button><button class="link" data-resolve="local">用本机覆盖云端</button></details>'}`)
  modal.querySelectorAll('[data-resolve]').forEach(el=>el.onclick=()=>{
   const action=el.dataset.resolve
   if(['local','remote'].includes(action)&&!confirm(el.textContent+'？另一份未合并的内容将丢失。'))return
   modal.close();sync?.resolve(action)
  })
 }
 modal.addEventListener('close',()=>{if(pending&&user&&!modal.open)conflict(pending)})
 async function leave(){
  if(!user)return
  const id=user.id
  const clean=['已同步','等待学习记录'].includes(sync?.status())
  if(!clean&&!confirm('云端同步尚未完成。退出后，待同步的内容将留在本机，重新登录同一账号可继续同步。共用设备建议先取消，等待同步或导出备份。确认退出吗？'))return
  const button=$('#hwLeave')
  button.disabled=true
  try{
   const result=await client.auth.signOut({scope:'local'})
   if(result.error)throw result.error
   if(user?.id===id)await useSession(null)
   if(clean){
    localStorage.removeItem('hw-study-v1:'+id)
    localStorage.removeItem('hw-cloud-v1:'+id)
   }
   toast('已退出，当前为本机游客')
  }catch{button.disabled=false;toast('退出未完成，请检查网络后重试')}
 }
 // Late profile/role responses must not remount a lesson, close an editor or
 // replace the chat composer. Only patch the visible identity controls.
 function showProfile(){
  for(const el of document.querySelectorAll('#mast .avatar .hwFace, .hwBanner .hwFace, #modal[open] .hwIdentity .hwFace'))el.outerHTML=avatar(profile?.avatar)
  for(const el of document.querySelectorAll('.hwBanner b, #modal[open] .hwIdentity h3'))el.textContent=name()
  const identity=$('#modal[open] .hwIdentity')
  if(identity){
   identity.querySelector('small').firstChild.textContent=(mod?'社区管理员':'已登录')+' · '
   identity.querySelector('#hwEdit').disabled=!profile
  }
  window.dispatchEvent(new Event('hw-profile-ready'))
 }
 async function fetchProfile(stamp){
  if(!user||stamp!==epoch)return
  const request=++profileRequest
  try{
   const [res,role]=await Promise.all([
    client.from('profiles').select('id,nickname,avatar,muted_until').eq('id',user.id).single(),
    client.rpc('is_moderator')
   ])
   if(stamp!==epoch||request!==profileRequest)return
   if(res.error||res.data?.id!==user.id)throw Error()
   profile=res.data
   mod=!role.error&&role.data===true
   showProfile()
  }catch{if(stamp===epoch&&request===profileRequest)toast('个人资料暂时无法加载。可在账号菜单中重试。')}
 }
 let initialized=false
 async function useSession(session){
  const next=session?.user||null
  if(initialized&&user?.id===next?.id)return
  const first=!initialized
  initialized=true
  const stamp=++epoch
  sync?.stop()
  sync=null;profile=null;mod=false;pending=null
  if(modal.open)modal.close()
  user=next
  change(user?.id||null)
  if(!user){
   redraw(true);changed()
   if(authError&&first)login()
   return
  }
  // change() already selected the SDK session's local record. Capture its
  // baseline before rendering, as lesson deep links can record a visit.
  sync=window.makeCloudSync({client,user,read,replace,guest,notify:toast,changed,conflict})
  sync.start()
  redraw(true);changed()
  fetchProfile(stamp)
 }
 async function boot(){
  const url=new URL(location.href),params=url.searchParams
  const returned=params.has('code')||params.has('error')||/^#(error|access_token)=/.test(url.hash)
  const failed=params.has('error')||/^#error=/.test(url.hash)
  let previous='',cached=false
  try{previous=sessionStorage.getItem(returnKey)||'';cached=!!storage.getItem(storageKey)}catch{}
  const clearReturn=()=>{
   if(!returned)return
   try{sessionStorage.removeItem(returnKey)}catch{}
   for(const k of ['code','error','error_code','error_description'])params.delete(k)
   url.hash=/^#[a-zA-Z0-9/_-]{1,160}$/.test(previous)?previous:'#me'
   history.replaceState(null,'',url.href)
  }
  if(!ready){clearReturn();await useSession(null);return}
  try{
   client=window.supabase.createClient(cfg.url,cfg.key,{auth:{
    storageKey,storage,flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true
   }})
   if(!returned&&!cached)await useSession(null)
   else $('#app').innerHTML='<section class="wrap hwWait" role="status">正在确认登录状态…</section>'
   const {data,error}=await client.auth.getSession()
   clearReturn()
   if(returned&&(error||!data?.session||failed))authError=failed?'本次授权没有完成，你可以重新登录。':'未能完成登录，请在同一浏览器打开本站并重新授权。'
   client.auth.onAuthStateChange((event,session)=>{
    if(!['SIGNED_IN','SIGNED_OUT','INITIAL_SESSION','TOKEN_REFRESHED'].includes(event))return
    // Leave the SDK's auth lock before starting any database reads.
    setTimeout(()=>{if(user?.id!==session?.user?.id)useSession(session)},0)
   })
   await useSession(data?.session)
   if(user&&returned&&!authError)toast(emptyProgress(guest())?'登录成功，已进入个人学习空间':'登录成功。点击头像可导入本机游客记录。')
  }catch{
   clearReturn()
   authError='无法连接账号服务，请检查网络和浏览器存储设置。'
   if(!initialized||user)await useSession(null)
   else if(returned)login()
  }
 }
 const chat=()=>({client,user:user?{id:user.id}:null,profile,avatar,login,ready,mod,identity:()=>({profile,mod})})
 return {boot,login,header,panel,show,edit,changed,status,startHint,save:()=>sync?.save(),name,chat,active:()=>!!user}
}
})()
