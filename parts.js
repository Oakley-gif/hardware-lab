// Original component illustrations, teaching symbols and identification exercises.
(() => {
'use strict'
const groups=['全部','无源器件','半导体','芯片','工具与连接','电源与控制','已收藏']
const records=`
色环电阻|R|Resistor|1|2|控制流过一条支路的电流。|小圆柱两端伸出金属引线。先找到靠边的金色容差环，把它放到右边。|电阻越大，相同电压下通过的电流越小。电能会在电阻上转成热。|两端没有正负之分。限流时把它串在灯的前面或后面，确保灯的全部电流都经过它。|先定阻值，再算消耗的功率，结合温度给额定功率留余量。最后看允许的阻值误差。|金色放在最前面会读错。量阻值要先断电并确认储能元件已放电，板上其他并联支路也会影响读数。|橙、橙、棕、金四环依次表示 3、3、乘 10、误差 ±5%。所以是 330 Ω，允许范围为 313.5～346.5 Ω。
发光二极管|LED|Light Emitting Diode|2|1|电流正向通过时发光。|直插灯珠有透明或带色的圆头。图里长脚是阳极，短脚同侧的壳体有平边。|电流沿正向流过结区时，一部分能量以光的形式释放。亮度和电流相关。|符号横杠一端是阴极 K，另一端是阳极 A。让 A 的电位高于 K，并串入限流电阻。|先查颜色、工作电流和该电流下的正向压降 Vf。再核对最大允许电流和反向耐压。|引脚剪短以后，长度线索会消失。按封装说明辨认，别把普通指示灯直接跨接电源。|假设红灯 Vf 为 2 V。5 V 电源串联 330 Ω 电阻后，估算电流为 (5 − 2) ÷ 330 ≈ 9.1 mA。
陶瓷电容|C|Ceramic Capacitor|1|4|在电压快速变化时就近充放电。|直插型常像带两条腿的小圆片。图上的 104 是电容量代码。贴片型多为两端带金属的小方块。|电容用电场储能。电压要变化，就要有电荷移入或移出。靠近芯片供电脚时，它可就近应对快速的电流需求。|普通陶瓷电容无正负。做电源去耦时跨接在电源与地之间，两端都要尽量短。|看容值、耐压、介质和封装。高介电常数陶瓷电容在直流偏压下，有效容值可能降低。|只把电容放在芯片附近，地线却绕了很远，供电回路依旧很大。|104 表示 10 后加 4 个零，单位 pF。100000 pF = 100 nF = 0.1 μF。
铝电解电容|C|Aluminum Electrolytic Capacitor|1|4|储存较多电荷，减轻电源电压起伏。|外壳像小铝罐，通常直接印容值、耐压和一条反复标有减号的色带。|负载突然增加时，电容可先释放一部分电荷。电压下跌还和内部等效串联电阻有关。|图示普通有极性铝电解电容的色带指向负极。正极接电位较高的一侧，负极接较低的一侧。|核对最大工作电压、容差、纹波电流、温度寿命和尺寸。|不要反接、超压或把标有减号的铝电解规则套用到所有其他电容上。断电后仍可能残留电荷。|标注 47 μF、16 V 表示标称容值 47 μF、额定电压 16 V。它不会自动把 5 V 变成 16 V。
电感线圈|L|Inductor|1|10|用磁场储能，让电流的变化慢下来。|裸线圈能看见漆包铜线绕在磁芯上。封闭式功率电感常像灰色方块，顶部印有代码。|线圈电流变化时，两端出现电压。理想模型中，同样电压施加同样时间，电感量越大，电流改变量越小。|普通两脚独立电感通常不分正负。耦合线圈还要核对同名端，不能按两脚电感判断。|检查电感量、饱和电流、温升电流和绕组直流电阻。峰值与持续工作电流要分别核对。|直流电阻很小不代表电感没有作用。突然切断线圈电流时，需要设计释放储能的通路。|理想 10 μH 电感两端保持 1 V，持续 2 μs，电流增加 1 × 2 μs ÷ 10 μH = 0.2 A。
电位器|RV|Potentiometer|1|3|转动旋钮，改变输出电压。|常有一根旋转轴和三只脚，另有用螺丝刀调节的微调型。|电阻轨道的两端阻值固定。滑臂把整条轨道分成两段，位置决定分压比例。|按资料找出两个固定端和滑臂 W。固定端跨接低压电源，滑臂引出信号。调换固定端会改变旋转方向。|看总阻值、直线型或对数型、额定功率、行程和安装尺寸。|滑臂不能直接给大电流负载供电。负载阻值过低也会改变分压。|线性 10 kΩ 电位器两端接 3.3 V 和地。滑臂在正中，且下一级几乎不取电流时，读到约 1.65 V。
NTC 热敏电阻|NTC|Thermistor|1|3|温度越高，阻值通常越小。|常见外观为小珠或圆片，两根引脚。它与陶瓷电容可能很像，最好查料号。|负温度系数材料升温后阻值下降。和一只固定电阻组成分压器，就能把温度变化转成电压。|常见两脚测温 NTC 不分正负。图中斜线和 −t 表示温度影响阻值。|核对 25 ℃ 时的阻值、B 值或阻温表、精度、使用温度及自热。|流过它的电流过大时会自行发热，测到的温度可能高于周围环境。|上臂 10 kΩ 接 3.3 V，下臂为 NTC 接地。NTC 从 10 kΩ 降到 5 kΩ，分压从 1.65 V 降到 1.10 V。
整流二极管|D|Rectifier Diode|2|6|让电流主要沿一个方向通过。|直插型通常为黑色圆柱，靠近一端有一道浅色环。|正向偏置时可以导通，反向时在规定耐压以内只有很小的漏电流。线圈断电时也能借它释放磁场储能。|常见轴向整流管的色环一端为阴极 K。符号上的横杠与阴极对应。|看反向耐压、平均与浪涌电流、工作电流下的正向压降。高频电路还要看反向恢复。|续流二极管若在供电时就被正向导通，电源会被旁路。先检查正常工作时的电流方向。|低端开关控制直流继电器时，续流二极管并在线圈两端。K 接电源正端，A 接线圈靠开关的一端。
NPN 三极管|Q|NPN Bipolar Transistor|2|7|用较小的基极电流控制负载支路。|图示 TO-92 塑封外壳有平面和弧面，底部三只脚。外形相同的型号，引脚顺序也可能不同。|基极与发射极之间有合适的正向电流时，集电极支路可以导通。做开关时关注截止和饱和两种状态。|B 为基极，C 为集电极，E 为发射极。NPN 符号中箭头沿发射极向外。低端接法常把 E 接地。|检查集电极耐压、电流、饱和压降和封装散热。依据手册给出的饱和测试条件核算基极驱动。|基极需要限流。把三个脚按外形猜成固定次序，或只用典型放大倍数估算开关状态，都容易出错。|若手册在集电极 20 mA、基极 2 mA 时给出饱和指标，按基极压降 0.8 V、控制端 3.3 V 估算，基极电阻约 1.25 kΩ。
NMOS 管（N 沟道）|Q|N-channel MOSFET|2|74|用栅极和源极间的电压控制导通。|图中塑封管顶部有散热片和安装孔，底部有三只脚。器件型号决定引脚排列和散热片连接。|栅源电压足够时，漏源之间出现低阻通路。开关瞬间仍需电流给栅极充放电。|G 为栅极，D 为漏极，S 为源极。低端驱动时通常 S 接地，D 接负载，G 加驱动并用下拉确定默认状态。常见分立管内部的体二极管从 S 指向 D。|看实际驱动电压下保证的导通电阻、漏源耐压、最大栅源电压、栅电荷和散热条件。|阈值只代表开始有微小电流。即便 VGS 高于阈值，也可能无法可靠驱动大负载。|在当前栅压下，若导通电阻为 50 mΩ，连续通过 2 A，则导通损耗约为 2² × 0.05 = 0.2 W。
运算放大器|U|Operational Amplifier|3|8|用反馈电阻把微弱信号按比例放大。|图示双列直插封装。缺口或圆点用于定位第 1 脚，型号对应的引脚图可以查到输入输出。|它会放大两个输入的电压差。把一部分输出送回反相端，在线性工作范围内就能用外部电阻设定增益。|＋ 为同相输入，− 为反相输入，这两脚都属于信号端。另有供电脚 V+、V−，三角形尖端是输出。|检查供电、输入共模范围、输出摆幅、增益带宽积、压摆率、失调电压和负载能力。|把输入端的正负号看成电源脚，会接错线。输出已经削顶时，两个输入也未必近似等电位。|同相放大器的反馈电阻 20 kΩ、反相端到地 10 kΩ，增益为 1 + 20 ÷ 10 = 3。输入 0.5 V 时理想输出 1.5 V。
MCU 单片机|MCU|Microcontroller|3|16|按程序读取输入、运算和控制输出。|常见方形封装四边排满细脚，角落的圆点或倒角帮助辨认方向。|内部通常包含处理器、存储器和定时器等外设。程序可以循环采集传感器数据并发送给电脑。|VDD 供电，GND 接地，RESET 用于复位，GPIO 是可配置输入输出。具体型号还可能需要独立模拟供电和启动配置。|根据供电、程序大小、引脚数、外设、功耗和调试接口筛选，再检查复用功能是否冲突。|别只画一对供电脚。每个电源域、地脚、去耦、复位、时钟和下载接口都要核对。|设计按键灯时先将一个 GPIO 配为上拉输入，另一个 GPIO 通过适当的限流电阻驱动指示灯，同时核对引脚电流限值。
ADC 模数转换器|ADC|Analog-to-Digital Converter|3|17|把模拟电压按周期读成数字。|既有独立芯片，也有单片机内部模块。独立 ADC 的手册常列出 AIN、REF、数字接口和电源端。|先在某一时刻采样，再将允许的输入范围划成许多小格，给每格一个数字编码。|AIN 是模拟输入，REF 提供参考，DOUT 代表数字数据输出。实际器件可能使用差分输入或串行接口。|看输入范围、位数、有效精度、采样率、参考要求和前级驱动能力。|位数增加只会让理想量化格变细。参考误差、噪声和采样不足依然会影响结果。|理想 12 位、0～3.3 V 量程的 ADC 有 4096 个量化区间，每格约 3.3 ÷ 4096 ≈ 0.806 mV。
逻辑门芯片|U|Logic Gate IC|3|11|把几个输入电平组合成逻辑结果。|图示双列封装，印有 74HC08。该型号包含多组二输入与门，封装方向由缺口或定位标记确定。|与门只有两个输入都为高时，输出才为高。芯片根据高低电平门限来判断逻辑值。|图中 A、B 是输入，Y 是输出。整颗芯片还需电源和地，未使用的普通 CMOS 输入也要有确定电平。|核对系列、工作电压、输入门限、输出电流、传播延迟和负载电容。|用不同电源电压时，需要用输出保证值对照下一级输入门限，同时核对输入耐压。|两路输入依次为 00、01、10、11，二输入与门的输出依次为 0、0、0、1。图中只画出芯片内的一个门。
LDO 线性稳压器|LDO|Low-Dropout Regulator|3|9|将稍高的电压稳定到较低值。|常见三脚或五脚小封装，有些带大面积散热焊盘。图中 3V3 表示示例输出 3.3 V。|内部通过比较输出与参考电压来调节串联器件。压差上的能量主要变成热。|IN 接输入电源，OUT 接负载，GND 接地。按手册给输入和输出配置电容，带 EN 的型号还要处理使能。|检查最大输入电压、压差、允许电流、热阻、噪声、静态电流及稳定工作所需的电容。|只看额定电流，忽略了输入输出压差。即便电流低于额定值，也可能先过热。|从 5 V 降到 3.3 V，负载 0.1 A。忽略静态电流，估算发热为 (5 − 3.3) × 0.1 = 0.17 W。

数字万用表|DMM|Digital Multimeter|4|5|检查低压电路的电压、电阻和通断。|液晶屏下方通常有量程旋钮和多个表笔插孔。图中只示意常用的 COM、VΩ 和电流孔。|电压挡比较两个测量点的电位。电阻挡则由表内提供测试信号，根据响应估算阻值。|低压直流测压时黑笔插 COM，红笔插 VΩ，选择直流电压挡，并联到两个测点。|先确认测量对象、量程、表笔插孔和仪表额定范围。练习只用限流低压直流电源。|电流挡不能跨接电源。测通断或阻值前必须断电并确认放电完成。初学练习避开市电。|黑笔接本电路的地，红笔接 3.3 V 输出端，电压挡通常显示约 +3.30 V。两表笔对换后示数变为负值。
示波器|DSO|Digital Oscilloscope|4|60|看见电压随时间发生的变化。|仪器有网格屏幕、通道接口和触发控制。探头前端是信号尖端，旁边的小夹子通常接参考地。|它反复采样输入信号，以触发条件为时间起点，将一段电压历史画出来。|图示测量限流低压、可接地的电路。普通台式示波器各通道的地夹通常与保护地相连，只能接允许接地的参考点。|根据边沿速度选带宽与采样率，核对探头耐压和倍率。测量快速变化时优先用短的接地弹簧。|别把地夹夹到带电节点，也不要拆除保护地。探头与通道的 1×、10× 设置要一致。|横轴每格 0.5 ms，两个相邻上升沿相隔 4 格。周期为 2 ms，频率为 1 ÷ 0.002 s = 500 Hz。
轻触按键|SW|Tactile Switch|5|12|按下接通，松手恢复。|图中金属盖中央有圆形按钮，四个脚分成两组。别只按外壳方向猜哪两个脚本来就是连通的。|按下时金属弹片接触，把原本断开的两组端子连接起来。释放后弹片复位。|先用断电通断测试找出两组端子。各取一只脚，分别接上拉后的输入和地，按下时输入变低。|核对常开或常闭、额定电流、额定电压、动作力、安装高度和寿命。|如果两根线都接到同一组内部相通的脚，输入永远像按下了一样。触点抖动还会引发多次计数。|输入用 10 kΩ 上拉到 3.3 V。按下接地时，电阻中约有 0.33 mA 电流，松开后输入回到高电平。
面包板|BB|Breadboard|4|32|把导线和元件插到同一组孔里接通。|中间有一条沟，两侧是密集的小孔，外侧常有红蓝色长条。图中蓝色标出一组五孔。|孔下有金属夹片。同一夹片上的孔电气相连，沟两边的短排通常相互独立。|先在断电状态确认哪些孔相通。图中同一列的五个孔相通，中央沟把上下两组隔开。外侧长电源轨还可能在中间断开。|选择和元件引脚间距、线径相容的板。低频、小电流原型更适合这种接法。|电阻两脚插在同一夹片上，就被金属直接旁路了。红蓝条只是标识，接入电源后才有电压。|把电阻两端分别插到不同的五孔组，再把 LED 阳极插到电阻末端同一组。两者就共享一个电气节点。
排针连接器|J|Pin Header|4|54|给板外信号和电源留出连接位置。|黑色塑料条固定一排金属针。针脚可以是单排、双排、直插或弯角。|插座弹片夹住金属针，在两块电路板或板与线之间建立可拆连接。|图中方形标记是示例第 1 脚。请对照板上标注逐脚确认电源、地和信号，先断电再插拔。|看针距、排数、脚数、方向、防呆结构、额定电流以及与插座配合的长度。|同为四针的模块，端子顺序也可能不同。观察连接器正面与焊接面时，左右方向还可能相反。|四针传感器接口可以依次定义为 3V3、GND、SCL、SDA。接线前核对两端顺序和电平是否匹配。
印制电路板|PCB|Printed Circuit Board|4|55|用铜线和焊盘把器件固定并连接起来。|常见绿色表面是阻焊层。裸露的金属区域是焊盘，丝印给出元件位号和方向提示。|铜箔形成走线和大面积参考平面，金属化过孔让不同层导通。绝缘基材隔开相邻铜层。|按原理图和网络关系核对同一电气节点。板子通常没有统一引脚定义，图中画出两条连接及换层过孔。|确认层数、板厚、铜厚、最小线宽线距、孔径、装配方式和结构边界。|投板前只检查连通性还不够。要复核封装方向、回流路径、安装干涉、测试点和制造文件。|把去耦电容放在芯片电源脚附近，再让电容地端就近接地平面，可以缩小瞬态电流的路径。
FPGA 可编程逻辑器件|FPGA|Field-Programmable Gate Array|3|21|把逻辑与连线配置成并行工作的数字电路。|大规模 FPGA 常使用底部排布焊球的封装。图中边缘露出部分焊球，角落小点用来帮助定位。|配置数据决定查找表内容、寄存器用法和内部连线。不同电路可以在同一个时钟周期里并行处理各自的信号。|图中只列出供电、时钟、配置和用户输入输出等功能组。实际芯片常有多个电源域，每组 I/O 都有电压要求。|核对逻辑、存储器、乘法器、时钟资源和每组引脚标准，再检查上电与配置方案。|Verilog 的多段硬件逻辑可以同时工作。把它逐句当作普通软件执行，常会误判触发器输出。|把一个异或门和一个与门并行接到 A、B，分别得到两位相加的和与进位。这是一个半加器。
石英晶体|Y|Quartz Crystal|1|16|给振荡电路提供稳定的频率基准。|图示无源晶体是金属外壳，两脚，顶部印有频率。四焊盘小封装还可能把两只焊盘接壳。|石英晶片在特定频率附近发生机械谐振。配合芯片内部放大器和外部负载网络，才能持续振荡。|典型两端无源晶体接在芯片的振荡输入、输出之间，一般无极性。按芯片和晶体资料决定是否配置外部负载电容。|看标称频率、频偏、负载电容、等效串联电阻、允许驱动功率和温度范围。|无源晶体与有源振荡器的接法不同。无源晶体本身不能直接接电源输出方波。|若两侧各接 18 pF，合成串联电容约 9 pF，再加假设的 3 pF 杂散电容，等效负载约为 12 pF。
有源蜂鸣器|BZ|Active Buzzer|5|7|加上符合规格的直流电源就能发声。|黑色圆筒上有出声孔，有极性的型号常印加号。看起来相似的无源蜂鸣器可能需要外部交变信号。|内部包含振荡驱动电路，把直流供电转成周期性的振动，推动空气发出声音。|按标记确认正负。若需要的电流超过控制引脚能力，可用合适的三极管或 MOS 管驱动。|核对额定电压、工作电流、声压与测试距离、频率、连续或间歇工作方式。|只看外形难以区分有源和无源。先核对料号，也别把发声孔堵在外壳内。|假设 3.3 V 蜂鸣器工作电流为 25 mA，而某 GPIO 允许输出 4 mA，就需要另加驱动级。
电磁继电器|K|Electromechanical Relay|5|39|让线圈控制另一组机械触点。|图示继电器是带多个引脚的方盒。外壳常印线圈电压、触点规格和底视图。|线圈通电产生磁场，衔铁动作使公共端切换触点。释放线圈后，弹簧让触点复位。|图中 A1、A2 接线圈，COM 为公共端，NC 为常闭端，NO 为常开端。带内置二极管的直流线圈需要按极性连接。|线圈与触点的电压、电流要分别核对。练习只使用限流低压直流电路，并为线圈配置合适的续流通路。|线圈额定电压与触点允许负载是两组不同规格。不能把线圈当普通逻辑输入接在 GPIO 上。|断电时可用通断挡确认 COM 与 NC 相连，COM 与 NO 断开。图中的虚线表示机械联动。
电池|BT|Battery|5|31|把储存的化学能转成电能。|圆柱形干电池一端凸起，另一端较平。以外壳印刷的正负号和电压为准。|电池两端有电位差。外部形成闭合回路后，电池驱动电流通过负载，带载电压会随内部阻抗和剩余电量变化。|电池符号的长线是正极，短线是负极。先识别两端再按设计接入电池盒，正负极之间必须有合适的负载与保护。|核对电池类型、工作电压范围、容量、可用电流和保护要求。容量常以 mAh 表示。|禁止短接电池两极或给一次电池充电。初学接线练习优先使用虚拟模型。|在理想模型中，两节相同的 1.5 V 干电池首尾串联，空载总电压约为 3 V。负载接入后的读数可能略低。
拨动开关|SW|Slide Switch|5|31|拨到一个位置后保持连接状态。|外壳上有可滑动的小柄。图示三脚单刀双掷型号可以从两条路径中选一条。|滑块带动内部触点移动，把公共端与不同的固定端相连。|图中 COM 为公共端。它会接到 1 或 2。实际脚位用资料或断电通断测试确认，拨动方向未必直接对应引脚位置。|看极数、位置数、直流电压和电流额定值、寿命及固定方式。|普通三脚选择开关未必有中间断开位置。不要把正负电源分别接到未知的触点再试拨。|只接公共端和其中一个固定触点，就能把这种开关用于一条低压指示灯支路的接通与断开。
保险丝|F|Fuse|5|53|在持续过流时熔断，切断支路。|玻璃管两端有金属帽，中间可以看到细熔丝。陶瓷管或贴片型也有相同用途。|电流通过熔体会发热。过大的电流持续足够久，熔体断开，电路失去通路。|普通一次性保险丝无极性。串联在要保护的支路中，靠近电源入口，并使用合适的固定方式。|同时核对额定电流、电压、直流分断能力、动作曲线、环境温度和启动浪涌。|额定值不是精确动作点。发现熔断后先排查故障，不能用导线替代或自行换成更大的规格。|若低压负载启动时短时电流高于正常电流，要把这段脉冲的大小和时长与时间电流曲线对照。
光敏电阻|LDR|Photoresistor|1|3|把光照强弱变成阻值变化。|圆片正面有透明保护层，下面能见到弯曲的蛇形纹路。使用时让感光面朝向待测光源。|常见光敏电阻受光越强，电阻越小。与固定电阻串联后，分压点会跟着光照变化。|两脚通常没有正负。把光敏电阻放在分压器上臂，固定电阻放在下臂，光照增强时输出一般升高。|看不同照度下的明阻、暗阻、光谱响应、响应时间和允许功耗。|手或板上的指示灯都可能改变测量环境。它也不适合直接测量快速光脉冲。|上臂受光后从 30 kΩ 降到 10 kΩ，下臂固定为 10 kΩ。3.3 V 供电下，分压点从 0.825 V 升到 1.65 V。
电压比较器|U|Voltage Comparator|3|63|判断一个电压是否越过设定门槛。|外观常与运放接近。查看型号和内部框图，确认是比较器、输出结构及引脚方向。|比较两个输入电位的大小，再把结果表达成高、低两种状态。门槛附近可用滞回减少噪声导致的反复翻转。|＋ 端高于 − 端时，常见同相逻辑输出高。若为开漏输出，需要外接上拉才能得到有效高电平。|核对供电、输入共模范围、失调电压、响应时间、输出类型和逻辑电平兼容性。|忽略开漏上拉会让高电平漂浮。比较器也不能直接代替负反馈线性放大器。|− 端接 1.5 V 参考，＋ 端从 1.2 V 升到 1.8 V。理想比较器输出由低翻到高。
贴片电阻|R|SMD Resistor|1|34|用很小的封装完成限流或分压。|黑色或深色小长方体，两端有银色电极。较大型号常印数字，微小型号可能没有字。|电阻膜让电流通过时产生电压降。两端的金属电极焊到电路板上的两块焊盘。|普通贴片电阻无正负。两端不能接在同一个网络上，否则它会被旁路。|核对阻值、精度、功率、工作电压、温度系数和外形尺寸。注意公制和英制封装名称的区别。|三位纯数字编码和字母编码有不同的规则。没有丝印时应查物料信息或在断电隔离后测量。|图示 472 按常见三位数字规则解读为 47 × 10² Ω，也就是 4.7 kΩ。4R7 则表示 4.7 Ω。
数字温度传感器|U|Digital Temperature Sensor|3|58|测量温度，再通过数字接口输出读数。|图示微型封装有方向标记。模块上还可能带去耦电容、上拉电阻和排针。|芯片内的温敏结构产生随温度变化的信号，经过转换与校准后把结果放入寄存器。|I²C 型通常有供电脚、地、时钟 SCL、数据 SDA。地址选择和报警脚按手册处理。|确认测温范围、误差、转换时间、分辨率、供电与总线地址。布局要考虑附近芯片的热量。|小数位很多不一定代表准确。放在发热的稳压器旁，看到的可能是板温而非环境温度。|以 TMP117 为例，温度寄存器每格代表 1/128 ℃。读到 0x0C80，即十进制 3200，换算为 25 ℃。负温时要先按有符号数解读。
小灯泡|HL|Incandescent Lamp|5|31|让电流通过细灯丝，灯丝发热后发光。|透过玻璃泡，可以看见两根金属支架之间连着一截很细的灯丝。图中螺口灯头的金属侧壁和底部小圆点是两个独立的接线端。|电池提供能量。开关闭合并接好回线后，电流从一个触点穿过灯丝，再从另一个触点流回电池。灯丝很细，通电后温度升高，发出可见光。|图中的圆圈和叉表示灯泡。图示普通低压白炽小灯泡不分正负，灯头侧壁和底部触点各接一根线。中间的深色绝缘圈把这两个触点隔开。|先看小灯泡标明的额定电压，让电源与它匹配。再看额定电流和灯头尺寸。发光二极管（LED）需要区分方向和限制电流，接法不能照搬。|两根线都碰到灯头侧壁，电流就绕开了灯丝，还可能让电池短路。只在虚拟电路里尝试接线。实物灯泡会发烫，断电并冷却后再接触。|在虚拟手电筒里，从电池正极经过开关接到灯泡底部，再由金属侧壁接回电池负极。松开回线，灯立即熄灭。装好回线再合上开关，灯就亮了。
PMOS 管（P 沟道）|Q|P-channel MOSFET|2|75|栅极比源极低到合适程度时接通高侧电源。|图示是三脚贴片封装的例子，顶面 P-CH 用来提示极性。实物常只有短代码，不能凭外形或引脚数分辨沟道。|增强型 PMOS 的源极常接正电源。栅极电压相对源极降低时，空穴形成导电通道。常见分立管体二极管方向为 D 到 S。|高侧开关通常将 S 接电源、D 接负载。栅源间用上拉让管子默认关断，受控下拉实现导通。控制器耐压低于源极电压时需要电平转换。|查负的栅源驱动电压下的导通电阻、最大栅源电压绝对值、耐压和栅电荷。|把栅极拉到逻辑高，仍可能没有关断。要对照源极电压计算 VGS。|S 为 5 V，G 为 0 V 时 VGS 为 −5 V。把 G 提到 5 V 后 VGS 回到 0 V，增强型管关断。
双 D 触发器|DFF|Dual D flip-flop|3|82|在有效时钟沿保存一位数据，两个单元可独立使用。|图中以 74HC74 为例，芯片的一角有引脚 1 标记。图右只画其中一个单元的主要信号。|在满足建立与保持要求时，D 的值在上升沿被采样，经过传播延迟出现在 Q。正常状态下反相端与 Q 互补。|按手册接电源和去耦。D 接数据，CLK 接时钟。74HC74 的低有效预置和清零端不用时保持高，不能悬空。|检查供电范围、输入阈值、建立与保持时间、最高时钟频率和输出负载。|D 变化时 Q 不一定立刻改变。异步预置和清零也不应同时有效。|将反相输出接回 D，初始化后每逢上升沿翻转。输入 2 kHz 时 Q 约为 1 kHz。
JK 触发器|JK|JK flip-flop|3|83|可按时钟保持、清零、置位或翻转。|以 74HC112 为例，封装中有两组 JK 单元，时钟输入带小圆圈和三角形，表示下降沿触发。|当异步端无效，按 J、K 顺序看，00 保持，01 清零，10 置位，11 翻转一次。|J、K 接控制信号，CLK 接时钟。将低有效的异步置位与清零端接到确定的非有效电平。|先查触发边沿、异步引脚有效极性、时序限制及供电条件。|课堂常用上升沿示例。实际芯片有不同的触发边沿，画波形先查具体型号。|J = K = 1，初始 Q 为 0，连续三个有效沿过后依次得到 1、0、1。
RS 锁存器|SR|Set-reset latch|3|81|用交叉反馈保持一次置位或复位的结果。|可使用一片四路二输入或非门芯片中的两个门。图中展示这种实现，符号省略了芯片供电和未用门。|高有效的两个或非门型输入 S、R 都回到 0 后，两个门互相反馈，维持已有的值。|上方门输入接 R 和下方输出，下方门输入接 S 和上方 Q。开关输入须有确定的空闲电平。|先辨认用的是或非门还是与非门，再查有效极性和最小脉冲宽度。|两输入一起有效将破坏两输出的互补关系。同时释放后状态不确定。|或非门型的 SR 先为 10 再变为 00，报警输出 Q 仍为 1，直到收到复位请求。
MOS 管栅极驱动器|DRV|MOSFET gate driver|3|77|在开关瞬间向栅极提供充放电电流。|图中是低侧驱动器的示意封装。确认供电脚和输出脚，多个脚可能在内部相连。|驱动器向栅极送入或抽出电荷，改变栅源电压。驱动回路电感和栅极电阻会影响边沿和振铃。|此处低侧驱动器的地靠近源极，输出经栅极电阻接 G，电源去耦紧靠芯片。高侧要另查浮动供电与参考端。|查可用驱动电压、峰值拉灌电流、传播延迟、欠压锁定及热性能。|驱动电流很大也不能替代栅源耐压检查。布局不当会出现尖峰和误导通。|若需转移 6 nC 电荷，平台期间平均有 150 mA，理想时间约 40 ns。
T 触发器|TFF|Toggle flip-flop|3|84|T 为 1 时，每到一个有效时钟沿，输出翻转一次。|图示一个用逻辑块实现的 T 触发器，T-FF 是功能标记。也可用 JK 触发器或 D 触发器加逻辑实现。|T 为 0 时保持，T 为 1 时取反。下一状态是 T 与当前 Q 的异或。|把 J、K 并接到 T，可用 JK 触发器实现。若用 D 触发器，让 D 接 T 与 Q 的异或结果。|确认有效时钟边沿、初始状态、反馈路径延迟和复位条件。|翻转一次只走了半个输出周期。T 一直为 1 时，输出频率等于时钟的一半。|若 Q 初值为 0，T 依次为 1、1、0、1，四拍后依次得到 1、0、0、1。
`
const courseIDs=[34,1,36,36,37,3,45,38,39,74,8,16,17,48,9,5,60,12,32,54,55,21,16,7,39,31,31,53,3,63,34,58,31]
const items=records.trim().split(/\r?\n/).filter(Boolean).map((r,i)=>{
 const [name,code,en,group,original,use,look,principle,pins,choice,error,example]=r.split('|')
 return {id:i+1,name,code,en,group:+group,lesson:courseIDs[i]||+original,use,look,principle,pins,choice,error,example}
})

const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const box=(x,y,w,h,r,fill,s='none',size=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${s}" stroke-width="${size}"/>`
const dot=(x,y,rx,fill,ry=rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
const text=(x,y,t,c='#f4f8ff',size=13)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-family="Consolas,Arial,'Microsoft Yahei',sans-serif" font-weight="700">${t}</text>`
const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const wire=(d,c='#394967',w=3)=>path(d,'none',c,w)
const group=(transform,html)=>`<g transform="${transform}">${html}</g>`
let serial=0
function art(id){
 let n=+id,seq='part'+(++serial)+'_',defs=''
 const grad=(colors,vertical=false)=>{
 const k=seq+defs.length
 defs+=`<linearGradient id="${k}" x1="0" y1="0" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
 return 'url(#'+k+')'
 }
 const iron=grad('637897 e2edf6 f9ffff a9bed4 526988'),silver=grad('607a9a ecf7ff b8cbe1 8298b8 405477',true)
 const dark=grad('5d6980 374960 1a263a 10192b',true),body=grad('151e32 27344b 54677f 243249 111c30'),black='#14233b',gold=grad('ba6b11 ffd955 fff3ac efaa23 9c5412'),blue=grad('1652c5 3486ef 55b0ff 185ac5 092a71'),ivory=grad('ffffff e9f2fe c6d5eb',true)
 const rot=(a,h)=>group('rotate('+a+' 120 75)',h)
 const pins=(xs,y,len=49,w=7)=>xs.map((x,i)=>box(x-w/2,y,w,Array.isArray(len)?len[i]:len,1.3,iron,'#647994',.6)).join('')
 const lead=(d)=>wire(d,'#536988',6)+wire(d,'#c6d9ea',3.4)
 const capTop=(x,y,w)=>dot(x,y,w,'#51698b',8)+dot(x,y-2,w-1,iron,7)+dot(x,y-2,w-6,'#bccde0',5)
 const band=(x,c)=>box(x,56,9,38,1,grad(c,true))
 function chip(mark,pairs=4,bg=dark,accent='#75cffc'){
 const len=(pairs-1)*17+38,s=120-len/2
 return rot(-12,group('skewX(-5) translate(6 0)',rep(pairs,i=>box(s+15+i*17,23,9,103,1,iron,'#4d637e',1)+box(s+15+i*17,108,9,8,1,'#9eb4ce'))+
 box(s,41,len,72,7,black)+box(s,36,len,68,7,bg,'#435473',1.5)+dot(s+14,50,4,'#101925')+dot(s+14,49,3,'#6e809b')+dot(s+1,71,6,'#8795a8',9)+text(120,78,mark,'#edf6ff',17)+box(s+len-24,44,15,3,1,accent)))
 }
 function squareChip(mark,w,side,accent){
 let pad=side?rep(4,i=>group('rotate('+i*90+' 120 75)',rep(10,j=>box(120-w/2+5+j*(w-12)/10,75-w/2-11,4.5,19,.7,iron,'#516684',.8)))):rep(11,i=>rep(11,j=>dot(76+i*9.1,38+j*9.3,3.9,gold)))
 return rot(-9,group('matrix(1 -.04 .25 .86 -18 14)',pad+box(120-w/2,80-w/2,w,w,5,black)+box(120-w/2,75-w/2,w,w,5,dark,'#586883')+dot(132-w/2,87-w/2,3.7,'#a1bad2')+text(120,78,mark,accent,19)+rep(10,i=>box(96+i*5,87,3,i%3?6:9,0,'#909fb8'))))
 }
 let h=''
 switch(n){
 case 1: h=rot(-12,box(12,71.5,216,7,3,silver)+box(53,53,134,44,19,grad('bd7742 fdd7a0 f8c895 db985a ab5c2d',true),'#b77a44')+band(71,'be4706 ff8c19 f75d00 b43800')+band(91,'be4706 ff8c19 f75d00 b43800')+band(111,'582a10 945337 6e361a 4d250f')+band(156,'a55b13 ffe97f e2a22a 9a5c13')+box(65,60,103,4,2,'#ffffff4f'));break
 case 2:h=rot(13,pins([107,133],66,[74,61],6)+path('M92 79V42A28 28 0 0 1 148 42V79Z',grad('b30018 fb1829 ff6e50 ff2c25 d1001f'),'#af2331',1.4)+path('M104 78V61H117V66H111V78M130 78V68L120 59V51H141V77','#661f225c')+box(87,76,66,10,4,grad('bf0017 ff6061 ff938a ec1429 ab0820'))+wire('M101 45Q100 28 114 24','#ffe9cc',6)+dot(101,56,3,'#ffe8d4'));break
 case 3:case 7:case 29:{
 const c=n===3?grad('ffcf46 ffa71e f48120 c85c0f',true):n===7?grad('57c6ff 127fec 1651aa 092e71',true):'#ba6c36'
 h=rot(-9,pins([100,140],71,64,5)+dot(120,58,40,'#263b5555',43)+dot(120,54,40,c,41)+(n===29?dot(120,54,33,'#ffe781')+wire('M100 81V64H141V55H98V45H141V36H109V25M122 70H138V78','#963726',5)+dot(105,25,4,'white'):wire('M93 41Q102 22 119 22','#ffffff9a',5)+text(120,63,n===3?'104':'NTC',n===3?'#73360d':'#fff',20)));break
 }
 case 4: h=rot(-10,pins([101,139],89,[50,41],5)+dot(120,93,36,'#16243f',10)+box(84,22,72,75,2,blue)+dot(120,95,36,'#0f3477',8)+box(137,24,14,75,1,'#b8dfff')+rep(4,i=>text(144,44+i*16,'−','#1053a6',14))+capTop(120,23,36)+wire('M103 17L137 25M133 17L107 25','#8192aa',1.8)+text(112,62,'47µF','#e6f8ff',15)+text(111,80,'16V','#d5ecff',13));break
 case 5: h=rot(-9,lead('M87 80L78 127M146 87L157 128')+dot(120,69,67,'#15343f',44)+dot(120,59,66,grad('40c9a2 165850 0b3737',true),43)+dot(120,55,33,'#112638',21)+dot(120,63,28,'#e4edf8',13)+rep(24,i=>{
 const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a)
 const d='M'+(120+30*c)+' '+(57+18*s)+' Q'+(120+61*c)+' '+(47+38*s)+' '+(120+68*Math.cos(a+.06))+' '+(64+44*Math.sin(a+.06))
 return wire(d,'#8c3717',8)+wire(d,'#f58538',5)+wire(d,'#ffda87',1.5)
 }));break
 case 6: h=rot(10,pins([87,120,153],87,49,10)+box(75,83,90,30,5,'#914f27')+rep(3,i=>dot(87+33*i,103,5,gold))+box(73,48,94,49,9,iron)+dot(120,75,47,'#45556b',24)+dot(120,67,47,silver,24)+dot(120,59,27,'#50607a',15)+box(104,18,32,42,2,iron)+rep(8,i=>wire('M'+(106+i*4)+' 20v29','#3e566f',1.2))+dot(120,18,16,'#d3e3f5',8)+wire('M108 16l25 4','#65788d',3)+text(120,90,'10K','#193255',12));break
 case 8:h=rot(-11,box(10,71.5,220,7,3,silver)+box(56,51,128,48,9,grad('192031 4a5a6e 293449 111524 0a1020',true))+box(157,51,13,48,1,silver)+text(107,81,'1N4007','#e1e9f3',14)+box(63,58,87,3,1,'#ffffff21'));break
 case 9:h=rot(-10,pins([95,120,145],62,73,6)+path('M80 35Q94 2 153 20Q162 23 162 35V73Q150 93 80 79Z',body)+box(80,31,75,53,3,dark)+text(117,56,'NPN','#dceeff',16)+text(117,72,'TO-92','#96aec7',11));break
 case 10:h=rot(6,pins([93,120,147],70,68,7)+box(80,10,80,83,6,iron,'#6d82a2',1)+dot(120,28,10,'#44506c')+dot(120,30,8,'#eef5ff')+box(76,46,88,54,4,dark)+box(78,93,84,6,2,black)+text(120,68,'MOSFET','#d8f0ff',15)+text(120,84,'N-CH','#9dd7fe',11));break
 case 11:h=chip('OP AMP');break
 case 12:h=squareChip('MCU',98,true,'#d9f4ff');break
 case 13:h=chip('ADC',6,dark,'#ffaa4c');break
 case 14:h=chip('74HC08',7);break
 case 15:h=rot(-10,pins([88,120,152],79,47,12)+box(92,16,56,52,4,iron,'#536b8a',1)+box(73,43,94,56,5,black)+box(73,39,94,54,6,dark)+text(120,72,'3V3','#fff',21)+dot(84,83,3,'#8da3b9'));break
 case 16:h=rot(-6,wire('M113 119C101 149 41 131 52 77',black,4)+wire('M138 119C167 142 198 133 189 66','#d94439',4)+box(74,10,93,132,13,'#c57b06')+box(74,6,93,132,13,grad('ffcc34 ffd85e f6a820',true))+box(80,13,81,119,8,dark)+box(86,20,69,31,4,'#bee4d8')+text(120,42,'3.30 V','#143a3e',18)+dot(120,84,26,black)+dot(120,82,22,dark)+rot(27,box(114,60,14,43,5,'#6a7b94')+box(117,61,8,7,2,'#e9f2fa'))+rep(3,i=>dot(96+i*24,118,7,i===1?'#091323':'#ec4c30')+dot(96+i*24,118,3,'#050810'))+rep(2,i=>box(49+i*137,18,6,37,2,iron)+box(45+i*137,41,14,47,4,i?'#e64339':'#26314c')+box(42+i*137,44,20,5,2,i?'#bc231a':'#111c2a')));break
 case 17:h=box(23,102,22,29,4,dark)+box(190,102,22,29,4,dark)+box(18,16,207,108,12,'#899eb8')+box(12,12,205,105,10,ivory,'#a5bcd8',1.5)+box(21,23,120,83,5,'#102238')+rep(8,i=>wire('M'+(30+14*i)+' 27v74','#31455f',1))+rep(5,i=>wire('M26 '+(34+15*i)+'h110','#31455f',1))+wire('M26 70Q39 20 53 68T81 68T109 68T136 68','#ffcf42',2.4)+wire('M25 89H50V55H78V89H106V55H135','#37d3e1',2)+rep(2,i=>dot(161+i*32,39,12,'#53677d')+dot(161+i*32,37,12,silver)+wire('M'+(162+i*32)+' 28v6','#243d6e',2)+dot(161+i*32,93,10,iron)+dot(161+i*32,93,5,black))+rep(4,i=>box(150+i*14,63,11,7,2,['#f9a621','#24bbba','#55657d','#55657d'][i]));break
 case 18:h=rot(-9,rep(2,i=>lead('M70 '+(59+42*i)+'H51V'+(80+42*i)+'H37 M170 '+(59+42*i)+'H189V'+(80+42*i)+'H203'))+box(65,39,110,80,9,dark)+box(65,34,110,70,10,silver,'#516884')+rep(4,i=>dot(78+84*(i%2),46+44*Math.floor(i/2),5,black))+dot(120,69,31,black,22)+box(94,41,52,32,2,body)+dot(120,43,26,dark,17)+dot(120,41,19,'#303e56',11));break
 case 19:h=rot(-6,box(15,24,210,113,7,'#9baeca')+box(15,16,210,113,7,'#fefefe','#c3d4ed')+box(18,69,204,8,3,'#bbcadd')+rep(2,k=>wire('M25 '+(24+88*k)+'h190','#ff5f5e',2)+wire('M25 '+(34+88*k)+'h190','#337cfc',2)+rep(24,i=>box(25+8*i,27+k*88,4,4,.6,'#526885')+rep(5,j=>box(25+8*i,39+41*k+j*6,4.1,4.1,.6,i===7&&k===0?'#2161fa':'#526885'))))+box(78,36,10,34,2,'#1267ff44','#2365ef',1.4));break
 case 20:h=rot(-8,rep(7,i=>box(50+i*22,19,8,111,1,gold,'#9e661a'))+rep(7,i=>box(43+i*22,64,22,35,3,dark,'#111f37')+box(43+i*22,57,22,14,4,'#536681','#29354a')+box(50+i*22,52,8,14,1,gold))+box(51,80,7,7,1,'#ecf6ff'));break
 case 21:h=rot(-7,box(28,24,184,110,8,'#0b5961')+box(28,18,184,110,8,grad('168f83 4ebca0 0d7a71',true),'#0b8272')+rep(4,i=>dot(40+i%2*160,30+Math.floor(i/2)*86,7,gold)+dot(40+i%2*160,30+Math.floor(i/2)*86,4,'#dff2ff'))+rep(6,i=>wire('M42 '+(48+i*8)+'h24l14 '+(i-2)*3+'h60l26 '+(i-2)*2+'h22','#9ae6b9',1.7)+dot(44,48+i*8,3,gold)+dot(186,48+i*8+(i-2)*5,3,gold))+box(79,39,72,64,3,'none','#d8ffe5')+rep(7,i=>box(75,43+i*8,92,4,1,iron))+box(86,41,58,60,3,dark)+text(115,75,'U1')+text(67,115,'PCB','#e3fff6',12));break
 case 22:h=squareChip('FPGA',102,false,'#a4ffdf');break
 case 23:h=rot(-12,pins([89,151],74,53,6)+box(52,79,136,20,10,silver,'#596f8e')+box(58,30,124,59,15,iron,'#8196b6')+dot(120,33,61,silver,11)+text(120,69,'8.000 MHz','#5c6e87',16));break
 case 24:h=rot(-8,pins([92,147],80,[58,48],6)+dot(120,95,53,'#121d32',17)+box(67,42,106,55,0,body)+dot(120,42,53,dark,26)+dot(120,42,25,'#78889c',14)+dot(120,42,24,'#101828',12)+dot(120,45,14,'#000712',8)+text(92,86,'+','white',20));break
 case 25:h=rot(-8,pins([63,87,138,175],94,34,5)+path('M44 41L65 20H196V94L175 112H44Z','#0152ba')+path('M44 41L65 20H196L175 41Z','#66beff')+box(44,40,131,73,4,grad('2783df 0b63ce 1049a5',true))+text(109,66,'RELAY',undefined,17)+text(109,85,'5 V DC',undefined,12)+wire('M73 99h15l14 -8m4 8h14m9 -5h19v8h-19Z','#d6f4ff',1.5));break
 case 26:h=rot(-15,box(28,49,179,52,8,grad('141d37 58718f 2a3d55 13253c 0d1623',true))+box(29,49,41,52,4,grad('b36219 ffce54 ffc14e ae5215 864015',true))+box(20,64,10,22,2,silver)+box(201,50,8,50,4,silver)+text(46,82,'+',black,24)+text(132,82,'AA  1.5 V','#e2f7ff',18)+text(187,82,'−','white',17));break
 case 27:h=rot(-8,pins([79,120,161],88,40,9)+box(47,51,146,50,6,body)+box(47,40,146,47,6,silver)+box(78,48,84,20,5,black)+box(80,18,40,42,4,dark)+rep(5,i=>wire('M'+(84+i*8)+' 22v22','#8493a8',2))+dot(61,62,5,'#627995')+dot(179,62,5,'#627995'));break
 case 28:h=rot(-12,box(37,54,166,42,5,'#cfebff8f','#85a5bd',1.6)+wire('M60 75H87L93 69L103 80L115 69L127 80L139 70L149 75H180','#788eaa',2.5)+box(29,51,35,48,5,silver)+box(176,51,35,48,5,silver)+box(66,60,108,6,3,'#fff'));break
 case 30:h=chip('COMP',4,body,'#54dabe');break
 case 31:h=rot(-13,box(38,47,164,69,5,'#748caa')+box(38,34,164,68,6,'#c7d6e8')+box(54,34,132,68,3,dark)+rep(2,i=>box(38+137*i,34,27,73,3,iron))+text(120,82,'472','#f3f8ff',37));break
 case 32:h=rot(-11,rep(3,i=>box(57,41+i*25,126,13,2,gold))+box(67,26,106,101,7,black)+box(67,21,106,94,7,dark)+dot(82,36,5,'#d0dff2')+text(120,69,'TMP','#e1f0ff',23)+text(120,93,'117','#9ccaf9',22));break
 case 34:h=rot(-16,pins([72,168],80,55,20)+pins([120],10,40,20)+box(48,49,144,60,6,black)+box(48,41,144,58,6,dark)+dot(64,85,4,'#a9cbd7')+text(120,78,'P-CH','#ffdf99',24));break
 case 35:h=chip('74HC74',7,dark,'#f6c145');break
 case 36:h=chip('74HC112',8,body,'#48d6c9');break
 case 37:h=chip('NOR × 4',7,body,'#ffd45c');break
 case 38:h=chip('DRV',4,dark,'#72d5af');break
 case 39:h=squareChip('T-FF',87,true,'#86edc7');break
 case 33:h=rot(10,
  path('M97 103C96 85 73 78 73 53A47 44 0 0 1 167 53C167 78 144 85 143 103Z',grad('ffcc5c fff2b5 fffbda ffe8a1 ffbb28'),'#dfa134',2)+
  wire('M105 108L111 83L100 55M135 108L129 83L140 55','#816442',2.5)+
  wire('M100 55l5 -8 6 15 6 -15 6 15 6 -15 6 15 5 -7','#f67900',5)+
  wire('M100 55l5 -8 6 15 6 -15 6 15 6 -15 6 15 5 -7','#fffbd8',2)+
  wire('M84 50Q86 30 106 22','#fff',6)+dot(84,60,3,'#ffffffdf')+
  dot(120,139,11,gold,6)+path('M96 122H144L130 139H110Z',dark)+box(95,96,50,32,6,iron,'#677b95')+
  rep(4,i=>group('rotate(-5 120 110)',box(93,96+i*8,54,9,4,silver))));break
 }
 return `<svg class="atlasArt" viewBox="0 0 240 150" role="img" aria-label="${items[n-1]?.name||''}外形示意" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${h}</svg>`
}

function symbol(id){
 const n=+id,clr='#203c68',hi='#2065de',bg='#fff'
 const w=(d,c=clr,size=3.4)=>wire(d,c,size),t=(x,y,v,c=hi,s=15)=>text(x,y,v,c,s),p=(x,y)=>dot(x,y,4,clr),r=(x,y,a,b)=>box(x,y,a,b,3,bg,clr,3.3)
 const resistor=w('M19 75H75M165 75H221')+r(75,59,90,32)
 const chip=(a,inputs,outputs)=>{
 const arr=(items,left)=>items.map((val,i)=>{const y=75+(i-(items.length-1)/2)*31
 return w('M'+(left?19:178)+' '+y+'h43')+t(left?39:200,y-8,val,hi,13)
 }).join('')
 return r(62,23,116,104)+t(120,80,a)+arr(inputs,true)+arr(outputs,false)
 }
 let fig=''
 switch(n){
 case 1:case 31:fig=resistor+t(120,43,'R');break
 case 2:case 8:fig=w('M20 75H220M144 47V103')+path('M96 47L144 75L96 103Z',bg,clr,3.4)+t(50,61,'A')+t(191,61,'K')+(n===2?w('M117 39l22 -22m-9 0h9v9M145 40l22 -22m-9 0h9v9',hi,2.8):'');break
 case 3:case 4:fig=w('M22 75H106M134 75H218M106 38V112')+(n===3?w('M134 38V112') : w('M147 38Q121 75 147 112')+t(80,59,'+',hi,22)+t(171,59,'−',hi,22));break
 case 5:fig=w('M22 82H56a16 20 0 0 1 32 0a16 20 0 0 1 32 0a16 20 0 0 1 32 0a16 20 0 0 1 32 0H218M58 48H182M58 40H182')+t(120,112,'L');break
 case 6:fig=resistor+w('M120 16V54l-7 -10m7 10l7 -10',hi)+t(143,29,'W')+t(47,64,'1')+t(193,64,'2');break
 case 7:fig=resistor+w('M60 116H86L157 31',hi)+t(135,120,'−t');break
 case 9:fig=w('M26 75H90M90 36V110M90 53L154 19V9M90 94L154 128V139')+path('M145 123L117 119L128 100Z',clr)+t(52,63,'B')+t(177,25,'C')+t(177,134,'E');break
 case 10:case 34:{
 const isP=n===34
 fig=w('M19 75H76M76 40V110M90 29V52M90 63V87M90 98V121M90 40H154V8M90 110H154V142M90 75H154V'+(isP?'40':'110'))+
 path(isP?'M145 75L125 65V85Z':'M99 75L119 65V85Z',clr)+p(154,isP?40:110)+t(38,64,'G')+t(130,20,isP?'S':'D')+t(130,141,isP?'D':'S')
 fig+=w('M154 40H202V110H154',hi,2.6)+p(154,40)+p(154,110)+path('M202 63L190 86H214Z',hi)+w('M188 63H216',hi,3)+t(201,133,'体二极管',hi,12)
 break}
 case 35:fig=chip('D FF',['D','CLK'],['Q','Q̅'])+w('M62 82L74 90L62 98',hi,2);break
 case 36:fig=chip('JK FF',['J','CLK','K'],['Q','Q̅'])+w('M62 67L74 75L62 83',hi,2)+dot(56,75,6,clr)+dot(56,75,3.5,bg);break
 case 37:fig=chip('RS',['S','R'],['Q','Q̅']);break
 case 38:fig=chip('驱动',['VDD','IN','GND'],['OUT']);break
 case 39:fig=chip('T FF',['T','CLK'],['Q','Q̅'])+w('M62 82L74 90L62 98',hi,2);break
 case 11:case 30:fig=w('M20 51H72M20 99H72M169 75H220M112 42V13M112 108V137')+path('M72 19L169 75L72 131Z',bg,clr,3)+t(86,58,'+',hi,20)+t(86,105,'−',hi,20)+t(139,23,'V+')+t(139,137,'V−')+t(197,64,'OUT')+(n===30?w('M104 83H118V69H132',hi,2):'');break
 case 12:fig=chip('MCU',['VDD','GND','RESET'],['GPIO','TX','RX']);break
 case 13:fig=chip('ADC',['AIN','REF','GND'],['VDD','DOUT']);break
 case 14:fig=w('M25 54H78M25 96H78M166 75H215')+path('M78 34H121A45 41 0 0 1 121 116H78Z',bg,clr,3.3)+t(47,43,'A')+t(47,87,'B')+t(194,64,'Y');break
 case 15:fig=chip('LDO',['IN','GND'],['OUT']);break
 case 16:fig=w('M25 75H80M160 75H215')+dot(120,75,41,clr)+dot(120,75,37,bg)+t(120,86,'V',hi,31)+t(42,60,'COM')+t(193,60,'VΩ');break
 case 17:fig=r(64,26,115,98)+w('M22 47H64M22 105H64M24 105V125M14 125H34M18 131H30')+w('M77 92L94 92V55H126V92H154V55H167',hi)+t(41,36,'TIP')+t(35,92,'GND');break
 case 18:fig=w('M20 84H94M146 84H220M85 57H155M120 57V32')+p(94,84)+p(146,84)+t(120,120,'常开',hi,14);break
 case 19:fig=rep(5,i=>w('M'+(48+i*36)+' 20v41M'+(48+i*36)+' 89v41',i===1?hi:'#899cb7',2)+rep(5,j=>dot(48+i*36,20+j*10,3,i===1?hi:clr)+dot(48+i*36,89+j*10,3,clr)))+box(24,69,192,12,1,'#d5e5fa');break
 case 20:fig=r(104,12,60,126)+rep(4,i=>w('M50 '+(32+i*28)+'h76')+box(123,27+i*28,10,10,i?5:0,hi)+t(79,26+i*28,i+1));break
 case 21:fig=box(27,20,186,110,8,'#e0eee9','#18796f',2)+w('M51 42H104L134 72H181',hi,6)+w('M52 102H102L116 88H181','#15967d',6)+[42,102].map((y,i)=>box(39,y-9,20,18,3,'#e3b23a')+dot(181,72+i*16,8,'#d79631')+dot(181,72+i*16,4,'white')).join('');break
 case 22:fig=chip('FPGA',['VCC','CLK','GND'],['I/O','CFG']);break
 case 23:fig=w('M20 75H87M87 46V104M153 46V104M153 75H220')+r(101,32,38,86)+t(120,141,'Y');break
 case 24:fig=w('M26 50H96M26 100H96')+r(96,37,24,76)+path('M120 58L160 34V116L120 92Z',bg,clr,3)+w('M177 55Q196 75 177 95M191 43Q219 75 191 107',hi)+t(64,42,'+',hi,19)+t(64,94,'−',hi,19);break
 case 25:fig=r(89,22,62,33)+w('M25 38H89M151 38H215M25 103H95L151 86H213M151 124H213')+p(95,103)+p(151,86)+p(151,124)+w('M120 59v5m0 5v5m0 5v5m0 5v5',hi,2)+t(55,27,'A1')+t(183,27,'A2')+t(51,94,'COM')+t(188,79,'NC')+t(188,117,'NO');break
 case 26:fig=w('M20 75H93M105 75H133M145 75H220M93 38V112M105 57V93M133 38V112M145 57V93')+t(62,62,'+',hi,22)+t(177,62,'−',hi,22);break
 case 27:fig=w('M24 75H93L148 48H216M148 105H216')+p(93,75)+p(148,48)+p(148,105)+t(57,63,'COM')+t(179,39,'1')+t(179,97,'2');break
 case 28:fig=r(65,58,110,34)+w('M24 75H216')+t(120,41,'F');break
 case 29:fig=resistor+w('M72 17l26 26m-10 0h10v-10M107 17l26 26m-10 0h10v-10',hi)+t(120,122,'LDR');break
 case 32:fig=chip('温度',['VDD','GND'],['SCL','SDA']);break
 case 33:fig=w('M19 75H76M164 75H221')+dot(120,75,45,clr)+dot(120,75,41,bg)+w('M90 45L150 105M90 105L150 45')+t(120,141,'HL');break
 }
 return `<svg class="atlasSymbol" role="img" aria-label="${items[n-1]?.name||''}功能示意" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150">${fig}</svg>`
}
const illustrated=[12,13,15,16,17,19,20,21,22,24,32,35,36,37,38,39]
const shuffle=a=>{const t=a.slice();for(let i=t.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[t[i],t[j]]=[t[j],t[i]]}return t}

const keys=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'')
const aliases=['电阻器 阻值 色码 四环','灯珠 二极管 发光管','瓷片电容 去耦 104 滤波','电解电容 47uF','线圈 磁芯','可调电阻 旋钮','温度 阻温','二极管 续流管 反接 1N4007','BJT 晶体管 双极管','MOS管 场效应管 NMOS NMOS管 N沟道MOS管','运放 OPAMP 放大','微控制器','采样 模数转换','与门 74HC08 数字芯片','稳压芯片 3V3','仪表 通断','探头 触发 波形','按钮 开关','原型板','接插件 杜邦线','电路板 板子','可编程门阵列','晶振 无源晶振 时钟','声音','线圈 触点','电源 干电池','滑动开关','熔断器','光敏传感器','比较器 电压门限','电阻器 472 SMD','TMP117 温度计 I2C','灯泡 灯丝 白炽灯 手电筒 螺口 低压灯','MOS管 P沟道MOS管 PMOS管 场效应管','D触发器 74HC74 DFF','JK触发器 74HC112','RS触发器 SR触发器 触发器 或非门','栅极驱动 MOS管','T触发器 分频器']
items.forEach(e=>e.alias=aliases[e.id-1])
let category=0,needle=''
function mount(root,sub,ctx){
 const {db,save,ic,esc,toast,lessonLink}=ctx
 if(!Array.isArray(db.partStars))db.partStars=[]
 if(!Array.isArray(db.identify))db.identify=[]
 const on=id=>db.partStars.includes(id),node=s=>root.querySelector(s)
 const saved=id=>`<button class="atlasSave" aria-label="${on(id)?'取消收藏':'收藏'}${items[id-1].name}" aria-pressed="${on(id)}" data-fav="${id}">${ic('mark',19)}</button>`
 const collected=id=>db.identify.includes(id)?`<span class="atlasCheck">${ic('check',14)}已认出</span>`:''
 function wireSave(){
 root.querySelectorAll('[data-fav]').forEach(el=>el.onclick=()=>{
 const id=+el.dataset.fav
 if(on(id))db.partStars=db.partStars.filter(k=>k!==id)
 else db.partStars.push(id)
 save();toast(on(id)?'已加入收藏':'已取消收藏')
 el.setAttribute('aria-pressed',String(on(id)))
 el.setAttribute('aria-label',(on(id)?'取消收藏':'收藏')+items[id-1].name)
 if(node('.atlasGrid')&&category===6)display()
 })
 }
 function browse(){
 root.innerHTML=`<div class="wrap sub atlas"><div class="pageTitle between"><div><h1>元件图鉴</h1><p>看外形、读符号、学接线。已认出 ${db.identify.length} / ${items.length} 种。</p></div><button class="btn" id="guessPart">${ic('target')}看图识件</button></div>
 <div class="atlasBar"><div class="filters">${groups.map((g,i)=>`<button data-partcat="${i}">${g}</button>`).join('')}</div>
 <label class="atlasFind">${ic('search',18)}<input type="search" value="${esc(needle)}" placeholder="名称、缩写或用途" aria-label="搜索元器件"></label></div>
 <div class="filters atlasFast"><button data-findpart="MOS管">MOS 管</button><button data-findpart="触发器">触发器</button><button data-findpart="锁存器">锁存器</button><button data-findpart="">清除筛选</button></div>
 <div class="atlasGrid"></div></div>`
 root.querySelectorAll('[data-findpart]').forEach(b=>b.onclick=()=>{needle=b.dataset.findpart;category=0;node('.atlasFind input').value=needle;display()})
 node('#guessPart').onclick=()=>game()
 node('.atlasFind input').oninput=e=>{needle=e.target.value;display()}
 root.querySelectorAll('[data-partcat]').forEach(b=>b.onclick=()=>{category=+b.dataset.partcat;display()})
 display()
 }
 function display(){
 root.querySelectorAll('[data-partcat]').forEach(b=>{
 b.classList.toggle('active',+b.dataset.partcat===category)
 b.setAttribute('aria-pressed',String(+b.dataset.partcat===category))
 })
 const matched=filter()
 node('.atlasGrid').innerHTML=matched.length?matched.map(p=>`<article class="panel atlasCard"><a href="#parts/${p.id}"><div class="atlasDrawing tint${p.group}"><span>${p.code}</span>${art(p.id)}${collected(p.id)}</div><div class="atlasCardText"><h3>${p.name}${ic('right',17)}</h3><p>${p.use}</p></div></a>${saved(p.id)}</article>`).join(''):`<div class="panel atlasEmpty"><p>${category===6&&!db.partStars.length?'还没有收藏。点击元件卡片右上角的书签即可收藏。':'没有符合条件的元件。可以换个词，或切换分类再试。'}</p><button class="btn secondary">查看全部元件</button></div>`
 if(!matched.length)node('.atlasEmpty button').onclick=()=>{category=0;needle='';browse()}
 wireSave()
 }
 function filter(){
 const q=keys(needle)
 return items.filter(p=>(category===0||p.group===category||category===6&&on(p.id))&&(!q||keys([p.name,p.code,p.en,p.use,p.alias].join(' ')).includes(q)))
 }
 function show(p){
 const m=items.length,i=p.id,prev=i===1?m:i-1,next=i%m+1
 root.innerHTML=`<div class="wrap sub atlas"><div class="crumb"><a href="#parts">${ic('back',18)}元件图鉴</a>${ic('right',14)}${groups[p.group]}</div>
 <div class="panel atlasSheet">
 <div class="between"><div class="mini">${p.code} · ${p.en}</div>${saved(i)}</div>
 <h1>${p.name}</h1><p>${p.use}</p>
 <div class="atlasCompare"><div class="atlasView tint${p.group}"><div>${art(i)}</div>外形示例</div><div class="atlasView"><div>${symbol(i)}</div>${illustrated.includes(i)?'功能示意':'原理图符号'}</div></div>
 <p class="atlasDisclaimer">插图帮助识别器件。不同型号的引脚次序和封装可能不同，接线前请核对该型号的引脚图。</p>
 <div class="atlasDetails">${[['怎么认',p.look],['怎么接',p.pins],['为什么能工作',p.principle],['怎么选',p.choice],['看个例子',p.example],['容易踩的坑',p.error]].map(([k,v],ix)=>`<section><h3>${ic(['search','chip','bulb','target','quiz','flag'][ix],19)}${k}</h3><p>${v}</p></section>`).join('')}</div>
 <div class="atlasContinue"><a class="btn" href="${lessonLink(p.lesson)}">${ic('book',18)}学关联课程</a><button class="btn secondary" id="guessPart">${ic('target',18)}看图识件</button>${collected(i)}</div>
 <div class="atlasNext"><a class="link" href="#parts/${prev}">${ic('left',16)}${items[prev-1].name}</a><a class="link" href="#parts/${next}">${items[next-1].name}${ic('right',16)}</a></div>
 </div></div>`
 wireSave();node('#guessPart').onclick=()=>game()
 }
 function game(){
 let pool=filter()
 if(pool.length<3)pool=items
 const qs=shuffle(pool.filter(p=>!db.identify.includes(p.id))).concat(shuffle(pool.filter(p=>db.identify.includes(p.id)))).slice(0,5),errors=[]
 let j=0
 function ask(){
 if(j===qs.length){
 root.innerHTML=`<div class="wrap sub atlas"><div class="panel atlasGame"><div class="mini">${ic('trophy')}本组完成</div><h2>认对 ${j-errors.length} / ${j} 种</h2><p>${errors.length?'点击名字再看一次外形、引脚和电路符号。':'这一组全部答对。再试一组，看看还认识哪些元件。'}</p>${errors.map(p=>`<a href="#parts/${p.id}" class="link">${p.name}${ic('right',17)}</a>`).join('')}<div class="actions"><button id="atlasAgain" class="btn">再练一组</button><button class="btn secondary" id="atlasEnd">回到图鉴</button></div></div></div>`
 node('#atlasAgain').onclick=()=>game();node('#atlasEnd').onclick=()=>back();return
 }
 const answer=qs[j],choices=shuffle([answer,...shuffle(items.filter(p=>p.id!==answer.id)).slice(0,3)])
 root.innerHTML=`<div class="wrap sub atlas"><div class="panel atlasGame"><div class="between"><button class="link" id="atlasEnd">${ic('back')}回到图鉴</button><span class="mini">看图识件　${j+1} / ${qs.length}</span></div><h2>图里是哪一种元件？</h2><div class="atlasView tint${answer.group}">${art(answer.id).replace(/aria-label="[^"]*"/,'aria-label="待识别元件"')}</div><div class="atlasChoices">${choices.map(c=>`<button data-option="${c.id}">${c.name}</button>`).join('')}</div><div role="status" class="atlasFeedback"></div></div></div>`
 node('#atlasEnd').onclick=()=>back()
 root.querySelectorAll('[data-option]').forEach(btn=>btn.onclick=()=>{
 const ok=+btn.dataset.option===answer.id
 if(ok){if(!db.identify.includes(answer.id)){db.identify.push(answer.id);save()}}else errors.push(answer)
 root.querySelectorAll('[data-option]').forEach(b=>{b.disabled=true;if(+b.dataset.option===answer.id)b.classList.add('aCorrect')})
 if(!ok)btn.classList.add('aWrong')
 node('.atlasFeedback').innerHTML=`<h3>${ok?'认对了！':'这是'+answer.name+'。'}</h3><p>${answer.look}${answer.use}</p><div class="between"><a class="link" href="#parts/${answer.id}" target="_blank" rel="noopener">看详细接法 ${ic('right',16)}</a><button class="btn">${j===qs.length-1?'查看结果':'下一件'}${ic('arrow',16)}</button></div>`
 node('.atlasFeedback button').onclick=()=>{j++;ask();window.scrollTo(0,0)}
 node('.atlasFeedback').scrollIntoView({block:'nearest'})
 })
 }
 function back(){if(location.hash==='#parts')browse();else location.hash='parts';window.scrollTo(0,0)}
 ask();window.scrollTo(0,0)
 }
 if(items[+sub-1])show(items[+sub-1]);else browse()
}
window.atlas={items,art,symbol,mount}
})()
