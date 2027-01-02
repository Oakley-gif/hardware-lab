(() => {
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const main=$('#app'),dialog=$('#modal'),key='hw-study-v1'
const icons={
 studio:'M4 3h16v18H4zM4 9h6v6h4M4 17h3M16 3v5h4M20 14h-2v3h-1M8 3v2M7 21v-2m6 2v-2M10 9V7h2',
 signal:'M2 12h3l2-8 4 16 3-12 2 8 2-4h4',
 chat:'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4v-4H3V5a1 1 0 0 1 1-1ZM8 9h8m-8 4h5',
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
const courses=[...window.fundamentals,...window.advanced],bank=window.practice,labs=window.labs
// Navigation follows the curriculum. Storage keys are independent of display positions.
const stages=['电路基础','元器件与应用','模拟电路','数字电路','单片机与通信','电源与 PCB 设计','单板工程实战','FPGA 入门','FPGA 进阶实战','高速信号设计']
const chapters=[
 [
  ['从接线到点灯',[31,32,33,34,1],'认识元件的外形和符号，沿着电池正极走一圈，找出电流返回负极的路径。'],
  ['计算与测量',[2,3,35,5],'先用欧姆定律和分压关系估算读数，再用万用表检查电路。'],
  ['基尔霍夫定律与回路分析',[64,65,66,67,68],'电路有多条支路时，先标出电流方向，再用基尔霍夫定律列出节点和回路方程。'],
  ['电源与等效电路',[69,70,71,72,73],'沿用刚学的节点法，先算空载电压，再接入负载，检验等效前后读数是否一致。']
 ],
 [
  ['储能、续流与整流',[36,4,37,38,6],'顺着电流路径，观察接通和断开电源时电容、电感与二极管的作用。'],
  ['三极管与 MOS 管开关',[39,74,75,76,40],'先看三极管怎样控制负载，再换用 MOS 管，对照控制端电压和电流路径。']
 ],
 [
  ['信号与放大',[41,42,80,8,43],'让晶体管工作在能放大小信号的范围，检查输入和输出的幅度、相位与失真。'],
  ['滤波、采样与误差',[44,63,45,17,46],'沿着传感器到数字读数的路径，找出滤波、比较、采样各自解决的问题。']
 ],
 [
  ['二进制与逻辑电平',[11,47,87,12],'把电压对应到 0 和 1，再看一对互补的 MOS 管如何实现逻辑取反。'],
  ['组合逻辑',[48,49,50],'把控制要求写进真值表，化简表达式，再用逻辑门验证。'],
  ['锁存器与触发器',[81,82,51,83,84],'让逻辑电路记住上一拍，区分输入变化和输出真正更新的时刻。'],
  ['寄存器与计数',[85,86,52,88],'从一位存储扩展到多位，先确定复位值，再逐拍推演计数和移位。']
 ],
 [['启动与总线通信',[16,13,14,62,15],'让单片机先正常启动，再根据时钟和数据线逐位解读通信波形。']],
 [
  ['供电与功耗',[53,9,7,77],'把元器件课搭过的开关接到实际负载，核算稳压和开关过程中消耗的功率。'],
  ['开关电源与选型',[78,10,79],'沿半桥导通和续流路径理解降压过程，再按电流、耐压和温升核对器件。'],
  ['布局布线与投板',[54,55,18,19,56],'把原理图落实到焊盘和走线，检查去耦、回流路径和制造文件。']
 ],
 [['需求、调试与验收',[57,58,59,20,60,61],'围绕温度记录板，把需求拆成可测指标，记录测量值和复测结论。']],
 [['从逻辑门到呼吸灯',[21,22,23,24,25],'把数电课学过的逻辑门、触发器和计数器写成 Verilog，运行仿真验证输出。']],
 [['从自检到串口发送',[26,27,28,29,30],'先写自检，再分析状态、时序和跨时钟域信号，最后验证 UART 发送器。']],
 [
  ['从边沿到端接',[89,90,91,92],'先用边沿估算走线延时，再从阻抗台阶找出反射源，最后用串联电阻抑制振铃。'],
  ['从布线到眼图',[93,94,95,96],'沿参考面找回流路径，评估邻线干扰，再用差分偏斜和眼图检查接收端的采样裕量。']
 ]
]
const idsByStage=chapters.map(blocks=>blocks.flatMap(([,ids])=>ids))
const goals=['接通回路，学会测量，再从支路和回路推导等效电路。','从储能和整流学到晶体管开关与器件选型。','读懂波形，用放大、滤波和采样处理微弱信号。','从逻辑门到存储电路，逐拍理解计数和移位。','让单片机启动，读懂三种通信波形。','算清供电和损耗，再检查布局、布线与投板文件。','从选型到首板验收，完成温度记录板。','在浏览器里运行 Verilog，做一盏呼吸灯。','分析时序与跨时钟域传输，验证 UART 发送器。','从边沿、阻抗和反射入手，设计走线并用眼图检查采样裕量。']
// Keep numeric routes 10–12 pointing at their original review sections.
const stagePath=i=>i===9?'si':i+1
const formerKey=k=>({analysis:10,mos:11,flipflop:12})[k]||Number(k)
const stageOrder=k=>{if(k==='si')return 10;const v=formerKey(k);return ({10:1,11:2,12:4})[v]||(Number.isInteger(v)&&v>=1&&v<=stages.length?v:0)}
const routeIds=idsByStage.flat(),total=routeIds.length,pos=n=>routeIds.indexOf(n)+1,serial=n=>num(pos(n)),nextId=n=>routeIds[pos(n)],prevId=n=>routeIds[pos(n)-2]
const part=n=>idsByStage.findIndex(g=>g.includes(n)),group=i=>idsByStage[i]
const artIndex=[1,2,3,6,4,4,3,5,6],stageArt=index=>{
 const i=index
 if(i===9)return '<img src="art/scope.svg" alt="">'
 return [0,1,2,5,7,8].includes(i)?`<img src="art/stage${artIndex[i]}.svg" alt="">`:`<div class="stageArt">${atlas.art(({3:14,4:12,6:17})[i])}</div>`
}
const nav=[['home','map','学习路线'],['parts','chip','元件图鉴'],['labs','lab','实验室'],['studio','studio','工程实训'],['practice','quiz','练习题库'],['chat','chat','交流社区'],['rank','trophy','排行榜'],['me','chart','我的学习']]
const defaults=()=>({done:[],lab:[],pass:[],wrong:[],right:[],stars:[],last:31,step:{},values:{},view:'grid',partStars:[],identify:[],solved:[],project:{},compare:{},notes:{},manual:{},nickname:'',revised:0,drills:{},quizWrong:[],calcWrong:[]})

let saved=true,db=defaults(),ticker,storageKey=key,account,inbox,stopRoom,reflectProgress
// Guests and individual accounts use separate caches. Backups retain the original format.
function readCache(k){
 const raw=localStorage.getItem(k)
 return raw?validateProgress({...defaults(),...JSON.parse(raw)}):null
}
function change(userId){
 inbox?.stop();inbox=null
 if(stopRoom){stopRoom();stopRoom=null}
 storageKey=userId?key+':'+userId:key
 saved=true
 db=defaults()
 try{db=readCache(storageKey)||db}catch{saved=false}
}
function guest(){
 try{return readCache(key)}catch{return null}
}
function writeCache(){
 try{localStorage.setItem(storageKey,JSON.stringify(db));saved=true}
 catch{if(saved)toast('此浏览器未能保存进度，请及时导出备份');saved=false}
}
function save(){
 writeCache()
 account?.save()
}
function applySnapshot(data){
 let next
 try{next=validateProgress(data)}catch{return false}
 // The project editor keeps a reference to its draft while a cloud pull is pending.
 if(location.hash.split('/')[0]==='#project'){
  Object.assign(db.project,{notes:[],answers:[],checked:[],score:null,passed:false},next.project)
  next.project=db.project
 }
 if(!next.studio)delete db.studio
 if(!next.chapterStars)delete db.chapterStars
 Object.assign(db,next)
 return true
}
function replace(data){
 if(!applySnapshot(data))return false
 writeCache()
 redraw(false)
 return true
}
function redraw(full=false){
 if(full){route();return}
 if(!$('#mast nav'))return
 // Patch the displayed record without navigating away from work in progress.
 const field=$('#modal[open] #myNote')
 if(field)field.value=db.notes[field.dataset.lesson]||''
 if(!location.hash||location.hash==='#home'){
  const expanded=$$('.chapter').map(el=>el.open)
  home()
  if(expanded.length)$$('.chapter').forEach((el,i)=>{if(expanded[i])el.open=true})
 }
 else if(location.hash==='#me')dashboard()
 else reflectProgress?.()
}
function add(arr,n){if(!arr.includes(n))arr.push(n)}
function remove(arr,n){if(arr.includes(n))arr.splice(arr.indexOf(n),1)}
function toast(t){clearTimeout(ticker);$('#notice').textContent=t;$('#notice').classList.add('show');ticker=setTimeout(()=>$('#notice').classList.remove('show'),2500)}
const current=()=>!db.done.includes(db.last)?db.last:[...routeIds.slice(pos(db.last)),...routeIds.slice(0,pos(db.last))].find(n=>!db.done.includes(n))||routeIds.at(-1)
function progress(v,max){return `<div class="bar"><b style="width:${100*v/max}%"></b></div>`}
const shortNav={home:'路线',parts:'图鉴',labs:'实验',studio:'实训',practice:'练习',chat:'交流',rank:'排行',me:'我的'}
function head(active){
 if(!inbox&&account.active())inbox=window.makeDMInbox({...account.chat(),ic,esc,pop,toast,go})
 $('#mast').innerHTML=`<div class="wrap top"><a href="#home" class="logo"><img src="art/logo.svg" width="39" height="39" alt="">硬件研习社</a><nav>${nav.map(([id,icon,name])=>`<a href="#${id}" aria-label="${name}" ${active===id?'aria-current="page"':''}>${ic(icon,20)}<span class="navFull">${name}</span><span class="navShort" aria-hidden="true">${shortNav[id]}</span></a>`).join('')}</nav><div class="tools"><button class="search" data-act="search" aria-label="搜索课程、实验和术语">${ic('search')}<span>搜索知识点</span><kbd>/</kbd></button>${inbox?.button()||''}${account.header()}</div></div>`
 inbox?.paintHeader()
 account.changed()
}
function hero(){
 const n=current(),active=db.step[n]||db.done.length||db.last!==31
 return `<section class="hero">
 <svg class="wiring" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#63a7ff" opacity=".26" stroke-width="1.5"><path d="M540 0l65 65h114l68 68M590 0l47 47h111l40 40M860 0l60 60h124l60-60M1200 211h-68l-49 49h-117l-60 60M1200 230h-62l-48 48H981l-45 45M600 321l45-45h67l67-67M650 321l26-26h50l56-56M1161 0l-80 80h-58l-50 50"/><g fill="#194688" stroke-width="2"><circle cx="788" cy="87" r="4"/><circle cx="782" cy="239" r="4"/><circle cx="1063" cy="260" r="4"/><circle cx="1125" cy="36" r="4"/><circle cx="694" cy="47" r="4"/></g></g></svg>
 <div class="heroText"><div class="eyebrow">${ic('school',22)}硬件工程师成长计划</div>
 <h1>从零开始，<em>动手学硬件</em></h1>
 <p ${active?'':'data-start-hint'}>${active?(db.done.length===total?'已完成全部课程，回到实验室继续探索。':`第 ${serial(n)} 课 · ${courses[n-1]?.title}${db.done.length?'　已完成 '+db.done.length+' / '+total+' 课':''}`):esc(account.startHint())}</p>
 <div class="actions"><a class="btn primary" href="${db.done.length===total?'#labs':'#lesson/'+n}">${ic('play',16)}${active?(db.done.length===total?'再做实验':'继续学习'):'开始第一课'}</a><button data-act="diagnose" class="btn ghost">${ic('target')}起点测试</button></div></div>
 <div class="hardware"><img src="art/board.svg" width="508" height="281" alt="带有 FPGA、LED 和排针的开发板"><span class="glow"></span>
 <svg class="wires" viewBox="0 0 508 281" aria-hidden="true"><g fill="none" stroke="#a8ceff" stroke-width="1.1"><path d="M402 92l29-39h45M169 53l-27-31H84M241 145l-79 83H91"/><g fill="#ffdf66" stroke="#ffdf66"><circle cx="402" cy="92" r="3"/><circle cx="169" cy="53" r="3"/><circle cx="241" cy="145" r="3"/></g></g><path d="M37 59h12m-6-6v12m419 108h10m-5-5v10M322 251h9m-4.5-4.5v9M271 10h8m-4-4v8" stroke="#81c4ff" stroke-width="1.6" opacity=".8"/></svg>
 <button class="tag led" data-act="part1">LED</button><button class="tag cap" data-act="part4">C1</button><button class="tag fp" data-act="part21">FPGA</button></div></section>`
}
function row(n,active=false){
 const c=courses[n-1]||{},done=db.done.includes(n),cur=n===current()&&!done
 return `<a href="#lesson/${n}${done?'/1':''}" ${active===true?'aria-current="page"':''} class="row ${cur?'now':''} ${done?'done':''}"><span class="index">${done?ic('check',16):cur?ic('play',12):serial(n)}</span><span>${esc(c.title||'')}</span>${cur?`<small>${db.step[n]?'继续':'开始'}</small>`:`<small>${c.minutes} 分钟</small>`}${ic('right',15)}</a>`
}
// A chapter is identified by the permanent ID of its first lesson. Saving it
// must not change the independent list of lessons that the learner marked.
const chapterIndex=new Map(chapters.flat().map(ch=>[ch[1][0],ch]))
const chapterMarks=()=>db.chapterStars||[]
const markCount=()=>db.stars.length+chapterMarks().length
const favoriteLink=()=>`<a class="favLink" href="#favorites">${ic('mark',17)}我的收藏<small data-fav-count>${markCount()}</small></a>`
function markButton(id,kind='lesson',text=false){
 const chapter=kind==='chapter'
 const name=chapter?chapterIndex.get(id)[0]:courses[id-1].title
 const on=(chapter?chapterMarks():db.stars).includes(id)
 const hint=(on?'取消收藏':'收藏')+(chapter?'章节':'课程')+'「'+name+'」'
 const caption=chapter?(on?'已收藏本章':'收藏本章'):(on?'已收藏':'收藏本课')
 return `<button type="button" class="favMark${text?' withText':''}${on?' marked':''}" ${chapter?'data-chapter-star':'data-star'}="${id}" aria-pressed="${on}" aria-label="${esc(hint)}" title="${esc(hint)}">${ic('mark',text?17:18)}${text?caption:''}</button>`
}
function markedRow(id,at=0){
 return `<div class="favLine">${row(id,id===at)}${markButton(id)}</div>`
}
function refreshMarks(){
 $$('.favMark').forEach(b=>{
   const id=Number(b.dataset.star||b.dataset.chapterStar),chapter=b.hasAttribute('data-chapter-star')
   const on=(chapter?chapterMarks():db.stars).includes(id)
   if(on===b.classList.contains('marked'))return
   const tmp=document.createElement('div')
   tmp.innerHTML=markButton(id,chapter?'chapter':'lesson',b.classList.contains('withText'))
   const fresh=tmp.firstElementChild
   b.className=fresh.className
   b.title=fresh.title
   b.setAttribute('aria-label',fresh.title)
   b.setAttribute('aria-pressed',String(on))
   b.innerHTML=fresh.innerHTML
 })
 $$('[data-fav-count]').forEach(el=>el.textContent=markCount())
}
function toggleMark(button){
 const chapter=button.hasAttribute('data-chapter-star')
 const id=Number(chapter?button.dataset.chapterStar:button.dataset.star)
 if(!(chapter?chapterIndex.has(id):routeIds.includes(id)))return
 const ids=chapter?chapterMarks():db.stars
 const was=ids.includes(id)
 if(was)remove(ids,id)
 else add(ids,id)
 if(chapter){
   if(ids.length)db.chapterStars=ids
   else delete db.chapterStars
 }
 save()
 if($('#savedCollection'))reflectProgress?.()
 else refreshMarks()
 if(saved)toast(was?(chapter?'已取消整章收藏，单课收藏保留':'已取消单课收藏'):(chapter?'已收藏整章':'已收藏本课')+'，可在「我的收藏」复习')
}
function favorites(){
 main.innerHTML=`<div class="wrap sub narrow" id="savedCollection">
 <div class="crumb"><a href="#home">${ic('back',17)}学习路线</a>${ic('right',14)}<a href="#me">我的学习</a></div>
 ${titleBar('我的收藏','点课名回顾原理，点「实验」重新动手。整章和单课分别保存。')}
 <div class="favControls"><div class="seg" id="savedTabs"></div>
 <label class="favSearch">${ic('search',18)}<input type="search" id="savedQuery" placeholder="查找章节或课程" aria-label="查找已收藏的章节或课程"></label></div>
 <div id="savedList"></div>
 <p class="favStorage">${account.active()?'收藏随当前账号的学习记录同步。':'游客收藏保存在当前浏览器，可在「我的学习」中备份。'}</p></div>`
 let kind=0
 const input=$('#savedQuery')
 const normalize=t=>t.toLowerCase().normalize('NFKC').replace(/\s+/g,'')
 function paint(){
   const selected=chapterMarks(),q=normalize(input.value)
   const chaptersSaved=selected.length,lessonsSaved=db.stars.length
   const tabs=['全部','章节','单课']
   $('#savedTabs').innerHTML=tabs.map((label,i)=>`<button data-saved-tab="${i}" aria-pressed="${kind===i}">${label} ${[markCount(),chaptersSaved,lessonsSaved][i]}</button>`).join('')
   const contains=t=>normalize(t).includes(q)
   const list=ids=>ids.map(n=>{
    const note=db.notes[n]?.trim()
    return `<div class="favReview"><a href="${permalink(n,1)}"><span class="favNumber">${serial(n)}</span><span>${esc(courses[n-1].title)}${note?`<small>${esc(note.slice(0,90))}</small>`:''}</span></a><a class="favLab" href="${permalink(n,2)}" aria-label="重做实验 · ${esc(courses[n-1].title)}">${ic('lab',16)}实验</a>${markButton(n)}</div>`
   }).join('')
   const blocks=[]
   for(const [key,[title,ids]] of chapterIndex){
     const stage=stages[part(key)],name=stage+' '+title
     const matches=id=>contains(name)||contains(courses[id-1].title)||contains('第'+serial(id)+'课')
     const whole=selected.includes(key)&&kind!==2
     const shown=ids.filter(id=>(whole||kind!==1&&db.stars.includes(id))&&matches(id))
     if(!shown.length)continue
     blocks.push(`<section class="panel favGroup" id="savedChapter${key}"><div class="favHeader"><div><div class="mini">${esc(stage)} · 第 ${serial(key)}–${serial(ids.at(-1))} 课</div><h3>${esc(title)}</h3></div>${markButton(key,'chapter',true)}</div>${list(shown)}</section>`)
   }
   const empty=markCount()?'暂时没有匹配的收藏':'还没有收藏'
   $('#savedList').innerHTML=blocks.join('')||`<div class="panel favBlank">${ic('mark',34)}<h3>${empty}</h3>${markCount()?'<button class="link" id="savedReset">查看全部收藏</button>':'<p>在学习路线点章节名或课名右侧的书签，想再学的内容就会出现在这里。</p><a class="btn" href="#home">去学习路线</a>'}</div>`
   if($('#savedReset'))$('#savedReset').onclick=()=>{input.value='';kind=0;paint()}
 }
 $('#savedTabs').onclick=e=>{
   const tab=e.target.closest('[data-saved-tab]')
   if(!tab)return
   kind=+tab.dataset.savedTab
   paint()
   $('#savedTabs button[aria-pressed=true]').focus({preventScroll:true})
 }
 input.oninput=paint
 reflectProgress=paint
 paint()
}


function lessonRows(i,at=0,showAll=false){
 const target=at||(group(i).includes(current())?current():group(i).find(n=>!db.done.includes(n))||group(i)[0])
 return chapters[i].map(([title,ids])=>{
  const count=ids.filter(n=>db.done.includes(n)).length
  const open=showAll||(!at&&i===9)||ids.includes(target)
  const tag=count===ids.length?ic('check',15):count?count+' / '+ids.length:''
  return `<div class="favChapter"><details class="chapter" ${open?'open':''}><summary><span>${serial(ids[0])}–${serial(ids.at(-1))}</span><b>${title}</b><small>${tag}</small>${ic('down',15)}</summary><div class="chapterList">${ids.map(n=>markedRow(n,at)).join('')}</div></details>${markButton(ids[0],'chapter')}</div>`
 }).join('')
}
function home(){
 const list=db.view==='list'
 main.innerHTML=`<div class="wrap homepage">${hero()}${launchers()}${window.HWStudio.shortcut(db,ic)}
 ${db.last<=30&&db.done.length<total&&!db.done.includes(31)?`<div class="newStart">${ic('school',20)}<span>新增零基础路线，原有学习进度已保留。</span><a class="link" href="#lesson/31/1">从认识元件开始 ${ic('arrow',16)}</a></div>`:''}
 <div class="sectionHead"><h2>学习路线</h2><span class="count">${stages.length} 个阶段 <i>·</i> ${total} 节课</span>${favoriteLink()}
 <div class="total"><span>总进度 <b>${Math.round(db.done.length/total*100)}%</b></span>${progress(db.done.length,total)}</div>
 <div class="seg view">${['grid','list'].map((v,i)=>`<button data-act="${v}" aria-label="${i?'列表':'卡片'}视图" aria-pressed="${db.view===v}">${ic(v,18)}</button>`).join('')}</div></div>
 <div class="stages curriculum ${list?'compact':''}">${stages.map((t,i)=>{
 const ids=group(i),co=ids.filter(n=>db.done.includes(n)).length
 return `<article class="stage s${i%6}" id="stage${i}"><div class="stageTop"><div><div class="stageNum">STAGE ${num(i+1)}</div><h3>${t}</h3><div class="meta">${ic('book',16)}${ids.length} 节课 <i></i>${ic('time',15)}${ids.reduce((s,n)=>s+(courses[n-1]?.minutes||0),0)} 分钟</div></div>${stageArt(i)}</div><div class="rows">${list?`<div class="context">${goals[i]}</div>`:''}${lessonRows(i,0,list)}</div>${shortcuts(i)}${co?`<div class="edge" style="width:${co*100/ids.length}%"></div>`:''}</article>`
 }).join('')}</div>${projectCard()}</div>`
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
 let vals=seed(l).map((val,i)=>db.values[n]?.[i]??val)
 function controls(){
 root.innerHTML=`<div class="between"><h3>${l.title}</h3><button class="link" id="resetLab">${ic('repeat',16)}重置</button></div><p class="task"><b>任务</b>${l.task}</p>
 <div class="labCanvas"><div id="diagram"></div><div id="metrics"></div></div>
 <div class="controls">${l.controls.map(([t,u,m,M,step],i)=>`<div class="control"><label ${typeof u==='string'?`for="ctrl${i}"`:''}>${t}<output id="out${i}"></output></label>${Array.isArray(u)?`<div class="seg">${u.map((v,j)=>`<button data-key="${i}" data-val="${j}">${v}</button>`).join('')}</div>`:`<input id="ctrl${i}" data-range="${i}" type="range" min="${m}" max="${M}" step="${step}" value="${vals[i]}">`}</div>`).join('')}</div>
 <div class="formula" id="labFormula"></div><div aria-live="polite" id="response"></div>
 <details class="hint"><summary>${ic('bulb')}查看实验提示</summary><p>${l.hint}</p></details>`
 $('#resetLab').onclick=()=>{
 const zoom=$('#diagram .zoomGraph')
 vals=seed(l);controls();update()
 if(zoom)$('#diagram').appendChild(zoom)
 }
 root.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{vals[+b.dataset.key]=+b.dataset.val;update()})
 root.querySelectorAll('input').forEach(el=>el.oninput=()=>{vals[+el.dataset.range]=+el.value;update()})
 }
 function update(commit=true){
 const r=l.run(vals,viz)
 if(commit){
  db.values[n]=vals.slice()
  if(r.ok&&!db.lab.includes(n)){add(db.lab,n);markDone(n);toast(db.done.includes(n)?'实验和测验都已通过，本课已完成':saved?'实验达标，进度已保存':'实验达标')}
  save()
 }
 root.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',String(vals[+b.dataset.key]===+b.dataset.val)))
 l.controls.forEach(([,u],i)=>{if(typeof u==='string')$('#out'+i).textContent=vals[i]+' '+u})
 const zoom=$('#diagram .zoomGraph');$('#diagram').innerHTML=r.figure;if(zoom)$('#diagram').appendChild(zoom)
 $('#metrics').innerHTML=r.metrics.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')
 $('#labFormula').textContent=r.formula||''
 $('#response').innerHTML=`<div class="callout ${r.ok?'good':''}">${ic(r.ok?'check':'target',21)}<div><b>${r.ok?'实验达标':'观察结果'}</b><p>${r.note}</p></div></div>`
 if($('#labBtn')){
 const done=db.done.includes(n)
 $('#labBtn').textContent=done?(nextId(n)?'下一课':'查看学习记录'):db.lab.includes(n)?'进入测验':'先试试测验'
 $('#nextLink').href=done?(nextId(n)?permalink(nextId(n),1):'#me'):permalink(n,3)
 }
 }
 // Do not write the initial slider defaults over a lab being downloaded.
 controls();update(!account.active())
 return ()=>{
  vals=seed(l).map((val,i)=>db.values[n]?.[i]??val)
  root.querySelectorAll('input[data-range]').forEach(el=>el.value=vals[+el.dataset.range])
  update(false)
 }
}
function markDone(n){
 if(db.lab.includes(n)&&db.pass.includes(n))add(db.done,n)
 if($('.steps')){
 if(db.lab.includes(n))$$('.steps span')[1].innerHTML=ic('check',14)
 if(db.pass.includes(n))$$('.steps span')[2].innerHTML=ic('check',14)
 if(db.done.includes(n))$('aside .rows').innerHTML=lessonRows(part(n),n)
 }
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
// Existing lesson IDs 1–30 and practice IDs 0–59 never move.
const ext=window.newUnits
;[34,35,36,37,63].forEach((id,i)=>ext[id]=window.passives[i])
window.signals.forEach((o,i)=>ext[41+i]=o)
window.boardUnits.forEach((o,i)=>ext[53+i]=o)
for(let n=31;n<=total;n++){
 const {course,lab,contrast,terms,questions}=ext[n]
 courses[n-1]=course;labs[n-1]=lab;contrasts[n-1]=contrast
 for(const [word,def] of terms)window.glossary.push([word,def,n])
 questions.forEach((q,i)=>bank.push({...q,lesson:n,level:i+1}))
}
courses[6].title='MOS 管开关与导通损耗'
courses[50].title='D 触发器的建立与保持时间'
window.glossary.push(...window.extraWords,...window.extensionTerms)
const optional={38:'普通二极管、肖特基与稳压管',39:'NPN 与 PNP 三极管',8:'反相、同相放大与跟随器',49:'三变量卡诺图'}
const stageAlias=['电路基础 电路原理 新手 入门','元件 器件 电子元件','模电 模拟电子技术','数电 数字电子技术','MCU 接口 通信协议','电源设计 电路板','硬件工程 单板开发','Verilog HDL','Verilog HDL','高速信号设计 信号完整性 SI PCB Signal integrity']
const inlineLabs={71:['network','负载变化时的三种电路'],75:['mos','换个位置控制灯泡'],83:['flipflop','逐拍比较四种存储方式']}
const jumpToLab=id=>'#lesson/'+id+'/1/extra'
const chapterOf=n=>chapters[part(n)].find(([,ids])=>ids.includes(n))
const bridge={
 89:'数字电路用 0 和 1 描述状态。现在放大一次从 0 到 1 的跳变，比较信号爬升的时间和它走到芯片另一端的时间。',
 90:'上一课发现信号要花时间才能走完一条线。接收端还没传回任何信息时，驱动器看到的阻抗由什么决定？',
 91:'先把负载设成和传输线一样的阻抗，再试试开路与短路。留意回波出现的时间，以及它是向上还是向下跳。',
 92:'上一课只看了一次返回的波。这次让它回到不匹配的源端，试着用一只电阻阻止它再次出发。',
 93:'前面假设信号有一条完整的返回路径。现在给参考地开一条槽，用手指把去程和回程都描一遍。',
 94:'回流路径完整以后，还要检查隔壁的走线。让一根线快速翻转，看看另一根本来静止的线上会发生什么。',
 95:'把相邻的两条线用来传输相反的信号。保持走线环境对称，观察间距和长度差各自影响哪个指标。',
 96:'接收器要在很短的时间里分辨高低。试着把许多位的波形按相同的时间基准叠在一起，寻找最稳妥的采样位置。',
 64:'串并联电路可以逐段化简。遇到多条支路交汇，先找节点，沿回路走一圈，下一步就能写出电流和电压的关系。',
 71:'分压器接上负载，输出电压就会变化。先把前面的网络换成一个电压源和一个串联电阻，再用熟悉的分压公式求解。',
 72:'上节用电压源串联电阻表示端口。本节换成电流源并联电阻，再用同一个负载检验两种画法。',
 74:'上一课用基极电流控制三极管开关。这次保留灯和电源，换用栅极相对源极的电压控制通路。',
 75:'先标出负载在电源与地之间的位置，再计算栅极相对源极的电压，预测哪种接法能让灯亮。',
 80:'做开关时只关心通断。这一次固定一个合适的直流工作点，观察栅压轻微变化怎样放大成输出电压变化。',
 81:'加法器的输入一变，结果就跟着变。要让按钮松开后报警灯还亮着，可以把门的输出接回输入，保存刚才的状态。',
 83:'沿用上升沿采样的读图方法。先给相同初态，再比较 RS 和 JK 两个输入同时有效时的结果。',
 88:'计数器每拍更新一个数。现在把前一级保存的位送给后一级，试着把串行数据拼成一组并行数据。',
 7:'回到元器件课里的低侧开关。把理想导线换成导通电阻，算清负载电流增大时开关会发多少热。',
 23:'用代码描述数电课里逐拍采样的 D 触发器，比较两级寄存器在同一个时钟沿读到了什么。'
}
const review={71:3,74:39,80:74,87:75,81:50,7:75,23:82,24:52,28:51,29:82,30:13,89:19}
const related={
 89:[21,17],90:[21,1],91:[1,17],92:[31,17],93:[21,20],94:[21,17],95:[21,22],96:[17,22],
 74:[10,16,2],75:[10,34],76:[10,8,26],77:[10,38,17],78:[10,38,5],79:[10,34,17],80:[10,1,17],87:[10,34,14],
 81:[37,14],82:[35,17],83:[37,36],84:[39,36],85:[35,18],86:[35,36,39],88:[35,17],
 64:[26,1,16],65:[1,16],66:[26,1,16],67:[26,1],68:[26,1],69:[26,1,16],70:[26,1],71:[1,6,16],72:[1,6,16],73:[1,6],
 31:[26,27,33],32:[19,1,20],33:[16,26],34:[1,31,6],1:[2,1,19],2:[1,16],3:[1,6],35:[1,28,26],5:[16,27],
 36:[3,4],4:[1,3,4],37:[5,25],38:[8,25],6:[8,4],39:[9,24],7:[10,25],40:[10,11,32],
 41:[17,26],42:[9,1],8:[11,1],43:[11,17],44:[1,3],63:[30,6],45:[7,29],17:[13,17],46:[13,7],
 11:[14,18,2],47:[14,12],48:[14,18],49:[14],50:[14],51:[35,17],52:[35,39,23],12:[12,18,1],
 16:[12,23,3],13:[12,20],14:[12,32,1],15:[12,17],62:[32,12],53:[15,28],9:[15,4],10:[5,8,10],
 54:[21,20,31],55:[21,3],18:[21,3],19:[21,1],56:[21,20],57:[32,12],58:[32],59:[21,20],20:[16,21],60:[17],61:[32,21],
 21:[22,14],22:[22],23:[22,35,17],24:[22,23],25:[22,2],26:[22],27:[22],28:[22,23],29:[22,23],30:[22,20]
}
const toolsById={1:1,2:2,3:3,4:4,34:5,14:6,9:7,35:2,44:4,53:7,33:2,36:4}
function partsIn(n){
 const ids=related[n]||[]
 return `<div class="classParts"><div class="between"><b>${n===31?'先认一认':'本课元件'}</b><a href="#parts" class="link">全部图鉴${ic('right',14)}</a></div><div class="inlineParts">${ids.map(id=>`<button data-device="${id}">${atlas.art(id)}<span>${esc(atlas.items[id-1].name)}${ic('right',14)}</span></button>`).join('')}</div></div>`
}
function lookPart(id){
 const p=atlas.items[id-1]
 pop(p.name,`<div class="partInspect"><div>${atlas.art(id)}${atlas.symbol(id)}</div>${[['外形',p.look],['作用',p.use],['接法',p.pins],['注意',p.error]].map(([t,d])=>`<p><b>${t}</b>${esc(d)}</p>`).join('')}<div class="actions"><button class="btn" data-act="close">继续学习</button><a class="link" href="#parts/${id}">查看完整图鉴 ${ic('right')}</a></div></div>`)
}
function launchers(){
 const tiles=[['#parts','chip','元件图鉴',atlas.items.length+' 种外形与符号'],['#clinic','target','故障诊所','6 个排故挑战'],['#tools','bolt','工程计算器','7 款计算工具'],['#glossary','book','随堂词典',window.glossary.length+' 个术语'],['#daily','quiz','每日一练','5 道变式计算题'],['#highspeed','signal','高速信号设计','8 课与链路调试']]
 return `<div class="launch panel">${tiles.map(([url,icon,t,d],i)=>`<a href="${url}"><span class="ico ico${i}">${ic(icon,23)}</span><div><b>${t}</b><small>${d}</small></div>${ic('right',16)}</a>`).join('')}</div>`
}
function shortcuts(i){
 if(i===9)return `<div class="stageFoot"><a href="#highspeed">${ic('signal',17)}模块导学</a><a href="#si">${ic('lab',16)}链路调试台</a></div>`
 return `<div class="stageFoot"><a href="#daily/${stagePath(i)}">${ic('quiz',16)}专项练习</a><a href="#manual/${stagePath(i)}">${ic('book',16)}实训手册</a></div>`
}
function projectCard(){
 return `<a href="#project" class="projectBanner panel"><span>${atlas.art(32)}</span><div><div class="mini">${ic('flag',16)}单板毕业设计</div><h3>从零设计温度记录板</h3><p>选电源、读传感器、解码温度并完成验收。可随时练习和导出报告。</p></div><span class="btn">${db.project.passed?'查看报告':'进入项目'}${ic('arrow',17)}</span></a>`
}
function glossary(stage){
 const list=window.glossary.filter(([,v,n])=>!stage||part(n)===stage-1).sort((a,b)=>pos(a[2])-pos(b[2]))
 main.innerHTML=`<div class="wrap sub">${titleBar('随堂词典',window.glossary.length+' 个术语按学习顺序整理。展开词条看解释，点课程名回到相关例题。','<a href="#parts" class="btn secondary">元件图鉴</a>')}
 <div class="filters">${['全部',...stages].map((t,i)=>`<a class="${stage===i?'active':''}" href="#glossary/${i?stagePath(i-1):0}">${t}</a>`).join('')}</div><label class="find panel">${ic('search')}<input aria-label="搜索术语" id="filterTerm" placeholder="输入术语、缩写或解释里的关键词"></label><div class="termGrid">${list.map(([t,v,n])=>`<details class="panel"><summary>${esc(t)} ${ic('down',15)}</summary><p>${esc(v)}</p><a class="link" href="#lesson/${n}/1">${esc(courses[n-1].title)} ${ic('right',16)}</a></details>`).join('')}</div><p id="noTerm" hidden>没有找到匹配的术语。试试缩短关键词或切换到全部阶段。</p></div>`
 $('#filterTerm').oninput=e=>{let count=0;$$('.termGrid details').forEach(el=>{el.hidden=!el.textContent.normalize('NFKC').toLowerCase().replace(/\s/g,'').includes(e.target.value.normalize('NFKC').toLowerCase().replace(/\s/g,''));if(!el.hidden)count++});$('#noTerm').hidden=!!count}
}

function noteOf(n){
 pop('第 '+serial(n)+' 课 · 笔记',`<p>${esc(courses[n-1].title)}</p><textarea id="myNote" maxlength="3000" placeholder="试着写下这节课的关键现象、原因和还想验证的问题。">${esc(db.notes[n]||'')}</textarea><div class="between"><small>${account.active()?'<span data-sync-label>自动保存到当前账号</span>':'自动保存在本机'}</small><button class="btn" data-act="close">完成</button></div>`)
 $('#myNote').dataset.lesson=n
 $('#myNote').oninput=e=>{db.notes[n]=e.target.value;save()};$('#myNote').focus()
}
function writeout(label,body){
 const a=document.createElement('a'),link=URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/plain;charset=UTF-8'}))
 a.href=link;a.download=label+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(link),2000)
}
const recordKeys=[0,9,1,10,2,3,11,4,5,6,7,8,12]
const records=[
 ['测一条灯泡回路','写出回路中有哪些元件，它们按什么顺序连接。','开关断开和闭合时各看到什么？','表笔放在哪里？电压读数如何变化？'],
 ['验证同一个端口的三种画法','画出原电路，标好 A、B、支路电流和正方向，写出一条节点方程和一条回路方程。','断开负载，计算开路电压和等效电阻。由此求出诺顿电流。','接回 6 kΩ 负载。三种画法得到的负载电压和电流是否相同？换个负载再验证一次。'],
 ['整理一张 RC 选型表','记录电阻、电容的标称值、容差和耐压。','先计算时间常数，再记录曲线在一个时间常数处的读数。','在两种电容中选一个，并说明理由。'],
 ['用 MOS 管控制负载','画出 NMOS 低侧和 PMOS 高侧接法。标明 G、D、S 与负载的位置。','分别让栅极为 0 V 和 5 V，计算两种接法的栅源电压，记录开关状态。','从手册找出导通电阻的测试条件，估算导通损耗，再检查结温和安全工作区。'],
 ['设计温度采样前端','写出传感器信号在量程两端的电压。','选定增益和滤波截止频率，核对削顶风险。','列出采样频率与可能的误差来源。'],
 ['搭建一位加法器','写出 A、B 的四种输入。','列出每行的和与进位，并给出对应逻辑门。','如果多一个低位进位输入，哪个输出要变化？'],
 ['让电路记住一位','写出高有效 RS 触发器和 JK 触发器的输入组合，哪一行最不同？','将 D 设为 1，先记录 Q，再给一个上升沿。把 D 改为 0，观察下一拍前后有何变化。','令 T 一直为 1，从 Q = 0 起手推八拍，写出输出序列与分频比。'],
 ['解读一次测温通信','记录地址、读写方向和应答。','按顺序记下两个数据字节，换算温度。','补充一种无应答的原因与复测步骤。'],
 ['检查投板资料','列出三个电源支路的峰值和余量。','记录原理图、封装和回流检查的问题。','列出制造、贴装文件与版本标识。'],
 ['主持首板验收','写出验收指标、供电限制和测点。','记录一次异常、排查依据、修复和复测。','保存长时间记录结果、版本和交付清单。'],
 ['验证呼吸灯','说明计数器、使能和比较器分别做什么。','记录 0%、50% 和 100% 占空比的边界值。','附上仿真的预期和实际输出。'],
 ['交付 UART 发送器','写出时钟、波特率和每位计数值。','用 0x00、0xFF、0x55 记录验证结果。','说明发送忙时如何处理新请求，以及上板前还需核对什么。'],
 ['验收高速链路','记录上升时间和走线延时，说明是否要按传输线分析。','写出走线阻抗、驱动内阻和端接方案。比较修复前后的接收端电压。','说明如何检查回流、串扰和差分偏斜。记下眼高、时间余量及通过依据。']
]
const journals=[[0,1],[2,3],[4],[5,6],[7],[8],[9],[10],[11],[12]]
const manualFor=n=>{
 const section=n>=64&&n<=76||[39,40,51,52,81,82,83,84,85,86,88].includes(n)?2:1
 return '#manual/'+stagePath(part(n))+'/'+section
}
function manual(i,section=1){
 const entries=journals[i],active=entries[section-1]!==undefined?section-1:0,j=entries[active],key=recordKeys[j]
 const notes=db.manual[key]||['','','']
 const tabs=entries.length===1?'':`<div class="filters bookTabs">${entries.map((r,k)=>`<a href="#manual/${stagePath(i)}/${k+1}" class="${k===active?'active':''}">${records[r][0]}</a>`).join('')}</div>`
 const example=({1:71,3:75,6:83})[j]
 main.innerHTML=`<div class="wrap sub narrow">${titleBar('阶段实训','完成每项记录，形成自己的实验手册。没有实物时，可以记录站内仿真结果。','<button class="btn secondary" id="downloadNotes">导出全部记录</button>')}<div class="filters">${stages.map((s,k)=>`<a href="#manual/${stagePath(k)}" class="${k===i?'active':''}">${s}</a>`).join('')}</div>${tabs}${i===9?'<div class="sheetLinks"><a href="#highspeed">模块导学</a><a href="#si">打开高速链路调试台</a></div>':''}<section class="panel workbook"><div class="mini">阶段 ${num(i+1)} · ${stages[i]}</div><h2>${records[j][0]}</h2>${example?`<a class="link" href="${jumpToLab(example)}">回到第 ${serial(example)} 课动手验证 ${ic('arrow',16)}</a>`:''}${notes.map((v,k)=>`<label>${k+1}. ${records[j][k+1]}<textarea maxlength="2000" data-line="${k}" placeholder="在此记录，自动保存">${esc(v)}</textarea></label>`).join('')}<div class="between"><span id="counter"></span><a class="link" href="#labs/${stagePath(i)}">去做阶段实验 ${ic('arrow')}</a></div></section></div>`
 const tally=()=>$('#counter').textContent='已记录 '+notes.filter(x=>x.trim()).length+' / 3 项'
 reflectProgress=()=>{
  notes.splice(0,3,...(db.manual[key]||['','','']))
  $$('[data-line]').forEach(b=>b.value=notes[+b.dataset.line])
  tally()
 }
 tally()
 $$('[data-line]').forEach(b=>b.oninput=()=>{
  const latest=db.manual[key]||notes
  latest[+b.dataset.line]=b.value
  notes.splice(0,3,...latest)
  db.manual[key]=notes;save();tally()
 })
 $('#downloadNotes').onclick=exportNotes
}
function exportNotes(){
 const log=records.map(([t,...ps],j)=>[t,...ps.map((t,i)=>t+'\n'+(db.manual[recordKeys[j]]?.[i]||'未记录'))].join('\n')).join('\n\n')
 const notes=routeIds.filter(n=>db.notes[n]?.trim()).map(n=>serial(n)+' '+courses[n-1].title+'\n'+db.notes[n]).join('\n\n')
 writeout('硬件研习社-实训与笔记',log+'\n\n我的课堂笔记\n'+notes)
}
function awards(){
 const badges=[['起步',db.done.length>0,'完成一课'],['识件能手',db.identify.length>=5,'认出 5 种元件'],['实验达人',db.lab.length===total,'通过全部实验'],['认真订正',db.revised>0,'订正一道错题'],['排故专家',db.solved.length===6,'完成六次排故'],['交付首板',db.project.passed,'通过毕业设计'],...stages.map((t,i)=>[t,group(i).every(n=>db.done.includes(n)),'完成阶段 '+num(i+1)])]
 const xp=window.learningRanks.stats(db).xp
 return `<section class="panel accomplishments"><div class="between"><div><div class="mini">${ic('trophy')}成就中心 · LV.${num(1+Math.floor(xp/600))}</div><h2>${esc(account.active()?account.name():db.nickname||'硬件学习者')} <button class="link" data-act="nickname">编辑昵称</button></h2></div><div><h3>${xp} XP</h3><small>${badges.filter(b=>b[1]).length} / ${badges.length} 枚徽章</small></div></div><p>每课完成 +100 XP，每个实验或排故 +50 XP，毕业设计通过 +500 XP。每项只计一次。 <a class="rkLink" href="#rank">查看排行榜 ${ic('right',14)}</a></p><div class="badgeGrid">${badges.map(([t,b,h])=>`<div class="${b?'got':''}">${ic(b?'trophy':'target',23)}<b>${t}</b><small>${b?'已获得':h}</small></div>`).join('')}</div></section>`
}
function notebook(){
 const ids=routeIds.filter(n=>db.notes[n]?.trim())
 return `<div class="panel workbook notesList"><div class="between"><h3>课堂笔记</h3><button id="downloadNotes" class="link">导出记录 ${ic('save')}</button></div>${ids.length?ids.map(n=>`<button data-note="${n}"><b>${serial(n)} · ${esc(courses[n-1].title)}</b><p>${esc(db.notes[n].slice(0,130))}</p></button>`).join(''):'<p>随时点击课内的「笔记」，记录你自己的想法。</p>'}<h3>阶段实训</h3>${journals.map((entries,i)=>`<a class="row" href="#manual/${stagePath(i)}">${num(i+1)} · ${stages[i]}<small>${entries.reduce((v,j)=>v+(db.manual[recordKeys[j]]?.filter(s=>s.trim()).length||0),0)} / ${3*entries.length}</small>${ic('right',15)}</a>`).join('')}</div>`
}
// The answer and explanation are generated from the same numeric operands.
// Append new exercises only. Saved mistakes refer to their original bank indices.
const drills=[...window.drills.flat(),...window.analysisDrills,...window.deviceDrills,
 [38,(a,b)=>[`续流二极管中流过 ${a*100} mA 电流，此时正向压降为 0.${b+3} V。此刻管子消耗多少毫瓦？`,'mW',a*10*(b+3),'功率等于电流乘电压。用 mA 乘 V 得到 mW。',`P = ${a*100} × 0.${b+3}`]],
 [76,(a,b)=>[`假设体二极管正向导通时压降为 0.${b+3} V，${a+1} V 电源经它和 1 kΩ 电阻串联形成回路。电流是多少？`,'mA',a+1-(b+3)/10,'先扣掉二极管压降，剩余电压由电阻承担。',`I = (${a+1} − 0.${b+3}) ÷ 1`]],
 [40,(a,b)=>[`某器件手册的建议工作电压上限为 ${a+1} V，设计中电源最高达到 ${a}.${b} V。距建议上限还有多少伏？`,'V',1-b/10,'从建议上限减去电源最高值。',`${a+1} − ${a}.${b}`]],
 [78,(a,b)=>[`上管在 0 ns 收到关断命令，经过 ${a*10} ns 才停止导通。下管在 ${a*10+b*5} ns 开始导通。两管都关断了多久？`,'ns',b*5,'从下管开始导通的时刻减去上管停止导通的时刻。',`${a*10+b*5} − ${a*10}`]],
 [18,(a,b)=>[`理想去耦电容为 ${a} μF，单独提供 ${b*10} mA 恒流，持续 1 μs。电容两端电压降了多少毫伏？`,'mV',b*10/a,'用 ΔV = I × Δt ÷ C，单位采用 mA、μs、μF。',`ΔV = ${b*10} × 1 ÷ ${a}`]],
 [89,(a,b)=>[`走线每毫米延时 6 ps，全长 ${a*20+b*5} mm。单程延时是多少？`,'ps',6*(a*20+b*5),'把长度乘以单位长度延时。',`t = ${a*20+b*5} × 6`]],
 [91,(a,b)=>[`一条 50 Ω 走线末端接 ${(b+1)*50} Ω 电阻。负载反射系数是多少？`,'无量纲',b/(b+2),'负载阻抗减去线阻抗，再除以两者之和。',`Γ = (${(b+1)*50} − 50) ÷ (${(b+1)*50} + 50)`]],
 [92,(a,b)=>[`驱动器内阻为 ${a*5} Ω，要与 ${45+5*b} Ω 传输线源端匹配，应串联多大的电阻？`,'Ω',45+5*b-5*a,'驱动器内阻与外加串阻相加应等于线阻抗。',`R = ${45+5*b} − ${a*5}`]],
 [95,(a,b)=>[`两条线等速传播，延时为 6 ps/mm。P 线长 ${60+a*5} mm，N 线长 ${60+a*5+b} mm。仅由长度引起的偏斜是多少？`,'ps',6*b,'按两条线的长度差计算。',`Δt = ${b} × 6`]],
 [96,(a,b)=>[`NRZ 链路每秒传 ${a} Gbit，每个符号携带 1 bit。一个单位间隔 UI 是多少皮秒？`,'ps',1000/a,'1 Gb/s 对应每位 1000 ps，速率翻倍时间减半。',`UI = 1000 ÷ ${a}`]]
]
// Each group has five variants tied to its parent lessons.
const practiceGroups={
 10:[['传播与采样',[89,91,92,95,96],13]],
 1:[['接线与测量',[31,33,34,3,2],1],['基尔霍夫定律与回路分析',[64,65,66,67,68],10],['电源与等效',[69,70,71,72,73],10]],
 2:[['电容、电感与二极管',[36,4,37,38,6],2],['开关与器件参数',[39,74,75,76,40],11]],
 4:[['电平与逻辑',[11,47,48,49,50],4],['状态与计数',[82,51,84,52,88],12]],
 6:[['稳压与损耗',[53,9,7,77,79],6],['换向、降压与布线',[78,10,55,18,19],6]]
}
const legacySection=(key,section=1)=>({10:section===2?3:2,11:2,12:2})[key]||section

function daily(stage,redo=false,section=0){
 const today=new Date(),day=Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)
 const sets=practiceGroups[stage]||[],active=sets[section-1]?section-1:0,chosen=sets[active]
 const setKey=chosen?.[2]||stage,round=db.drills[setKey]||0,base=day*37+round*7
 const byStage=n=>drills.flatMap(([id],j)=>part(id)===n-1?[j]:[])
 const rotate=items=>{const shift=(day+round)%Math.max(items.length,1);return items.slice(shift).concat(items.slice(0,shift))}
 const repeat=new Set([...db.quizWrong,...db.wrong.map(q=>bank[q].lesson)])
 const studied=drills.flatMap(([id],j)=>db.done.includes(id)?[j]:[])
 const revisit=drills.flatMap(([id],j)=>repeat.has(id)?[j]:[])
 const backlog=redo?db.calcWrong.slice(0,5):!stage?db.calcWrong.slice(0,2):[]
 const types=chosen?chosen[1].map(n=>drills.findIndex(([id])=>id===n)):stage?byStage(stage):[...rotate(revisit),...rotate(studied),...byStage(1)]
 const tests=backlog.slice()
 if(!redo)for(const j of types){
   if(tests.length===5)break
   if(!tests.some(([k])=>k===j))tests.push([j,base+j*3])
 }
 let index=0,score=0
 main.innerHTML=`<div class="wrap sub narrow">${titleBar(redo?'计算错题':stage?stages[stage-1]+' · 专项练习':'每日一练',redo?'答对后自动从计算错题中移出。每次最多复习 5 题。':stage?'每组 5 道不同题型，可以换一组数值再练。':'优先复习错题和学过的内容。第一次练习从电路基础开始，每组 5 题。')}<div class="filters">${['每日一练',...stages].map((t,i)=>`<a href="#daily/${i?stagePath(i-1):0}" class="${i===stage&&!redo?'active':''}">${t}</a>`).join('')}<a href="#daily/review">计算错题 ${db.calcWrong.length}</a></div><div class="panel exercise" id="calcQ"></div></div>`
 const box=$('#calcQ')
 if(sets.length>1)box.insertAdjacentHTML('beforebegin',`<div class="filters netGroups">${sets.map(([name],k)=>`<a href="#daily/${stagePath(stage-1)}/${k+1}" class="${active===k?'active':''}">${name} · 5 题</a>`).join('')}</div>`)
 function ask(){
 if(index>=tests.length){
 box.innerHTML=`<h2>${index?'答对 '+score+' / '+tests.length+' 题':'没有待订正的计算题'}</h2><p>${db.calcWrong.length?'计算错题已保留，可以再次练习。':'回到路线继续学习，或换一组新题。'}</p><div class="actions"><button class="btn" id="fresh">换一组</button>${sets.length>1?`<a class="link" href="#daily/${stagePath(stage-1)}/${(active+1)%sets.length+1}">练习${sets[(active+1)%sets.length][0]}</a>`:''}<a href="#home" class="link">学习路线</a></div>`
 $('#fresh').onclick=()=>{db.drills[setKey]=round+1;save();if(redo)go('#daily');else daily(stage,false,section)};return
 }
 const [j,value]=tests[index],[lessonId,generate]=drills[j],i=part(lessonId)+1
 const [t,u,v,h,f]=generate(value%4+2,value%5+1)
 box.innerHTML=`<div class="between"><span class="mini">${stages[Math.max(i-1,0)]}</span>${index+1} / ${tests.length}</div>${progress(index+1,tests.length)}<h3 class="question">${t}</h3><form class="calcInput"><input type="number" step="any" aria-label="数值答案" required placeholder="可保留两位小数"><b>${u}</b><button class="btn">提交</button>${i===1||i===2?'<button type="button" class="flipSign" aria-label="切换答案正负号">±</button>':''}</form><details class="hint"><summary>查看提示</summary><p>${h}</p></details><button id="expose" class="link">不会，查看解法</button><div id="calcFeedback" aria-live="polite"></div>`
 const flip=$('.flipSign')
 if(flip)flip.onclick=()=>{
   const input=$('.calcInput input')
   if(input.value)input.value=String(-Number(input.value))
   else toast('先输入数值，再点 ± 切换正负')
   input.focus()
 }
 const answer=skip=>{
 if(flip)flip.disabled=true
 const input=$('.calcInput input'),ok=!skip&&Math.abs(+input.value-v)<=.005001
 const match=db.calcWrong.findIndex(t=>t[0]===j&&t[1]===value)
 if(ok){score++;if(match!==-1){db.calcWrong.splice(match,1);db.revised++}}
 else if(match===-1)db.calcWrong.push([j,value])
 save();input.disabled=true;$('.calcInput button').disabled=true;$('#expose').remove()
 $('#calcFeedback').innerHTML=`<div class="callout ${ok?'good':'warning'}"><div><b>${ok?'计算正确':'已加入计算错题'}</b><p>${h} ${f} ≈ ${+v.toFixed(2)} ${u}。</p><a class="link" href="#lesson/${lessonId}/1" target="_blank" rel="noopener">复习第 ${serial(lessonId)} 课 · ${esc(courses[lessonId-1].title)} ${ic('arrow',16)}</a></div></div><button class="btn" id="calcNext">${index+1===tests.length?'查看结果':'下一题'}</button>`
 $('#calcNext').onclick=()=>{index++;ask()}
 }
 $('.calcInput').onsubmit=e=>{e.preventDefault();answer(false)};$('#expose').onclick=()=>answer(true)
 }
 ask()
}

const diagrams=window.readFigures
function predict(n){
 const l=labs[n-1],root=$('#predict'),[a,b,u,v,q,answer]=contrasts[n-1]
 root.innerHTML=`<div class="preview"><div class="between"><span class="mini">${ic('bulb')}看图验证</span><div class="seg"><button aria-pressed="true">${a}</button><button aria-pressed="false">${b}</button></div></div><p>${q}</p><div class="sketch"></div><div class="explain" aria-live="polite"></div></div>`
 const buttons=[...root.querySelectorAll('.seg button')]
 const choose=(i,reveal)=>{
 const result=l.run(i?v:u,viz)
 buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
 const zoom=root.querySelector('.sketch .zoomGraph');root.querySelector('.sketch').innerHTML=result.figure+`<div>${result.metrics.map(([k,val])=>`<span>${esc(k)}<b>${esc(val)}</b></span>`).join('')}</div>`
 if(zoom)root.querySelector('.sketch').appendChild(zoom)
 root.querySelector('.explain').textContent=reveal?answer:'先看「'+a+'」时的'+result.metrics[0][0]+'，再切换到「'+b+'」，比较两次读数。'
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>choose(i,true));choose(0,false)
}


function principleIntro(n){
 const t=window.lessonIdeas[n]
 return `<section class="ideaIntro">
 <h2>${esc(t.title)}</h2>
 <p>${esc(t.base)}</p>
 <div id="readDiagram" tabindex="-1">${diagrams.primary(n,ic,esc)||'<div id="predict"></div>'}</div>
 <p>${esc(t.why)}</p>
 <div class="words">点开看词义 ${window.glossary.filter(g=>g[2]===n).map(([name])=>`<button>${esc(name.split(' · ')[0])} ${ic('right',14)}</button>`).join('')}</div>
 <div class="ideaCase"><div class="mini">${ic('bulb',18)}用一个例子看</div><p>${esc(t.example)}</p></div>
 </section>
 <section class="ideaCheck" aria-labelledby="reasonTitle">
 <div class="between"><b>换个条件想一想</b><small>不计分，可重试</small></div>
 <h3 id="reasonTitle">${esc(t.question)}</h3>
 <div class="ideaOptions">${t.choices.map((v,i)=>`<button type="button" aria-pressed="false"><span>${i?'B':'A'}</span>${esc(v)}</button>`).join('')}</div>
 <div class="ideaFeedback" aria-live="polite"></div>
 </section>`
}
function setupReading(n){
 const t=window.lessonIdeas[n]
 const buttons=$$('.ideaOptions button'),msg=$('.ideaFeedback')
 buttons.forEach((b,i)=>b.onclick=()=>{
   const ok=t.correct===i
   buttons.forEach(el=>{el.setAttribute('aria-pressed',String(el===b));el.classList.remove('ideaRight','ideaRetry')})
   b.classList.add(ok?'ideaRight':'ideaRetry')
   msg.innerHTML=`<b>${ok?'答对了。':'再想一下。'}</b>${esc(t.answer)}`
   msg.classList.toggle('ideaRetry',!ok)
 })
 const terms=window.glossary.filter(g=>g[2]===n)
 $$('.ideaIntro .words button').forEach((btn,i)=>btn.onclick=()=>pop(terms[i][0],`<p>${esc(terms[i][1])}</p><div class="actions"><button data-act="close" class="btn">继续阅读</button><button class="link" data-act="glossary">查其他术语</button></div>`))
 $$('[data-read]').forEach(btn=>btn.onclick=()=>{
   const dest=document.getElementById(btn.dataset.read)
   dest.focus({preventScroll:true})
   dest.scrollIntoView({block:'start'})
 })
}

function methodNote(n,number){
 const method=window.lessonIdeas[n].methods?.[number]
 if(!method)return ''
 return `<div class="methodNote"><b>${esc(method[0])}</b><p>${esc(method[1])}</p></div>`
}
function explain(n){
 const c=courses[n-1]
 return `<div class="principle">${principleIntro(n)}
 <section class="ideaDiagram"><h2>${diagrams.has(n)?'看图验证原理':'结合实例看原理'}</h2>
 ${partsIn(n)}${diagrams.has(n)?`<p class="intro">${esc(c.intro)}</p><div id="predict"></div>`:`<p class="intro">${esc(c.intro.replace('下面两幅图','前面的两幅图'))} <button type="button" class="link" data-read="readDiagram">回看交互图 ↑</button></p>`}</section>
 <h2 id="readSteps" tabindex="-1">分步讲解</h2>${c.steps.map(({title,body,formula,code},i)=>`<section class="step"><h3><b>${i+1}</b>${esc(title)}</h3>${methodNote(n,i+1)}<p>${esc(body)}</p>${formula?`<div class="formula">${esc(formula)}</div>`:''}${codeBlock(code)}${diagrams.source(n,i+1,ic,esc)}</section>`).join('')}
 <div class="worked" id="readCase" tabindex="-1"><div class="mini">${ic('quiz')}例题推演</div><h3>${esc(c.example.title)}</h3><p>${esc(c.example.body)}</p>${codeBlock(c.example.code)}</div>
 <div class="callout warning">${ic('bulb',23)}<div><b>常见误区</b><p>${esc(c.pitfall)}</p></div></div>
 <details class="deep"><summary>${ic('chip')}深入一步 ${ic('down',16)}</summary><p>${esc(c.deep)}</p></details>
 <div id="lessonExtra"></div><div id="rtlHost"></div></div>`
}
function permalink(n,s){return '#lesson/'+n+(s?'/'+s:'')}
function lesson(n,s){
 const c=courses[n-1],i=part(n)
 db.last=n;db.step[n]=s+1;save()
 main.innerHTML=`<div class="wrap sub"><div class="crumb"><a href="#home">${ic('back',17)}学习路线</a>${ic('right',14)}<span>${stages[i]}</span>${ic('right',14)}第 ${serial(n)} 课</div>
 <div class="columns"><aside><article class="stage s${i%6}"><div class="stageTop"><div><div class="stageNum">STAGE ${num(i+1)}</div><h3>${stages[i]}</h3></div>${stageArt(i)}</div><div class="rows">${lessonRows(i,n)}</div></article>
 <div class="asideNote"><b>过关方法</b>先读原理，再完成实验和随堂测验。两项都通过后，本课会自动标为完成。<a class="link" href="#practice/lesson/${n}">同课加练 2 题 ${ic('arrow',16)}</a></div></aside>
 <div class="panel lesson"><div class="between"><span class="mini">LESSON ${serial(n)} <i>·</i> ${ic('time',16)} ${c.minutes} 分钟</span><div class="flex"><button class="link" data-note="${n}">${ic('quiz',16)}笔记</button>${markButton(n,"lesson",true)}</div></div>
 <div class="favCurrent"><span>${esc(chapterOf(n)[0])}</span>${markButton(chapterOf(n)[1][0],"chapter",true)}${favoriteLink()}</div>
 <h1>${esc(c.title)}</h1><p class="goal${s===0?' ideaMeaning':''}">${esc(s===0?window.lessonIdeas[n].meaning:c.goal)}</p>
 <div class="steps">${['学原理','动手实验','随堂测验'].map((t,j)=>`<a href="${permalink(n,j+1)}" aria-current="${s===j?'step':'false'}"><span>${[false,db.lab.includes(n),db.pass.includes(n)][j]?ic('check',14):j+1}</span>${t}</a>`).join('')}</div>
 ${s===0?explain(n):s===1?'<div id="experiment"></div>':'<div id="quiz"></div>'}
 <div class="sheetLinks">${i===9?'<a href="#highspeed">模块导学</a><a href="#si">高速链路调试台</a>':[19,55,56,30].includes(n)?'<a href="#highspeed">进阶 · 高速信号设计</a>':''}<a href="#chat/lesson/${n}">${ic('chat',16)}本课讨论</a>${s===0?`${toolsById[n]?`<a href="#tools/${toolsById[n]}">${ic('bolt',16)}打开配套计算器</a>`:''}<a href="${manualFor(n)}">${ic('book',16)}阶段实训</a><a href="#glossary/${stagePath(i)}">${ic('search',16)}随堂词典</a>`:''}</div>
 ${s===0?`<p class="ideaAim"><b>实验目标</b>${esc(c.goal)}</p>`:""}
 <div class="between lessonNav"><a href="${s?permalink(n,s):!prevId(n)?'#home':permalink(prevId(n),1)}" class="link">${ic('left',16)}${s?['','学原理','动手实验'][s]:!prevId(n)?'学习路线':'上一课'}</a>
 ${s<2?`<a id="nextLink" class="btn" href="${permalink(n,s+2)}">${s?'<span id="labBtn">进入测验</span>':'动手做实验'}${ic('arrow',18)}</a>`:`<div id="quizNext"></div>`}</div></div></div></div>`
 const asideList=$('aside .rows')
 const activeRow=asideList.querySelector('[aria-current="page"]')
 if(activeRow&&asideList.clientHeight)asideList.scrollTop=Math.max(0,activeRow.getBoundingClientRect().top-asideList.getBoundingClientRect().top-asideList.clientHeight/2)
 if(s===0){
 const entry=document.createElement('div')
 entry.className='learningPrompt'
 entry.innerHTML='<button class="link" data-read="readDiagram">看交互图 ↓</button><button class="link" data-read="readSteps">分步讲解 ↓</button><button class="link" data-read="readCase">例题 ↓</button>'
 const prior=review[n]||prevId(n)
 if(prior){
   const recap=document.createElement('div')
   recap.className='ideaRecap'
   recap.innerHTML=`<a class="link" href="#lesson/${prior}/1">先修回顾 · ${esc(courses[prior-1].title)} ${ic('right',14)}</a>${bridge[n]?`<p>${esc(bridge[n])}</p>`:''}`
   $('.ideaCheck').after(recap)
 }
 const specific=window.HWStudio.tasks.find(t=>t.lesson===n)
 const studioKey=specific?.key||['circuit','sheets','bench','interview','bench','pcb','build','interview','interview','bench'][part(n)]
 entry.innerHTML+='<a class="link" href="#studio/tutor/'+n+'">问导师</a><a class="link" href="'+(specific?.href||'#studio/'+studioKey)+'">'+window.HWStudio.tiles.find(t=>t[0]===studioKey)[1]+' →</a>'
 if(n>=21&&n<=30&&n!==28)entry.innerHTML+='<button class="link" id="showRtl">跳到 Verilog 仿真 ↓</button>'
 if(optional[n]||inlineLabs[n]){
  if(inlineLabs[n])window.embedBench($('#lessonExtra'),inlineLabs[n][0],{ic,wave})
  else window.lessonExtra($('#lessonExtra'),n)
  entry.innerHTML+='<button class="link" id="showOptional">互动拓展 · '+(optional[n]||inlineLabs[n][1])+' ↓</button>'
 }
 if(diagrams.count(n)){
  const first=$('.vwSource');first.id='readReference';first.tabIndex=-1
  entry.querySelector('[data-read=readDiagram]').insertAdjacentHTML('afterend','<button class="link" data-read="readReference">原图导读 ↓</button>')
 }
 $('.principle').prepend(entry)
 diagrams.mount(n,{ic,esc,pop,dialog})
 setupReading(n)
 if($('#showOptional'))$('#showOptional').onclick=()=>$('#lessonExtra').scrollIntoView({block:'start'})
 if($('#showRtl'))$('#showRtl').onclick=()=>$('#rtlHost').scrollIntoView({block:'start'})
 }
 if(!s)predict(n)
 if(s===2&&db.pass.includes(n)&&db.lab.includes(n))$('#quiz').before(Object.assign(document.createElement('p'),{className:'passed',textContent:'本课已通过，可以重做练习或继续下一课。'}))
 const restoreLab=s===1&&mountLab(n)
 reflectProgress=()=>{
  refreshMarks()
  const steps=$$('.steps span')
  steps[1].innerHTML=db.lab.includes(n)?ic('check',14):'2'
  steps[2].innerHTML=db.pass.includes(n)?ic('check',14):'3'
  asideList.innerHTML=lessonRows(i,n)
  if(restoreLab)restoreLab()
 }
 if(s<2){
 const area=s?$('#diagram'):$('.sketch')
 const z=document.createElement('button');z.className='zoomGraph';z.innerHTML=ic('search',14)+'放大';z.title='放大当前图'
 z.onclick=()=>{pop(labs[n-1].title,'<div class="largeGraph">'+area.querySelector('svg').outerHTML+'</div><p>手机上可左右滑动查看细节。</p>');dialog.classList.add('wideDialog')}
 area.appendChild(z)
 }
 if(!s&&window.rtlMount&&n>=21&&n<=30&&n!==28)window.rtlMount($('#rtlHost'),n)

 if(s===2){
 const onward=()=>{const finish=db.done.includes(n)
 $('#quizNext').innerHTML=finish?`<a class="btn" href="${nextId(n)?permalink(nextId(n),1):'#me'}">${nextId(n)?'下一课':'查看学习记录'}${ic('arrow',18)}</a>`:db.pass.includes(n)?`<a class="btn" href="${permalink(n,2)}">完成实验 ${ic('lab')}</a>`:''}
 onward()
 if(db.pass.includes(n))inlinePractice(n)
 question($('#quiz'),c.quiz,(ok)=>{
 if(ok){if(db.quizWrong.includes(n))db.revised++;remove(db.quizWrong,n);add(db.pass,n);markDone(n);onward();inlinePractice(n)}else{add(db.quizWrong,n);save()}
 return ok?`<div class="afterQuiz">${db.done.includes(n)?'本课已完成。'+(!nextId(n)?'接下来，试着在调试台修复三条高速链路。':'下一课将学习「'+courses[nextId(n)-1].title+'」。'):'测验已通过，再完成实验即可过关。'} ${db.done.includes(n)&&n===group(i).at(-1)?`<div class="sheetLinks"><a href="${manualFor(n)}">阶段实训</a><a href="#daily/${stagePath(i)}">阶段练习</a>${n===96?'<a href="#si">高速链路调试台</a>':''}${n===61?'<a href="#project">温度记录板毕业设计</a>':''}</div>`:''}<p>想确认自己真的懂了？下面两题可以接着做，也可以留到复习时再做。</p></div>`:`<div class="sheetLinks"><a href="${permalink(n,1)}">${ic('book',16)}回顾本课原理</a><a href="${permalink(n,2)}">${ic('lab',16)}再做实验</a></div>`
 },true)
 }
}
function recordExercise(id,ok){
 if(ok){if(db.wrong.includes(id))db.revised++;add(db.right,id);remove(db.wrong,id)}
 else{remove(db.right,id);add(db.wrong,id)}
 save()
}
function inlinePractice(n){
 if($('#extraPractice'))return
 const ids=bank.flatMap((q,id)=>q.lesson===n?[id]:[]).sort((a,b)=>bank[a].level-bank[b].level)
 const host=document.createElement('div')
 host.id='extraPractice'
 $('#quiz').after(host)
 host.innerHTML='<div class="between"><b>本课加练 · 选做</b><span class="mini" id="extraCount"></span></div>'
 const count=()=>{$('#extraCount').textContent='已答对 '+ids.filter(id=>db.right.includes(id)).length+' / '+ids.length}
 count()
 ids.forEach((id,k)=>{
  const block=document.createElement('details')
  block.className='extraItem'
  block.innerHTML=`<summary><span>${k===0?'基础题':'进阶题'}</span><small></small>${ic('down',15)}</summary><div class="extraBody"></div>`
  host.appendChild(block)
  const status=()=>{block.querySelector('small').textContent=db.right.includes(id)?'已答对':db.wrong.includes(id)?'待订正':'展开作答'}
  status()
  question(block.querySelector('.extraBody'),bank[id],ok=>{
   recordExercise(id,ok);count();status()
   if(!ok)return `<div class="sheetLinks"><a href="${permalink(n,1)}">回顾本课原理</a></div>`
   if(k===0)return '<button class="link" data-more="1">接着做进阶题 ↓</button>'
   return ids.every(x=>db.right.includes(x))?'<p>两题都答对了！</p>':''
  },true)
 })
 host.addEventListener('click',e=>{
  if(!e.target.closest('[data-more]'))return
  const end=host.lastElementChild
  end.open=true;end.scrollIntoView({block:'center'})
 })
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
// Signal integrity overview. Keep the practice board off the startup path.
let benchAssets
function openSignalBench(root,ctx){
 const pending=document.createElement('section')
 pending.className='wrap sub'
 pending.innerHTML='<p role="status">正在载入高速链路调试台…</p>'
 root.replaceChildren(pending)
 function load(tag,url){
  return new Promise((resolve,reject)=>{
   const el=document.createElement(tag)
   if(tag==='link'){el.rel='stylesheet';el.href=url}else el.src=url
   el.onload=resolve
   el.onerror=()=>{el.remove();reject(Error(url))}
   document.head.appendChild(el)
  })
 }
 benchAssets??=Promise.all([load('link','si-bench.css?v=10'),load('script','si-bench.js?v=10')])
 benchAssets.then(()=>{
  if(pending.isConnected)window.signalBench.mount(root,ctx)
 }).catch(()=>{
  benchAssets=null
  if(!pending.isConnected)return
  pending.innerHTML='<p role="alert">调试台未加载，请检查网络后重试。</p><div class="actions"><button class="btn">重新加载</button><a class="link" href="#highspeed">回到高速信号设计</a></div>'
  pending.querySelector('button').onclick=()=>openSignalBench(root,ctx)
 })
}

function signalGuide(root,{db}){
 const ids=group(9)
 const modes=['开路','50 Ω 匹配','短路']
 root.innerHTML=`<div class="wrap sub siGuide">
 <div class="crumb"><a href="#home">${ic('back',17)}学习路线</a>${ic('right',14)}第 10 阶段</div>
 <div class="siHeading"><div><h1>高速信号设计</h1>
 <p>从一条 PCB 走线出发，跟着信号走到接收端，找出波形失真的原因。</p></div><div class="siStart"></div></div>
 <div class="siGrid">
 <section class="panel siScope"><div class="mini">${ic('signal',18)}上手实验 · 时域反射法 TDR</div>
 <h2>回波能告诉你线有多长吗？</h2>
 <p>从左端送入一个阶跃，在同一端测量。先拉长走线，再改变末端连接，观察第二次跳变。</p>
 <div class="siScreen">
  <div class="siInstrument"><b>CH 1　源端电压 / V</b><span id="siMarker"></span></div>
  <svg viewBox="0 0 520 252" role="img" aria-label="源端电压随时间变化，横轴为纳秒，纵轴为伏特">
   <defs><pattern id="scopeGrid" width="28" height="18" patternUnits="userSpaceOnUse" x="46" y="19"><path d="M28 0H0V18" fill="none" stroke="#345578" stroke-width="1"/></pattern></defs>
   <rect x="46" y="19" width="448" height="180" fill="url(#scopeGrid)" stroke="#365778"/>
   <g fill="#c5d9f5" text-anchor="end" font-size="16">
    <text x="37" y="43">1.0</text><text x="37" y="115">0.5</text><text x="37" y="187">0</text>
    <path d="M46 37H494M46 109H494M46 181H494M74 19V199" stroke="#456789" fill="none" stroke-dasharray="3 4"/>
   </g>
   <g fill="#c5d9f5" font-size="16" text-anchor="middle">${[0,.5,1,1.5,2].map(t=>`<text x="${74+t*196}" y="221">${t}</text>`).join('')}<text x="270" y="245">时间 / ns</text></g>
   <path stroke="#62edce" fill="none" stroke-width="3.6" stroke-linecap="round" d="M46 181H74V109" />
   <g id="siTrace"></g>
  </svg>
 </div>
 <div class="siSlider"><label for="siLength">走线长度</label><input id="siLength" type="range" min="20" max="150" step="5" value="100"><output for="siLength" id="siMm"></output></div>
 <div class="siMode"><b>末端连接</b><div class="seg">${modes.map((t,k)=>`<button data-load="${k}" aria-pressed="${k===0}">${t}</button>`).join('')}</div></div>
 <div id="siReading" aria-live="polite"></div>
 <details class="siTheory"><summary>为什么用往返时间？</summary>
 <p>信号先到末端，反射后再回到源端。这里假设每毫米单程延时为 6 ps，回波延时为 2 × 线长 × 6 ps/mm。若看到 1.2 ns 的回波，线长约为 1200 ÷ 12 = 100 mm。</p>
 <p>模型使用 1 V 理想阶跃、50 Ω 源阻抗和无损 50 Ω 传输线。起始电压为 0.5 V。实测需校准夹具、传播速度和上升时间。</p>
 <a class="link" href="#lesson/91/1">学习负载反射系数 ${ic('right',16)}</a></details>
 </section>
 <section class="panel siOrder"><div class="between"><h2>学习顺序</h2><span class="siDone"></span></div>
 <div class="siMeter"></div><div class="siLessons"></div>
 <div class="siLinks"><a href="#labs/si">${ic('lab',17)}课内实验</a><a href="#practice/set/si/0">${ic('quiz',16)}16 道练习</a><a href="#daily/si">${ic('bolt',16)}计算专项</a><a href="#glossary/si">${ic('book',16)}术语速查</a></div>
 </section></div>
 <section class="siFinish panel"><img src="art/scope.svg" alt="" width="115" height="85"><div><div class="mini">综合实战 · 3 个任务</div><h2>高速链路调试台</h2><p>先测量，再修改端接、间距和线长。复测通过后，把判断依据写进实训手册。</p></div>
 <div><a class="btn" href="#si">开始调试 ${ic('arrow',17)}</a><a class="link" href="#manual/si">打开实训手册 ${ic('right',15)}</a></div></section>
 <div class="siBefore">需要先补基础？<a href="#lesson/19/1">阻抗与端接基础</a> · <a href="#lesson/51/1">建立与保持时间</a> · <a href="#lesson/60/1">示波器测量</a></div>
 </div>`
 const slider=$('#siLength')
 let load=0
 function paint(){
  const length=+slider.value,t=length*12/1000,x=74+t*196
  const gamma=[1,0,-1][load],y=109-72*gamma,final=(.5*(1+gamma)).toFixed(1)
  const at=t.toFixed(2)+' ns'
  $('#siMm').textContent=length+' mm'
  $('#siMarker').textContent=gamma?'回波　'+at:'无反射'
  $('#siTrace').innerHTML=`<path fill="none" stroke="#62edce" stroke-width="3.6" stroke-linejoin="round" d="M74 109H${x}V${y}H494"/>`+
   (gamma?`<path stroke="#ffce66" d="M${x} 19V199" stroke-dasharray="5 4" stroke-width="1.7"/><circle cx="${x}" cy="${y}" r="5" fill="#ffce66"/><text x="${x>362?x-10:x+10}" y="${y===37?65:165}" text-anchor="${x>362?'end':'start'}" fill="#ffda85" font-weight="600" font-size="17">${at}</text>`:'')
  $('#siReading').textContent=gamma?`信号走了 ${2*length} mm 才回到起点。${modes[load]}产生${gamma===1?'同向':'反向'}反射，源端电压在 ${at} 从 0.5 V ${gamma===1?'升':'降'}到 ${final} V。`:'负载与走线阻抗相等，电压保持在 0.5 V。没有来自末端的回波，无法靠这个波形判断线长。'
 }
 slider.oninput=paint
 $$('.siMode button').forEach(b=>b.onclick=()=>{
  load=+b.dataset.load
  $$('.siMode button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  paint()
 })
 paint()
 function refresh(){
  const count=ids.filter(id=>db.done.includes(id)).length
  const next=ids.includes(db.last)&&!db.done.includes(db.last)?db.last:ids.find(id=>!db.done.includes(id))
  $('.siDone').textContent='已完成 '+count+' / '+ids.length
  $('.siMeter').innerHTML=progress(count,ids.length)
  $('.siStart').innerHTML=`<a class="btn" href="${next?'#lesson/'+next:'#si'}">${ic('play',15)}${!next?'进入调试台':(count||db.step[next]?'继续第 ':'开始第 ')+next+' 课'}</a>`
  $('.siLessons').innerHTML=chapters[9].map(([title,units],j)=>`<h3><span>${num(j+1)}</span>${title}</h3>${units.map(n=>row(n)).join('')}`).join('')
 }
 refresh()
 return refresh
}

function laboratory(stage=0){
 const filters=['全部',...stages]
 main.innerHTML=`<div class="wrap sub">${titleBar('互动实验室','先预测结果，再调一个参数。实验达标后会同步到对应课程。',`<span class="pill">${ic('lab')}已达标 ${db.lab.length} / ${total}</span>`)}
 ${launchers()}${window.HWStudio.shortcut(db,ic)}<div class="filters">${filters.map((f,i)=>`<a class="${i===stage?'active':''}" href="#labs/${i?stagePath(i-1):0}">${f}</a>`).join('')}</div>
 ${stage===10?'<div class="sheetLinks"><a href="#highspeed">模块导学</a><a href="#si">高速链路调试台 · 3 个排故任务</a></div>':''}<div class="stages labgrid">${routeIds.map(n=>{
 const l=labs[n-1]
 if(!l||stage&&part(n)!==stage-1)return ''
 return `<a class="panel labCard" href="#lesson/${n}/2"><div class="between"><span class="mini">LAB ${serial(n)}</span>${db.lab.includes(n)?`<span class="passed">${ic('check',16)}已达标</span>`:ic('arrow')}</div><h3>${esc(l.title)}</h3><div class="thumb">${l.run(db.values[n]||seed(l),viz).figure}</div><p>${esc(l.task)}</p></a>`
 }).join('')}</div></div>`
}
function practice(){
 main.innerHTML=`<div class="wrap sub">${titleBar('练习题库',bank.length+' 道原创练习，每课各有一道基础题和一道进阶题。答错的题会自动进入错题本。',`<span class="pill">${ic('quiz')}已答对 ${db.right.length} / ${bank.length}</span>`)}
 <div class="practiceTop"><a class="panel day" href="#practice/day"><div><div class="mini">${ic('bolt')}每日选择题</div><h2>今天的 5 道题</h2><p>优先复习错题和学过的内容。</p></div><span class="btn primary">开始练习 ${ic('arrow')}</span></a>
 <a class="panel wrong" href="#practice/wrong"><div><div class="mini">${ic('repeat')}错题本</div><h2>${db.wrong.length} 道待巩固</h2><p>再次答对后自动移出。</p></div>${ic('arrow',26)}</a></div>
 <div class="sheetLinks"><a href="#daily">${ic('quiz',16)}每日计算题</a><a href="#daily/review">计算错题 ${db.calcWrong.length}</a><a href="#clinic">${ic('target',16)}故障诊所</a></div>
 ${db.quizWrong.length?`<div class="panel workbook"><h3>随堂测验待订正</h3>${db.quizWrong.map(n=>`<a class="row" href="#lesson/${n}/3">${serial(n)} · ${esc(courses[n-1].title)} ${ic('right',16)}</a>`).join('')}</div>`:''}
 <div class="sectionHead"><h2>分阶段练习</h2></div><div class="stages curriculum">
 ${stages.map((t,i)=>{
 const count=db.right.filter(id=>part(bank[id].lesson)===i).length
 return `<article class="stage s${i%6}"><div class="stageTop"><div><div class="stageNum">STAGE ${num(i+1)}</div><h3>${t}</h3><span class="meta">已答对 ${count} / ${group(i).length*2} 题</span></div>${stageArt(i)}</div>
 <div class="flex drills">${['基础','进阶','全部'].map((a,j)=>`<a href="#practice/set/${stagePath(i)}/${(j+1)%3}">${a} ${group(i).length*(j===2?2:1)} 题</a>`).join('')}</div></article>`
 }).join('')}</div></div>`
}
function exercise(type,section,level){
 let ids=bank.map((_,i)=>i),title='练习题库'
 if(type==='set'&&section>=1&&section<=stages.length){ids=ids.filter(id=>part(bank[id].lesson)===section-1&&(!level||bank[id].level===level)).sort((a,b)=>pos(bank[a].lesson)-pos(bank[b].lesson));title=stages[section-1]}
 else if(type==='wrong'){ids=[...db.wrong];title='错题本'}
 else if(type==='lesson'&&courses[section-1]){ids=ids.filter(id=>bank[id].lesson===section);title=courses[section-1].title}
 else if(type==='day'){
 const d=new Date(),day=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
 const learned=ids.filter(id=>db.done.includes(bank[id].lesson)), start=ids.filter(id=>[31,32,33,34,1].includes(bank[id].lesson)&&bank[id].level===1)
 const rotate=xs=>[...xs.slice(day%xs.length),...xs.slice(0,day%xs.length)]
 ids=[...new Set([...rotate(db.wrong),...rotate(learned),...rotate(start)])].slice(0,5);title='每日选择题'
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
 recordExercise(id,ok)
 if(!ok)misses.push(id)
 $('.endQuestion').innerHTML=`<a class="link" href="#lesson/${q.lesson}/1" target="_blank" rel="noopener">${ic('book',16)}复习第 ${serial(q.lesson)} 课</a><button class="btn" id="nextQ">${index===ids.length-1?'查看结果':'下一题'}${ic('arrow',17)}</button>`
 $('#nextQ').onclick=()=>{index++;show()}
 })
 }
 show()
}
function dashboard(){
 const n=current(),complete=db.done.length===total
 main.innerHTML=`<div class="wrap sub">${titleBar('我的学习',saved?'查看课程、实验、错题与实训记录。':'此浏览器无法保存进度，离开前请导出备份。',`<div class="favActions">${favoriteLink()}<button data-act="backup" class="btn secondary">${ic('save')}备份与恢复</button></div>`)}
 ${account.panel()}
 ${window.HWStudio.shortcut(db,ic)}
 <div class="panel stats">${[['完成课程',db.done.length,total],['实验达标',db.lab.length,total],['练习答对',db.right.length,bank.length],['待复习',db.wrong.length,bank.length]].map(([t,v,m],i)=>`<a href="${['#home','#labs','#practice','#practice/wrong'][i]}"><div class="between">${t} ${ic('right',17)}</div><h2>${v}<small> / ${m}</small></h2>${progress(v,m)}</a>`).join('')}</div>
 <div class="panel resume between"><div><div class="mini">${ic(complete?'trophy':'flag')}${complete?'全部课程已完成':'接下来学'}</div><h3>${complete?'再看一次眼图与采样裕量':serial(n)+' · '+courses[n-1].title}</h3><p>${courses[n-1].goal}</p></div><a class="btn" href="#lesson/${n}">${complete?'回顾项目':'继续学习'} ${ic('arrow',16)}</a></div>
 <div class="duo"><div class="panel"><h3>阶段进度</h3>${stages.map((s,i)=>{
 const ids=group(i),co=ids.filter(k=>db.done.includes(k)).length
 return `<a class="row" href="#lesson/${ids.find(k=>!db.done.includes(k))||ids[0]}"><span class="index">${num(i+1)}</span>${s}<small>${co} / ${ids.length}</small>${ic('right',16)}</a>`
 }).join('')}</div><div class="panel"><h3>我的收藏</h3><a href="#favorites" class="favSummary">${ic('mark',19)}${chapterMarks().length} 个章节 · ${db.stars.length} 节单课 ${ic('right',16)}</a>
 ${markCount()?chapterMarks().slice(-3).reverse().map(k=>`<a class="row" href="#favorites/${k}">${ic('book',16)}${esc(chapterIndex.get(k)[0])}<small>整章</small>${ic('right',16)}</a>`).join('')+db.stars.slice(-3).reverse().map(n=>row(n)).join(''):'<p>点学习路线上的书签，可以收藏整章或一节课。</p>'}<h3>学习工具</h3><button class="link" data-act="diagnose">${ic('target')}重新测测起点</button><button class="link" data-act="glossary">${ic('book')}查阅术语词典</button><a class="link" href="#parts">${ic('chip')}元件图鉴 · 已认出 ${db.identify.length} 种</a><a class="link" href="#clinic">${ic('target')}故障诊所 · 已结案 ${db.solved.length} 起</a><a class="link" href="#project">${ic('flag')}毕业设计</a></div></div>${awards()}${notebook()}</div>`
 $('#downloadNotes').onclick=exportNotes
}
function pop(title,content){
 dialog.classList.remove('wideDialog');dialog.innerHTML=`<div class="between modalHead"><h2 id="popTitle">${title}</h2><button class="close" data-act="close" aria-label="关闭">${ic('close',23)}</button></div><div class="modalBody">${content}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function diagnose(){
 let step=0,firstGap=null
 const test=[
 [2,'一个 1 kΩ 电阻两端电压为 3 V，电流是多少？',['3 mA','3 A','300 mA'],0,'1 kΩ 等于 1000 Ω。用电压除以电阻得到 0.003 A。'],
 [65,'节点 A 有 5 mA 流入，只有两条流出支路。一条流出 2 mA，另一条流出多少？',['7 mA','3 mA','2.5 mA'],1,'基尔霍夫电流定律要求流入总量等于流出总量。5 − 2 = 3 mA。'],
 [36,'铝电解电容外壳上的减号带通常表示哪一侧？',['正极','负极','电容值'],1,'常见铝电解电容用减号带指示负极。'],
 [74,'MOS 管的栅极电位为 5 V，源极为 2 V。栅源电压 VGS 是多少？',['3 V','5 V','7 V'],0,'用栅极电位减去源极电位。5 − 2 = 3 V。'],
 [41,'正弦电压在 1 V 和 3 V 之间摆动，振幅是多少？',['2 V','3 V','1 V'],2,'振幅是峰峰值的一半。'],
 [48,'哪种门只在两个输入不同时输出 1？',['与门','异或门','或门'],1,'异或门的真值表按 00、01、10、11 排列为 0、1、1、0。'],
 [82,'上升沿触发的 D 触发器，D 在上升沿前后稳定为 1，置位和复位均无效。传播延迟过后 Q 是多少？',['0','1','与原 Q 相反'],1,'D 触发器在有效边沿采入 D，保持到下一次有效更新。'],
 [14,'常规 I²C 的开漏输出释放 SDA 后，谁把线拉到高电平？',['器件强推高电平','外接上拉电阻','时钟线'],1,'开漏输出只能主动拉低，释放后需要上拉。'],
 [9,'5 V 输入的 LDO 输出 3 V、0.2 A。忽略静态电流，芯片发热功率是多少？',['0.6 W','1 W','0.4 W'],2,'线性稳压器的主要损耗等于压差乘以电流。'],
 [60,'万用表读数正常，单板却在启动时偶发复位，先用什么观察瞬态压降？',['示波器下降沿触发','测通断','增大万用表量程'],0,'以电源下降沿为触发，才能捕获短暂异常。'],
 [23,'时钟上升沿同时执行 a <= d 和 b <= a，b 采到什么？',['本次更新后的 a','永远为 0','该沿到来前的 a'],2,'非阻塞赋值先取右侧旧值，再更新左侧寄存器。']
 ]
 function ask(){
 if(step===test.length){
 const n=firstGap??26
 pop('你的学习起点',`<div class="recommend"><div class="mini">建议从阶段 ${num(part(n)+1)} 开始</div><h2>${stages[part(n)]}</h2><p>${firstGap===null?'全部答对了，可以从进阶项目试起。':'建议先学「'+courses[n-1].title+'」。'}${goals[part(n)]}</p><div class="actions"><a class="btn" href="#lesson/${n}">开始第 ${serial(n)} 课 ${ic('arrow',16)}</a><a href="#lesson/31/1" class="link">从零开始</a></div></div>`);return
 }
 const [,q,opts,a,why]=test[step]
 pop('起点测试 · '+(step+1)+' / '+test.length,`<div class="testNote">按课程顺序检查关键知识点，可以选择「还没学过」。</div><div id="placement"></div><div id="adv"></div>`)
 question($('#placement'),{q,opts:[...opts,'还没学过'],a,why,hint:'这一题考查「'+courses[test[step][0]-1].title+'」。不确定时可以选最后一项。'},ok=>{
 if(!ok&&firstGap===null)firstGap=[31,64,36,74,41,11,81,16,53,57,21][step]
 $('#adv').innerHTML=`<button class="btn">${step===test.length-1?'查看学习建议':'下一题'}${ic('arrow',16)}</button>`
 $('#adv button').onclick=()=>{step++;ask()}
 if(firstGap!==null&&step<test.length-1){
 const btn=document.createElement('button');btn.className='link';btn.textContent='从「'+courses[firstGap-1].title+'」开始学习'
 btn.onclick=()=>go(permalink(firstGap,1))
 $('#adv').appendChild(btn)
 }
 })
 }
 ask()
}

function lookup(showWords=false){
 pop('知识搜索',`<div class="find">${ic('search',21)}<input id="needle" placeholder="搜索课程、元件、实验或术语" autocomplete="off" aria-label="关键词"></div>
 <div class="filters" id="categories">${['全部','课程','实验','术语','元件','实训'].map((t,i)=>`<button data-filter="${i===5?8:i}">${t}</button>`).join('')}</div><div id="matches"></div>`)
 const input=$('#needle'),res=$('#matches'),norm=t=>t.normalize('NFKC').toLowerCase().replace(/[\s·_−-]/g,'')
 const aliases={89:'传输线 临界线长 边沿 上升沿',90:'微带线 叠层 50欧 阻抗控制',91:'反射系数 TDR 时域反射',92:'串联终端 阻抗匹配 振铃',93:'跨分割 换层 地过孔',94:'串扰 耦合',95:'差分对 等长 Skew',96:'眼图 眼宽 抖动 UI NRZ',8:'运算放大器 反相放大器 同相放大器 电压跟随器 虚地',38:'PN结 稳压二极管 齐纳二极管 肖特基二极管',39:'NPN三极管 PNP三极管 BJT 基极电阻',49:'卡诺图 逻辑化简 格雷码',74:'MOS管 MOSFET NMOS管 金属氧化物半导体场效应晶体管 场效应管',75:'PMOS管 P沟道 MOS开关',77:'MOS管 驱动器 Qg',79:'MOS管 选型 SOA',80:'MOS管 模电 共源极放大电路',81:'RS触发器 SR触发器 锁存器',82:'D锁存器 D触发器 DFF flip flop',83:'JK触发器 RS触发器 JKFF',84:'T触发器 TFF T撇触发器',85:'触发器 置位 复位',86:'触发器转换 激励表',87:'CMOS管 反相器',88:'移位寄存器 串入并出',64:'电路分析 ',65:'基尔霍夫第一定律 基尔霍夫定律 基尔霍夫电流定律 Kirchhoff KCL',66:'基尔霍夫第二定律 基尔霍夫定律 基尔霍夫电压定律 Kirchhoff KVL',71:'戴维宁定理 戴维南定理 戴维南等效 Thevenin Thévenin',72:'诺顿定理 诺顿等效 Norton'}
 const list=[['高速信号设计','学习线路阻抗、反射、端接、串扰与眼图，先试一次时域反射测量。',89,6,'SI 信号完整性 TDR'],['高速链路调试台','修复振铃、串扰和差分偏斜，比较改动前后的波形。',96,7,'高速信号设计 PCB SI'],...routeIds.map(n=>[courses[n-1].title,courses[n-1].goal,n,1,(aliases[n]||'')+stages[part(n)]+stageAlias[part(n)]+chapterOf(n)[0]+(n>=64&&n<=73?'电路分析 电路定理':n>=74&&n<=79?'场效应管 MOS管':n>=81&&n<=86?'触发器 时序逻辑':'')+(optional[n]||'')+window.lessonIdeas[n].meaning+window.lessonIdeas[n].title+window.lessonIdeas[n].base+window.lessonIdeas[n].why+Object.values(window.lessonIdeas[n].methods||{}).flat().join('')+courses[n-1].steps.map(s=>s.body).join('')]),...routeIds.map(n=>[labs[n-1].title,labs[n-1].task,n,2,'']),...window.glossary.map(g=>[...g,3,'']),...atlas.items.map(p=>[p.name,p.use,p.id,4,p.en+p.code+p.look+p.alias]),['MOS 管开关实验','切换 NMOS 和 PMOS，观察栅源电压与灯泡。',75,5,'MOS管 场效应管 MOSFET'],['触发器逐拍实验','手动给时钟，对照 RS、D、JK、T 触发器的波形和真值表。',83,5,'D触发器 RS触发器 JK触发器 T触发器 DFF'],['等效电路对照实验','用同一负载比较原电路、戴维南与诺顿等效。',71,5,'基尔霍夫定律 KCL KVL Thevenin Norton']]
 list.push(...window.HWStudio.search)
 let filter=showWords?3:0
 function find(){
 const q=norm(input.value)
 $$('#categories button').forEach(b=>b.classList.toggle('active',filter===+b.dataset.filter))
 const rank=([t,v,n,,body])=>norm(t).includes(q)?3:norm(v).includes(q)?2:norm(body).includes(q)?1:0
 const hit=list.filter(x=>(!filter||x[3]===filter||filter===2&&[5,7].includes(x[3])||filter===1&&x[3]===6)&&rank(x)).sort((a,b)=>rank(b)-rank(a))
 res.innerHTML=hit.map(([t,v,n,type])=>`<a href="${type===8?'#studio/'+n:type===6?'#highspeed':type===7?'#si':type===5?jumpToLab(n):type===4?'#parts/'+n:permalink(n,type===2?2:1)}"><span class="mini">${['','课程','实验','术语','元件','课内拓展','学习模块','综合实验','工程实训'][type]} · ${type===8?(n.includes('/')?'挑战':'应用'):type>=6?'高速信号':type===4?num(n):serial(n)}</span><b>${esc(t)}</b><p>${esc(v)}</p></a>`).join('')||'<p>没有匹配结果，试试「时钟」「电阻」或「PWM」。</p>'
 }
 $$('#categories button').forEach(b=>b.onclick=()=>{filter=+b.dataset.filter;find()})
 input.oninput=find;input.focus();find()
}
function validateProgress(data){
 const next=defaults(),valid=(n,lo=1,hi=total)=>Number.isInteger(n)&&n>=lo&&n<=hi
 if(!data||!valid(data.last))throw Error()
 for(const k of ['lab','pass','wrong','right','stars']){
 const isQ=['wrong','right'].includes(k)
 if(!Array.isArray(data[k])||!data[k].every(n=>isQ?valid(n,0,bank.length-1):valid(n)))throw Error()
 next[k]=[...new Set(data[k])]
 }
 if(Array.isArray(data.chapterStars)){
 const keys=[...new Set(data.chapterStars.filter(id=>chapterIndex.has(id)))]
 if(keys.length)next.chapterStars=keys
 }
 next.done=next.lab.filter(n=>next.pass.includes(n));next.last=data.last;next.view=data.view==='list'?'list':'grid'
 for(let n=1;n<=total;n++){
 if(valid(data.step?.[n],1,3))next.step[n]=data.step?.[n]
 let v=data.values?.[n],c=labs[n-1].controls
 if(n===4&&Array.isArray(v)&&v.length===3)v=[...v,0]
 if(Array.isArray(v)&&v.length===c.length&&v.every((x,i)=>{
 const [,u,lo,hi,step]=c[i]
 return Array.isArray(u)?valid(x,0,u.length-1):Number.isFinite(x)&&x>=lo&&x<=hi&&Math.abs((x-lo)/step-Math.round((x-lo)/step))<1e-6
 }))next.values[n]=v
 }
 for(const [k,m] of [['solved',6],['identify',atlas.items.length],['partStars',atlas.items.length],['quizWrong',total]])if(Array.isArray(data[k]))next[k]=[...new Set(data[k].filter(x=>valid(x,1,m)))]
 if(data.project&&typeof data.project==='object'&&!Array.isArray(data.project)){
  const p=data.project
  if(Array.isArray(p.notes))next.project.notes=p.notes.slice(0,4).map(s=>typeof s==='string'?s.slice(0,1500):null)
  if(Array.isArray(p.answers))next.project.answers=p.answers.slice(0,12).map(s=>typeof s==='string'?s.slice(0,24):null)
  if(Array.isArray(p.checked))next.project.checked=p.checked.slice(0,12).map(s=>s===true)
  if(p.score===null||valid(p.score,0,12))next.project.score=p.score
  if(typeof p.passed==='boolean')next.project.passed=p.passed&&p.score===12
 }
 for(let i=1;i<=7;i++){
  const vals=data.compare?.[i]
  if(Array.isArray(vals)&&vals.length<=16&&vals.every(Number.isFinite))next.compare[i]=vals
 }
 if(typeof data.nickname==='string')next.nickname=data.nickname.slice(0,20)
 if(valid(data.revised,0,999999))next.revised=data.revised
 if(Array.isArray(data.calcWrong))next.calcWrong=data.calcWrong.filter(t=>Array.isArray(t)&&valid(t[0],0,drills.length-1)&&valid(t[1],0,1e9))
 for(let j=0;j<=records.length;j++){
 const m=data.manual?.[j]
 if(Array.isArray(m)&&m.length===3&&m.every(t=>typeof t==='string'))next.manual[j]=m.map(t=>t.slice(0,2000))
 if(valid(data.drills?.[j],0,1e6))next.drills[j]=data.drills[j]
 }
 for(let j=1;j<=total;j++)if(typeof data.notes?.[j]==='string')next.notes[j]=data.notes[j].slice(0,3000)
 if(data.studio)next.studio=window.HWStudio.validate(data.studio)
 return next
}
function backup(){
 const destination=storageKey
 pop('备份与恢复',`<p>将课程、笔记、实训、章节与单课收藏、元件收藏、错题、工程实训草稿和项目记录保存为 JSON。换设备时，可以在新浏览器中导入。代码编辑器里的临时修改请另行复制。</p><div class="actions"><button class="btn" id="export">${ic('save')}导出进度</button><button class="btn secondary" id="import">导入备份</button><input type="file" hidden id="file" accept=".json"></div><div id="importInfo" role="status"></div>`)
 $('#export').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({format:key,data:db})],{type:'application/json'}))
 a.href=url;a.download='hardware-lab-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
 }
 $('#import').onclick=()=>$('#file').click()
 $('#file').onchange=async e=>{
 const file=e.target.files[0],info=$('#importInfo')
 if(!file)return
 try{
 if(file.size>2*1024*1024)throw Error()
 const {format,data}=JSON.parse(await file.text())
 if(format!==key||!info.isConnected||storageKey!==destination)throw Error()
 const next=validateProgress(data)
 info.innerHTML=`<p>备份中已完成 ${next.done.length} 课，收藏 ${next.chapterStars?.length||0} 个章节和 ${next.stars.length} 节单课。${account.active()?'确认后将覆盖当前账号的学习进度并同步到云端。':'确认后将覆盖本浏览器的游客学习进度。'}</p><button class="btn" id="restore">确认恢复</button>`
 $('#restore').onclick=()=>{if(storageKey!==destination)return;db=next;save();dialog.close();go('#me');toast('学习进度已恢复')}
 }catch{info.textContent='无法读取这个备份，请选择从本站导出的 JSON 文件。'}
 }
}
function sources(){
 const refs=[
 ['MIT · 基尔霍夫定律、节点分析与线性电路','https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/readings/'],
 ['MIT · 叠加、戴维南与诺顿等效','https://ocw.mit.edu/courses/6-071j-introduction-to-electronics-signals-and-measurement-spring-2006/004de24dd40e3938b0393a6a2bd91788_linear_crct_ana.pdf'],
 ['TI · MOSFET 与 IGBT 栅极驱动电路','https://www.ti.com/lit/an/slua618a/slua618a.pdf'],
 ['TI · SN74HC74 上升沿 D 触发器','https://www.ti.com/product/SN74HC74'],
 ['TI · SN74HC112 下降沿 JK 触发器','https://www.ti.com/product/SN74HC112'],
 ['TI · TMP117 数字温度传感器手册','https://www.ti.com/lit/ds/symlink/tmp117.pdf'],
 ['SparkFun · LED 限流与电阻分压','https://learn.sparkfun.com/tutorials/resistors/example-applications'],
 ['TI · Buck 功率级的计算','https://www.ti.com/lit/an/slva477b/slva477b.pdf'],
 ['TI · I²C 上拉电阻的选择','https://www.ti.com/lit/an/slva689a/slva689a.pdf'],
 ['Analog Devices · UART 帧与波特率','https://www.analog.com/en/resources/analog-dialogue/articles/2020/11/24/18/10/uart-a-hardware-communication-protocol.html'],
 ['Analog Devices · 采样与混叠','https://www.analog.com/media/en/training-seminars/tutorials/MT-002.pdf'],
 ['TI · 高速数字系统与传输线','https://www.ti.com/lit/ug/spru889/spru889.pdf'],
 ['TI · 走线延时与边沿时间','https://www.ti.com/lit/ml/slyp172/slyp172.pdf#page=51'],
 ['McMaster University · 微带线的阻抗估算','https://www.ece.mcmaster.ca/faculty/natalia/antenna_dload/current_lectures/L20_Mstrip1.pdf'],
 ['Tektronix · 时域反射测量原理','https://map-assets.tek.com/map-assets/emea/pdf-files/Tektronix-Understanding-Applying-TDR-Primer_48W-74128-0.pdf#page=8'],
 ['TI · 高速接口 PCB 布局与布线','https://www.ti.com/lit/an/spraar7j/spraar7j.pdf'],
 ['Tektronix · 眼图与信号完整性','https://www.tek.com/en/documents/application-note/anatomy-eye-diagram'],
 ['TI · 高速电路板布局指南','https://www.ti.com/lit/an/scaa082a/scaa082a.pdf'],
 ['AMD · 查找表 LUT','https://docs.amd.com/r/en-US/ug474_7Series_CLB/Look-Up-Table'],
 ['AMD · 单比特跨时钟域同步器','https://docs.amd.com/r/en-US/ug1344-versal-architecture-libraries/XPM_CDC_SINGLE'],
 ['Icarus Verilog · 编译与仿真','https://steveicarus.github.io/iverilog/'],
 ['课程形式参考 · 硬件工坊','https://melody-ly.github.io/hardware-workshop/'],
 ['仿真器开源许可与源码说明','rtl/NOTICE']]
 pop('参考资料',`<p>课程围绕元器件、电源、接口、单板与数字设计展开。练习按知识点原创编写，用于自测。实验使用简化模型，实物设计请查阅具体器件的数据手册。</p><div class="sources">${refs.map(([t,u])=>`<a href="${u}" rel="noopener noreferrer" target="_blank">${t}${ic('arrow',16)}</a>`).join('')}</div>`)
}
function profile(){
 if(account.active())return account.show()
 pop('游客学习档案',`<div class="profile"><img src="art/avatar.svg" width="62" alt=""><div><h3>已完成 ${db.done.length} / ${total} 课</h3>${progress(db.done.length,total)}</div></div><div class="sources"><button data-act="login">登录并同步进度 ${ic('arrow')}</button><a href="#favorites">我的收藏 ${ic('mark')}</a><a href="#awards">成就中心 ${ic('trophy')}</a><a href="#rank">学习排行榜 ${ic('chart')}</a><a href="#me">我的学习 ${ic('right')}</a><button data-act="glossary">术语词典 ${ic('book')}</button><a href="#practice/wrong">错题本（${db.wrong.length}） ${ic('quiz')}</a><button data-act="backup">备份与恢复 ${ic('save')}</button></div>`)
}
function go(hash){
 if(location.hash!==hash){location.hash=hash;return}
 // Opening a notification in the current conversation should keep the draft.
 const jump=hash.startsWith('#chat/dm/')&&$('.hwc-jump')
 if(jump){jump.click();return}
 route()
}
function route(){
 reflectProgress=null
 if(stopRoom){stopRoom();stopRoom=null}
 if(dialog.open)dialog.close()
 const alias=({network:71,mos:75,flipflop:83})[location.hash.slice(1)]
 if(Number.isInteger(alias))history.replaceState(null,'',jumpToLab(alias))
 const [p,a,b,c]=location.hash.slice(1).split('/'),n=Number(a),valid=Number.isInteger(n)&&n>=1&&n<=total
 const active=nav.find(x=>x[0]===({highspeed:'home',si:'labs',daily:'practice',clinic:'labs',tools:'labs',glossary:'parts',manual:'me',project:'me',awards:'me',favorites:'me'}[p]||p))||nav[0]
 head(active[0]);document.title=(p==='lesson'&&valid?courses[n-1].title:({highspeed:'高速信号设计',si:'高速链路调试台',clinic:'故障诊所',project:'温度记录板',manual:'阶段实训',tools:'工程计算器',daily:'每日一练',glossary:'随堂词典',awards:'成就中心',favorites:'我的收藏'}[p]||active[2]))+' · 硬件研习社'
 inbox?.paintHeader()
 const ctx={db,save,ic,esc,toast,pop,lessonLink:id=>permalink(id,1)}
 const stage=stageOrder(a)
 if(p==='studio'){
  stopRoom=window.HWStudio.mount(main,a,b,{...ctx,stages,idsByStage,bank,courses,routeIds,serial,retest:c==='retest'})
  const record=window.HWStudio.recordKey(a,b)
  const view=db.studio?.[record]
  reflectProgress=()=>{
   if(!a||a==='warmup'||a==='radar'||a==='review'||(a!=='tutor'&&view!==db.studio?.[record]))route()
  }
 }
 else if(p==='rank'){
  const id=current()
  stopRoom=window.learningRanks.mount(main,{...ctx,...account.chat(),status:account.status,total,
   next:{id,title:courses[id-1].title,number:serial(id)}})
 }
 else if(p==='chat'){
  let room
  if(['#chat','#chat/','#chat/lobby','#chat/inbox'].includes(location.hash))room='lobby'
  else if(a==='lesson'&&c===undefined&&/^[1-9]\d*$/.test(b)&&routeIds.includes(+b))room='lesson:'+b
  else if(a==='dm'&&c===undefined&&/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(b))room='dm:'+b.toLowerCase()
  if(!room)main.innerHTML='<div class="wrap sub"><div class="panel workbook"><h2>无法打开这个对话</h2><p>请检查链接，或重新选择聊天对象。</p><a class="link" href="#chat">返回交流大厅</a></div></div>'
  else stopRoom=window.community.mount(main,room,{...ctx,...account.chat(),go,inbox,openInbox:location.hash==='#chat/inbox',lessons:routeIds.map(id=>({id,serial:serial(id),title:courses[id-1].title}))})
 }
 else if(p==='highspeed'){
  reflectProgress=signalGuide(main,ctx)
 }
 else if(p==='si')openSignalBench(main,ctx)
 else if(p==='parts')atlas.mount(main,a,ctx)
 else if(p==='tools')calculators.mount(main,a,ctx)
 else if(p==='clinic'||p==='project'){
  engineering[p](main,a,ctx)
  if(p==='project')reflectProgress=()=>engineering.project(main,a,ctx)
 }
 else if(p==='glossary')glossary(stage)
 else if(p==='manual')manual((stage||1)-1,formerKey(a)>=10?2:+b)
 else if(p==='daily')daily(stage,a==='review',legacySection(formerKey(a),+b))
 else if(p==='awards'){dashboard();requestAnimationFrame(()=>$('.accomplishments').scrollIntoView())}
 else if(p==='lesson'&&valid)lesson(n,([1,2,3].includes(+b)?+b:(db.done.includes(n)?1:db.step[n]||1))-1)
 else if(p==='labs')laboratory(stage)
 else if(p==='practice'&&a)exercise(a,a==='set'?stageOrder(b):+b,+c)
 else if(p==='practice')practice()
 else if(p==='favorites')favorites()
 else if(p==='me')dashboard()
 else home()
 window.scrollTo(0,0)
 if(p==='favorites'&&chapterMarks().includes(n))$('#savedChapter'+n)?.scrollIntoView({block:'start'})
 if(p==='lesson'&&c==='extra'&&$('#showOptional')){
  const target=$('#lessonExtra')
  requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({block:'start'})})
 }
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a'),b=e.target.closest('button')
 if(a&&a.hash&&a.getAttribute('href').startsWith('#')&&!a.target&&!e.ctrlKey&&!e.metaKey){
  if(dialog.open)dialog.close()
  if(a.hash===location.hash){
   e.preventDefault()
   if(a.closest('#dmAlert,.dmCenter'))go(a.hash)
   else route()
  }
 }
 if(!b)return
 if(b.matches('.favMark'))return toggleMark(b)
 if(b.dataset.device)return lookPart(+b.dataset.device)
 if(b.dataset.note)return noteOf(+b.dataset.note)
 if(b.dataset.act==='nickname'){
 if(account.active())return account.edit()
 pop('编辑昵称','<input class="nick" placeholder="硬件学习者" maxlength="20" aria-label="昵称"><button class="btn" id="setNick">保存</button>')
 $('.nick').value=db.nickname
 $('#setNick').onclick=()=>{db.nickname=$('.nick').value.trim();save();dialog.close();dashboard()}
 return
 }
 if(b.matches('.copy')){
 const code=b.nextElementSibling.textContent
 try{await navigator.clipboard.writeText(code);toast('代码已复制')}catch{const range=document.createRange();range.selectNodeContents(b.nextElementSibling);window.getSelection().removeAllRanges();window.getSelection().addRange(range);toast('代码已选中，请复制')}
 return
 }
 const act=b.dataset.act
 if(!act)return
 if(act==='close')dialog.close()
 else if(act==='search')lookup(false)
 else if(act==='glossary'){dialog.close();go('#glossary')}
 else if(act==='list'||act==='grid'){db.view=act;save();home()}
 else if(act==='diagnose')diagnose()
 else if(act==='backup')backup()
 else if(act==='sources')sources()
 else if(act==='login')account.login()
 else if(act==='profile')profile()
 else if(act==='inbox')inbox?.open()
 else if(act.startsWith('part'))lookPart(({1:2,4:4,21:22})[+act.slice(4)])
})
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
document.onkeydown=e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!dialog.open&&!e.target.closest('input,textarea,[contenteditable]')){e.preventDefault();lookup()}}
window.addEventListener('hashchange',route)
window.addEventListener('storage',e=>{
 if(e.key!==storageKey||!e.newValue)return
 try{
  if(applySnapshot(JSON.parse(e.newValue)))redraw(false)
 }catch{}
})
history.scrollRestoration='manual'
account=window.hwAccount({pop,toast,esc,ic,change,replace,read:()=>db,guest,redraw,go})
account.boot()
})()
