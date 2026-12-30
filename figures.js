// Lesson-specific teaching figures. Keep the interactive examples independent of saved lab results.
window.readFigures=(()=>{
const blue='#205fe2',teal='#008672',gold='#bf5409',navy='#193966',muted='#6b82a2',grey='#a9bbd0'
const path=(d,c=navy,w=3,extra='')=>`<path d="${d}" stroke="${c}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${w}" fill="none" ${extra}/>`
const label=(x,y,t,c=navy,size=18,a='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="600" text-anchor="${a}">${t}</text>`
const dot=(x,y,c=navy,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const rect=(x,y,w,h,fill='#fff',line=grey,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${line}" rx="${r}" stroke-width="2"/>`
const arrow=(x,y,X,Y,c=blue)=>path('M'+x+' '+y+'L'+X+' '+Y,c,3)+`<path transform="translate(${X},${Y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})" fill="${c}" d="M0 0L-13 -6V6Z"/>`
const vr=(x,y,c=navy)=>rect(x-11,y-23,22,46,'white',c,1)
const hr=(x,y,c=navy)=>rect(x-29,y-10,58,20,'white',c,1)
const battery=(x,y,v='6 V')=>path(`M${x-19} ${y-6}h38M${x-10} ${y+6}h20`,navy,4)+label(x-28,y-9,'+',gold)+label(x-28,y+15,'−',muted)+label(x+29,y+6,v,navy,18,'start')
const fig=(id,title,options,draw)=>{for(const key of [].concat(id))plates[key]={title,items:options.map(s=>s.split('|')),draw}}
const plates={}
fig(31,'灯丝两端各接到哪里？',['电路断开|电池正极一侧接到左边的触点，右边的触点通向灯丝。中间留着空气间隙，回路在这里断开。','合上开关|沿箭头从正极出发，经过开关和灯丝，顺着底部导线回到负极。这是约定的电流方向。','拿掉回线|开关还合着，但灯泡右侧的回线断了。灯泡不会亮，说明电源的两端都要接入回路。'],k=>{
 const c=k===1?teal:muted
 return path('M84 110V60H190M265 60H395V84M395 161V198H'+(k===2?'280':'84')+(k===2?'M214 198H84':'')+'V138',c,4)+
 rect(62,110,44,28,'#244a76',navy,5)+rect(62,110,44,9,'#ffbc57',gold,3)+rect(76,105,16,5,'#cedced',navy,1)+label(43,117,'+',gold)+label(43,142,'−')+label(151,132,'电池')+
 dot(190,60,c,6)+dot(265,60,c,6)+path('M190 60L265 '+(k?60:29),k?teal:gold,6)+label(225,94,k?'接通':'缺口',k?teal:gold)+
 dot(395,122,k===1?'#ffed99':'#e7effa',39)+`<circle cx="395" cy="122" r="39" fill="none" stroke="${k===1?gold:muted}" stroke-width="3"/>`+
 path('M395 83V105L379 112L411 123L379 134L395 141V161',k===1?gold:navy,3)+label(482,130,'灯丝',k===1?gold:navy)+
 (k===1?arrow(105,60,160,60,c)+arrow(292,60,350,60,c)+arrow(313,198,237,198,c)+path('M439 90l14 -11M448 109l19 -5M437 150l19 13',gold):'')+
 label(244,227,k===2?'这里断开了':'回到电池负极',k===2?gold:navy)
})
fig(32,'透过面包板看金属夹片',['同一排|蓝色长条表示同一片金属。电阻两脚都在第 3 排左边，两个端子被夹片直接连通了。','跨两排|把右脚移到第 4 排，两个端子各占一组夹片。现在从第 3 排到第 4 排需要经过电阻。','跨过中沟|同一行的 e 和 f 之间隔着中沟，金属夹片并不连通。跨中沟也能接到两个不同节点。'],k=>{
 let s=rect(25,12,510,212,'#eaf0f7','#cbd7e6',13)+rect(270,16,24,204,'#d4dfeb','#c1d0df')
 const x=i=>65+43*i+(i>=5?46:0)
 for(let i=0;i<10;i++)s+=label(x(i),38,'abcdefghij'[i])
 for(let j=0;j<4;j++){
 let y=65+42*j
 s+=label(43,y+6,j+1,muted,15)
 for(let m=0;m<2;m++){let active=(m===0&&j===2)||(j===3&&k===1&&m===0)||(k===2&&m===1&&j===2)
 s+=rect(x(5*m)-13,y-13,198,26,active?m||j===3?'#b3f5dc':'#bfd9ff':'#f7fbff',active?m||j===3?teal:blue:'#ccd9e6',10)}
 for(let i=0;i<10;i++)s+=dot(x(i),y,navy,5)
 }
 const a=x(k===2?3:1),b=x(k===2?6:4)
 return s+path(`M${a} 149l14 -21H${b-18}L${b} ${k===1?191:149}`,gold,4)+hr((a+b)/2,128,gold)+dot(a,149,gold)+dot(b,k===1?191:149,gold)
})
fig(33,'红表笔接 A，改变黑表笔的位置',['黑接 C|读数是 A 点相对 C 点的电压。5 V 减 0 V，屏幕显示 5 V。','黑接 B|只移动黑表笔，A 和 B 相差 3 V。电路中的电阻和电流都没有变化。','红黑交换|现在测 B 相对 A 的电压。2 V 减 5 V 得到负数，大小仍是 3 V。'],k=>{
 let a=k===2?121:34,b=[207,121,34][k]
 return path('M155 34V207')+vr(155,77)+vr(155,164)+[34,121,207].map((y,i)=>label(87,y+6,['A  5 V','B  2 V','C  0 V'][i])+dot(155,y)).join('')+
 rect(337,28,159,187,'#ffcb6b',gold,17)+rect(353,47,127,52,'#e1eee0',navy)+label(416,82,['5.00 V','3.00 V','−3.00 V'][k],navy,24)+dot(416,137,navy,24)+path('M416 136l11 -14','#fff')+
 path(`M155 ${a}H251V170H454V185`,'#d34038',4)+path(`M155 ${b}H284V194H380V185`,navy,4)+dot(454,185,'#d34038',9)+dot(380,185,navy,9)+''
})
fig(66,'绕一圈，看电压怎么变化',['经过电源|从电池负极出发。电源让电位升高 9 V，所以正极相对起点是 9 V。','经过电阻|同一股 3 mA 的电流流经 1 kΩ，电位降了 3 V。中点还剩 9 − 3 = 6 V。','回到起点|下方 2 kΩ 再降 6 V，正好回到 0 V。升高的 9 V 等于两段降幅之和。'],k=>path('M88 109V30H338V211H88V121')+battery(88,115,'9 V')+vr(338,74,k===1?gold:navy)+vr(338,165,k===2?teal:navy)+
 dot(338,30)+dot(338,120)+dot(338,211)+label(293,80,'1 kΩ')+label(293,171,'2 kΩ')+label(386,36,'9 V')+label(386,126,'6 V')+label(386,217,'0 V')+
 [arrow(46,195,46,39,blue)+label(199,65,'升高 9 V',blue),arrow(465,32,465,117,gold)+label(501,81,'−3 V',gold),arrow(465,121,465,209,teal)+label(502,174,'−6 V',teal)][k])
fig(1,'两种接法，都要经过限流电阻',['电阻在前|电流经过电阻再流到 LED。5 V 的电源中，约 3 V 落在电阻上，LED 两端约 2 V。','电阻在后|两者顺序换了，电流仍然只有一条路。电阻仍然限制流经 LED 的电流。'],k=>{
 const x=k?216:373,z=k?373:216
 return path('M70 108V67H497V190H70V120',teal,4)+battery(70,114,'5 V')+hr(z,67)+label(z,40,'电阻 · 3 V')+arrow(93,67,140,67,teal)+
 `<path d="M${x-15} 49l30 18 -30 18Z" fill="#e9613c" stroke="#943d20" stroke-width="2"/>`+path(`M${x+15} 47v40`,navy,4)+arrow(x,44,x+23,19,gold)+arrow(x+23,44,x+46,19,gold)+label(x,113,'LED · 2 V',gold)+arrow(332,190,211,190,teal)+label(280,222,'通过两者的电流一样大',teal)
})
fig([69,71,72],'同一对端子，不同的等效画法',['电压源模型|先看左侧。内部 6 V 电源串联 2 kΩ，负载还没接上，没有电流，A、B 两端就是 6 V。','电流源模型|把它换成 3 mA 电流源并联 2 kΩ。电流全部经内部电阻返回，端口仍为 6 V。','接上负载|外接 2 kΩ 后，电压源模型是两只相同电阻分压。电流源模型是两只相同电阻分流。两种算法都得到 3 V、1.5 mA。'],k=>{
 const model=(x,v)=>{
 const c=k===v||k===2?blue:muted
 let t=rect(x,29,164,180,'#eef5ff','#bad0ee',13)+label(x+82,20,v?'诺顿':'戴维南',c,18)+path(`M${x+40} 124V62H${x+187}M${x+40} 136V178H${x+187}`,c)
 if(v)t+=dot(x+40,130,c,24)+dot(x+40,130,'white',21)+arrow(x+40,144,x+40,116,c)+label(x+68,96,'3 mA',c,15)+path(`M${x+120} 62V178`,c)+vr(x+120,133,c)+label(x+144,97,'2 kΩ',c,15)
 else t+=battery(x+40,130)+hr(x+110,62,c)+label(x+110,98,'2 kΩ',c)
 return t+dot(x+187,62)+dot(x+187,178)+label(x+188,45,'A')+label(x+188,202,'B')+(k===2?path(`M${x+187} 62h40v116h-40`,gold)+vr(x+227,121,gold)+label(x+229,48,'2 kΩ',gold,15):label(x+209,126,'6 V',c))
 }
 return model(12,0)+model(292,1)+label(280,232,k===2?'相同负载，端口都是 3 V':'开路时，端口都是 6 V',teal)
})
fig([64,65],'盯住分叉点 A，数清三股电流',['先找流入|从左侧进入节点 A 的总电流是 9 mA。把节点圈起来，只数穿过圈边的电流。','再找流出|一路往右，经过 2 kΩ 的电流是 3 mA。另一路向下，经 1 kΩ 流出 6 mA。两路相加正好等于 9 mA。','断开下支路|下方开关断开后，这一支电流为零。右侧 2 kΩ 仍接在 6 V 两端，电源只需供应 3 mA。'],k=>{
 const c=k===2?muted:teal
 return path('M60 116V55H466V211H60V128',navy)+battery(60,122)+path('M255 55V93M255 130V211',c)+path(k===2?'M255 130L225 101':'M255 130V93',k===2?gold:c,4)+dot(255,93,c,4)+dot(255,130,c,4)+
 dot(255,55,'#dcecff',25)+path('M230 55h50M255 55v25',navy)+dot(255,55,blue,7)+label(255,25,'A',blue,20)+dot(255,211)+vr(255,168,c)+vr(466,139,teal)+label(299,175,'1 kΩ',c)+label(505,146,'2 kΩ',teal)+
 arrow(95,55,205,55,blue)+label(148,40,k===2?'3 mA':'9 mA',blue,21)+(k===0?label(151,184,'流入 9 mA',blue,18):arrow(303,55,413,55,teal)+label(358,40,'3 mA',teal,21)+(k===2?'':arrow(304,85,304,133,teal))+label(347,118,k===2?'0 mA':'6 mA',c,20)+label(151,184,k===2?'3 = 3 + 0':'9 = 3 + 6',blue,18))
})
fig(67,'一处未知电压，三条已知支路',['标出三个端点|从 A 往三边找。三个电阻阻值相同，远端分别接在 5 V、1 V 和 0 V。设 A 点电压为 x。','先假定流出|把每条支路的箭头都画成离开 A。用 x 减去远端电压，再除以各自电阻，三项带符号的电流相加为零。','代回检查|代入 x = 2 V，左边算出 −3 mA，实际流向与假设相反。进入 3 mA，向右和向下共流出 3 mA。'],k=>path('M75 88H485M280 88V212')+hr(176,88)+hr(383,88)+vr(280,158)+label(176,66,'1 kΩ')+label(383,66,'1 kΩ')+label(319,166,'1 kΩ')+dot(75,88)+dot(485,88)+dot(280,88,blue,8)+dot(280,212)+label(44,95,'5 V')+label(517,95,'1 V')+label(280,237,'0 V')+label(280,65,k===2?'A = 2 V':'A = x',blue,20)+
 (k?(k===1?arrow(230,121,111,121):arrow(111,121,230,121))+arrow(330,121,449,121,teal)+arrow(245,119,245,196,teal)+label(160,152,k===2?'3 mA':'流出？',blue)+label(403,152,k===2?'1 mA':'流出？',teal)+label(199,192,k===2?'2 mA':'流出？',teal):''))
fig(68,'公共电阻里究竟有几毫安？',['左网孔|先只看左圈的顺时针参考电流。沿着它走，经过中间电阻时方向向下。','右网孔|右圈也按顺时针走，经过同一只电阻时方向向上。两圈在公共边上方向相反。','公共支路|先假设两圈各为 5 mA、2 mA。把向下当作正方向，公共支路就是 5 − 2 = 3 mA，实际方向向下。'],k=>path('M62 114V39H498V114M498 126V201H62V126M280 39V201')+vr(280,120)+hr(169,39)+hr(389,39)+battery(62,120,'')+battery(498,120,'')+dot(280,39)+dot(280,201)+
 (k!==1?path('M123 154A56 56 0 1 1 219 142',blue)+arrow(219,142,205,159,blue)+label(169,127,'5 mA',blue,21):'')+
 (k!==0?path('M437 86A56 56 0 1 1 343 95',teal)+arrow(343,95,355,78,teal)+label(391,127,'2 mA',teal,21):'')+
 (k===1?arrow(307,161,307,88,teal):arrow(250,80,250,155,k===2?gold:blue))+label(280,230,['向下 5 mA','向上 2 mA','实际向下 3 mA'][k],gold))

fig(3,'看下方电阻分到多少电压',['两只相等|把 6 V 看成六格。两只电阻一样大，各分三格。中点相对地就是下方三格的电压。','下方减半|下面的阻值变成上面的一半，分到的电压也变为上面的一半。六格分成四格加两格，中点变成 2 V。','上方减半|这一次让上方阻值更小。下方分到四格，所以中点电压升到 4 V。'],k=>{
 let m=[3,4,2][k],y=27+30*m
 return path('M109 27V207M109 '+y+'H190')+vr(109,(27+y)/2,blue)+vr(109,(207+y)/2,teal)+dot(109,27)+dot(109,207)+dot(109,y,gold)+label(68,33,'6 V')+label(68,214,'0 V')+
 label(160,(27+y)/2+6,k===2?'0.5 kΩ':'1 kΩ',blue)+label(160,(207+y)/2+6,k===1?'0.5 kΩ':'1 kΩ',teal)+
 label(221,y+7,(6-m)+' V',gold,22)+path('M252 '+y+'H502',gold,2,'stroke-dasharray="4 5"')+
 Array.from({length:6},(_,i)=>rect(290,29+i*30,101,26,i<m?'#dbeaff':'#a6ecdf',i<m?blue:teal,4)).join('')+
 label(453,(27+y)/2+6,'上方 '+m+' V',blue)+label(453,(207+y)/2+6,'下方 '+(6-m)+' V',teal)
})
fig([4,36],'隔着绝缘层，电荷在哪里？',['未充电|两片金属板中间有绝缘层。我们只画多出来的正负电荷，初始两板没有净电荷，电压为零。','充电中|左板失去电子，带正电。右板得到电子，带负电。电荷经外部导线移动，没有穿过中间的绝缘层。','接近稳定|接近充满时，电容两端电压接近电源电压。两板之间的电场仍然存在，充电电流已经很小。'],k=>{
 const m=k===2?6:k===1?3:0
 return rect(199,26,162,172,'#ecf3ff','#d5e1f4',0)+rect(179,24,20,176,'#ffd9af',gold)+rect(361,24,20,176,'#c3dbff',blue)+
 path('M46 112H179M381 112H514')+label(96,92,'接正极',gold)+label(462,92,'接负极',blue)+label(280,224,'绝缘层')+
 Array.from({length:m},(_,j)=>{const y=47+j*(k===2?26:65);return label(219,y+6,'+',gold,23)+label(341,y+6,'−',blue,23)+arrow(244,y,317,y,teal)}).join('')+
 (m?'':label(280,118,'没有净电荷',muted))+(k===1?arrow(143,136,67,136,blue)+arrow(493,136,417,136,blue)+label(94,165,'电子',blue)+label(461,165,'电子',blue):'')
})
fig([74,7],'增强型 NMOS 的沟道是怎样形成的？',['栅压为零|源极 S 接地，栅极 G 也是 0 V。源极与漏极之间还没有连续的电子通道。这里画的是沟道原理示意，未画出体端和实际功率器件的立体结构。','抬高栅压|栅极被绝缘层隔开。加上正栅压，电场把电子吸引到栅极下方。图中的蓝点是电子，栅压尚未充分打开沟道。','形成沟道|当栅源电压足够高，表面聚集的电子连出一条通路。漏极电位高于源极时，约定电流由 D 流向 S，电子运动方向相反。'],k=>{
 const strip=rect(74,107,412,108,'#fddcc4','#c78450',9)+rect(99,107,88,54,'#c2ddfc',blue,5)+rect(373,107,88,54,'#c2ddfc',blue,5)
 return strip+rect(184,88,192,18,'#fff','#9daec1',2)+rect(192,63,176,23,k?'#ffc778':'#c4cedd',navy,2)+path('M143 107V54M417 107V54M280 63V34')+label(133,40,'S · 源极')+label(425,40,'D · 漏极')+label(280,24,['G · 0 V','G · 电压上升','G · 电压足够高'][k],k?gold:navy)+
 label(143,141,'n 型',blue)+label(417,141,'n 型',blue)+label(280,100,'绝缘层',muted,13)+label(280,198,'p 型衬底',navy)+
 (k===2?rect(186,108,188,21,'#adf3e6',teal,1)+arrow(356,150,204,150,teal)+label(280,173,'电流方向',teal,16):'')+
 Array.from({length:[0,6,15][k]},(_,i)=>dot(197+i*(k===2?12:32),118,blue,4)).join('')+
 (k?Array.from({length:7},(_,i)=>label(207+i*24,81,'+',gold,18)).join(''):label(280,146,'两端隔开',gold))
})
fig(80,'栅压怎样改变漏极电流？',['接近截止|本图用增强型 NMOS 的简化模型。VGS 为 0 时，沿底部看，漏极电流近似为 0。横轴是漏源电压，纵轴是漏极电流。','刚进入放大|示例阈值为 1 V。栅源电压为 2 V 时，看蓝色曲线在右侧趋平的部分，电流约为 1 mA。','继续抬高|栅源电压升到 3 V 后，右侧电流约为 4 mA。固定漏源电压读两条曲线的高度，就能看到栅压怎样控制电流。'],k=>{
 let s=arrow(66,198,519,198,navy)+arrow(66,198,66,21,navy)+label(25,22,'mA')+label(470,24,'漏源电压 / V',navy,15)
 for(let j=0;j<6;j++)s+=label(66+j*74,221,j,muted,15)
 for(let j=1;j<5;j++)s+=path(`M66 ${198-j*36}H500`,'#ccdaed',1)+label(44,204-j*36,j,muted,15)
 for(let j=0;j<3;j++){
 let d=''
 for(let x=0;x<=5.4;x+=.04)d+=(d?'L':'M')+(66+x*74)+' '+(198-36*(x<j?2*j*x-x*x:j*j))
 const c=j===k?[gold,blue,teal][j]:grey
 s+=path(d,c,j===k?4:2)+label(390,188-36*j*j,'VGS = '+[0,2,3][j]+' V',c,17)
 }
 return s+dot(66+74*4,198-36*k*k,[gold,blue,teal][k],6)
})
fig([82,51,23],'同一个输入，两个不同的记忆时刻',['第一个上升沿|第一条竖线处，输入 D 还是 0。上升沿触发器只在这时采样，所以这一拍的 Q 为 0。','高电平期间|D 在时钟为高时变为 1。高电平透明的锁存器立即跟着变，触发器还保持上一次采到的 0。','下个上升沿|第二次上升时，D 已经稳定为 1。触发器的 Q 这时才更新。图中忽略器件传播延时。'],k=>{
 const x=[189,262,391][k]
 let s=rect(x-13,13,26,203,'#fff0c9','#ffdb91',4)+path('M189 14V217M391 14V217',grey,1.5,'stroke-dasharray="4 4"')
 ;['时钟','数据 D','锁存器 Q','触发器 Q'].forEach((t,i)=>{
 const y=49+51*i,c=[navy,blue,teal,gold][i]
 s+=label(115,y-5,t,c,18,'end')+path('M136 '+y+'H526','#dbe6f1',1)+path(`M136 ${y}`+(i===0?'H189v-26H308v26H391v-26H510v26H526':(i===3?'H391':'H244')+'v-26H526'),c,3)+dot(x,y-((i===0||i!==3&&k>0||k===2)?26:0),c,5)
 })
 return s+label(322,235,'时间向右 →',muted,16)
})
fig(22,'选择线像一只受控开关',['选择 A|控制位 sel 为 0，蓝色的 A 路被选中。沿蓝线走到输出，得到与 A 完全相同的四位数据。','选择 B|让 sel 变成 1，选中的路径改为绿色 B。A 虽然还有电平，但不会传到输出。'],k=>{
 const c=k?teal:blue
 return path('M226 32L352 67V175L226 210Z','#6982a2',2)+path('M289 229V193')+label(231,233,'sel = '+k,navy)+
 [0,1].map(j=>rect(34,55+j*86,122,44,j===k?'#e7f5ff':'white',j===k?c:grey)+label(95,84+j*86,j?'B  0011':'A  1010',j===k?c:muted,20)+path('M156 '+(77+j*86)+'H244',j===k?c:grey,4)+dot(244,77+j*86,j===k?c:grey)).join('')+
 path('M244 '+(k?163:77)+'L329 120H414',c,4)+dot(329,120,c)+rect(414,98,120,44,'#fff',c)+label(474,126,k?'y  0011':'y  1010',c,20)+label(473,79,'输出',navy)
})
fig(88,'每个有效沿只前进一格',['第一拍|先看右边的 Q0。输入的第一位是 1，其他三级还保持初始 0。','第二拍|新来的 0 进入 Q0，原来的 1 左移到 Q1。每级拿到的是右邻居上一拍保存的值。','第三拍|第三位 1 又写入 Q0。最早的 1 已走到 Q2，从 Q3 读到 Q0，结果是 0101。'],k=>{
 const v=['0001','0010','0101'][k]
 let s=label(277,30,'串行输入从右端进入',navy)+label(510,118,[1,0,1][k],blue,24)
 for(let i=0;i<4;i++){
 let x=30+117*i
 s+=rect(x,75,77,72,v[i]==='1'?'#daf5ea':'white',v[i]==='1'?teal:grey,10)+label(x+38,61,'Q'+(3-i))+label(x+38,122,v[i],v[i]==='1'?teal:muted,30)+arrow(x+109,111,x+82,111,blue)
 }
 return s+label(263,200,'并行读数   '+v,blue,23)
})
fig([91,92],'沿着走线看回波从哪来',['刚发出|1 V 理想阶跃经 50 Ω 源电阻送进 50 Ω 走线。前进波先分到 0.5 V。此时远端还没有收到信号。','到达开路端|0.6 ns 后波到达末端。开路要求总电流为零，产生同方向的 0.5 V 电压反射，末端叠加到 1 V。','回到发送端|又过了 0.6 ns，反射波回到与走线匹配的源端并被吸收。源端电压从 0.5 V 变成 1 V，不再反复跳变。'],k=>{
 const x=[254,463,110][k]
 return rect(82,58,386,103,'#e4effe','#b4caea')+label(278,34,'100 mm · 单程 0.6 ns',navy)+
 label(45,98,'源端')+label(512,98,'开路')+path('M82 142H468',grey,2)+
 path(k===0?'M82 107H254V142H468':k===1?'M82 107H460V72H468':'M82 72H468',k===2?teal:blue,4)+
 dot(k===2?82:x,k===0?107:72,gold,6)+label(41,147,k===2?'1 V':'0.5 V',blue)+label(516,147,k===0?'0 V':'1 V',teal)+
 (k===0?arrow(102,184,254,184):k===1?arrow(102,184,462,184):arrow(462,184,87,184,teal))+label(280,222,['0.3 ns · 前进','0.6 ns · 到达','1.2 ns · 返回'][k],navy,20)
})

fig(2,'同一只 1 kΩ 电阻，电压加倍会怎样？',['接上 6 V|电流是 6 mA，电阻消耗的功率为 6 V × 6 mA = 36 mW。把蓝色面积看成电压乘电流。','升到 12 V|电压翻倍，电流也翻倍。长和宽都变成原来的两倍，功率就是原来的四倍，即 144 mW。'],k=>{
 const c=k?gold:blue,w=k?174:87
 return path('M46 103V42H206V196H46V115')+battery(46,109,k?'12 V':'6 V')+vr(206,121,c)+label(154,126,'1 kΩ')+arrow(79,42,171,42,c)+label(125,28,k?'12 mA':'6 mA',c)+
 arrow(291,197,513,197,navy)+arrow(291,197,291,12,navy)+rect(294,194-w,w,w,k?'#ffebcb':'#d6e9ff',c,1)+
 (k?path('M381 20V194M294 107H468',c,2,'stroke-dasharray="4 4"'):'')+
 label(276,201-w,k?'12':'6',c,16)+label(261,45,'V',navy)+label(295+w,220,k?'12':'6',c)+label(510,221,'mA')+label(337,156,'36 mW',blue,16)+
 (k?label(424,70,'× 4',gold,24):'')
})
fig(70,'把两股作用投到同一个参考方向',['只看甲|先规定向右为正。甲单独让电流向右流 4 mA，记作正数。这里用箭头长度表示电流大小。','只看乙|乙单独让同一条支路的电流向左流 1 mA。它和选定的正方向相反，因此必须带负号。','按方向相加|从甲箭头的终点向左退 1 mA，最后停在 +3 mA。总电流仍向右，不能把两个大小直接相加。'],k=>{
 let a=arrow(58,190,505,190,navy)+label(281,26,'向右为正 · 电流 / mA')
 for(let v=-1;v<=4;v++){
 let x=143+v*77
 a+=label(x,219,v,muted)+path('M'+x+' 43V199',v?grey:navy,1,'stroke-dasharray="4 4"')
 }
 if(k!==1)a+=arrow(143,62,451,62,blue)+label(300,54,'甲  +4',blue)
 if(k!==0){let x=k===1?143:451;a+=arrow(x,112,x-77,112,gold)+label(x-39,100,'乙  −1',gold)}
 if(k===2)a+=arrow(143,159,374,159,teal)+label(257,149,'合计  +3',teal)
 return a
})
fig(73,'负载越大，收到的功率越大吗？',['负载 1 kΩ|电源 6 V，内阻 2 kΩ。串联总电阻 3 kΩ，电流 2 mA。负载只分得 2 V，功率为 4 mW。','负载 2 kΩ|负载与内阻相等，各分一半电压。把 3 V 和 1.5 mA 相乘，得到 4.5 mW。','负载 4 kΩ|负载电压升到 4 V，但电流降到 1 mA。相乘又回到 4 mW。这里比较的是负载端功率。'],k=>{
 const c=[blue,teal,gold][k]
 let s=path('M49 106V41H226V198H49V118')+battery(49,112)+hr(139,41)+label(139,22,'内阻 2 kΩ')+vr(226,121,c)+label(162,125,[1,2,4][k]+' kΩ',c,21)+label(136,171,['2 V','3 V','4 V'][k],c)+label(401,26,'负载功率 / mW')+path('M289 190H535',navy,2)
 return s+[4,4.5,4].map((p,j)=>rect(305+j*80,190-28*p,48,28*p,j===k?c:'#dee7f3',j===k?c:'#c0cde0',4)+label(329+j*80,180-28*p,p,j===k?c:muted)+label(329+j*80,216,[1,2,4][j]+' kΩ',j===k?c:muted,17)).join('')
})
fig(60,'电源跌落只出现一次，在哪里触发？',['正常电压|横轴向右是时间。大部分时间供电都在 3.3 V。如果只看缓慢更新的读数，波形中间的短暂跌落很容易被漏掉。','触发门限|把下降沿门限设为 3.0 V。波形从上往下穿过虚线的时刻才触发，后面向上穿过不会产生第二次下降沿触发。','量持续时间|从下降穿过门限到重新升回门限，共跨过五个小格。每格 1 μs，这次低于门限的时间为 5 μs。'],k=>{
 let a=rect(89,20,433,171,'#f3f8ff','#bed1ec')
 for(let j=1;j<12;j++)a+=path('M'+(89+j*36)+' 20v171','#d1dfef',1)
 if(k===2)a+=rect(215,87,180,88,'#ffebd2','#ffce91')
 a+=path('M89 50H197L233 124H377L413 50H522',blue,4)+label(50,56,'3.3 V',blue)+label(50,131,'2.7 V',muted)+label(305,224,'时间 →   每格 1 μs')
 if(k)a+=path('M89 87H522',gold,2,'stroke-dasharray="7 5"')+label(50,93,'3.0 V',gold)+dot(215,87,gold,6)+path('M215 20V190',gold,2)
 if(k===2)a+=dot(395,87,gold,6)+path('M395 87V190',gold,2)+arrow(264,153,215,153,gold)+arrow(346,153,395,153,gold)+label(305,160,'5 μs',gold)
 return a
})
fig(28,'从一拍到下一拍，数据还有多久能到？',['发出数据|从左侧上升沿开始计时。下一次采样沿在 10 ns，接收触发器需要提前 1 ns 准备好数据。','留出建立时间|橙色区域要留给接收器。10 ns 减去 1 ns，数据必须在第 9 ns 前到达。这里忽略时钟偏斜和不确定度。','读出裕量|实际数据在第 8 ns 到达，离最晚允许时刻还有 1 ns。这 1 ns 才是建立裕量。'],k=>{
 let a=path('M43 67H81V33H281V67H481V33H530',blue)+label(278,21,'一个时钟周期 · 10 ns',blue)+path('M81 68V200M481 66V200',grey,2,'stroke-dasharray="4 4"')
 if(k)a+=rect(441,78,40,116,'#fff0d6',gold,3)+label(357,103,'预留 1 ns',gold)+arrow(406,97,454,97,gold)
 a+=path('M56 161H394L408 131H524M56 131H394L408 161H524',navy,3)+label(210,119,'数据传播',navy)
 if(k===2)a+=rect(401,174,40,20,'#c3f1e8',teal,3)+label(278,191,'裕量 1 ns',teal)+arrow(337,185,397,185,teal)
 return a+label(81,223,'0 ns')+label(401,223,'8',teal)+label(441,223,'9',gold)+label(500,223,'10 ns')
})

const reference={
  "38": [
    {
      "step": 1,
      "title": "二极管的伏安曲线",
      "file": "diode",
      "items": [
        [
          "读坐标",
          "横轴是管子两端的电压，纵轴是流过的电流。留意纵轴上半用毫安、下半用微安，不能只用线条长度来比大小。",
          51,
          64
        ],
        [
          "正向导通",
          "从 A 往 B 看，曲线越来越陡。电压增加一点，电流就可能增加很多。图中的电压只代表这张示例曲线。",
          77,
          44
        ],
        [
          "反向阻断",
          "从原点向左看，反向电流起初很小。到左端 C 附近后，管子进入反向击穿区。续流设计应核对反向耐压。",
          14,
          71
        ]
      ],
      "w": 513,
      "h": 396
    }
  ],
  "20": [
    {
      "step": 3,
      "title": "干扰出现在哪个频段？",
      "file": "bead",
      "items": [
        [
          "找到频率",
          "横轴表示噪声频率，刻度按倍数排列。先通过测量确定要处理哪一段频率，再往上找相应曲线。",
          44,
          94
        ],
        [
          "辨认曲线",
          "Z 是阻抗大小，R 表示把能量转为热的电阻分量，X 表示电抗分量。两只标称阻抗相近的磁珠，频率特性也可能不同。",
          66,
          54
        ],
        [
          "看峰值两侧",
          "越过峰值后，阻抗反而减小。磁珠不能对所有频率都提供同样的抑制效果，选型还要对照直流电流和实际偏置条件。",
          86,
          62
        ]
      ],
      "w": 502,
      "h": 403
    }
  ],
  "37": [
    {
      "step": 4,
      "title": "真实电感为什么有一个阻抗峰？",
      "file": "coil",
      "items": [
        [
          "低频段",
          "横轴频率从左往右增大，纵轴越高表示越阻碍交流电流。左边曲线向上，表现出电感特性。",
          35,
          61
        ],
        [
          "自谐振",
          "SRF 是自谐振频率。线圈匝间存在微小电容，它与电感一起作用，在这附近形成阻抗峰。",
          64,
          21
        ],
        [
          "高频段",
          "越过峰值，真实阻抗向下走，与理想电感一路上升的直线分开。此时寄生电容的作用已经很明显。",
          85,
          54
        ]
      ],
      "w": 379,
      "h": 272
    }
  ],
  "55": [
    {
      "step": 3,
      "title": "不同容量的去耦电容怎样选？",
      "file": "capacitor",
      "items": [
        [
          "左侧下降段",
          "横轴是频率，纵轴是阻抗大小。先沿其中一条曲线从左向右看，阻抗越低，电容越容易为对应频率的变化提供通路。",
          23,
          36
        ],
        [
          "两个谷底",
          "两只样例电容各有一个阻抗最低的频率。要比较同一频率下两条线的高度，不能只比较外壳上标注的容量。",
          51,
          72
        ],
        [
          "高频段",
          "越过各自谷底后，阻抗重新升高，连接和器件自身的电感开始占主导。所以缩短去程与回程都很重要。",
          81,
          38
        ]
      ],
      "w": 555,
      "h": 358
    }
  ],
  "34": [
    {
      "step": 4,
      "title": "拓展读图 · 电阻的高频表现",
      "file": "resistor",
      "items": [
        [
          "平直段",
          "图里的 Z 表示阻抗大小，f 表示频率。平直段表示阻碍作用基本不变。入门课的直流计算只需要先看懂这段。",
          19,
          36
        ],
        [
          "向下倾斜",
          "这是一个包含寄生电容和电感的示意模型。图中中间一段受电容影响更明显，频率上升时阻抗下降。",
          47,
          46
        ],
        [
          "转折点",
          "转折后曲线开始上升，电感影响增强。实际转折位置依赖器件结构，不能单凭色环推断。",
          64,
          54
        ]
      ],
      "w": 361,
      "h": 307
    }
  ],
  "42": [
    {
      "step": 3,
      "title": "从三极管曲线看放大和饱和",
      "file": "bjt",
      "items": [
        [
          "先认两轴",
          "横轴是集电极与发射极之间的电压，纵轴是集电极电流。每条红线固定一个基极电流，曲线只用来示意趋势。",
          13,
          83
        ],
        [
          "放大区",
          "固定横轴位置，沿竖直方向由下往上看。基极电流从 40 μA 增至 80 μA，集电极电流也跟着增大。",
          56,
          55
        ],
        [
          "饱和区",
          "沿一条曲线往左，进入靠近纵轴的弯折处。管子两端电压已经很低，此时再按固定放大倍数估算电流就不可靠了。",
          14,
          43
        ]
      ],
      "w": 448,
      "h": 338
    }
  ],
  "8": [
    {
      "step": 3,
      "title": "对照读图 · 反相运放",
      "file": "inverting",
      "items": [
        [
          "找输入",
          "本课主图讲同相接法。这里换成反相接法。沿 Vin 经过 R1 向右，信号进入标有减号的输入端。",
          20,
          66
        ],
        [
          "找反馈",
          "从输出 Vout 沿下方回路走，经过 R99 回到减号端。这个电阻把输出的变化送回输入端，形成负反馈。",
          57,
          90
        ],
        [
          "判断方向",
          "正号端经电阻接地。在稳定线性工作时，若输入上升，输出会下降以抵消变化。理想增益是 −R99 / R1。",
          83,
          60
        ]
      ],
      "w": 379,
      "h": 247
    }
  ],
  "87": [
    {
      "step": 1,
      "title": "两种推挽输出结构",
      "file": "pushpull",
      "items": [
        [
          "先看右图",
          "右边是本课的 CMOS 反相器。两只管子的栅极接同一输入，输出取自上下两管的连接点。",
          78,
          49
        ],
        [
          "上管拉高",
          "输入低时，上方 PMOS 导通，输出端的电容从 VCC 获得电荷，电压上升。",
          81,
          26
        ],
        [
          "下管拉低",
          "输入高时，下方 NMOS 导通，电荷流向地，输出电压下降。左侧是双极型推挽示意，不能照搬右图的反相关系。",
          80,
          74
        ]
      ],
      "w": 501,
      "h": 305
    }
  ],
  "16": [
    {
      "step": 1,
      "title": "读一张 STM32 最小系统图",
      "file": "mcu",
      "items": [
        [
          "找时钟",
          "先看左上角的 X1 和两只小电容，它们连接 OSC_IN 与 OSC_OUT。这个例子使用外接晶体，具体系统也可能使用内部时钟。",
          18,
          20
        ],
        [
          "找复位",
          "沿图中 RESET 找到按键和上拉电阻，再追到芯片的 NRST 引脚。按键和复位电路共同决定这个点的电平。",
          19,
          40
        ],
        [
          "找启动脚",
          "右上角 BOOT0 接到跳线配置，左下还有 BOOT1。这里只练习识别功能区，实际接线要按具体型号的官方手册核对供电和所有引脚。",
          75,
          27
        ]
      ],
      "w": 821,
      "h": 594
    }
  ],
  "84": [
    {
      "step": 2,
      "title": "把反相输出接回 D，为什么频率减半？",
      "file": "divider",
      "items": [
        [
          "时钟输入",
          "左下 CP 是时钟入口，小三角表示在边沿采样。先假设右上角 Q 的旧值为 0。",
          23,
          66
        ],
        [
          "反馈回路",
          "右下带横线的输出是 Q 的反相，此时为 1。沿外圈导线绕回左边 D，所以下一个有效沿会写入 1。",
          48,
          83
        ],
        [
          "数两个边沿",
          "Q 变成 1 后，反相输出随即变回 0。再来一个有效沿，Q 才回到 0。输入经过两个周期，输出完成一个周期。",
          55,
          35
        ]
      ],
      "w": 475,
      "h": 203
    }
  ],
  "10": [
    {
      "step": 2,
      "title": "Buck 降压的两条电流路径",
      "file": "buck",
      "items": [
        [
          "接通开关",
          "从左侧电源正端出发，经开关 M 到达 SW 节点，再经过电感 L 流向右侧负载。这个阶段电感电流上升。",
          29,
          19
        ],
        [
          "断开开关",
          "开关断开时，电感电流仍往右流。沿底部导线向左，经二极管 D 向上回到 SW，找到不经过输入电源的续流回路。",
          42,
          52
        ],
        [
          "观察输出",
          "电容与负载并联。电感电流超过负载需要时给电容充电，不够时电容补上差额。两者共同减小输出起伏。",
          69,
          51
        ]
      ],
      "w": 535,
      "h": 241
    },
    {
      "step": 4,
      "title": "再比较一次 · Boost 升压",
      "file": "boost",
      "items": [
        [
          "电感位置",
          "这张图是升压结构。与上方降压图比较，电感直接串在输入线上，开关 M₁ 改为从电感右端接向地。",
          25,
          23
        ],
        [
          "接通储能",
          "开关闭合，电源经电感和开关形成回路。电感电流上升，二极管阻止输出电容通过开关向地放电。",
          34,
          63
        ],
        [
          "断开送能",
          "开关断开，电感维持电流并抬高开关节点电压。电流经过二极管流向输出，因此输出电压可以高于输入电压。",
          43,
          24
        ]
      ],
      "w": 510,
      "h": 258
    }
  ],
  "9": [
    {
      "step": 1,
      "title": "沿 LDO 内部的线看一次调节",
      "file": "ldo",
      "items": [
        [
          "主电流",
          "从 Vin 沿上方走到调整管，再往下到 Vout。调整管像一个受控制的可变通路，承受输入与输出间的压差。",
          68,
          24
        ],
        [
          "输出取样",
          "输出经 R₁、R₂ 分压。中点的电压代表输出高低，被送回左侧三角形的输入端。",
          69,
          70
        ],
        [
          "纠正偏差",
          "EA 是误差放大器，它比较取样值与基准 Vref，改变调整管的导通程度，使输出回到目标附近。",
          43,
          31
        ]
      ],
      "w": 511,
      "h": 311
    }
  ],
  "14": [
    {
      "step": 2,
      "title": "I²C 的起始、数据与停止",
      "file": "i2c",
      "items": [
        [
          "起始",
          "上面一条 SCL 是时钟，下面一条 SDA 是数据。先看左侧红线之间，时钟保持高，数据从高变低，这就是起始条件。",
          22,
          57
        ],
        [
          "读数据",
          "中间低电平期间可以换数据。进入正常数据位的时钟高电平段时，数据必须稳定。图中两条备选线表示这一位可能为 0 或 1。",
          48,
          59
        ],
        [
          "停止",
          "看右侧红线之间，时钟仍为高，数据由低变高。这次方向和起始相反，表示停止。",
          86,
          56
        ]
      ],
      "w": 611,
      "h": 182
    }
  ],
  "13": [
    {
      "step": 2,
      "title": "沿时间从左向右读一帧",
      "file": "uart",
      "items": [
        [
          "起始位",
          "线路空闲时为高。起始位把它拉低一个位时间，让接收器找到计时起点。",
          18,
          63
        ],
        [
          "八个数据位",
          "D0 最先传，D7 最后传。这里画的是每格的位置，灰色区域不代表实际高低。还原字节时把 D0 放在二进制数最右边。",
          47,
          71
        ],
        [
          "停止位",
          "最后用一个高电平位结束。1 位起始、8 位数据和 1 位停止，共 10 个位时间，数据只占其中 8 个。",
          81,
          68
        ]
      ],
      "w": 641,
      "h": 177
    }
  ]
}
const portfolio=n=>[plates[n],...(reference[n]||[])].filter(Boolean)
function card(p,i,ic,esc){
 return `<figure class="visualWalk${p.file?' vwSource':''}" data-figure="${i}" aria-label="${esc(p.title)}">
 <div class="vwBar"><div class="mini">${ic(p.file?'book':'signal',17)}${p.file?'原图导读':'分步图解'}</div>
 <button class="vwZoom link" type="button">${ic('search',15)} 放大</button></div>
 <figcaption>${esc(p.title)}</figcaption>
 <div class="vwSteps">${p.items.map(([title],j)=>`<button type="button" aria-pressed="${j===0}" data-vw="${j}"><span>${j+1}</span>${esc(title)}</button>`).join('')}</div>
 <div class="vwCanvas">${p.file?`<div class="vwPhoto" style="max-width:${p.w}px"><img src="art/lessons/${p.file}.png" alt="${esc(p.title)}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"><i aria-hidden="true"></i></div>`:''}</div>
 <div class="vwDetail" aria-live="polite"></div>
 ${p.file?'<div class="vwCredit">配图来自《硬件工程师核心知识总结（知识点融合版）》</div>':''}
 </figure>`
}
function mount(n,{ic,esc,pop,dialog}){
 const list=portfolio(n)
 document.querySelectorAll('[data-figure]').forEach(root=>{
 const f=list[+root.dataset.figure],canvas=root.querySelector('.vwCanvas')
 const controls=[...root.querySelectorAll('[data-vw]')]
 let active=0
 function set(i){
  active=i
  controls.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
  const [title,note,x,y]=f.items[i]
  if(f.file){
    const pin=canvas.querySelector('i')
    pin.style.left=x+'%'
    pin.style.top=y+'%'
  }else{
    canvas.innerHTML=`<svg viewBox="0 0 560 244" role="img" aria-label="${esc(f.title+' · '+title)}"><title>${esc(note)}</title>${f.draw(i)}</svg>`
  }
  root.querySelector('.vwDetail').innerHTML=`<b>${esc(title)}</b>${esc(note)}`
 }
 controls.forEach((b,j)=>b.onclick=()=>set(j))
 set(0)
 const zoom=()=>{
   pop(esc(f.title),`<div class="vwBig"><div class="vwScroll">${canvas.innerHTML.replace('loading="lazy"','loading="eager"')}</div><div class="vwDetail">${root.querySelector('.vwDetail').innerHTML}</div></div>`)
   dialog.classList.add('wideDialog')
   const scroller=dialog.querySelector('.vwScroll')
   const center=f.file?f.items[active][2]/100:.5
   scroller.scrollLeft=scroller.scrollWidth*center-scroller.clientWidth/2
 }
 root.querySelector('.vwZoom').onclick=zoom
 canvas.onclick=zoom
 })
}
return {mount,has:n=>!!plates[n],primary:(n,ic,esc)=>plates[n]?card(plates[n],0,ic,esc):'',
 source:(n,step,ic,esc)=>portfolio(n).map((p,i)=>p.step===step?card(p,i,ic,esc):'').join(''),
 count:n=>(reference[n]||[]).length,portfolio}
})()
