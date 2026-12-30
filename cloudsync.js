// The local account cache belongs to app.js. Guests are only read on explicit import.
;(() => {
'use strict'

const copy = value => JSON.parse(JSON.stringify(value))
const setFields = ['lab','pass','wrong','right','stars','chapterStars','partStars','identify','solved','quizWrong']
const list = a => Array.isArray(a) ? a : []
const keys = (a,b) => [...new Set([...Object.keys(a||{}), ...Object.keys(b||{})])].filter(k=>/^\d+$/.test(k))
// Postgres jsonb and the browser need not return object fields in the same order.
const canonical = data => JSON.stringify(data, (_, item) =>
  item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(k=>[k,item[k]])) : item)
const fingerprint = async text => {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}

function hasWork(db){
  return db && (setFields.some(k=>list(db[k]).length) || db.revised || db.nickname || Object.keys(db.studio||{}).length ||
    list(db.calcWrong).length || ['notes','manual','compare','drills','values'].some(k=>Object.keys(db[k]||{}).length) ||
    db.project?.passed || list(db.project?.notes).some(Boolean) || list(db.project?.answers).some(Boolean))
}

// A merge is always user-initiated. Never truncate one author's work to fit a field.
function merge(local,other,fromGuest){
  const result = {...other,...local}
  function note(a,b,limit){
    a = typeof a==='string'?a:''
    b = typeof b==='string'?b:''
    const separator=fromGuest?'\n\n—— 游客记录 ——\n':'\n\n—— 云端记录 ——\n'
    const combined = !a ? b : !b || a===b || a.endsWith(separator+b) ? a : a+separator+b
    if(combined.length>limit)throw Error('note_length')
    return combined
  }
  for(const k of setFields)result[k]=[...new Set([...list(local[k]),...list(other[k])])]
  if(!result.chapterStars.length)delete result.chapterStars
  if(local.studio||other.studio)result.studio=window.HWStudio.merge(local.studio,other.studio)
  result.done=result.lab.filter(id=>result.pass.includes(id))
  result.right=result.right.filter(id=>!result.wrong.includes(id))
  result.calcWrong=[...new Map([...list(local.calcWrong),...list(other.calcWrong)].map(v=>[JSON.stringify(v),v])).values()]
  for(const k of ['step','values','compare']) result[k]={...other[k],...local[k]}
  result.drills=Object.fromEntries(keys(local.drills,other.drills).map(k=>
    [k,Math.max(local.drills?.[k]||0,other.drills?.[k]||0)]))
  result.revised=Math.max(local.revised||0,other.revised||0)
  result.nickname=local.nickname||(!fromGuest && other.nickname)||''
  if(!hasWork(local))result.last=other.last||local.last
  result.notes=Object.fromEntries(keys(local.notes,other.notes).map(k=>[k,note(local.notes?.[k],other.notes?.[k],3000)]))
  result.manual=Object.fromEntries(keys(local.manual,other.manual).map(k=>[k,
    [0,1,2].map(i=>note(local.manual?.[k]?.[i],other.manual?.[k]?.[i],2000))]))
  const a=local.project||{},b=other.project||{}
  // Retain a passed project, otherwise prefer the account draft and fill empty answers.
  const [first,second]=b.passed&&!a.passed?[b,a]:[a,b]
  const project=result.project={...second,...first}
  if(a.answers||b.answers){
    const n=Math.max(list(a.answers).length,list(b.answers).length)
    project.answers=Array.from({length:n},(_,i)=>first.answers?.[i]||second.answers?.[i]||'')
    project.checked=project.answers.map((_,i)=>!!(first.answers?.[i]?first:second).checked?.[i])
    if(!first.passed && canonical(first.answers)!==canonical(project.answers)){
      project.passed=false
      project.score=null
    }
  }
  if(a.notes||b.notes)project.notes=Array.from({length:Math.max(list(a.notes).length,list(b.notes).length)},
    (_,i)=>note(a.notes?.[i],b.notes?.[i],1500))
  return result
}

window.makeCloudSync = function({client,user,read,replace,guest,notify=()=>{},changed=()=>{},conflict=()=>{}}){
  const uid=user.id,markerKey='hw-cloud-v1:'+uid
  let on=false,started=false,running=false,needsRead=true,timer,version=null,base=null,held=null
  let message='尚未同步',backoff=0,importing=null,signal=null,opening=null,readController=null
  // localStorage holds just the fingerprint of a successful sync for this account.
  // A missing marker always falls back to a choice, never a blind overwrite.
  let marker=null
  try{marker=JSON.parse(localStorage.getItem(markerKey))}catch{}
  function status(text){
    if(on && text!==message){message=text;changed(text)}
  }
  function remember(text,rev){
    base=text
    version=rev
    fingerprint(text).then(hash=>{
      if(!on||base!==text||version!==rev)return
      const stamp={version:rev,hash}
      localStorage.setItem(markerKey,JSON.stringify(stamp))
      marker=stamp
    }).catch(()=>{})
  }
  function snapshot(){return copy(read())}
  function update(data){
    if(!on)return
    if(replace(copy(data))===false)throw Error('bad_progress')
  }
  function prompt(local,remote,visitor=null){
    held={local,remote,guest:visitor,reason:visitor?
      '游客和账号都有学习记录。合并会保留双方的笔记，同一模块的工程草稿及实验参数优先使用账号设置。游客记录仍留在本机。':
      '这个账号在本机和云端的记录不同。合并会保留双方的笔记，同一模块的工程草稿及实验参数优先使用本机设置。'}
    status(visitor?'请确认导入':'请选择如何同步')
    conflict(copy(held))
  }
  function queue(delay=0){
    if(!on||held)return
    clearTimeout(timer)
    timer=setTimeout(run,delay)
  }
  // A deep link may open before the first download finishes. Carry just
  // navigation changes over a clean cloud copy, never a note or an answer.
  function visits(initial,local,remote){
    const steps=Object.entries(local.step||{}).filter(([k,v])=>initial.step?.[k]!==v)
    if(!steps.length&&local.last===initial.last&&local.view===initial.view)return remote
    return {...remote,
      last:steps.length||local.last!==initial.last?local.last:remote.last,
      step:{...remote.step,...Object.fromEntries(steps)},
      view:local.view!==initial.view?local.view:remote.view}
  }
  async function download(){
    const query=client.from('study_progress').select('version,data').eq('user_id',uid)
    if(!query.abortSignal)return query.maybeSingle()
    const controller=readController=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),12000)
    try{return await query.abortSignal(controller.signal).maybeSingle()}
    finally{clearTimeout(timeout);readController=null}
  }
  async function pull(){
    needsRead=false
    const {data:row,error}=await download()
    if(!on)return
    if(error)throw error
    if(!row){
      if(version>0)throw Error('bad_progress')
      opening=null
      version=0
      base=null
      return
    }
    if(!Number.isSafeInteger(row.version)||row.version<1||!row.data||typeof row.data!=='object'||Array.isArray(row.data))throw Error('bad_progress')
    if(row.version===version)return
    const remoteText=canonical(row.data),local=snapshot(),localText=canonical(local)
    if(remoteText===localText){opening=null;remember(remoteText,row.version);return}
    const first=version===null
    const initial=first&&opening?opening:local
    const initialText=initial===local?localText:canonical(initial)
    const onlyVisits=initial===local||canonical({...local,last:initial.last,step:initial.step,view:initial.view})===initialText
    let unchanged = base===localText
    const cloudUnchanged=first&&initialText===remoteText
    // An orphaned marker does not prove this device still has its local data.
    if(first && !cloudUnchanged && onlyVisits && marker && marker.version<=row.version){
      try{unchanged=marker.hash===await fingerprint(initialText)}catch{}
      if(!on)return
      if(canonical(read())!==localText){needsRead=true;return}
    }
    opening=null
    // Record the expected version for compare-and-save even when a choice is pending.
    version=row.version
    base=remoteText
    if(cloudUnchanged)return // run() saves the local edits against this verified version.
    if(unchanged || (first && !hasWork(initial) && !hasWork(local))){
      const next=visits(initial,local,row.data)
      update(next)
      if(next===row.data)remember(canonical(read()),version)
    }else{
      prompt(local,row.data)
    }
  }
  async function run(){
    if(!on || running || held)return
    running=true
    try{
      if(navigator.onLine===false)throw Error('offline')
      status('正在同步')
      const {data,error}=await client.auth.getSession()
      if(!on)return
      if(error)throw error
      if(data.session?.user?.id!==uid){status('请重新登录后同步');return}
      if(needsRead||version===null)await pull()
      if(!on||held)return
      if(needsRead){queue();return}
      const local=snapshot()
      if(importing){
        const guestCopy=importing
        importing=null
        if(hasWork(local) && canonical(local)!==canonical(guestCopy)){
          prompt(local,version?JSON.parse(base):null,guestCopy)
          return
        }
        update(merge(local,guestCopy,true))
        signal='已合并游客记录，原记录仍保留在本机'
      }
      const payload=snapshot(),text=canonical(payload)
      if(base!==text && (version!==0 || hasWork(payload) || Object.keys(payload.step||{}).length)){
        // The RPC also verifies _owner against auth.uid() in case another tab switches users.
        const {data:rev,error:writeError}=await client.rpc('save_progress',{payload:{...payload,_owner:uid},expected_version:version})
        if(!on)return
        if(writeError)throw writeError
        if(rev===-1){needsRead=true;queue();return}
        if(!Number.isSafeInteger(rev)||rev<=version)throw Error('bad_progress')
        remember(text,rev)
      }
      backoff=0
      if(needsRead || importing || canonical(read())!==text){
        status('有修改待同步')
        queue(300)
      }else{
        status(version?'已同步':'等待学习记录')
        if(signal){notify(signal);signal=null}
      }
    }catch(err){
      if(!on)return
      needsRead=true
      const msg=err?.message||''
      if(msg==='bad_progress'){
        // An invalid remote record must not become an accepted base for a later write.
        base=null
        version=null
        status('记录格式异常，已暂停同步')
        return
      }
      if(msg==='owner_mismatch'){status('账号已切换，请重新登录');return}
      if(/too.large|payload.size|too.big/i.test(msg)){status('记录过大，请先导出备份');return}
      status(navigator.onLine===false?'当前离线，联网后重试':'暂未同步，稍后重试')
      backoff=Math.min(60000,backoff*2||2500)
      queue(backoff)
    }finally{running=false}
  }
  function resolve(action){
    if(!on||!held)return
    const {local,remote,guest:visitor}=held
    if(action==='cancel'){
      if(visitor){held=null;queue()}
      else {importing=null;status('同步已暂停，点击刷新处理')}
      return
    }
    if(!['local','remote','merge'].includes(action)||(visitor&&action!=='merge'))return
    if(canonical(read())!==canonical(local)){prompt(snapshot(),remote,visitor);return}
    try{
      if(action==='merge')update(merge(local,visitor||remote,!!visitor))
      else if(action==='remote'){update(remote);remember(canonical(read()),version)}
    }catch(err){
      if(visitor){held=null;queue()}
      else status('同步已暂停，点击刷新处理')
      notify(err.message==='note_length'?'合并后笔记超出长度限制，未覆盖记录。请先导出备份、精简笔记。':'记录不正确，已取消操作')
      return
    }
    signal=visitor?'已合并游客记录，原记录仍保留在本机':action==='merge'?'两份记录已合并':null
    held=null
    needsRead=true
    queue()
  }
  function save(){
    if(!on || held)return
    if(!running && canonical(read())===base)return
    status('有修改待同步')
    queue(850)
  }
  function refresh(){
    if(!on)return
    if(held){conflict(copy(held));return}
    needsRead=true
    queue()
  }
  function resume(){
    if(document.visibilityState==='hidden')return
    if(!held)refresh()
  }
  function start(){
    if(started)return
    opening=snapshot()
    started=on=true
    window.addEventListener('online',resume)
    document.addEventListener('visibilitychange',resume)
    return run()
  }
  function stop(){
    on=false
    readController?.abort()
    opening=null
    clearTimeout(timer)
    window.removeEventListener('online',resume)
    document.removeEventListener('visibilitychange',resume)
    importing=held=signal=null
  }
  function uploadGuest(){
    if(!on)return
    if(held){refresh();return}
    const old=guest()
    if(!old||(!hasWork(old)&&!Object.keys(old.step||{}).length)){notify('此浏览器没有可导入的游客记录');return}
    importing=copy(old)
    refresh()
  }
  return {start,stop,save,refresh,uploadGuest,resolve,status:()=>message}
}
})()
