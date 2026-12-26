// 实验 6–15。计算使用未舍入值，显示时再换算单位。
window.labSet2 = [
  {
    title: "把整流纹波压下来",
    task: "输入为 100 Hz、峰值 6 V 的正弦波，负载恒流 10 mA。让输出每秒补电 200 次，峰峰纹波不超过 0.25 V。",
    hint: "先用桥式整流把两个半周都用上，再增大滤波电容。观察曲线上相邻两个波峰之间的电压下降量。",
    controls: [["整流方式",["半波","全波桥式"],0],["滤波电容 (μF)",["47","100","150","220","330"],1]],
    run: ([bridge,k],{plot})=>{
      const c=[47,100,150,220,330][k],drop=bridge?1.4:0.7, peak=6-drop;
      // 从一个波峰开始，时间步长 0.05 ms。二极管固定压降，导通时忽略电源内阻。
      let u=peak;
      const trace=Array.from({length:401},(_,i)=>{
        const a=6*Math.cos(i*Math.PI/100);
        u=Math.max((bridge?Math.abs(a):a)-drop,u-10*0.05/c,0);
        return u;
      });
      const ripple=peak-Math.min(...trace),ok=!!bridge&&ripple<=0.25;
      return {
        metrics:[["补电频率",bridge?"200 Hz":"100 Hz"],["输出峰值",peak.toFixed(1)+" V"],["峰峰纹波",ripple.toFixed(3)+" V"]],
        figure:plot(trace,{x:"时间 / ms",y:"电压 / V",x1:20,min:Math.floor(Math.min(...trace)*10-1)/10,max:peak+0.1}),
        ok, note:!bridge?"半波电路只利用正半周。换成桥式，比较波峰间距和峰值。":ok?"两次补电只隔 5 ms。电容越大，同样的负载在这段时间内造成的电压下降越少。":"补电频率已经合适，试着增加电容，让波谷抬高。",
        formula:"小纹波估算 ΔU ≈ I ÷ (补电频率 × C)。曲线按每只二极管压降 0.7 V 分步计算。"
      };
    }
  },
  {
    title: "给开关管留出余量",
    task: "某 N 沟道开关管要持续通过 2 A。根据给出的示例器件参数，选出使导通损耗不超过 0.25 W 的栅源驱动电压。",
    hint: "先把负载拉到 2 A。此时 RDS(on) 应不大于 0.25 ÷ 2² = 62.5 mΩ。比较三档电压下的电阻。",
    controls: [["栅源电压",["1.8 V","2.5 V","3.3 V"],0],["持续电流","A",0.5,3,0.1,1]],
    run: ([k,i],{plot})=>{
      const r=[160,80,50][k],p=i*i*r,ok=Math.abs(i-2)<1e-6&&p<=250;
      return {
        metrics:[["导通电阻",r+" mΩ"],["漏源压降",Math.round(i*r)+" mV"],["导通损耗",p.toFixed(1)+" mW"]],
        figure:plot(Array.from({length:61},(_,n)=>r*(n/20)**2),{x:"电流 / A",y:"损耗 / mW",x1:3,max:1500,mark:i/3}),
        ok,note:Math.abs(i-2)>1e-6?"先把电流设为要求的 2 A，留意电流加倍后损耗的变化。":ok?"这档驱动使示例管子的导通电阻降至 50 mΩ，满足要求。真实器件还要查温度条件和栅源耐压。":"在 2 A 下损耗超限。切换到更高一档栅源电压，比较导通电阻。",
        formula:"P = I² × RDS(on)　示例参数仅描述这三个已知工作点。"
      };
    }
  },
  {
    title: "让放大器刚好不削顶",
    task: "把 0.2～0.6 V 的传感器正弦信号同相放大，让输出峰值达到 3.0 V，且波形不削顶。输出上限为 3.1 V。",
    hint: "先求需要的增益 3.0 ÷ 0.6，再算 Rf 与 Rg 的比值。观察过高增益如何让波峰变平。",
    controls: [["反馈 Rf","kΩ",10,90,5,60],["接地 Rg","kΩ",5,20,5,10]],
    run: ([rf,rg],{plot})=>{
      const gain=1+rf/rg, peak=0.6*gain,clip=peak>3.1,ok=Math.abs(peak-3)<1e-6;
      return {
        metrics:[["设定增益",gain.toFixed(2)+" 倍"],["输出峰值",Math.min(3.1,peak).toFixed(2)+" V"],["输出状态",clip?"削顶":"线性"]],
        figure:plot(Array.from({length:161},(_,i)=>Math.min(3.1,gain*(0.4+0.2*Math.sin(i*Math.PI/40)))),{x:"时间 / ms",y:"输出 / V",x1:2,max:3.3}),
        ok,note:clip?"理想输出会达到 "+peak.toFixed(2)+" V，超过上限。降低 Rf 或增大 Rg，直到波峰恢复圆弧。":ok?"峰值为 3 V，距离输出上限还有 0.1 V。两只电阻按相同比例放大，理想增益不变。":peak<3?"输出仍有空间。增大 Rf 与 Rg 的比值，看看峰值如何变化。":"没有削顶，但峰值偏高。略微减小增益。",
        formula:"U出 = min(3.1 V, U入 × (1 + Rf ÷ Rg))"
      };
    }
  },
  {
    title: "为 LDO 设计散热",
    task: "把 5.25 V 稳压到 3.3 V，环境 45 ℃。让稳态输出电流至少达到 500 mA，估算结温不超过 110 ℃。",
    hint: "先固定电流 500 mA。温升最多 65 ℃，用它除以损耗就能确定热阻上限。热阻越小，散热越好。",
    controls: [["负载电流","mA",100,700,25,500],["结到环境热阻","℃/W",35,110,5,90]],
    run: ([i,r],{plot})=>{
      const p=1.95*i/1000,t=45+p*r,ok=i>=500&&t<=110;
      return {
        metrics:[["芯片损耗",p.toFixed(3)+" W"],["温升",(t-45).toFixed(1)+" ℃"],["估计结温",t.toFixed(1)+" ℃"]],
        figure:plot(Array.from({length:71},(_,n)=>45+0.0195*n*r),{x:"负载 / mA",y:"结温 / ℃",x1:700,min:40,max:200,mark:i/700}),
        ok,note:i<500?"负载还没达到要求。先把电流设为 500 mA，再比较散热条件。":ok?"满足热预算。保持热阻不变，试着增大电流，看看还剩多少余量。":"当前需要热阻不高于 "+(65/p).toFixed(1)+" ℃/W。减小热阻，或在满足负载要求的前提下降低电流。",
        formula:"Tj ≈ 45 ℃ + (5.25 V − 3.3 V) × I × θJA，忽略地端电流和热保护。"
      };
    }
  },
  {
    title: "观察 Buck 电感电流",
    task: "12 V 降至 5 V，负载 1 A。把电感峰峰纹波降到 0.40 A 以内，同时让开关频率不超过 500 kHz。",
    hint: "理想占空比约为 41.7%。试着先固定 500 kHz，再增加电感。纹波变小后，检查峰值是否也下降了。",
    controls: [["电感 (μH)",["6.8","10","15","22"],1],["开关频率","kHz",300,800,50,400]],
    run: ([k,f],{plot})=>{
      const l=[6.8,10,15,22][k],d=5/12,ripple=7*d*1000/(l*f),low=1-ripple/2,high=1+ripple/2;
      const trace=Array.from({length:289},(_,i)=>{
        const x=(i%96)/96;
        return low+ripple*(x<d?x/d:(1-x)/(1-d));
      });
      const ok=f<=500&&ripple<=0.4;
      return {
        metrics:[["峰峰纹波",ripple.toFixed(3)+" A"],["电流峰值",high.toFixed(3)+" A"],["电流谷值",low.toFixed(3)+" A"]],
        figure:plot(trace,{x:"时间 / μs",y:"电感电流 / A",x1:+(3000/f).toFixed(2),max:1.8,min:0.2}),
        ok,note:f>500?"提高频率可以减小纹波，但已超出频率预算。降低频率，试试更大的电感。":ok?"峰值已不超过 1.2 A，谷值在零以上。实际选型还要给饱和电流和温升留出余量。":"三角波上下相差超过 0.40 A。增加电感，或在预算内提高开关频率。",
        formula:"连续导通模型　ΔIL = (12 − 5) × (5 ÷ 12) ÷ (L × f)"
      };
    }
  },
  {
    title: "搭一个门磁报警器",
    task: "A = 1 表示报警已开启，B = 1 表示门已关好。选择逻辑门和需要取反的输入，让输出 Y 只在开启报警且门打开时为 1。",
    hint: "四列依次是 00、01、10、11。门打开对应 B = 0，先把“门打开”变成一个高电平条件，再要求两个条件同时成立。",
    controls: [["逻辑门",["AND","OR","XOR"],1],["先取反",["都不","输入 A","输入 B"],0]],
    run: ([g,inv],{wave})=>{
      const A=[0,0,1,1],B=[0,1,0,1],target=[0,0,1,0];
      const Y=A.map((a,i)=>{
        const x=a^Number(inv===1),y=B[i]^Number(inv===2);
        return [x&y,x|y,x^y][g];
      });
      const miss=Y.findIndex((y,i)=>y!==target[i]),ok=miss<0;
      return {
        metrics:[["真值表输出",Y.join("")],["符合要求",Y.filter((y,i)=>y===target[i]).length+" / 4"]],
        figure:wave([["A",A],["B",B],["Y",Y],["GOAL",target]],ok?{}:{mark:miss}),
        ok,note:ok?"四种组合全部匹配。只有 A 为 1 且 B 为 0，Y 才为 1。":"先看 A = "+A[miss]+"、B = "+B[miss]+"。此时 Y 应为 "+target[miss]+"。"+(inv!==2?"试着把“门已关好”取反，得到“门打开”。":"开关和门的条件需要同时满足。"),
        formula:"Y = "+(inv===1?"(NOT A)":"A")+" "+["AND","OR","XOR"][g]+" "+(inv===2?"(NOT B)":"B")
      };
    }
  },
  {
    title: "让按键松开后读得稳",
    task: "按键接地，输入漏电流按 5 μA 流向地。让松开时的输入至少为 3.10 V，按下时电阻电流不超过 100 μA。",
    hint: "先让电阻接向 3.3 V。阻值过小，按下时电流大。阻值过大，松开时漏电流造成的压降大。",
    controls: [["电阻连接",["下拉到地","上拉到 3.3 V"],0],["电阻","kΩ",10,100,1,10]],
    run: ([up,r],{svg})=>{
      const u=up?3.3-0.005*r:0,i=up?3300/r:0,ok=!!up&&u>=3.1-1e-8&&i<=100;
      const figure=svg(`<g fill="none" stroke="#2462ed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M56 102H132m84 0H450M316 102V122M316 151V177m-18 0h36m-30 7h24m-18 7h12"/>
        <path d="M132 102l7-9 14 18 14-18 14 18 14-18 14 18 7-9" stroke="#132642"/>
        <path d="M316 151l-21-26" stroke="#ec820e"/>
        <circle cx="316" cy="102" r="4" fill="#2462ed"/><circle cx="316" cy="122" r="3"/><circle cx="316" cy="151" r="3"/><circle cx="56" cy="102" r="4"/>
        <rect x="406" y="80" width="90" height="44" rx="8" fill="white"/>
        </g><g fill="#132642" text-anchor="middle" font-size="18">
        <text x="56" y="77">${up?"3.3 V":"GND"}</text><text x="174" y="71">${r} kΩ</text>
        <text x="316" y="71" font-weight="bold" fill="#2462ed">${u.toFixed(3)} V</text>
        <text x="451" y="109">GPIO</text><text x="231" y="157">按键松开</text></g>`);
      return {
        metrics:[["松开电压",u.toFixed(3)+" V"],["按下电流",i.toFixed(1)+" μA"]],figure,ok,
        note:!up?"按键和下拉电阻都接地，松开后仍为低电平。试试把电阻接到电源。":i>100?"松开时的电压够高，但按下时耗电太大。增大上拉电阻。":!ok?"漏电流在大电阻上产生了过多压降。减小阻值，同时留意按下电流。":"两项都满足。这个例子中的可选范围是 33～40 kΩ，实际还应考虑阻值偏差。",
        formula:"上拉时，U松开 = 3.3 V − 5 μA × R，I按下 ≈ 3.3 V ÷ R。"
      };
    }
  },
  {
    title: "拼出一帧 UART",
    task: "用 8N1、低位先发，发送大写字母 A（十六进制 0x41）。接收端测得每一位约 104 μs，请匹配发送速度和数据。",
    hint: "1 秒等于 100 万微秒。用 100 万除以 104 估算波特率。数据 0x41 等于 4 × 16 + 1。",
    controls: [["波特率",["4800","9600","19200","38400"],2],["发送字节（十进制）","",0,255,1,85]],
    run: ([k,n],{wave})=>{
      const baud=[4800,9600,19200,38400][k],bits=Array.from({length:8},(_,i)=>(n>>i)&1),ok=k===1&&n===65;
      const expand=bits=>bits.flatMap(v=>Array(8>>k).fill(v));
      const tx=expand([1,0,...bits,1,1]),goal=[1,0,1,0,0,0,0,0,1,0,1,1].flatMap(v=>Array(4).fill(v));
      // 将两条波形的起始下降沿对齐，在同一个时间尺度上比较。
      const shifted=Array(8-(8>>k)).fill(1).concat(tx),ref=[1,1,1,1,...goal],len=Math.max(shifted.length,ref.length);
      const pad=a=>a.concat(Array(len-a.length).fill(1));
      return {
        metrics:[["每位时间",(1e6/baud).toFixed(2)+" μs"],["帧时长",(1e7/baud).toFixed(1)+" μs"],["字节","0x"+n.toString(16).padStart(2,"0").toUpperCase()]],
        figure:wave([["TX",pad(shifted)],["GOAL",pad(ref)]]),
        ok,note:k!==1?"TX 是实际波形，GOAL 是目标。"+(k===0?"位宽太长，提高波特率。":"位宽太短，降低波特率。"):n!==65?"速度已匹配。当前八个数据位按发送顺序为 "+bits.join("")+"。目标数据仅第 1 位和第 7 位为高。":"两条波形重合。把起始、停止各一位算进去，一帧约 1.042 ms。",
        formula:"8N1 帧时长 = 10 ÷ 波特率。图中帧前和帧后为高电平空闲。"
      };
    }
  },
  {
    title: "给 I²C 选择上拉电阻",
    task: "模拟接入更多传感器，把总线电容调到 200 pF。让 30%～70% 的上升时间不超过 300 ns，在 0.4 V 低电平下灌电流不超过 3 mA。",
    hint: "增大电容会让上升沿变慢。减小上拉电阻可以补偿，但阻值不能低于 (3.3 − 0.4) ÷ 3 mA。",
    controls: [["总线电容","pF",50,250,10,100],["上拉电阻","kΩ",0.5,5,0.1,4.7]],
    run: ([c,r],{plot})=>{
      const tr=0.8473*r*c,i=2.9/r,ok=c===200&&tr<=300&&i<=3;
      return {
        metrics:[["上升时间",tr.toFixed(1)+" ns"],["所需灌电流",i.toFixed(2)+" mA"],["时间常数",(c*r).toFixed(0)+" ns"]],
        figure:plot(Array.from({length:401},(_,j)=>3.3*(1-Math.exp(-4*j/(r*c)))),{x:"时间 / ns",y:"线电压 / V",x1:1600,max:3.3,mark:Math.log(1/0.3)*c*r/1600}),
        ok,note:c!==200?"先把电容设为 200 pF，观察同一电阻下上升沿如何变化。":tr>300?"充电太慢。减小电阻，让上升时间缩短，同时注意灌电流。":i>3?"上升很快，但器件未必能可靠拉低。增大上拉电阻。":"两项均满足。200 pF 下的理论阻值范围约为 0.97～1.77 kΩ，实际还要核查器件与走线偏差。",
        formula:"tr ≈ 0.8473 × Rp × Cb　　I需求 = (3.3 V − 0.4 V) ÷ Rp。标记点为上升至 70% 电源电压的时刻。"
      };
    }
  },
  {
    title: "找准 SPI 采样边沿",
    task: "外设要求时钟空闲高、每周期第二个边沿采样。设时钟占空比 50%，输出与路径延迟共 22 ns，建立时间 5 ns。选出至少保留 3 ns 建立余量的最高可选频率。",
    hint: "先选 CPOL 和 CPHA。建立余量等于半周期减去 27 ns，半周期至少需要 30 ns。按 1 MHz 对应 1000 ns 换算。",
    controls: [["时钟极性 CPOL",["0 · 空闲低","1 · 空闲高"],0],["时钟相位 CPHA",["0 · 第一沿","1 · 第二沿"],0],["频率 (MHz)",["5","10","15","20"],3]],
    run: ([pol,phase,k],{wave})=>{
      const f=[5,10,15,20][k],margin=500/f-27,ok=pol===1&&phase===1&&k===2;
      const clk=Array(20).fill(pol),cs=Array(20).fill(1),read=Array(20).fill(0);
      for(let j=0;j<4;j++){
        const n=2+4*j;
        clk[n]=clk[n+1]=1-pol;
        read[n+2*phase]=1;
      }
      for(let j=1;j<18;j++)cs[j]=0;
      return {
        metrics:[["SPI 模式","模式 "+(2*pol+phase)],["采样沿",pol===phase?"上升沿":"下降沿"],["建立余量",margin.toFixed(2)+" ns"]],
        figure:wave([["CS",cs],["SCLK",clk],["SAMPLE",read]],{mark:2+phase*2}),
        ok,note:!pol?"先看片选 CS 为高时的 SCLK。外设要求空闲为高。":!phase?"时钟从高开始，第一次跳变是下降沿。把采样标记 SAMPLE 移到第二个边沿。":margin<3?"模式正确，但半周期太短。降低频率，给输出和传输多留些时间。":!ok?"模式和余量满足要求。试试下一档频率，找出仍能达标的最高档。":"模式 3 在第二个边沿，也就是上升沿采样。15 MHz 仍有约 6.33 ns 余量，再升一档就会超时。",
        formula:"建立余量（ns）= 500 ÷ 频率（MHz）− 22 − 5。SAMPLE 脉冲标示采样时刻。"
      };
    }
  }
];
