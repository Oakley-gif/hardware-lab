// A small, two-layer PCB exercise. Coordinates are integer millimetres.
// A repeated point with a new layer represents a plated via.
;(() => {
  'use strict'
  const parts = ['J1','R1','D1']
  const nets = [
    {name:'3V3', pins:['J1.1','R1.1'], color:'#ffc365'},
    {name:'LED', pins:['R1.2','D1.A'], color:'#ff997c'},
    {name:'GND', pins:['D1.K','J1.2'], color:'#55e1dd'}
  ]
  const fresh = () => ({p:{J1:[2,6],R1:[8,9],D1:[15,6]},w:[null,null,null],pour:false})
  const reference = () => ({p:{J1:[2,6],R1:[8,4],D1:[15,6]},w:[
    [[2,4,0],[6,4,0]],[[10,4,0],[15,4,0]],[[15,8,0],[12,8,0],[12,8,1]]
  ],pour:true})
  const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1])
  const same = (a,b) => !dist(a,b)
  function pins(p) {
    const pin = (i,j,dx,dy) => {
      const id=nets[i].pins[j],part=id.slice(0,2)
      return {id,part,i,xy:[p[part][0]+dx,p[part][1]+dy],thru:part==='J1'}
    }
    return [pin(0,0,0,-2),pin(0,1,-2,0),pin(1,0,2,0),pin(1,1,0,-2),pin(2,0,0,2),pin(2,1,0,2)]
  }
  function fits(p) {
    const dims={J1:[1.4,3.3],R1:[2.8,.98],D1:[1.44,3.3]}
    return parts.every((part,k)=>{
      const [x,y]=p[part],[a,b]=dims[part]
      return x>=a+.3 && x<=17.7-a && y>=b+.3 && y<=11.7-b &&
        parts.slice(0,k).every(o=>Math.abs(x-p[o][0])>=a+dims[o][0]+.3 || Math.abs(y-p[o][1])>=b+dims[o][1]+.3)
    })
  }
  function valid(s) {
    if(!s?.p || !parts.every(k=>Array.isArray(s.p[k])&&s.p[k].length===2&&s.p[k].every(Number.isInteger)) ||
      !fits(s.p) || typeof s.pour!=='boolean' || !Array.isArray(s.w) || s.w.length!==3) return false
    const pads=pins(s.p)
    return s.w.every((w,i)=>{
      if(w===null)return true
      if(!Array.isArray(w)||w.length<2||w.length>64||!w.every(q=>Array.isArray(q)&&q.length===3&&
        q.every(Number.isInteger)&&q[0]>=1&&q[0]<=17&&q[1]>=1&&q[1]<=11&&[0,1].includes(q[2])))return false
      const padAt=q=>pads.find(z=>same(z.xy,q)&&z.i===i&&(!q[2]||z.thru))
      const first=padAt(w[0]),last=padAt(w.at(-1))
      if(!first||!(last&&last!==first||i===2&&first.id==='D1.K'&&w.at(-1)[2]&&same(w.at(-1),w.at(-2))))return false
      return w.slice(1).every((q,j)=>same(q,w[j])?q[2]!==w[j][2]&&!pads.some(z=>same(z.xy,q)):q[2]===w[j][2])
    })
  }
  // Copper clearance uses circular pad envelopes and round-ended tracks.
  function pointSegment(p,a,b) {
    const x=b[0]-a[0], y=b[1]-a[1]
    const u=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)))
    return dist(p,[a[0]+u*x,a[1]+u*y])
  }
  const turn = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  function gap(f,g) {
    const {a,b}=f,{a:c,b:d}=g
    const cross=turn(a,b,c)*turn(a,b,d)<0 && turn(c,d,a)*turn(c,d,b)<0
    return (cross?0:Math.min(pointSegment(a,c,d),pointSegment(b,c,d),pointSegment(c,a,b),pointSegment(d,a,b)))-f.r-g.r
  }
  function copper(s) {
    const out=pins(s.p).map(({i,xy,thru,id})=>({i,a:xy,b:xy,r:.54,l:thru?2:0,id}))
    s.w.forEach((w,i)=>w?.slice(1).forEach((b,j)=>{
      const a=w[j],via=a[2]!==b[2]
      out.push({a,b,i,via,l:via?2:a[2],r:via?.4:.18})
    }))
    return out
  }
  // Approximate the poured zone on a 0.125 mm grid to catch isolated ground islands.
  function reachable(features,start,end) {
    const n=8, stride=18*n+1, grid=new Uint8Array(stride*(12*n+1))
    for(const {a,b,i,l,r} of features){
      if(!l||i===2)continue
      const pad=Math.ceil((r+.4)*n)
      for(let y=Math.max(0,Math.min(a[1],b[1])*n-pad);y<=Math.min(12*n,Math.max(a[1],b[1])*n+pad);y++)
        for(let x=Math.max(0,Math.min(a[0],b[0])*n-pad);x<=Math.min(18*n,Math.max(a[0],b[0])*n+pad);x++)
          if(pointSegment([x/n,y/n],a,b)<r+.4)grid[y*stride+x]=1
    }
    const id=p=>n*(p[0]+p[1]*stride)
    const queue=[id(start)],target=id(end)
    if(grid[queue[0]])return false
    grid[queue[0]]=1
    for(let j=0;j<queue.length;j++){
      const p=queue[j]
      if(p===target)return true
      const x=p%stride,y=Math.floor(p/stride)
      for(const k of [p-1,p+1,p-stride,p+stride]){
        const nx=k%stride,ny=Math.floor(k/stride)
        if(!grid[k]&&nx>=4&&nx<=18*n-4&&ny>=4&&ny<=12*n-4&&Math.abs(nx-x)+Math.abs(ny-y)===1){
          queue.push(k);grid[k]=1
        }
      }
    }
    return false
  }
  function inspect(s) {
    const features=copper(s), pads=pins(s.p)
    let conflict=null
    for(let a=0;a<features.length;a++)for(let b=a+1;b<features.length;b++){
      const f=features[a],g=features[b]
      if(f.l!==2&&g.l!==2&&f.l!==g.l)continue
      if(f.i===g.i && !(f.via&&(g.id||g.via)||g.via&&f.id))continue
      const d=gap(f,g)
      if(d<.4-1e-8 && (!conflict||d<conflict.d))conflict={f,g,d}
    }
    const [a,b,c,d,e,f]=pads.map(z=>z.xy)
    const placed=a[1]===b[1]&&d[1]===c[1]&&a[0]<b[0]&&c[0]<d[0]&&s.p.J1[0]===2&&s.p.D1[0]===15
    const g=s.w[2], vias=features.filter(z=>z.via&&z.i===2)
    const hasPlane=s.pour&&vias.some(v=>reachable(features,v.a,f))
    const near=vias.some(v=>dist(e,v.a)<=3.01)
    const connected=[!!s.w[0],!!s.w[1],!!g&&(!same(g.at(-1),g.at(-2))||hasPlane)]
    return {placed,connected,conflict,near,hasPlane,features,
      checks:[placed,placed&&connected[0]&&connected[1]&&!conflict,placed&&connected.every(Boolean)&&near&&hasPlane&&!conflict]}
  }
  const icon=(d)=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
  const icons={
    place:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
    wire:'M3 16h5v5H3zM16 3h5v5h-5zM5.5 16v-5h13V8',
    via:'M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0',
    fill:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    undo:'M4 11l5-5M4 11l5 5M4 11h10a6 6 0 0 1 6 6v2',
    clear:'M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7'
  }
  const coord=(n)=>n*36
  const xy=p=>p.slice(0,2).map(coord).join(' ')
  const path=(a,b)=>'M'+xy(a)+' L'+xy(b)
  const line=(a,b,color,w,extra='')=>`<path d="${path(a,b)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`
  const circle=(q,r,fill,extra='')=>`<circle cx="${coord(q[0])}" cy="${coord(q[1])}" r="${r}" fill="${fill}" ${extra}/>`
  const tracks=(list)=>list.filter(z=>!z.id&&!z.via).map(z=>line(z.a,z.b,z.l?'#6ec5ff':'#ff906d',13,z.l?'stroke-dasharray="17 4"':'')).join('')
  function drawing(s,r,ui) {
    const pads=pins(s.p),{features,conflict}=r
    const mask=features.filter(z=>z.l&&z.i!==2).map(z=>line(z.a,z.b,'#000',72*(z.r+.4))).join('')
    const guide=ui.mode==='place'&&!r.placed&&s.p.R1[1]!==s.p.J1[1]-2
    const d=s.p.J1[1]-2
    const ghost=guide?`<g transform="translate(288 ${coord(d)})"><rect x="-100" y="-32" width="200" height="64" rx="9" fill="#7ef5cf24" stroke="#8ff8d0" stroke-width="2.8" stroke-dasharray="7 5"/><text fill="#a0ffe2" y="7" text-anchor="middle" font-size="20">放置 R1</text></g>`:''
    const guides=nets.map((net,i)=>{
      if(r.connected[i]||i===ui.net)return ''
      const [a,b]=pads.slice(i*2,i*2+2).map(z=>z.xy)
      return line(a,b,net.color,2.5,'stroke-dasharray="5 7" opacity=".92"')
    }).join('')
    const bodies=parts.map(k=>{
      const [x,y]=s.p[k].map(coord)
      const active=ui.mode==='place'&&ui.part===k
      const body=k==='J1'?
        '<rect x="-46" y="-113" width="92" height="226" rx="9" fill="#33678a" stroke="#73a6c7" stroke-width="3"/><path d="M-44 0h88M-33-110v220M33-110v220" stroke="#163952" stroke-width="4"/><text y="-24" fill="#fff">＋</text><text y="39" fill="#fff">−</text>':
        k==='R1'?'<rect x="-69" y="-24" width="138" height="48" fill="#b6c1c7" rx="5"/><rect x="-52" y="-27" width="104" height="54" fill="#1e293b" stroke="#647383" stroke-width="2" rx="6"/><text y="8" fill="white" font-size="24">331</text>':
        '<rect x="-29" y="-74" width="58" height="148" rx="6" fill="#d9ded0"/><rect x="-37" y="-53" width="74" height="106" rx="15" fill="#fff5d5"/><circle r="27" cy="-6" fill="#ff7b64" stroke="#b84439" stroke-width="4"/><ellipse cx="-9" cy="-15" rx="10" ry="6" fill="#ffdfbc"/><path d="M-32 34h64" stroke="#28574d" stroke-width="10"/>'
      const w=k==='R1'?102:53,h=k==='R1'?36:118
      return `<g transform="translate(${x} ${y})" text-anchor="middle" font-size="20" font-weight="700"><rect x="${-w}" y="${-h}" width="${2*w}" height="${2*h}" rx="10" fill="none" stroke="${active?'#f9df78':'#a9d5d7'}" stroke-width="${active?4:1.5}"/>${body}<text x="${k==='D1'?-73:k==='J1'?74:0}" y="${k==='R1'?(y<72?60:-49):6}" fill="#f7fafa" stroke="#104235" stroke-width="6" paint-order="stroke">${k}</text></g>`
    }).join('')
    const padsSvg=pads.map(z=>{
      const ring=ui.mode==='wire'&&(ui.net===null||ui.net===z.i)&&(!ui.layer||z.thru)&&!s.w[z.i]
      return (ring?circle(z.xy,26,'none',`stroke="${nets[z.i].color}" stroke-width="3" stroke-dasharray="6 4"`):'')+
        circle(z.xy,19,'#f4b94d','stroke="#ffe39e" stroke-width="2"')+
        circle(z.xy,z.thru?10:5,z.thru?'#152b36':'#fff2cf')+
        `<text x="${coord(z.xy[0])+(z.part==='J1'?42:z.part==='D1'?-42:0)}" y="${coord(z.xy[1])+(z.part==='R1'?(z.xy[1]>10?-51:59):z.xy[1]===s.p[z.part][1]-2?-31:44)}" fill="${nets[z.i].color}" font-weight="700" font-size="18" text-anchor="middle" stroke="#123e36" stroke-width="5" paint-order="stroke">${nets[z.i].name}</text>`
    }).join('')
    const viaAt=q=>circle(q,14,'#ffcb7b','stroke="#ffedbb" stroke-width="2"')+circle(q,7,'#0c2833')
    const vias=features.filter(z=>z.via).map(z=>viaAt(z.a)).join('')
    const pending=ui.draft.slice(1).map((q,j)=>same(q,ui.draft[j])?viaAt(q):line(ui.draft[j],q,q[2]?'#9ed8ff':'#ffb789',10)).join('')
    const alert=conflict?[conflict.f,conflict.g].map(z=>line(z.a,z.b,'#ff5066',2*z.r*36+12,'opacity=".76"')).join(''):''
    return `<defs><pattern id="pcbt-grid" width="36" height="36" x="-18" y="-18" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="2.6" fill="#a9d5ca" opacity=".48"/></pattern><linearGradient id="pcbt-board" x2="1" y2="1"><stop stop-color="#164c47"/><stop offset="1" stop-color="#103532"/></linearGradient><mask id="pcbt-cut"><rect x="18" y="18" width="612" height="396" rx="8" fill="white"/>${mask}</mask></defs>
      <rect width="648" height="432" rx="17" fill="url(#pcbt-board)"/>
      ${s.pour?'<rect width="648" height="432" fill="#2879a5" opacity=".62" mask="url(#pcbt-cut)"/>':''}
      <rect x="2" y="2" width="644" height="428" rx="17" fill="url(#pcbt-grid)" stroke="#539287" stroke-width="3"/>
      <g font-family="Consolas, Microsoft YaHei, sans-serif">
      <text x="22" y="29" font-size="15" letter-spacing="2" fill="#a4cecc">HL / 03</text>
      <text x="626" y="412" font-size="16" fill="#afdeda" text-anchor="end">${s.pour?'B.Cu · GND':'18 × 12 mm'}</text>
      ${ghost}${tracks(features.filter(z=>z.l===1))}${tracks(features.filter(z=>!z.l))}
      ${bodies}${guides}${padsSvg}${vias}${pending}${alert}
      ${ui.draft.length?circle(ui.draft.at(-1),22,'none','stroke="white" stroke-width="3"'):''}
      ${ui.via&&ui.net===2&&same(ui.draft[0],pads[4].xy)?circle([s.p.D1[0]-3,s.p.D1[1]+2],17,'#adeaff44','stroke="#bff3ff" stroke-width="3" stroke-dasharray="5 4"'):''}
      <path class="pcbt-preview" stroke="#fff" stroke-width="4" opacity=".85" stroke-dasharray="7 6" fill="none"/>
      <circle class="pcbt-cursor" cx="${coord(ui.cursor[0])}" cy="${coord(ui.cursor[1])}" r="11" fill="#fff4" stroke="white" stroke-width="2"/></g>`
  }

  window.HWBoard = (root, api) => {
    const saved=api.load()
    let board=valid(saved)?saved:fresh(), demo=false, message='', history=[]
    const ui={mode:inspect(board).placed?'wire':'place',part:'R1',net:null,draft:[],layer:0,via:false,cursor:[8,4]}
    const cancel=()=>Object.assign(ui,{draft:[],layer:0,via:false,net:null})
    const setMessage=t=>{message=t;draw()}
    function commit(next){
      if(!valid(next)){setMessage('请检查走线末端和换层位置。');return}
      history.push(board)
      if(history.length>40)history.shift()
      board=next
      cancel()
      const report=inspect(board)
      ui.mode=report.placed?'wire':'place'
      api.save(board)
      message=report.checks[2]?'检查通过！电流经限流电阻、LED 和地平面回到电源。':''
      draw()
    }
    function hint(r,s){
      if(demo)return '参考方案中，红线连接电源、330 Ω 电阻与 LED，D1.K 经左侧过孔接到底层地铜。返回后保留自己的布线。'
      if(message)return message
      if(ui.via)return ui.net===2?'在 D1.K 左侧 3 格的提示圈点一下，放置接地过孔。':'在空白格放下过孔，下一段将换到另一层。'
      if(ui.net!==null)return ui.net===2&&same(ui.draft[0],pins(s.p)[4].xy)?
        '点「过孔换层」，再点 D1.K 左侧 3 格处接到底层。':'点同名焊盘结束走线。点空白格加拐点，或用过孔切换铜层。'
      if(ui.mode==='place')return '选中元件后点目标格。先将 R1 放入虚框，让上下游焊盘排成一行。'
      if(!s.w[0])return '点左侧 J1 的 3V3 焊盘，再点 R1 左焊盘。虚线仅提示待连网络。'
      if(!s.w[1])return '点 R1 右焊盘，再点 D1 上方的 LED 焊盘，接通限流电阻与灯。'
      if(!s.w[2])return '点 D1 下方的 GND 焊盘，再用「过孔换层」连接底面。'
      if(!r.near)return '删除 GND 走线，从 D1.K 引出到 3 mm 以内的过孔。'
      if(!s.pour)return '点「底层铺地」。蓝色铜面将接地过孔连到 J1 的接地通孔。'
      return r.checks[2]?'三项已达标。可以切换铺铜观察接地变化。':'请根据检查结果修改布线。'
    }
    function draw(){
      const s=demo?reference():board, r=inspect(s), issue=r.conflict
      const focus=root.contains(document.activeElement)?document.activeElement.dataset.pb:null
      const btn=(id,title,active=false,blocked=false,extra='')=>`<button type="button" data-pb="${id}" class="${extra}" ${active?'aria-pressed="true"':''} ${blocked||demo&&id!=='demo'?'disabled':''}>${icons[id]?icon(icons[id]):''}${title}</button>`
      const err=issue?`${nets[issue.f.i].name} 与 ${nets[issue.g.i].name} ${issue.d<=0?'铜面相交':'净距只有 '+issue.d.toFixed(2)+' mm'}。请重布标红位置。`:s.pour&&r.near&&!r.hasPlane?'过孔与 J1.2 之间的地铜被隔断，请检查底层。':''
      const milestones=[['布局','J1、D1 靠两侧，R1 与上排焊盘对齐。'],['信号走线','连通 3V3 和 LED，给异网铜留出 0.40 mm 间距。'],['地平面','D1.K 附近 3 mm 内打接地孔，铺地并连回 J1.2。']]
      root.innerHTML=`<div class="pcbt">
        <div class="pcbt-heading"><div><b>3.3 V 电源指示板</b><small>J1 输入 · R1 限流 330 Ω · D1 红灯</small></div>${btn('demo',demo?'返回我的设计':'查看参考方案',demo)}</div>
        <div class="pcbt-split">
          <section class="pcbt-main" aria-label="双层板编辑区">
            <div class="pcbt-bar">${btn('place','布局',ui.mode==='place')}${btn('wire','走线',ui.mode==='wire'&&!ui.via)}${btn('via','过孔换层',ui.via,!ui.draft.length)}${btn('fill','底层铺地',s.pour,!!ui.draft.length)}</div>
            <div class="pcbt-canvas">
              <svg data-pb="canvas" tabindex="0" viewBox="0 0 648 432" role="application" aria-label="PCB 网格，方向键移光标，回车确认，Esc 取消">${drawing(s,r,ui)}</svg>
              <div class="pcbt-legend"><span>顶层走线</span><span>底层铜</span><span>待连线</span><b>${demo?'只读参考':ui.layer?'底层 B.Cu':'顶层 F.Cu'}</b></div>
            </div>
            <div class="pcbt-guide" role="status">${hint(r,s)}</div>
            <div class="pcbt-controls">${(ui.mode==='place'?parts.map(k=>btn(k,k,k===ui.part)).join(''):btn('stop','取消走线',false,!ui.draft.length))}${btn('undo','撤销',false,!ui.draft.length&&!history.length)}${btn('clear','重置',false,!!ui.draft.length)}</div>
          </section>
          <div class="pcbt-column">
            <section><div class="pcbt-label"><h3>设计检查</h3><b>${r.checks.filter(Boolean).length} / 3</b></div>
              ${milestones.map(([k,t],i)=>`<div class="pcbt-step ${r.checks[i]?'pcbt-ok':''}"><strong>${r.checks[i]?'✓':i+1}</strong><div><b>${k}</b><p>${t}</p></div></div>`).join('')}
              <div class="pcbt-drc ${err?'pcbt-alert':''}" role="status">${err||'未发现异网铜间距冲突'}</div>
              ${btn('check',demo?'参考方案预览':'检查并记录达标项',false,!!ui.draft.length,'pcbt-check')}
            </section>
            <section><div class="pcbt-label"><h3>网络表</h3><b>${r.connected.filter(Boolean).length} / 3 连通</b></div>
            ${nets.map((net,i)=>`<div class="pcbt-net"><div><b>${net.name}</b><small>${net.pins.join(' → ')}</small></div><span class="${r.connected[i]?'pcbt-success':''}">${r.connected[i]?'已接通':s.w[i]?'待接地':'未连接'}</span>${btn('n'+i,s.w[i]?'拆线':'起线',false,!!ui.draft.length)}</div>`).join('')}</section>
          </div>
        </div>
        <details><summary>操作说明与模型范围</summary><p>布局时点元件或编号，再点目标格放置。移动前请先拆掉与它相连的走线。走线时依次点击焊盘、拐点和终点，或点网络表中的「起线」。用方向键移动光标，回车落点，Esc 取消。每次修改自动保存在草稿中，点击检查记录里程碑。</p>
        <p>网格间距 1 mm。顶层为红色实线，底层为蓝色虚线。J1 为通孔，R1 和 D1 为顶层贴片。从 D1.K 切至底层时自动结束此线，底层地铜用 0.125 mm 网格近似判断连通。每个网络保留一条路径，最多 64 个点。</p>
        <p>这是简化的双层板练习。走线宽 0.36 mm，过孔和焊盘按直径 0.80、1.08 mm 的圆形铜面检查。实物还需根据封装与板厂工艺核对孔径、阻焊、板边间距并执行完整 DRC。</p></details>
      </div>`
      if(focus)root.querySelector(`[data-pb="${focus}"]`)?.focus({preventScroll:true})
    }
    function locate(q,raw=q){
      if(demo)return
      message=''
      const pads=pins(board.p)
      if(ui.mode==='place'){
        const hit=parts.find(k=>{
          const [x,y]=board.p[k]
          return Math.abs(raw[0]-x)<(k==='R1'?2.8:1.36)&&Math.abs(raw[1]-y)<(k==='R1'?1:3.1)
        })
        if(hit&&hit!==ui.part){ui.part=hit;setMessage('已选中 '+hit+'，点击空白格移动。');return}
        if(pads.some(z=>z.part===ui.part&&board.w[z.i]))return setMessage('该元件已接线，移动前请先在网络表中拆线。')
        if(ui.part==='R1'&&Math.abs(raw[0]-8)<2.8&&Math.abs(raw[1]-board.p.J1[1]+2)<.85&&board.p.R1[1]!==board.p.J1[1]-2)q=[8,board.p.J1[1]-2]
        const p={...board.p,[ui.part]:q}
        if(!fits(p))return setMessage('元件过于靠近板边或其他元件，请换一个格点。')
        return commit({...board,p})
      }
      const pad=pads.find(z=>dist(raw,z.xy)<.86)
      if(!ui.draft.length){
        if(!pad)return setMessage('请先点一个金色焊盘，也可以从网络表起线。')
        if(board.w[pad.i])return setMessage('该网络已有走线，可在网络表中拆线后重布。')
        ui.net=pad.i;ui.draft=[[...pad.xy,0]];return draw()
      }
      const last=ui.draft.at(-1), i=ui.net
      if(pad&&ui.via)return setMessage('请在焊盘以外的空白格放置过孔。')
      if(pad&&(ui.layer===0||pad.thru)){
        if(i!==pad.i)return setMessage('这是 '+nets[pad.i].name+' 焊盘，不能与 '+nets[i].name+' 直接相连。')
        if(same(pad.xy,ui.draft[0]))return setMessage('请选择这一网络的另一个焊盘。')
        q=pad.xy
      }
      if(same(last,q))return setMessage('请移动到下一个格点。')
      const next=[...ui.draft,[...q,ui.layer]]
      if(ui.via)next.push([...q,1-ui.layer])
      const finish=pad&&(!ui.layer||pad.thru)||ui.via&&i===2&&same(ui.draft[0],pads[4].xy)&&!ui.layer
      if(next.length>(finish?64:63))return setMessage('已达本练习点数上限，请撤销几个拐点。')
      if(finish){
        const w=board.w.slice()
        w[i]=next
        return commit({...board,w})
      }
      ui.draft=next;ui.layer=next.at(-1)[2];ui.via=false;draw()
    }
    function action(id){
      message=''
      if(id==='demo'){
        cancel();demo=!demo;ui.mode=demo||inspect(board).placed?'wire':'place'
      }else if(demo)return
      else if(id==='check'){
        const report=inspect(board)
        report.checks.forEach((ok,i)=>{if(ok)api.complete(String(i+1))})
        const n=report.checks.filter(Boolean).length
        api.toast(n===3?'指示板的三项检查全部通过。':`本次达标 ${n} / 3 项。请查看设计检查。`)
      }else if(id==='clear'){ui.part='R1';return commit(fresh())}
      else if(id==='undo'){
        if(ui.draft.length){
          const q=ui.draft.pop()
          if(ui.draft.length&&same(q,ui.draft.at(-1)))ui.draft.pop()
          if(!ui.draft.length)cancel()
          else {ui.layer=ui.draft.at(-1)[2];ui.via=false}
        }else if(history.length){
          board=history.pop();api.save(board);ui.mode=inspect(board).placed?'wire':'place'
        }
      }else if(id==='fill')return commit({...board,pour:!board.pour})
      else if(id==='via')ui.via=!ui.via
      else if(id==='stop')cancel()
      else if(id==='place'||id==='wire'){ui.mode=id;cancel()}
      else if(parts.includes(id)){ui.part=id;message='已选中 '+id+'，点击空白格移动。'}
      else if(/^n[012]$/.test(id)){
        const i=Number(id[1])
        if(board.w[i])return commit({...board,w:board.w.map((w,j)=>i===j?null:w)})
        ui.mode='wire';return locate(pins(board.p)[i*2].xy)
      }
      draw()
    }
    const clamp=(n,max)=>Math.min(max,Math.max(1,Math.round(n)))
    const vector=e=>{
      const svg=e.target.closest('svg[data-pb="canvas"]')
      if(!svg||demo)return null
      const rect=svg.getBoundingClientRect(), a=(e.clientX-rect.left)*18/rect.width,b=(e.clientY-rect.top)*12/rect.height
      return {svg,q:[clamp(a,17),clamp(b,11)],raw:[a,b]}
    }
    const showCursor=(svg,q)=>{
      ui.cursor=q
      const cursor=svg.querySelector('.pcbt-cursor')
      cursor.setAttribute('cx',coord(q[0]));cursor.setAttribute('cy',coord(q[1]))
      if(ui.draft.length)svg.querySelector('.pcbt-preview').setAttribute('d',path(ui.draft.at(-1),q))
    }
    const shell=document.createElement('div')
    root.replaceChildren(shell)
    root=shell
    shell.onclick=e=>{
      const el=e.target.closest('[data-pb]')
      if(!el||el.disabled)return
      const info=vector(e)
      if(info){ui.cursor=info.q;locate(info.q,info.raw)}
      else if(el.dataset.pb!=='canvas')action(el.dataset.pb)
    }
    shell.onpointermove=e=>{
      const info=vector(e)
      if(info&&e.pointerType!=='touch')showCursor(info.svg,info.q)
    }
    shell.onkeydown=e=>{
      if(e.target.dataset.pb!=='canvas'||demo)return
      const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(move){e.preventDefault();showCursor(e.target,[clamp(ui.cursor[0]+move[0],17),clamp(ui.cursor[1]+move[1],11)])}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();locate(ui.cursor)}
      else if(e.key==='Escape'){e.preventDefault();action('stop')}
    }
    draw()
  }
})()
