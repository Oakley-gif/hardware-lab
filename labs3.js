(() => {
  const seq = (n, f) => Array.from({length:n}, (_,i) => f(i))
  const ink = '#142b4b', blue = '#2462ed', amber = '#ce6505', faint = '#bdcee9'
  const text = (x,y,t,c=ink,size=16) => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" font-weight="600" fill="'+c+'">'+t+'</text>'
  const path = (d,c=blue,w=3) => '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
  const box = (x,y,w,h,fill,stroke=faint) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="7" stroke="'+stroke+'" stroke-width="1.5"/>'
  const dot = (x,y,r=4,fill=blue) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  const pairs = ['00','01','10','11']

  window.labSet3 = [
    {
      title:'排好开机顺序',
      task:'这块实验板在 3 ms 后供电稳定。释放复位前，所选时钟必须已稳定至少 1 ms。使用外部晶振，并在 7 ms 内启动。',
      hint:'图中每格 1 ms。外部晶振在第 5 ms 就绪，NRST 上升表示复位释放。',
      controls:[['时钟源',['内部 RC','外部晶振'],0],['释放复位','ms',1,10,1,3]],
      run:([ext,t],{wave})=>{
        const ready=ext?5:3, margin=t-ready, valid=margin>=1
        const rise=n=>seq(12,i=>+(i>=n))
        return {
          metrics:[['时钟就绪',ready+' ms'],['提前量',margin+' ms'],['启动检查',valid?'通过':'过早释放']],
          figure:wave([['PWR_OK',rise(3)],['CLK_OK',rise(ready)],['NRST',rise(t)],['RUN',rise(valid?t:12)]],{mark:t}),
          ok:ext===1 && valid && t<=7,
          note:!ext?'内部 RC 在供电稳定时就绪。切到外部晶振，比较 CLK_OK 的上升时刻。':t<3?'复位释放时供电还在爬升，先等 PWR_OK 变高。':!valid?'外部晶振还没有稳定满 1 ms。把复位释放时刻继续往后移。':t>7?'启动条件已满足，但等得太久了。把释放时刻提前一些。':'先稳供电，再等晶振，最后释放复位。RUN 表示本模型的启动检查已通过。',
          formula:'模型约定每格 1 ms，提前量 = 释放复位时刻 − 时钟就绪时刻。实际启动顺序以器件手册为准。'
        }
      }
    },
    {
      title:'找出混叠的频率',
      task:'对 6 kHz 正弦波采样。在给出的采样率中，选择严格高于信号频率两倍的最小值。橙点是实际采样点。',
      hint:'采样率每次增加 2 kS/s。到达 12 kS/s 时，仍在临界点，继续增加一档。',
      controls:[['输入频率','kHz',2,9,1,6],['采样率','kS/s',8,24,2,8]],
      run:([f,fs],{svg})=>{
        const folded=f-fs*Math.round(f/fs), obs=Math.abs(folded)
        const y=(k,t)=>100-54*Math.sin(2*Math.PI*k*t+Math.PI/4)
        const curve=k=>'M'+seq(321,i=>(30+i*460/320)+' '+y(k,i/320).toFixed(2)).join(' L')
        const fig=path('M30 100H490 M30 38V162',faint,1.5)+path(curve(f),blue,2.2)
          +(fs<2*f?path(curve(folded),amber,2):'')
          +seq(fs+1,i=>dot(30+i*460/fs,y(f,i/fs),4,'#ec820e')).join('')
          +text(120,24,'原信号 '+f+' kHz',blue)+text(396,24,'基带 '+obs+' kHz',amber)
          +text(39,191,'0 ms')+text(481,191,'1 ms')
        return {
          metrics:[['采样率一半',fs/2+' kHz'],['基带频率',obs+' kHz'],['判定',fs>2*f?'不混叠':fs===2*f?'临界':'混叠']],
          figure:svg(fig),ok:f===6&&fs===14,
          note:f!==6?'先设好目标信号 6 kHz，再比较不同采样率下的橙点。':fs<2*f?'橙色低频曲线也经过这些采样点，仅靠这些数据无法辨认原波形。提高采样率。':fs===2*f?'每周期仅两点，特定相位下甚至可能全采到零。再增加一档。':fs>14?'不会混叠，但还有更节省数据量的可选采样率。':'在给出的档位中，14 kS/s 是满足条件的最小值。实际设计还需给抗混叠滤波器预留过渡带。',
          formula:'基带频率 = |f − round(f / fs) × fs|，仅考虑理想单频输入。'
        }
      }
    },
    {
      title:'把回流路径缩短',
      task:'芯片电流在 2 ns 内增加 100 mA。为供电回路选择电容位置和参考平面，让寄生电感造成的压降不超过 75 mV。',
      hint:'沿蓝线从电容到芯片，再沿橙线回到电容。回路越短、面积越小，通常寄生电感越低。',
      controls:[['电容位置',['远离引脚','紧靠引脚'],0],['参考地',['有开槽','连续平面'],0]],
      run:([near,solid],{svg})=>{
        const cx=near?297:72, L=(near?1:4)+(solid?0:3), drop=50*L
        const fig=box(20,115,480,78,'#e5f1ed','#acd7cd')
          +(!solid?'<rect x="333" y="114" width="21" height="50" fill="#f9fbff"/>'+text(343,103,'槽',amber):'')
          +box(379,27,90,78,'#263d63','#263d63')+text(424,73,'MCU','#fff',20)
          +path('M'+cx+' 75V44H379 M'+(cx-16)+' 75h32')
          +path('M'+(cx-16)+' 87h32 M'+cx+' 87V135',amber)
          +path('M424 105V135'+(solid?'':'H363V174H324V135')+'H'+cx,amber,4)
          +dot(cx,135,5,amber)+dot(424,135,5,amber)
          +text(cx,28,'去耦电容',blue)+text(130,177,solid?'连续地平面':'回流绕过开槽',amber)
          +path('M353 38l10 6-10 6',blue)+path('M389 129l-10 6 10 6',amber)
        return {
          metrics:[['假设回路电感',L+' nH'],['瞬时压降',drop+' mV']],
          figure:svg(fig),ok:drop<=75,
          note:!near?'蓝色供电线较长，先把电容移到电源脚旁边。':!solid?'即使电容很近，开槽也会迫使橙色回流绕远。让地平面保持连续。':'回路缩短了，压降降到 50 mV。实际电压扰动还要叠加电容放电及等效串联电阻的影响。',
          formula:'ΔV = L × ΔI / Δt。示意模型取近端 1 nH、远端 4 nH，跨槽额外增加 3 nH。'
        }
      }
    },
    {
      title:'匹配传输线源端',
      task:'驱动器输出电阻为 15 Ω。选择 50 Ω 走线，调节源端串联电阻，让返回源端的波不再反射。',
      hint:'从走线回看源端时，驱动器内阻与串联电阻相加。让总和等于走线的特征阻抗。',
      controls:[['走线阻抗',['50 Ω','75 Ω'],1],['串联电阻','Ω',0,80,5,10]],
      run:([k,r],{plot})=>{
        const z=k?75:50, gamma=x=>(15+x-z)/(15+x+z), g=gamma(r)
        return {
          metrics:[['源端总阻抗',15+r+' Ω'],['源端反射系数',g.toFixed(3)],['反射幅度比',(100*Math.abs(g)).toFixed(1)+'%']],
          figure:plot(seq(81,gamma),{x:'串联电阻 / Ω',y:'源端反射系数',min:-0.8,max:0.4,mark:r/80}),
          ok:!k && r===35,
          note:k?'当前是 75 Ω 走线，匹配点会不同。先切换为目标走线。':g<0?'反射系数为负，返回波在源端反相反射。增大串联电阻。':g>0?'源端总阻抗偏高，正反射仍存在。减小串联电阻。':'源端总阻抗正好为 50 Ω，返回波被吸收。源端匹配并不意味着负载端也没有反射。',
          formula:'Γ源 = (15 Ω + R串 − Z₀) / (15 Ω + R串 + Z₀)'
        }
      }
    },
    {
      title:'定位复位前的跌落',
      task:'3.3 V 电源出现短时跌落，2.9 V 以下触发复位。选对示波器触发方式，再找出抵御 200 mA、100 μs 电流缺口所需的最小可选电容。',
      hint:'用电源下降沿触发捕获故障，保持触发设置再改变电容。允许跌落 0.4 V，用 C ≥ ΔI × Δt / ΔV 估算。',
      controls:[['观察方式',['万用表慢读','电源下降沿'],0],['有效电容','μF',20,100,10,20]],
      run:([scope,c],{plot})=>{
        const v=3.3-20/c, reset=c<50
        const signal=i=>3.3-(20/c)*Math.max(0,1-Math.abs(i-150)/100)
        return {
          metrics:[['最低观测值',scope?v.toFixed(2)+' V':'约 3.3 V'],['复位状态',reset?'已触发':'未触发'],['允许跌落','0.40 V']],
          figure:plot(seq(301,i=>scope?signal(i):3.3),{x:'时间 / μs',y:'电源 / V',mark:0.5,min:2,max:3.5}),
          ok:scope===1&&c===50,
          note:!scope?'慢读数掩盖了短暂变化。改用下降沿触发，检查复位前是否有电压跌落。':reset?'触发后能看见电源跌破 2.9 V。增大有效电容，每次只改变一个变量。':c>50?'已经没有复位，再减小电容，找到刚好满足模型的临界值。':'理想条件下 50 μF 让电压最低达到 2.90 V。真实电路应考虑容差、直流偏压和电阻压降，保留额外裕量。',
          formula:'ΔV = ΔI × Δt / C。模型假设电流缺口恒定，之后等速恢复，示波器下降沿触发电平为 3.2 V。'
        }
      }
    },
    {
      title:'给 LUT 写入异或逻辑',
      task:'把两输入 LUT 配成异或门。按地址 AB 从 00 到 11 分成两组填写输出，每组左边的位对应较小地址。',
      hint:'A、B 不同时异或为 1，相同时为 0。可以先对左边两列，再对右边两列。',
      controls:[['地址 00、01 的输出',pairs,0],['地址 10、11 的输出',pairs,3]],
      run:([lo,hi],{svg})=>{
        const bits=pairs[lo]+pairs[hi], target='0110'
        const count=[...bits].filter((v,i)=>v===target[i]).length
        const table=text(65,47,'输入 AB')+text(65,105,'LUT 输出')+text(65,163,'异或目标')
          +pairs.map((ab,i)=>{
            const x=166+92*i, match=bits[i]===target[i], color=match?blue:amber
            return box(x-36,18,72,166,match?'#eaf2ff':'#fff2df',color)+text(x,49,ab)
              +path('M'+(x-23)+' 66h46 M'+(x-23)+' 128h46',faint,1.5)
              +text(x,106,bits[i],color,25)+text(x,165,target[i],ink,20)
          }).join('')
        return {
          metrics:[['已写入',bits],['匹配地址',count+' / 4']],
          figure:svg(table),ok:count===4,
          note:lo!==1?'先看 00 和 01。两输入都是 0 时输出 0，只有 B 为 1 时输出 1。':hi!==2?'前两列真值已匹配。接下来 A 固定为 1，输出应该与 B 相反。':'四个地址都匹配了。输入组合直接选中对应表项，运行时不需要逐项搜索。',
          formula:'Y = A ⊕ B。这里按地址从小到大展示表项，和硬件原语的高位到低位书写顺序不同。'
        }
      }
    },
    {
      title:'修复四位选择器',
      task:'已知 A = 0011，B = 1101。让输出 Y 完整保留 B 的四位，检查选择信号和输出声明位宽。',
      hint:'sel 为 1 时选择 B。若 Y 的位宽太小，高位会被截去。',
      controls:[['选择信号 sel',['0','1'],0],['输出位宽',['1 位','2 位','3 位','4 位'],1]],
      run:([sel,k],{svg})=>{
        const width=k+1, bits=sel?'1101':'0011', y=bits.slice(-width), selected=sel?132:62
        const fig=path('M130 62H207',sel?faint:blue,4)+path('M130 132H207',sel?blue:faint,4)
          +text(75,68,'A = 0011',sel?ink:blue,18)+text(75,138,'B = 1101',sel?blue:ink,18)
          +'<path d="M207 25L300 55V139L207 169Z" fill="#e6f0ff" stroke="#2462ed" stroke-width="2"/>'
          +text(224,68,'0')+text(224,138,'1')+path('M240 '+selected+'L286 97H350')
          +path('M255 155V179',amber)+text(255,201,'sel = '+sel,amber)
          +seq(4,i=>box(352+36*i,74,32,46,i<4-width?'#f1f4f8':'#e8f1ff')+text(368+36*i,104,i<4-width?'×':bits[i],i<4-width?amber:blue,20)).join('')
          +text(422,55,'Y 输出')+text(422,148,width<4?'× 表示被截去':'保留全部位',width<4?amber:blue)
        return {
          metrics:[['选中输入',sel?'B':'A'],['Y 的二进制值',y],['十进制值',String(parseInt(y,2))]],
          figure:svg(fig),ok:sel===1&&width===4,
          note:!sel?'选择器当前连到 A。让 sel 取 1，再观察右侧还剩下哪些位。':width<4?'B 已经被选中，但只保留低 '+width+' 位。增大 Y 的声明位宽，找回丢失的高位。':'现在 Y 等于完整的 1101，即十进制 13。要区分选错输入与输出位宽不足这两种故障。',
          formula:'assign Y = sel ? B : A;'
        }
      }
    },
    {
      title:'跟踪两级寄存器',
      task:'初始 Q1、Q2 均为 0。保持使能开启，逐拍移动光标，找到 Q2 第一次变成 1 的时钟上升沿。',
      hint:'D 在第 2 拍被 Q1 采到，Q2 只能读取当拍更新前的 Q1。图中从左往右数 CLK 上升沿。',
      controls:[['时钟使能',['关闭','开启'],0],['定位上升沿','拍',1,6,1,1]],
      run:([en,n],{wave})=>{
        const d=[0,1,0,1,1,0], q1=[],q2=[]
        let a=0,b=0
        for(const bit of d){
          q1.push(a);q2.push(b)
          if(en) [a,b]=[bit,a]
          q1.push(a);q2.push(b)
        }
        const ix=n*2-1, first=q2.indexOf(1)
        return {
          metrics:[['本拍 D',String(d[n-1])],['更新后 Q1',String(q1[ix])],['更新后 Q2',String(q2[ix])]],
          figure:wave([['CLK',seq(12,i=>i%2)],['D',d.flatMap(x=>[x,x])],['Q1',q1],['Q2',q2]],{mark:ix}),
          ok:ix===first,
          note:!en?'时钟在运行，但使能关闭，两级寄存器都保持初始值。打开使能。':ix<first?'Q2 还没有拿到第一个 1。把光标再向前推进一拍，比较前一拍的 Q1。':ix>first?'已经越过 Q2 第一次上升的时刻。回头找 Q2 第一次由低到高的那一拍。':'第 3 拍，Q1 变回 0，但 Q2 拿到第 2 拍保存的 1。两条非阻塞赋值都读取旧值。',
          formula:'上升沿使能有效时，Q1 ← D，Q2 ← 旧 Q1。忽略时钟到输出延迟。'
        }
      }
    },
    {
      title:'生成单拍使能',
      task:'主时钟为 12 MHz。用从 0 开始的计数器每秒产生 300 万个单拍使能，并让 LED 控制位在使能有效的主时钟上升沿翻转。',
      hint:'主时钟除以使能频率得到拍数。计数器从 0 计到末值，翻转两次才产生一个完整输出周期。',
      controls:[['计数末值','',1,7,1,4],['控制位动作',['复制脉冲','每次翻转'],0]],
      run:([end,toggle],{wave})=>{
        const n=end+1, freq=12/n, ce=seq(32,i=>+(Math.floor(i/2)%n===end))
        let state=0
        const y=ce.map((value,i)=>{
          if(i%2===1) state=toggle?(value?1-state:state):value
          return state
        })
        return {
          metrics:[['计数周期',n+' 拍'],['CE 频率',freq.toFixed(2)+' MHz'],['输出频率',(freq/(toggle?2:1)).toFixed(2)+' MHz']],
          figure:wave([['CLK',seq(32,i=>i%2)],['CE',ce],['OUT',y]]),
          ok:end===3&&toggle===1,
          note:end>3?'使能间隔太长。降低末值，让计数器更快回到 0。':end<3?'使能出现得太密。增大末值，留出更多主时钟周期。':!toggle?'CE 已经是 3 MHz，但 OUT 只把脉冲寄存了一拍。改为使能有效就翻转。':'CE 每隔 4 拍有效一次。OUT 在对应的主时钟上升沿翻转，完整方波为 1.5 MHz。实际肉眼观察需更慢的分频。',
          formula:'CE = (计数值 == 末值)，使能频率 = 12 MHz / (末值 + 1)。OUT 仅在主时钟上升沿更新。'
        }
      }
    },
    {
      title:'调出两秒呼吸灯',
      task:'PWM 相位从 0 到 15 循环，亮度阈值每次改变 1。让阈值在 0～16 间往返，一次完整呼吸恰好 2 秒，再定位第一次达到全亮的时刻。',
      hint:'上升和下降一共 32 步。用 2 000 ms 除以步数求每步时长，再把观察点移到波峰。',
      controls:[['每步时长','ms',25,100,12.5,50],['观察步数','步',0,32,1,5]],
      run:([dt,step],{svg})=>{
        const level=i=>16-Math.abs(16-i), value=level(step), ratio=value/16
        const x=i=>35+i*11, y=i=>115-level(i)*5
        const envelope='M'+seq(33,i=>x(i)+' '+y(i)+(i<32?'H'+x(i+1):'')).join(' L')
        const fig=path('M35 30V115H390',faint,1.5)+path(envelope)
          +path('M'+x(step)+' '+y(step)+'V115',amber,2)+dot(x(step),y(step),5,amber)
          +text(53,21,'100%',ink,15)+text(44,139,'0 s')+text(367,139,(dt*32/1000).toFixed(1)+' s')
          +dot(452,65,38,'#e6ebf5')+dot(452,65,28,'#b9c5d7')
          +'<circle cx="452" cy="65" r="28" fill="#ff9428" opacity="'+ratio+'"/>'
          +text(452,125,'LED',amber)+text(58,182,'PWM')
          +seq(16,i=>box(96+i*25,160,21,32,i<value?'#2462ed':'#e8effa',i<value?blue:faint)).join('')
        return {
          metrics:[['呼吸周期',(dt*32/1000).toFixed(2)+' s'],['观察时间',String(dt*step)+' ms'],['占空比',Number((ratio*100).toFixed(2))+'%']],
          figure:svg(fig),ok:dt===62.5&&step===16,
          note:dt<62.5?'呼吸偏快，增大每步时长。底部 16 格表示当前一步内一个 PWM 周期。':dt>62.5?'周期长于 2 秒，缩短每步的等待时间。':step<16?'周期正确。把观察点向右移，直到所有相位都能通过比较。':step>16?'已经进入变暗阶段，向左移到第一次达到全亮的位置。':'在第 16 步、1 秒处，阈值等于 16，所有相位都小于它。再过 1 秒就回到全灭。',
          formula:'占空比 = 阈值 / 16，呼吸周期 = 32 × 每步时长。示意灯只表达占空比大小。'
        }
      }
    }
  ]
})()
