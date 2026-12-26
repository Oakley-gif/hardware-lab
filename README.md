# 硬件研习社

[打开学习路线](https://oakley-gif.github.io/hardware-lab/) · [从第一课开始](https://oakley-gif.github.io/hardware-lab/#lesson/31/1) · [元件图鉴](https://oakley-gif.github.io/hardware-lab/#parts) · [温度记录板](https://oakley-gif.github.io/hardware-lab/#project) · [FPGA 入门](https://oakley-gif.github.io/hardware-lab/#lesson/21/1)

从电池、开关和小灯泡开始，先让电路接通，再理解电压、电流和元件的作用。12 个阶段共 88 节课，配有 88 个课内实验、88 道随堂测验和 176 道分层练习。入门无需购买开发板。

## 第一次怎么学

1. 在[第 1 课](https://oakley-gif.github.io/hardware-lab/#lesson/31/1)点开三张元件图，认识各自的外形、符号和接法。切换开关，看看电流能否沿导线回到电池。
2. 进入[手电筒实验](https://oakley-gif.github.io/hardware-lab/#lesson/31/2)，接好回线、闭合开关，再故意断开一处。尝试解释灯为什么灭了。
3. 实验达标并答对随堂题，本课就会标记为完成。答错可以查看解释，回到原理或实验再试。每课另有基础、进阶各一道选做题。已有基础可用首页的 11 道起点测试题定位阶段。
4. 用[图鉴](https://oakley-gif.github.io/hardware-lab/#parts)认识 39 种元件、功能模块与工具，做认图自测，用[随堂词典](https://oakley-gif.github.io/hardware-lab/#glossary)查询 243 个术语。按 `/` 可搜索知识点。用[阶段手册](https://oakley-gif.github.io/hardware-lab/#manual/1)记录实训，去[练习题库](https://oakley-gif.github.io/hardware-lab/#practice)和[每日一练](https://oakley-gif.github.io/hardware-lab/#daily)巩固。
5. [我的学习](https://oakley-gif.github.io/hardware-lab/#me)汇总进度、收藏、笔记和成就。学习数据保存在当前浏览器，换设备或清除网站数据前先导出 JSON 备份。原有课程链接和进度保持兼容。

## 课程路线

| 阶段 | 课序 | 动手目标 |
| --- | --- | --- |
| [电路第一步](https://oakley-gif.github.io/hardware-lab/#lesson/31/1) | 01–09 | 接通回路、读面包板和电阻色环，点亮 LED，用万用表找断点 |
| [电路分析](https://oakley-gif.github.io/hardware-lab/#lesson/64/1) | 10–19 | 用基尔霍夫定律列方程，练习节点电压法与网孔电流法，验证叠加、戴维南、诺顿和最大功率传输定理 |
| [认识元器件](https://oakley-gif.github.io/hardware-lab/#lesson/36/1) | 20–26 | 分辨极性，观察电容与电感，用二极管保护电路，用三极管做开关，初读手册 |
| [MOS 管与驱动](https://oakley-gif.github.io/hardware-lab/#mos) | 27–33 | 分清 G、D、S 和体二极管，搭高低侧开关，计算栅极驱动、死区、损耗和安全工作区 |
| [模拟电路](https://oakley-gif.github.io/hardware-lab/#lesson/41/1) | 34–43 | 读波形，用共射、共源和运放电路放大小信号，调节滤波和比较器，识别失真、混叠与噪声 |
| [数字电路](https://oakley-gif.github.io/hardware-lab/#lesson/11/1) | 44–50 | 读电平和真值表，验证 CMOS 反相器，用卡诺图化简逻辑，用逻辑门搭加法器 |
| [触发器与时序逻辑](https://oakley-gif.github.io/hardware-lab/#flipflop) | 51–59 | 对比锁存器、RS、D、JK、T 触发器，逐拍推演置位、复位、分频、计数和移位 |
| [单片机与通信](https://oakley-gif.github.io/hardware-lab/#lesson/16/1) | 60–64 | 检查 MCU 启动条件，读懂 UART、I²C、SPI 波形 |
| [电源与 PCB 设计](https://oakley-gif.github.io/hardware-lab/#lesson/53/1) | 65–72 | 核算用电、发热和纹波，检查封装、回流与制造文件 |
| [单板工程实战](https://oakley-gif.github.io/hardware-lab/#lesson/57/1) | 73–78 | 读传感器手册，检查首板，定位瞬态跌落，完成温度记录板验收 |
| [FPGA 入门](https://oakley-gif.github.io/hardware-lab/#lesson/21/1) | 79–83 | 配置查找表，编写选择器和计数器，控制 PWM 呼吸灯 |
| [FPGA 进阶实战](https://oakley-gif.github.io/hardware-lab/#lesson/26/1) | 84–88 | 编写自检平台与状态机，分析时序与跨时钟域传输，验证 UART 发送器 |

[实验室](https://oakley-gif.github.io/hardware-lab/#labs)可按阶段选实验。[故障诊所](https://oakley-gif.github.io/hardware-lab/#clinic)提供 6 个测量、修复和复测案例。[工程计算器](https://oakley-gif.github.io/hardware-lab/#tools)包含 7 款工具，可保留计算结果进行比较。[单板毕业设计](https://oakley-gif.github.io/hardware-lab/#project)设有 12 个检查点，支持保存草稿和导出报告。

## 电路分析怎么练

1. 用[基尔霍夫电流定律](https://oakley-gif.github.io/hardware-lab/#lesson/65/1)追踪分流，用[基尔霍夫电压定律](https://oakley-gif.github.io/hardware-lab/#lesson/66/1)沿回路检查电位变化。把参考方向反过来，观察哪些符号会变。
2. 在同一张双电源电路中，分别用[节点电压法](https://oakley-gif.github.io/hardware-lab/#lesson/67/1)和[网孔电流法](https://oakley-gif.github.io/hardware-lab/#lesson/68/1)求中间支路的电流。
3. 做[三种电路对照实验](https://oakley-gif.github.io/hardware-lab/#network)。断开外接负载，检查 8 V 开路电压。接回 6 kΩ 负载，原图、[戴维南模型](https://oakley-gif.github.io/hardware-lab/#lesson/71/1)和[诺顿模型](https://oakley-gif.github.io/hardware-lab/#lesson/72/1)都应得到 6 V、1 mA。切换到负载匹配，再看功率如何变化。
4. 试做[节点与回路](https://oakley-gif.github.io/hardware-lab/#daily/analysis/1)和[电源与等效](https://oakley-gif.github.io/hardware-lab/#daily/analysis/2)两组题，把验算过程写进[阶段手册](https://oakley-gif.github.io/hardware-lab/#manual/analysis)。

## 两条专题路线

- [MOS 管开关实验](https://oakley-gif.github.io/hardware-lab/#mos)里先固定栅极为 3.3 V，切换低侧 NMOS 和高侧 PMOS。两种接法下的源极电位分别为 0 V 和 5 V，所以栅源电压分别是 3.3 V 和 −1.7 V。根据本例的器件条件，第二种情况下不能保证灯灭。再学[共源放大](https://oakley-gif.github.io/hardware-lab/#lesson/80/1)和 [CMOS 反相器](https://oakley-gif.github.io/hardware-lab/#lesson/87/1)，理解同一种器件如何用于模电和数电。
- [触发器逐拍实验](https://oakley-gif.github.io/hardware-lab/#flipflop)里可手动改输入、走一拍或查看四拍演示。把 J 和 K 都设为 1，试着在四个有效边沿后写下 Q，再跟 T 为 1 的情况对照。接下来可以在 [Verilog 时序课](https://oakley-gif.github.io/hardware-lab/#lesson/23/1)验证寄存器的行为。
- 四个选做拓展位于[二极管](https://oakley-gif.github.io/hardware-lab/#lesson/38/1)、[三极管](https://oakley-gif.github.io/hardware-lab/#lesson/39/1)、[运放](https://oakley-gif.github.io/hardware-lab/#lesson/8/1)与[逻辑化简](https://oakley-gif.github.io/hardware-lab/#lesson/49/1)的原理页。可切换器件、调整反馈电阻或在三变量卡诺图上圈组。

## FPGA 实验和模型边界

第 79–85、87、88 课的原理页提供可编辑的 Verilog 示例与配套测试平台。首次点击「运行仿真」时按需加载约 3 MB，编译和仿真都在浏览器本地运行。编辑内容可下载为 `.v` 文件，刷新会回到原始示例。[第 86 课](https://oakley-gif.github.io/hardware-lab/#lesson/28/1)介绍静态时序分析和 XDC 约束，需要结合目标器件在相应工具中验证。

电路实验使用简化的教学模型。仿真只验证给定激励下的行为。线上项目评分只覆盖设计方案，实物结果需要自行测量并记录。实际设计还需核对数据手册、进行综合与时序分析，并在目标板上验证。

## 本地运行和维护

静态网站无需构建。进入仓库目录执行 `python -m http.server 8000 --bind 127.0.0.1`，打开[本地站点](http://127.0.0.1:8000/)。部分浏览器会限制直接打开 HTML 时启动仿真 Worker。

- `index.html`、`style.css`、`study.css` 和 `app.js` 管理页面、绘图和本地进度。课程顺序由 `idsByStage` 指定，链接中的稳定编号与页面展示的课序分开。
- `fundamentals.js`、`advanced.js`、`labs*.js` 和 `practice.js` 保留首版课程、实验和题目。`beginnings.js`、`loops.js`、`ports.js`、`passives.js`、`mos.js`、`flipflops.js`、`signals.js` 和 `board.js` 组织其余课程及对应互动内容。
- `parts.js`、`glossary.js`、`lexicon.js` 和 `art/` 提供图鉴、词典与 SVG 插图。`calculators.js` 和 `engineering.js` 提供计算器、故障诊所和毕业设计。`drills.js`、`analysis-drills.js` 和 `devices.js` 提供 65 种变式计算题。`network.js` 和 `network.css` 提供三种电路的联动对照。
- `devices.js` 与 `devices.css` 提供 MOS 和触发器的专题实验。`extensions.js` 与 `extensions.css` 提供四个课内拓展。
- `rtl.js`、`rtl/` 提供 Verilog 仿真。Icarus Verilog 与 WebAssembly 驱动按 GPL-2.0-or-later 分发，详见[许可与对应源码](rtl/README.md)。

课程形式参考[硬件工坊](https://melody-ly.github.io/hardware-workshop/)。讲解、实验和练习围绕常见工程问题重新编写。公开技术资料见站点页脚。
