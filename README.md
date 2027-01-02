# 硬件研习社

[打开学习路线](https://oakley-gif.github.io/hardware-lab/) · [从第一课开始](https://oakley-gif.github.io/hardware-lab/#lesson/31/1) · [元件图鉴](https://oakley-gif.github.io/hardware-lab/#parts) · [温度记录板](https://oakley-gif.github.io/hardware-lab/#project) · [FPGA 入门](https://oakley-gif.github.io/hardware-lab/#lesson/21/1) · [高速信号设计](https://oakley-gif.github.io/hardware-lab/#highspeed)

从电池、开关和小灯泡开始，先让电路接通，再理解电压、电流和元件的作用。10 个阶段共 96 节课，配有 96 个课内实验、96 道随堂测验和 192 道分层练习。入门无需购买开发板。

**游客可以直接学习全部课程。** 登录后可同步学习记录，进入[交流大厅](https://oakley-gif.github.io/hardware-lab/#chat)或[第一课讨论区](https://oakley-gif.github.io/hardware-lab/#chat/lesson/31)。本站目前免费开放，没有付费会员、订阅或收款入口。

## 收藏和复习

学习路线中，点章节名右侧的书签可以收藏整章，点课名右侧的书签只收藏一课。在课程页也可以点「收藏本章」或「收藏本课」。金色书签表示已收藏，重复点击即可取消。取消章节收藏会保留单独标记的课，学习进度和笔记不受影响。

从首页或「我的学习」进入[我的收藏](https://oakley-gif.github.io/hardware-lab/#favorites)，可按章节、单课筛选，也可以搜索课程名。点课名重看原理，点「实验」直接练习。游客收藏保存在当前浏览器，登录后的收藏随学习记录同步。两种收藏均可通过进度备份导出。

## 工程实训

打开[工程实训](https://oakley-gif.github.io/hardware-lab/#studio)，默认进入「工程挑战」。10 个计分模块共 58 项，另有导师与能力雷达辅助学习。可以从[主板带载复位](https://oakley-gif.github.io/hardware-lab/#studio/fault/1)开始，先找测点，再决定如何返修。想先熟悉工具，可切到含 46 项练习的[基础热身](https://oakley-gif.github.io/hardware-lab/#studio/warmup)。

| 模块 | 可以做什么 |
| --- | --- |
| [盲测排故](https://oakley-gif.github.io/hardware-lab/#studio/fault) | 4 张工单、48 套模拟板况。选择测点，记录两档数据，定位故障并验算返修余量。诊断用至多 4 点、复测用至多 2 点且两阶段一次通过，可获得「精准排故」。 |
| [逻辑分析仪](https://oakley-gif.github.io/hardware-lab/#studio/logic) | 4 项任务、16 组捕获。用双游标测量边沿，分析 UART、I²C 和 SPI，核算建立与保持时间。支持缩放、逐位解码和 CSV 导出。 |
| [电源设计台](https://oakley-gif.github.io/hardware-lab/#studio/power) | 4 项设计、8 组工况。对照波形与极限条件为 LDO、Buck、负载阶跃和无线节点选料，比较性能与预算，导出报告。 |
| [电路搭建台](https://oakley-gif.github.io/hardware-lab/#studio/circuit) | 搭建 LED 限流、带载分压和电桥电路。检查接线、选型和三个计算结果，分析极限偏差与传感器漂移。 |
| [PCB 布局布线](https://oakley-gif.github.io/hardware-lab/#studio/pcb) | 在有安装孔的双层板上完成布局、顶层走线和接地。检查净距、转角、线长和地铜连通，计算热态铜阻与最大压降。 |
| [虚拟仪器台](https://oakley-gif.github.io/hardware-lab/#studio/bench) | 调好触发与量程，采集两组读数，分析方波瞬态、反推未知电容、确定带宽和功耗都合格的最高频率档。 |
| [项目实战](https://oakley-gif.github.io/hardware-lab/#studio/build) | 处理降额、带载滤波、I²C 时序和首板异常。三个项目各有两组工况。按首板清单复核工艺，区分模拟和实测记录，导出报告。 |
| [手册精读](https://oakley-gif.github.io/hardware-lab/#studio/sheets) | 以 TI 的 TMP117、SN74HC74、LM358 系列为例，做 9 项评审。每项选出参数依据，计算两个结果，作出工程判断。每项可切换两组工况。 |
| [BOM 选型](https://oakley-gif.github.io/hardware-lab/#studio/bom) | 在库存、整包、阶梯价及运费约束下选择最低总价方案，模拟断供并重新核算，导出两套采购清单。价格与库存为练习数据。 |
| [AI 硬件导师](https://oakley-gif.github.io/hardware-lab/#studio/tutor) | 本地检索课程、检查最近保存的搭建台电路、做跟进题。可主动启用本机语言模型。 |
| [能力雷达图](https://oakley-gif.github.io/hardware-lab/#studio/radar) | 对照 10 个方向的测验、实验及练习完成比例，找到待复习内容，可导出 CSV。 |
| [硬件面试](https://oakley-gif.github.io/hardware-lab/#studio/interview) | 6 个方向、24 道案例，每题 6 组工况。两项计算、工程判断和验证方案全部正确才通过。可模拟面试、重练错题和导出报告。 |

[实训复盘](https://oakley-gif.github.io/hardware-lab/#studio/review)汇总 58 项挑战。点近 14 天的柱形可查看当天练过的题，每题每天取最后一次结果。支持按模块、关键词或状态筛选，跳回相关课程，导出全部任务的 CSV。站内搜索也可以按任务名直达具体挑战。

- 最近一次未通过的题进入[待订正](https://oakley-gif.github.io/hardware-lab/#studio/review/retry)。已有的通关记录保留。通过后按设备本地日期分别间隔 1、3、7 天安排复测，提前练习不会推迟日期或跳级。答错后从订正重新开始。
- 点题名打开原题。点「去复测」或「再练习」打开独立复测，结果计入记录，离开或刷新后本轮草稿清空，原稿保留。面试题支持单题重练，和模拟面试分开保存。
- 复盘记录每题的首次和最近 31 次提交时间与判定结果。旧版通关记录继续有效，未记录的历史作答不参与首次通过统计。每天的统计与复测安排根据保留的记录计算。
- 工程挑战和基础热身分别记录进度，通过任一工况即可计入该项，重复练习不重复计分。两种难度都不影响课程积分和排行榜。进度备份包含实训草稿、面试作答和复盘记录。云端冲突合并时，任务与提交记录合并，重复模块的草稿保留本机账号版本。跨设备使用请更新到相同版本。

电路采用单电源直流稳态模型，PCB 使用简化的网络和间距检查。故障板、数字波形、器件参数和价格是教学设定。实物验收需要核对实际器件资料并在目标板上测量，线上成绩仅表示已完成对应练习。

导师默认在本地检索，输入的问题不会写入进度或发给远端模型。可选生成模式需要 HTTPS 或 localhost、WebGPU 和约 1.1 GB 可用显存。点击启用后，浏览器从 unpkg 加载带完整性校验的 [WebLLM](https://github.com/mlc-ai/web-llm) 0.2.80，从 GitHub 和 Hugging Face 下载运行库和 [Qwen2.5 0.5B](https://huggingface.co/mlc-ai/Qwen2.5-0.5B-Instruct-q4f32_1-MLC) 量化权重，首次需要数百 MB。生成在独立 Worker 内运行，离开即停止，浏览器可能保留模型缓存。设备或网络不支持时仍可查课和检查接线。生成回答需要对照课程和原厂资料核实。

## 第一次怎么学

1. 在[第 1 课](https://oakley-gif.github.io/hardware-lab/#lesson/31/1)点开三张元件图，认识各自的外形、符号和接法。切换开关，看看电流能否沿导线回到电池。
2. 进入[手电筒实验](https://oakley-gif.github.io/hardware-lab/#lesson/31/2)，接好回线、闭合开关，再故意断开一处。尝试解释灯为什么灭了。
3. 实验达标并答对随堂题，本课就会标记为完成。答错可以查看解释，回到原理或实验再试。每课另有基础、进阶各一道选做题。已有基础可用首页的 11 道起点测试题定位阶段。
4. 用[图鉴](https://oakley-gif.github.io/hardware-lab/#parts)认识 39 种元件、功能模块与工具，做认图自测，用[随堂词典](https://oakley-gif.github.io/hardware-lab/#glossary)查询 267 个术语。按 `/` 可搜索知识点。用[阶段手册](https://oakley-gif.github.io/hardware-lab/#manual/1)记录实训，去[练习题库](https://oakley-gif.github.io/hardware-lab/#practice)和[每日一练](https://oakley-gif.github.io/hardware-lab/#daily)巩固。
5. [我的学习](https://oakley-gif.github.io/hardware-lab/#me)汇总进度、收藏、笔记和成就。换设备或清除网站数据前，可以从「备份与恢复」导出 JSON 文件。备份包含学习记录和个人笔记，请妥善保管。原有课程链接和进度保持兼容。

## 怎样读「学原理」

96 节课都先用一句话讲清主概念，再从具体问题解释原因、演算一个例子。每课的「换个条件想一想」可以反复选，答错会解释判断依据。它和原来的随堂测验分开，不计分，也不会改变通关记录。

例如[基尔霍夫电流定律](https://oakley-gif.github.io/hardware-lab/#lesson/65/1)先解释为什么要把分支电流加起来，再推断断开一路后另一支路的读数。学[戴维南定理](https://oakley-gif.github.io/hardware-lab/#lesson/71/1)时，先了解等效替换对外部负载意味着什么，再看如何求出等效电压和电阻。

点术语可以随时查词义。点击「看交互图」「分步讲解」或「例题」可以跳到对应段落。57 处方法说明放在使用步骤前，解释方法的用途和适用条件。

### 配合图片读原理

每课开头都能看图，点击「放大」查看细节。22 组分步图解和 15 张资料图分布在 44 节课中，覆盖全部 10 个阶段。其余课程直接在概念下方对照实验图。图解不计分，切换步骤也不会改动实验参数。

- 在[电流定律](https://oakley-gif.github.io/hardware-lab/#lesson/65/1)里按顺序点「先找流入」「再找流出」「断开下支路」，对比三处电流。
- 在[增强型 NMOS](https://oakley-gif.github.io/hardware-lab/#lesson/74/1)里对比栅压变化前后的电子分布，再到[共源放大](https://oakley-gif.github.io/hardware-lab/#lesson/80/1)读输出特性曲线。
- 在[单片机启动](https://oakley-gif.github.io/hardware-lab/#lesson/16/1)里点「原图导读」，按橙色标记找出时钟、复位和启动配置。资料图来自《硬件工程师核心知识总结（知识点融合版）》，用于学习识图，器件参数和实际接线应按对应型号的手册确认。

## 学习排行榜

打开[排行榜](https://oakley-gif.github.io/hardware-lab/#rank)，在「综合积分」「完成课程」「实验达标」之间切换。游客能看自己的本机积分。登录后可以查看完整榜单，点「加入榜单」并获得积分后才会展示给其他登录学员。随时可以退出，学习进度保留。

- 榜单按已同步的累计成绩排序，每页 20 人。两人并列第一时，下一名是第三。个人名次始终显示在页首。
- 一次实验达标得 50 XP，通过该课随堂测验后再得 100 XP。故障诊所每个案例排故成功得 50 XP，毕业设计通过得 500 XP。同一个项目不重复计分，当前总上限是 15,200 XP。
- 榜单只分享参与者的站内昵称、头像、名次、积分和完成情况统计。笔记、答案、私信、邮箱和内部账号 ID 均不会出现在榜单中。
- 数据库按同步记录中的项目编号去重计分。学员可导入进度备份，成绩仅供自学交流，不能用于认证或有奖竞赛。

## 登录与换设备

登录身份确认后，网站先显示该账号在本机保存的进度，同时在后台拉取云端记录。换到新设备时，课程可以先打开，待同步完成后再查看最新的「继续学习」入口。在「我的学习」里可以查看同步状态。

1. 点右上角「登录」，选择**「使用 GitHub 登录」**，在 GitHub 完成授权。首次授权会创建站内账号。点头像进入「编辑资料」，可选一个头像并设置最多 24 个字符的社区昵称。
2. 游客记录只在当前浏览器中保存，与各个登录账号分开。需要迁移时，在原设备上登录，点头像，选择**「导入本机游客记录」**。确认记录属于自己再导入。合并后原游客记录仍保留在本机。
3. 换设备前，在[我的学习](https://oakley-gif.github.io/hardware-lab/#me)确认状态为**「已同步」**，再用同一个 GitHub 账号登录另一台设备。离线时的修改会在恢复连接后重试。需要主动检查时，点头像，选择「刷新云端进度」。
4. 两台设备各有新记录时，选择**「合并两份」**可以保留双方的笔记和学习成果。相同实验的参数优先使用本机账号设置。选择覆盖前先导出备份，避免丢失另一份修改。

共用设备上用完后，请点头像选择「退出此设备上的账号」。游客记录仍可由使用该浏览器的人查看。Verilog 编辑器里的临时修改需要单独下载或复制。

## 交流、私信与举报

- [交流大厅](https://oakley-gif.github.io/hardware-lab/#chat)适合讨论学习方法和硬件问题。点「课程讨论」可按课序或知识点查找讨论区。比如在[第一课](https://oakley-gif.github.io/hardware-lab/#chat/lesson/31)提问时，可以说明电池、开关和灯泡的接法，写出预期和实际现象。点「回复」可引用原消息。
- 点[「私信」](https://oakley-gif.github.io/hardware-lab/#chat/inbox)可按昵称搜索同学，或从近期对话继续聊。遇到重名，请核对昵称旁的账号短标识。消息支持纯文本，每条最多 1000 个字符。发送间隔至少一秒，每分钟最多 30 条。
- 登录后，顶部铃铛和浏览器标签页会显示未读总数。收到新私信时，点站内提醒卡片可以直达对话。点铃铛可查看每位同学的未读条数。提醒卡片不展示昵称和正文。
- 对话在前台显示并滚到最新消息时，本站会把已读进度同步到同账号的其他设备。阅读历史消息、切换到后台或只打开铃铛都不会清除未读。功能上线前的历史私信不计入未读。
- 支持桌面通知的浏览器可在铃铛面板中手动开启「桌面通知」。默认关闭。网页在后台打开时，通知只提示有新私信。关闭所有本站标签页后，重新打开网站即可查看未读数。
- 可以删除自己发出的消息。发现骚扰或广告，请点对方消息下的「举报」并说明原因。举报私信前请留意，管理员会看到被举报的那条消息和举报理由。

| 内容 | 站内可见范围 |
| --- | --- |
| 学习进度、错题、笔记、实训和项目草稿 | 仅对应账号本人可通过网站读取云端记录 |
| 社区昵称、头像和账号标识 | 登录学员可查看。请勿将联系方式写进昵称 |
| 交流大厅和课程讨论 | 所有登录学员可查看，包括历史消息 |
| 一对一私信 | 收发双方可查看。接收方举报后，管理员可以查阅和删除该条消息，无法据此浏览其余私信 |

以上范围指站内账号权限。聊天记录保存在服务端，私信未采用端到端加密。请勿发送密码、验证码或其他敏感资料。

## 课程路线

首页按学习进度展开小节。点小节标题可以查看其他课程，切换到列表视图可展开整条路线。课堂中的「互动拓展」可以直接操作，完成拓展不计入过关条件。

| 阶段 | 课序 | 动手目标 |
| --- | --- | --- |
| [电路基础](https://oakley-gif.github.io/hardware-lab/#lesson/31/1) | 01–19 | 从接线、测量和分压学到基尔霍夫定律，用节点法、网孔法和等效电路分析负载 |
| [元器件与应用](https://oakley-gif.github.io/hardware-lab/#lesson/36/1) | 20–29 | 观察储能与整流，比较三极管与 MOS 管开关，辨认体二极管方向，练习读手册 |
| [模拟电路](https://oakley-gif.github.io/hardware-lab/#lesson/41/1) | 30–39 | 用共射、共源和运放电路放大小信号，调节滤波，识别失真、混叠与噪声 |
| [数字电路](https://oakley-gif.github.io/hardware-lab/#lesson/11/1) | 40–55 | 从逻辑电平、CMOS 和加法器过渡到锁存器、触发器、计数器与移位寄存器 |
| [单片机与通信](https://oakley-gif.github.io/hardware-lab/#lesson/16/1) | 56–60 | 检查 MCU 启动条件，读懂 UART、I²C、SPI 波形 |
| [电源与 PCB 设计](https://oakley-gif.github.io/hardware-lab/#lesson/53/1) | 61–72 | 核算稳压与开关损耗，分析驱动、死区和降压，检查选型、回流与制造文件 |
| [单板工程实战](https://oakley-gif.github.io/hardware-lab/#lesson/57/1) | 73–78 | 读传感器手册，检查首板，定位瞬态跌落，完成温度记录板验收 |
| [FPGA 入门](https://oakley-gif.github.io/hardware-lab/#lesson/21/1) | 79–83 | 配置查找表，编写选择器和计数器，控制 PWM 呼吸灯 |
| [FPGA 进阶实战](https://oakley-gif.github.io/hardware-lab/#lesson/26/1) | 84–88 | 编写自检平台与状态机，分析时序与跨时钟域传输，验证 UART 发送器 |
| [高速信号设计](https://oakley-gif.github.io/hardware-lab/#highspeed) | 89–96 | 估算传播延时与阻抗，调整端接和走线，检查眼图与采样裕量 |

[实验室](https://oakley-gif.github.io/hardware-lab/#labs)可按阶段选实验。[故障诊所](https://oakley-gif.github.io/hardware-lab/#clinic)提供 6 个测量、修复和复测案例。[工程计算器](https://oakley-gif.github.io/hardware-lab/#tools)包含 7 款工具，可保留计算结果进行比较。[单板毕业设计](https://oakley-gif.github.io/hardware-lab/#project)设有 12 个检查点，支持保存草稿和导出报告。

## 高速信号设计怎么学

- 先在[模块导学](https://oakley-gif.github.io/hardware-lab/#highspeed)试试时域反射测量。保持末端开路，把走线从 100 mm 缩短到 50 mm，看看回波时刻怎么变。再接入 50 Ω 负载，观察回波是否还在。
- [第 89–92 课](https://oakley-gif.github.io/hardware-lab/#lesson/89/1)从上升时间和传播延时入手，估算微带线阻抗，分析负载反射并选择源端串联电阻。[第 93–96 课](https://oakley-gif.github.io/hardware-lab/#lesson/93/1)沿走线追踪回流路径，检查串扰和差分偏斜，最后用眼图选择采样点。
- 在[高速链路调试台](https://oakley-gif.github.io/hardware-lab/#si)处理振铃、串扰和差分偏斜。每次先看原始波形，再改一个参数，复测后把改动依据写进[实训手册](https://oakley-gif.github.io/hardware-lab/#manual/si)。课内进度和手册沿用全站保存规则。调试台只记录本次练习，离开后重置，三项任务不额外计分。
- 可选[8 个实验](https://oakley-gif.github.io/hardware-lab/#labs/si)、[16 道练习](https://oakley-gif.github.io/hardware-lab/#practice/set/si/0)、[5 道变式计算](https://oakley-gif.github.io/hardware-lab/#daily/si)和[术语速查](https://oakley-gif.github.io/hardware-lab/#glossary/si)。

波形由教学模型生成。实板设计还要核对厂家叠层和器件模型，通过仿真与实测确认阻抗、损耗和时序裕量。

## 怎样把前后课连起来练

1. 用[基尔霍夫电流定律](https://oakley-gif.github.io/hardware-lab/#lesson/65/1)追踪分流，用[基尔霍夫电压定律](https://oakley-gif.github.io/hardware-lab/#lesson/66/1)沿回路检查电位变化。把参考方向反过来，观察哪些符号会变。
2. 在同一张双电源电路中，分别用[节点电压法](https://oakley-gif.github.io/hardware-lab/#lesson/67/1)和[网孔电流法](https://oakley-gif.github.io/hardware-lab/#lesson/68/1)求中间支路的电流。
3. 做[三种电路对照实验](https://oakley-gif.github.io/hardware-lab/#lesson/71/1/extra)。断开外接负载，检查 8 V 开路电压。接回 6 kΩ 负载，原图、[戴维南模型](https://oakley-gif.github.io/hardware-lab/#lesson/71/1)和[诺顿模型](https://oakley-gif.github.io/hardware-lab/#lesson/72/1)都应得到 6 V、1 mA。切换到负载匹配，再看功率如何变化。
4. 试做[节点与回路](https://oakley-gif.github.io/hardware-lab/#daily/1/2)和[电源与等效](https://oakley-gif.github.io/hardware-lab/#daily/1/3)两组题，把验算过程写进[阶段手册](https://oakley-gif.github.io/hardware-lab/#manual/1/2)。
5. 在[MOS 管开关实验](https://oakley-gif.github.io/hardware-lab/#lesson/75/1/extra)里先固定栅极为 3.3 V，切换低侧 NMOS 和高侧 PMOS。两种接法下的源极电位分别为 0 V 和 5 V，所以栅源电压分别是 3.3 V 和 −1.7 V。根据本例的器件条件，第二种情况下不能保证灯灭。再学[共源放大](https://oakley-gif.github.io/hardware-lab/#lesson/80/1)和 [CMOS 反相器](https://oakley-gif.github.io/hardware-lab/#lesson/87/1)，理解同一种器件如何用于模电和数电。
6. 在[触发器逐拍实验](https://oakley-gif.github.io/hardware-lab/#lesson/83/1/extra)里可手动改输入、走一拍或查看四拍演示。把 J 和 K 都设为 1，试着在四个有效边沿后写下 Q，再跟 T 为 1 的情况对照。接下来可以在 [Verilog 时序课](https://oakley-gif.github.io/hardware-lab/#lesson/23/1)验证寄存器的行为。

另有四个选做拓展，位于[二极管](https://oakley-gif.github.io/hardware-lab/#lesson/38/1)、[三极管](https://oakley-gif.github.io/hardware-lab/#lesson/39/1)、[运放](https://oakley-gif.github.io/hardware-lab/#lesson/8/1)与[逻辑化简](https://oakley-gif.github.io/hardware-lab/#lesson/49/1)的原理页。可切换器件、调整反馈电阻或在三变量卡诺图上圈组。

## FPGA 实验和模型边界

第 79–85、87、88 课的原理页提供可编辑的 Verilog 示例与配套测试平台。首次点击「运行仿真」时按需加载约 3 MB，编译和仿真都在浏览器本地运行。编辑内容可下载为 `.v` 文件，刷新会回到原始示例。[第 86 课](https://oakley-gif.github.io/hardware-lab/#lesson/28/1)介绍静态时序分析和 XDC 约束，需要结合目标器件在相应工具中验证。

电路实验使用简化的教学模型。仿真只验证给定激励下的行为。线上项目评分只覆盖设计方案，实物结果需要自行测量并记录。实际设计还需核对数据手册、进行综合与时序分析，并在目标板上验证。

## 本地运行和维护

静态网站无需构建。进入仓库目录执行 `python -m http.server 8000 --bind 127.0.0.1`，打开[本地站点](http://127.0.0.1:8000/)。部分浏览器会限制直接打开 HTML 时启动仿真 Worker。

### 站点维护者

静态课程由 GitHub Pages 托管，账号、学习记录与消息使用 Supabase。只体验课程和实验时可使用游客模式。要部署自己的站点，请使用自己的后端项目。

从 88 课版本升级时，已启用课程讨论和排行榜的项目可执行[课程扩容脚本](backend/upgrade-96.sql)，让新课程支持讨论和积分统计。全新部署直接使用下方脚本即可。

1. 在 Supabase 选择免费方案。先检查[数据库初始化脚本](backend/setup.sql)中的 `hw_private.has_mod_role`，把原站作者的 GitHub 身份判断换成自己的，或移除该判断并只使用管理员名单。再在新项目的 SQL Editor 执行脚本。脚本创建数据表、行级访问策略、消息限流规则和实时消息发布配置。依次执行[排行榜增量脚本](backend/leaderboard.sql)和[私信提醒增量脚本](backend/dm-notifications.sql)。已有基础表的项目只需执行缺少的增量脚本。将 `hw_private`、`hw_rank` 和 `hw_dm` 保留在公开 API 架构列表之外。新增课程、排故或调整计分规则时，请同步更新排行榜脚本与网页中的计分逻辑。
2. 按 [Supabase 的 GitHub 登录指南](https://supabase.com/docs/guides/auth/social-sign-in/auth-github)配置授权，在 GitHub 应用中填写 Supabase 提供的回调地址，并在 Supabase 中允许登录后返回站点的完整地址，包括 GitHub Pages 的仓库子目录。授权应用的密钥只保存在服务端。
3. 在 `cloud.js` 的 `window.hardwareCloud` 中配置自己的项目地址、浏览器可公开的发布密钥和 GitHub 登录开关。前端文件随网站公开，切勿写入数据库密码、管理密钥或个人令牌。将站点发布到 GitHub Pages 后，用两个测试账号验证进度隔离、课程讨论和私信收发。
4. 在 Supabase 查看数据库容量、实时连接和流量用量。免费额度与暂停条件以[官方定价说明](https://supabase.com/pricing)为准。实时连接中断时，聊天页会尝试定时刷新，也可手动刷新对话。

管理员登录后，在交流区打开**「举报处理」**，查看原因和对应消息，按需删除消息或限制发言，最后点「标为已处理」。禁言同时影响大厅、课程讨论和私信。可通过「私信」搜索昵称解除禁言。站点维护者可在 Supabase 的 `hw_private.moderators` 中增减站内用户 ID 来分配或收回版主权限。请先核实身份，昵称不能用作授权依据。

### 文件说明

- `index.html`、`style.css`、`study.css` 和 `app.js` 管理页面、绘图和本地进度。阶段与小节由 `chapters` 指定，链接中的稳定编号与页面展示的课序分开。
- `leaderboard.js`、`leaderboard.css` 和 `art/rank.svg` 提供排行榜和个人积分明细。
- `inbox.js` 和 `inbox.css` 提供全站私信提醒、未读统计和可选桌面通知。消息接收者可同步自己的已读进度，发件人看不到已读状态。
- `account.js` 处理登录和个人资料，`cloudsync.js` 处理学习记录同步与冲突，`community.js` 和 `community.css` 提供聊天、课程讨论、私信与举报处理。Supabase 客户端随站点分发，详见[客户端许可](vendor/supabase-LICENSE.txt)。
- `fundamentals.js`、`advanced.js`、`labs*.js` 和 `practice.js` 保留首版课程、实验和题目。`beginnings.js`、`loops.js`、`ports.js`、`passives.js`、`mos.js`、`flipflops.js`、`signals.js` 和 `board.js` 组织其余课程及对应互动内容。
- `figures.js` 与 `figures.css` 负责分步图解、读图标注及放大。配图保存在 `art/lessons/`，按需加载。
- `principles.js` 按固定课程编号保存概念解释、推演、方法说明与不计分自测题。
- `si-lines.js`、`si-channel.js` 包含高速信号的 8 节课及实验。`si-bench.js` 和 `si-bench.css` 仅在打开链路调试台时加载。
- `parts.js`、`glossary.js`、`lexicon.js` 和 `art/` 提供图鉴、词典与 SVG 插图。`calculators.js` 和 `engineering.js` 提供计算器、故障诊所和毕业设计。`drills.js`、`analysis-drills.js`、`devices.js` 和 `app.js` 提供 75 种变式计算题。`network.js` 和 `network.css` 提供三种电路的联动对照。
- `devices.js` 与 `devices.css` 提供课程内嵌的互动实验。`extensions.js` 与 `extensions.css` 提供四个课内拓展。
- `rtl.js`、`rtl/` 提供 Verilog 仿真。Icarus Verilog 与 WebAssembly 驱动按 GPL-2.0-or-later 分发，详见[许可与对应源码](rtl/README.md)。

课程形式参考[硬件工坊](https://melody-ly.github.io/hardware-workshop/)。讲解、实验和练习围绕常见工程问题重新编写。公开技术资料见站点页脚。
