# 本地 Verilog 仿真

课程页在点击运行时加载 Icarus Verilog 12 的 WebAssembly 版本。编译和仿真在当前浏览器的模块 Worker 内进行，不向服务器发送练习代码。仿真只检查所给激励下的行为，不能代替综合、时序分析或上板测试。

## 开源许可与对应源码

- [Icarus Verilog v12_0](https://github.com/steveicarus/iverilog/tree/4fd5291632232fbe1ba49b2c26bb6b2bf1c6c9cf) 及 [iverilog-wasm 12.0.0-rc.1](https://github.com/aimarket/iverilog-wasm/tree/ec503690990a3a3cb12ba74505a7a386279a2e9b) 按 GPL-2.0-or-later 分发，详见 [NOTICE](NOTICE) 和 [COPYING](COPYING)。这些程序不附带担保。
- 本目录包含 [Icarus 源码](source/upstream.tar.gz) 和 [WASM 驱动与构建脚本](source/driver.tar.gz)。两份归档均为对应提交的完整源码快照。重建时解压驱动，将 Icarus 源码树放在其 upstream/ 下，然后按驱动 README 的 Build 部分执行。
- wasm/ 下的文件来自上述版本的 npm 包。dist/ 只保留浏览器所需模块，dist/engine.js 的可编辑 JavaScript 源文件增加了输出缓存长度限制，避免示例持续打印占满内存。其余驱动代码未修改。
- [Emscripten 许可](emscripten_LICENSE.txt) 和 [musl 许可](musl_COPYRIGHT.txt) 随包保留。
