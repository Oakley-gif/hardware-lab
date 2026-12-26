// Standalone teaching calculators. All saved comparisons contain numeric input only.
(() => {
  const colors=['黑','棕','红','橙','黄','绿','蓝','紫','灰','白','金','银']
  const ink=['#202836','#8d4d22','#e84636','#ff8c28','#ffdd4a','#129668','#225fe6','#9656d5','#808994','#fff','#d4a637','#bdc9d6']
  const e24=[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91]
  const fmt=v=>!v?'0':Math.abs(v)<.00001||Math.abs(v)>=1e8?v.toExponential(3):String(+v.toPrecision(5))
  const unit=(v,u)=>fmt(v)+' '+u
  const ohms=r=>r>=1e6?unit(r/1e6,'MΩ'):r>=1000?unit(r/1000,'kΩ'):unit(r,'Ω')
  const blue='#235fdb',orange='#bf5708',teal='#00836c',gray='#70849f',dark='#213852'
  const line=(d,c=gray,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"/>'
  const txt=(x,y,t,c=dark,z=17)=>'<text x="'+x+'" y="'+y+'" font-weight="600" font-size="'+z+'" text-anchor="middle" fill="'+c+'">'+t+'</text>'
  const box=(x,y,w,h,c,r=8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const plot=(v,a,b)=>Math.max(a,Math.min(b,v))
  const zig=(x,y)=>line('M'+x+' '+y+'h8l6 -10 12 20 12 -20 12 20 12 -20 12 20 6 -10h8',blue)
  const points=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const series=(n,f)=>'M'+points(n+1,i=>(i?'L':'')+f(i/n).map(v=>v.toFixed(2)).join(' '))
  const graphic=fig=>'<svg viewBox="0 0 500 185" role="img" aria-label="按当前输入绘制的电路或结果图">'+fig+'</svg>'
  const loop=(v,r,led=false)=>line('M70 81V55H205M293 55H426V147H70V111M51 81H89M60 111H80')+zig(205,55)
    +txt(249,30,r,blue,20)+txt(120,102,v)+txt(42,82,'+',orange)+txt(42,115,'−')
    +(led?dot(426,102,36,'#ffe7be')+dot(426,102,24,'#ef6b28')+txt(426,108,'LED','#fff',17):'')
  const bar=(start,end,val,title)=>box(40,85,420,19,'#d8e3f5',10)+box(40,85,420*plot((val-start)/(end-start),0,1),19,blue,10)
    +txt(250,53,title,dark,22)+txt(67,138,fmt(start),gray)+txt(429,138,fmt(end),gray)
  const f=(name,u,initial,min=.000001,max=1e6)=>({name,u,initial,min,max})
  const options=(name,items,initial=0)=>({name,items,initial})
  const mult=[0,1,2,3,4,5,6,7,8,9,-1,-2]
  const tolColors=[10,11,1,2,5,6,7,8],tol=[5,10,1,2,.5,.25,.1,.05]
  const tools=[
    {name:'LED 限流电阻',lesson:1,desc:'输入电源电压和目标电流，向上选一只 E24 标准电阻。',fields:[f('供电电压','V',5),f('LED 正向压降','V',2),f('目标电流','mA',8)],
      calc:([v,vf,i])=>{
        if(v<=vf)return '供电电压需要高于 LED 的正向压降。请检查电源或灯珠参数。'
        const r=(v-vf)*1000/i,p=10**(Math.floor(Math.log10(r))-1),std=p*(e24.find(x=>x*p>=r*(1-1e-12))||100),actual=(v-vf)*1000/std
        return {fig:loop(unit(v,'V'),ohms(std),true)+txt(249,120,unit(actual,'mA'),teal,20),
          rows:[['理论阻值',ohms(r)],['E24 建议值',ohms(std)],['标称电流',unit(actual,'mA')],['电阻功耗',unit(actual*(v-vf),'mW')]],
          formula:'R = (供电 − 正向压降) ÷ 目标电流',note:'按标称值向上选阻值。实物还要用最高供电、最低正向压降和电阻负偏差复核最大电流，并核对电阻功率。'}
      }},
    {name:'欧姆定律与功率',lesson:2,desc:'已知电压、电流、电阻中的两项，求另一项和发热功率。',fields:[options('要计算的量',['电流 I','电压 U','电阻 R']),f('电压 U','V',5),f('电流 I','mA',10),f('电阻 R','Ω',500)],
      hide:([mode])=>[2,1,3][mode],
      calc:([m,v,i,r])=>{
        if(m===0)i=v*1000/r
        if(m===1)v=i*r/1000
        if(m===2)r=v*1000/i
        return {fig:loop(unit(v,'V'),ohms(r))+txt(249,111,unit(i,'mA'),teal,20),rows:[['电压 U',unit(v,'V')],['电流 I',unit(i,'mA')],['电阻 R',ohms(r)],['耗散功率',unit(v*i,'mW')]],formula:['I = U ÷ R','U = I × R','R = U ÷ I'][m]+'　　P = U × I',
          note:'这里按直流下的纯电阻负载计算。用 V 乘 mA 得到 mW，代入欧姆定律时要把 mA 换成 A。'}
      }},
    {name:'带载分压',lesson:3,desc:'把负载并到下臂，比较接入前后的节点电压。',fields:[f('供电','V',5),f('上臂 R₁','kΩ',10),f('下臂 R₂','kΩ',10),f('负载 Rʟ','kΩ',47)],
      calc:([v,r,s,l])=>{
        const b=s*l/(s+l),u=v*b/(r+b),empty=v*s/(r+s)
        return {fig:line('M152 24V35l-9 5 18 8-18 8 18 8-9 5V116l-9 5 18 8-18 8 18 8-9 5V171H371V150l-9-5 18-8-18-8 18-8-9-5V93H152')
          +txt(152,19,unit(v,'V'))+txt(77,60,'R₁')+txt(77,139,'R₂')+txt(428,139,'负载')+txt(262,76,unit(u,'V'),blue,22)+dot(152,93,5,blue)+txt(97,176,'GND'),
          rows:[['空载电压',unit(empty,'V')],['带载电压',unit(u,'V')],['下臂等效',unit(b,'kΩ')],['相对下降',unit((1-u/empty)*100,'%')]],
          formula:'R下 = R₂ ∥ Rʟ　　U出 = 供电 × R下 ÷ (R₁ + R下)',note:'下臂与负载并联，等效阻值会减小。试着把负载电阻增大十倍，看输出怎样趋近空载值。'}
      }},
    {name:'RC 截止与延时',lesson:4,desc:'在充放电曲线上移动观察时刻，估算时间常数与截止频率。',fields:[f('电阻','kΩ',10),f('电容','μF',1),f('起始或目标电压','V',3.3),f('观察时刻','ms',10,0)],
      calc:([r,c,v,t])=>{
        const tau=r*c,stop=Math.max(5*tau,t),remain=Math.exp(-t/tau),x=42+t/stop*416
        return {fig:line('M42 23V155H458',gray,1.8)
          +line(series(320,h=>[42+h*416,155-115*Math.exp(-h*stop/tau)]),orange,3)
          +line(series(320,h=>[42+h*416,40+115*Math.exp(-h*stop/tau)]),blue,3)
          +line('M'+x+' 35V155',gray,1.5)+dot(x,40+115*remain,5,blue)+dot(x,155-115*remain,5,orange)
          +txt(90,21,'充电',blue)+txt(167,21,'放电',orange)+txt(355,21,'观察 '+unit(t,'ms'))+txt(46,177,'0',gray)+txt(422,177,unit(stop,'ms'),gray,15),
          rows:[['时间常数 τ',unit(tau,'ms')],['截止频率',unit(1000/(2*Math.PI*tau),'Hz')],['充电到',unit(v*(1-remain),'V')],['放电至',unit(v*remain,'V')]],
          formula:'τ = RC　　fc = 1 ÷ (2πRC)　　放电电压 = 初值 × e^(−t/τ)',
          note:'假设信号源内阻为零，输出端没有额外负载。蓝线从 0 V 充电，橙线从给定电压放电。经过一个 τ，分别达到终值的 63.2% 和初值的 36.8%。'}
      }},
    {name:'色环电阻',lesson:34,desc:'按电阻上的颜色选择四环或五环，读出阻值与容差。',fields:[options('色环数量',['四环','五环']),options('第 1 位',colors.slice(1,10),2),options('第 2 位',colors.slice(0,10),3),options('第 3 位',colors.slice(0,10),0),options('倍率',colors,1),options('容差',tolColors.map((c,i)=>colors[c]+' ±'+tol[i]+'%'))],
      hide:([five])=>five?-1:3,
      calc:([five,a,b,c,m,t])=>{
        const digits=five?(a+1)*100+b*10+c:(a+1)*10+b,r=digits*10**mult[m],delta=r*tol[t]/100
        const bands=five?[a+1,b,c,m,tolColors[t]]:[a+1,b,m,tolColors[t]]
        return {fig:line('M30 93H470',gray,12)+box(77,48,346,90,'#edcc9e',42)
          +bands.map((h,i)=>{const x=i===bands.length-1?362:131+i*(five?49:63)
            return box(x-10,48,20,90,ink[h],2)+txt(x,168,colors[h],dark,17)+txt(x,31,i===bands.length-1?'容差':i===bands.length-2?'倍率':h,gray,15)}).join(''),
          rows:[['标称值',ohms(r)],['容差','±'+tol[t]+'%'],['最小值',ohms(r-delta)],['最大值',ohms(r+delta)]],
          formula:digits+' × '+fmt(10**mult[m])+' Ω = '+ohms(r),
          note:'把间距较大的容差环放在右边。四环读前两位数字，五环读前三位数字，接着乘以倍率。倍率环为金色时乘 0.1，为银色时乘 0.01。'}
      }},
    {name:'I²C 上拉范围',lesson:14,desc:'在电阻太小和总线太慢之间，核对可用阻值。',fields:[f('上拉电压','V',3.3),f('低电平上限','V',.4,0),f('允许灌电流','mA',3),f('总线电容','pF',200),f('上升时间限值','ns',300),f('试选上拉','kΩ',4.7)],
      calc:([v,lo,i,c,t,r])=>{
        if(v<=lo)return '上拉电压应高于规定的低电平上限。'
        const min=(v-lo)/i,max=t/(.8473*c),ok=r>=min&&r<=max,w=Math.max(r,max,min)*1.17,x=n=>40+420*n/w
        return {fig:box(40,84,420,18,'#d8e3f5',9)+(max>=min?box(x(min),84,x(max)-x(min),18,'#5ac5a8',3):'')
            +line('M'+x(r)+' 64V122',ok?teal:orange,3)+dot(x(r),93,6,ok?teal:orange)
            +txt(250,40,'试选 '+unit(r,'kΩ'),ok?teal:orange,21)+txt(250,157,max<min?'上下限冲突，暂无可用阻值':'绿色范围 '+fmt(min)+'～'+unit(max,'kΩ'),max<min?orange:teal,16),
          rows:[['最小阻值',unit(min,'kΩ')],['最大阻值',unit(max,'kΩ')],['上升时间',unit(.8473*r*c,'ns')],['所需灌电流',unit((v-lo)/r,'mA')]],
          formula:'R最小 = (上拉电压 − 低电平上限) ÷ 允许灌电流　　R最大 = 上升时间限值 ÷ (0.8473 × 总线电容)',
          note:max<min?'上下限冲突。减小总线电容，或核对是否可以放宽上升时间要求。':r<min?'阻值太小，器件拉低总线时电流超出预算。':r>max?'阻值偏大，30% 到 70% 的上升时间超限。':'试选值满足两个约束。请分别核查 SDA 和 SCL 的总电容、上拉并联值和元件公差。'}
      }},
    {name:'LDO 热估算',lesson:9,desc:'从输入输出压差、负载与热阻，估算稳态结温和余量。',fields:[f('输入电压','V',5),f('输出电压','V',3.3),f('负载电流','mA',300,0),f('静态电流','mA',.05,0),f('环境温度','℃',40,-80,200),f('结到环境热阻','℃/W',85),f('设计结温上限','℃',105,-40,250)],
      calc:([vi,vo,i,q,amb,r,limit])=>{
        if(vi<=vo)return 'LDO 需要一定的输入输出压差，请提高输入电压或降低目标输出。'
        if(amb>=limit)return '环境温度已达设计结温上限，当前条件没有散热余量。'
        const p=((vi-vo)*i+vi*q)/1000,delta=p*r,t=amb+delta
        return {fig:bar(amb,limit,t,'结温 '+unit(t,'℃'))+txt(250,167,'环境温度至设计上限（℃）',gray,15),
          rows:[['耗散功率',unit(p,'W')],['温升',unit(delta,'℃')],['结温',unit(t,'℃')],['余量',unit(limit-t,'℃')]],
          formula:'P ≈ (Vin − Vout) × I负载 + Vin × I静态　　结温 ≈ 环境温度 + P × θJA',
          note:(t>=limit?'结温已达或超过目标。降低压差、负载或热阻，再核算。':'估算温度低于目标。')+'假设稳压正常，静态电流从输入流向地。实际还应核对压差、铜面积、气流、热阻测试条件及瞬态负载。'}
      }}
  ]
  function mount(root,sub,{db,save,ic,esc,toast,lessonLink}){
    const n=Number(sub),tool=tools[n-1],num=i=>String(i).padStart(2,'0')
    if(!tool||!Number.isInteger(n)){
      root.innerHTML='<div class="wrap sub calcs"><div class="pageTitle"><h1>工程计算器</h1><p>先估算，再调整参数。每个计算器都能保存一组方案，方便换参数比较。</p></div><div class="filters"><a href="#labs">互动实验室</a><a href="#clinic">故障诊所</a><a class="active" href="#tools">工程计算器</a></div><div class="stages">'+tools.map((t,i)=>{
        const result=t.calc(t.fields.map(f=>f.initial))
        return '<a href="#tools/'+(i+1)+'" class="panel labCard"><div class="between"><span class="mini">TOOL '+num(i+1)+'</span>'+ic('arrow')+'</div><h3>'+t.name+'</h3><div class="thumb">'+graphic(result.fig)+'</div><p>'+t.desc+'</p></a>'
      }).join('')+'</div></div>'
      return
    }
    const fields=tool.fields,initial=fields.map(f=>f.initial)
    const valid=(f,x)=>Number.isFinite(x)&&(f.items?Number.isInteger(x)&&x>=0&&x<f.items.length:x>=f.min&&x<=f.max)
    const saved=()=>{const a=db.compare?.[n];return Array.isArray(a)&&a.length===fields.length&&fields.every((f,i)=>valid(f,a[i]))?a:null}
    let vals=initial.slice(),old=saved()
    root.innerHTML='<div class="wrap sub calcs"><div class="crumb"><a href="#tools">'+ic('back',17)+'工程计算器</a>'+ic('right',14)+'TOOL '+num(n)+'</div><div class="pageTitle between"><div><h1>'+tool.name+'</h1><p>'+tool.desc+'</p></div><a class="link" href="'+lessonLink(tool.lesson)+'">'+ic('book',18)+'回顾原理</a></div><div class="calc-panels"><section class="panel"><div class="between"><h3>输入参数</h3><button class="link" data-calc="reset">'+ic('repeat',16)+'还原示例</button></div><div class="calc-fields"></div><div class="calc-buttons"><button class="btn" data-calc="store">保留本组对比</button><button class="btn secondary" data-calc="restore">载入保留值</button></div><p class="calc-help">调整任意数值，结果会自动更新。保留一次后，继续修改即可比较。</p></section><section class="panel"><div class="between"><h3>计算结果</h3><button class="link" data-calc="clear">取消对比</button></div><div class="calc-data"></div></section></div></div>'
    const $=s=>root.querySelector(s)
    const action=s=>$('[data-calc="'+s+'"]')
    const hidden=()=>tool.hide?tool.hide(vals):-1
    function draw(){
      const skip=hidden(),savedResult=old&&tool.calc(old)
      fields.forEach((f,i)=>{
        const field=$('#calcInput'+i)
        field.closest('label').hidden=skip===i
        if(n===5&&i>0){const idx=i===1?vals[i]+1:i===5?tolColors[vals[i]]:vals[i];field.style.borderLeft='9px solid '+ink[idx]}
      })
      const err=fields.findIndex((f,i)=>i!==skip&&!valid(f,vals[i]))
      const result=err<0?tool.calc(vals):'请检查「'+fields[err].name+'」的输入范围（'+fmt(fields[err].min)+'～'+fmt(fields[err].max)+' '+fields[err].u+'）。'
      action('store').disabled=typeof result==='string'
      action('restore').hidden=!old;action('clear').hidden=!old
      const r=$('.calc-data')
      if(typeof result==='string'){r.innerHTML='<div class="callout warning" role="alert">'+esc(result)+'</div>';return}
      const compared=savedResult&&typeof savedResult==='object'
      const head='<tr><th>项目</th><th>当前</th>'+(compared?'<th>已保留</th>':'')+'</tr>'
      const rows=result.rows.map(([k,v],i)=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td>'+(compared?'<td>'+esc(savedResult.rows[i][1])+'</td>':'')+'</tr>').join('')
      const before=compared?'<p class="calc-help">保留参数　'+fields.map((f,i)=>tool.hide?.(old)===i?'':f.name+' '+(f.items?f.items[old[i]]:old[i]+' '+f.u)).filter(Boolean).map(esc).join(' · ')+'</p>':''
      r.innerHTML='<div class="thumb">'+graphic(result.fig)+'</div><table aria-live="polite"><thead>'+head+'</thead><tbody>'+rows+'</tbody></table>'+before+'<div class="formula">'+esc(result.formula)+'</div><p class="calc-note">'+esc(result.note)+'</p>'
    }
    function build(){
      $('.calc-fields').innerHTML=fields.map((f,i)=>{
        const id='calcInput'+i
        const content=f.items?'<select id="'+id+'">'+f.items.map((v,j)=>'<option value="'+j+'"'+(vals[i]===j?' selected':'')+'>'+v+'</option>').join('')+'</select>':'<div><input type="number" inputmode="decimal" step="any" id="'+id+'" min="'+f.min+'" max="'+f.max+'" value="'+vals[i]+'"><span>'+f.u+'</span></div>'
        return '<label for="'+id+'">'+f.name+content+'</label>'
      }).join('')
      fields.forEach((f,i)=>{
        const el=$('#calcInput'+i)
        el[f.items?'onchange':'oninput']=()=>{
          vals[i]=el.value===''?NaN:Number(el.value)
          if(i===0&&hidden()>=0&&!valid(fields[hidden()],vals[hidden()])){$('#calcInput'+hidden()).value=vals[hidden()]=initial[hidden()]}
          draw()
        }
      })
      draw()
    }
    action('reset').onclick=()=>{vals=initial.slice();build()}
    action('restore').onclick=()=>{if(old){vals=old.slice();build()}}
    action('store').onclick=()=>{db.compare=db.compare||{};db.compare[n]=old=vals.slice();save();draw();toast('已保留当前方案，修改参数即可比较')}
    action('clear').onclick=()=>{delete db.compare[n];old=null;save();draw()}
    build()
  }
  window.calculators={mount}
})()
