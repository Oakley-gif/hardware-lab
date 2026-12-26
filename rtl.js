// SPDX-License-Identifier: GPL-2.0-or-later
// Icarus Verilog runs locally in a module worker. See rtl/README.md.
(() => {
  'use strict';
  const sourceBase = document.currentScript?.src || document.baseURI;
  const drafts = new Map();
  const experiments = {
    21: ['先看四行真值表，再把 & 改成 |。哪些输入会令第二盏灯改变？', `module tb;
  reg a, b;
  wire diff, both;
  integer i;
  panel dut(a,b,diff,both);
  initial begin
    $display("a b | different both");
    for (i=0; i<4; i=i+1) begin
      {a,b} = i[1:0];
      #1;
      $display("%b %b |     %b       %b",a,b,diff,both);
    end
    $finish;
  end
endmodule`],
    22: ['删去 mux_proc 的默认赋值 y = a，观察最后一行的两个结果还能否一致。', `module tb;
  reg [3:0] a, b;
  reg sel;
  wire [3:0] y1, y2;
  mux4 u1(a,b,sel,y1);
  mux_proc u2(a,b,sel,y2);
  initial begin
    a=4'ha;
    b=4'h3;
    sel=0;
    $display("sel | assign always");
    repeat (3) begin
      #1;
      $display(" %b  |   %h      %h",sel,y1,y2);
      sel = ~sel;
    end
    $finish;
  end
endmodule`],
    23: ['先预测三拍输出。再把 s1 <= d 改为 s1 = d，比较第 1 拍的 s2。', `module tb;
  reg clk=0, rst=1, en=0, d=0;
  wire s1, s2;
  always #5 clk = ~clk;
  delay2 dut(clk,rst,en,d,s1,s2);
  task step;
    input e, value;
    begin
      en=e; d=value;
      @(negedge clk);
      $display(" %b  %b | %b  %b", en,d,s1,s2);
    end
  endtask
  initial begin
    @(negedge clk);
    rst=0;
    $display("en  d | s1 s2");
    step(1,1);
    step(0,0);
    step(1,0);
    $finish;
  end
endmodule`],
    24: ['观察 tick 与 led 的关系。把 N 改成 3，预测第几拍灯会第二次翻转。', `module tb;
  reg clk=0, rst=1;
  wire tick, led;
  integer i;
  always #5 clk = ~clk;
  divider dut(clk,rst,tick,led);
  initial begin
    @(negedge clk);
    rst=0;
    $display("cycle | count  tick  led");
    for (i=1; i<=12; i=i+1) begin
      @(negedge clk);
      $display("%3d   |   %0d      %b     %b", i,dut.count,tick,led);
    end
    $finish;
  end
endmodule`],
    25: ['每帧统计 256 拍。试把比较符 < 改成 <=，观察第 0 帧与最后一帧。', `module tb;
  reg clk=0, rst=1;
  wire led;
  integer f, high, expected, errors;
  always #5 clk = ~clk;
  breathe #(.FRAMES(1)) dut(clk,rst,led);
  initial begin
    @(negedge clk);
    rst=0;
    errors=0;
    $display("frame | high / 256");
    for (f=0; f<=512; f=f+1) begin
      high=0;
      repeat (256) begin
        if (led) high=high+1;
        @(negedge clk);
      end
      expected = (f<=256) ? f : 512-f;
      if (high != expected) errors=errors+1;
      if (f%64==0 || f==255 || f==257)
        $display(" %3d  | %3d",f,high);
    end
    if (errors==0) $display("PASS");
    else $display("FAIL: %0d frames",errors);
    $finish;
  end
endmodule`],
    26: ['半加器会自动检查四组输入。把异或 ^ 改成或 |，找出唯一一组错误。'],
    27: ['输入 110101。把 HIT 遇到 0 时的下一状态改成 S0，看看第二次命中会怎样。', `module tb;
  reg clk=0, rst=1, x=0;
  wire hit;
  reg [5:0] bits=6'b110101;
  integer i;
  always #5 clk = ~clk;
  detect101 dut(clk,rst,x,hit);
  initial begin
    @(negedge clk);
    rst=0;
    $display("x | state hit");
    for (i=5; i>=0; i=i-1) begin
      x=bits[i];
      @(negedge clk);
      $display("%b |  %b    %b",x,dut.state,hit);
    end
    $finish;
  end
endmodule`],
    29: ['目标时钟周期为 50 个时间单位。观察宽度为 10 和 160 的两次脉冲。此模型只演示漏采和延迟。', `module tb;
  reg clk=0, rst=1, din=0;
  wire dout;
  always #25 clk = ~clk;
  sync_level dut(clk,rst,din,dout);
  always @(din or dut.meta or dout)
    if (!rst)
      $display("%4d   %b     %b      %b", $time-50,din,dut.meta,dout);
  initial begin
    @(negedge clk);
    rst = 0;
    $display("ns    in  stage1  out");
    $display("   0   0     0      0");
    #10 din=1;
    #10 din=0;
    #90 din=1;
    #160 din=0;
    #150;
    $finish;
  end
endmodule`],
    30: ['依次发送 53、00、FF、55 四个十六进制字节。改变计数终点，让自检查出位宽错误。']
  };
  function sample(number) {
    const lesson = window.advanced[number - 16];
    return ['`timescale 1ns/1ns', ...lesson.steps.map(step => step.code), experiments[number][1]].filter(Boolean).join('\n\n') + '\n';
  }
  function style() {
    if (document.getElementById('rtl-lab-css')) return;
    const css = document.createElement('style');
    css.id = 'rtl-lab-css';
    css.textContent = `
    .rtl-lab{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;min-width:0;margin:18px 0 8px;color:var(--navy,#142541)}
    .rtl-lab .rtl-strip,.rtl-lab .rtl-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
    .rtl-lab .rtl-strip{justify-content:space-between}
    .rtl-lab .rtl-strip strong{font-size:17px}
    .rtl-lab small{font-size:12px;color:var(--gray,#63738b)}
    .rtl-lab .rtl-tip{font-size:14px;line-height:1.75;margin:0}
    .rtl-lab textarea,.rtl-lab .rtl-readout{box-sizing:border-box;display:block;width:100%;margin:0;padding:15px;border:0;border-radius:12px;font:14px/1.65 Consolas,Menlo,monospace;tab-size:2;white-space:pre;overflow:auto}
    .rtl-lab textarea{min-height:150px;resize:vertical;background:#132642;color:#e5efff;caret-color:#82c6ff;outline-offset:2px}
    .rtl-lab .rtl-readout{background:var(--muted,#f6f8fc);color:var(--navy,#142541);max-height:280px;white-space:pre-wrap;overflow-wrap:anywhere}
    .rtl-lab .rtl-error{color:#a42b12;background:#fff3e9}
    .rtl-lab .rtl-tools button{border:1px solid var(--line,#e2e8f1);border-radius:9px;padding:8px 14px;line-height:1.6;background:white;color:#132642;font-size:14px;font-weight:600}
    .rtl-lab .rtl-tools button:hover{background:#edf4ff}
    .rtl-lab .rtl-tools button.rtl-primary{background:#2462ed;color:white;border-color:#2462ed}
    .rtl-lab .rtl-tools button.rtl-primary:hover{background:#184ec9}
    .rtl-lab details.rtl-info{font-size:13px;color:var(--gray,#63738b);padding:0;background:none;border:0;margin:0;overflow-wrap:anywhere}
    .rtl-lab .rtl-info summary{cursor:pointer;color:var(--blue,#2462ed);font-size:13px;font-weight:500;padding:0}
    .rtl-lab .rtl-info a{color:var(--blue,#2462ed);text-decoration:underline}
    .rtl-lab .rtl-info div{padding:8px 0}
    .rtl-lab .rtl-info code{font:13px/1.8 Consolas,monospace;white-space:pre-wrap}
    @media(max-width:540px){.rtl-lab .rtl-tools button{padding:9px 11px}.rtl-lab textarea{font-size:16px;padding:11px}}
    `;
    document.head.append(css);
  }
  window.rtlMount = function (element, number) {
    if (!element || !experiments[number] || !window.advanced?.[number-16]) return;
    style();
    const src = sample(number);
    const enabled = /^https?:$/.test(location.protocol) && typeof WebAssembly === 'object' && typeof Worker === 'function';
    element.innerHTML = `<section class="rtl-lab" aria-label="Verilog 仿真实验">
      <div class="rtl-strip"><strong>运行 Verilog</strong><small>lab.v · Verilog-2005</small></div>
      <p class="rtl-tip"></p>
      <textarea rows="13" aria-label="修改 Verilog 代码与测试平台" maxlength="24000" wrap="off" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
      <div class="rtl-tools">
        <button class="rtl-primary" type="button">运行仿真</button>
        <button class="rtl-reset" type="button">还原示例</button>
        <button class="rtl-save" type="button">下载 .v</button>
      </div>
      <pre class="rtl-readout" role="status" aria-live="polite"></pre>
      <details class="rtl-info">
        <summary>本地运行与开源许可</summary>
        <div>下载 lab.v，在装有 Icarus Verilog 的电脑上进入文件所在目录，依次执行以下两条命令。<br>
        <code>iverilog -g2005 -s tb -o lab.vvp lab.v<br>vvp lab.vvp</code></div>
        仿真器为 Icarus Verilog 12，版权归原作者及贡献者，按 GPL-2.0-or-later 提供，不附带担保。
        <a href="rtl/COPYING" download>许可</a> · <a href="rtl/NOTICE" download>声明</a> ·
        <a href="rtl/source/upstream.tar.gz" download>Icarus 源码</a> ·
        <a href="rtl/source/driver.tar.gz" download>WASM 构建源码</a> · <a href="rtl/README.md" download>说明</a>
      </details>
    </section>`;
    const find = selector => element.querySelector(selector);
    const input = find('textarea'), log = find('.rtl-readout'), run = find('.rtl-primary');
    const guide = find('.rtl-info'), reset = find('.rtl-reset');
    find('.rtl-tip').textContent = experiments[number][0];
    input.value = drafts.get(number) ?? src;
    input.scrollTop = 0;
    let active = null;
    function report(message, error = false) {
      log.classList.toggle('rtl-error', error);
      log.textContent = message;
      log.scrollTop = 0;
    }
    function idle() {
      report(enabled ? '编辑后点击运行。代码只在本机执行，首次加载约 3 MB。修改会保留至刷新页面，可下载保存。' :
        '当前环境无法启动浏览器仿真。可下载 lab.v 在本地运行，或通过网站打开本课。');
    }
    function stop() {
      if (!active) return;
      active.vm?.terminate();
      clearTimeout(active.guard);
      active = null;
      input.readOnly = false;
      reset.disabled = false;
      run.textContent = '运行仿真';
    }
    input.addEventListener('input', () => {
      drafts.set(number, input.value);
      idle();
    });
    reset.onclick = () => {
      drafts.delete(number);
      input.value = src;
      input.scrollTop = input.scrollLeft = 0;
      idle();
    };
    find('.rtl-save').onclick = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([input.value], { type: 'text/plain;charset=utf-8' }));
      link.download = 'lab.v';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2500);
    };
    idle();
    if (!enabled) {
      run.hidden = true;
      guide.open = true;
      return;
    }
    run.onclick = async () => {
      if (active) {
        stop();
        report('仿真已停止，修改代码后可重新运行。');
        return;
      }
      const job = active = {};
      input.readOnly = true;
      reset.disabled = true;
      run.textContent = '停止仿真';
      report('正在加载本地仿真器…');
      job.guard = setTimeout(() => {
        if (active !== job) return;
        stop();
        report('加载时间过长。请检查连接后重试，也可下载 lab.v 在本机运行。', true);
        guide.open = true;
      }, 30000);
      try {
        const { Icarus } = await import(new URL('./rtl/dist/browser.js', sourceBase).href);
        if (active !== job || !element.isConnected) return;
        let vm;
        for (let attempt = 0; ; attempt++) {
          try {
            vm = await Icarus.load();
            break;
          } catch (error) {
            if (attempt >= 2 || !/load|fetch|network|connection/i.test(error.message)) throw error;
            if (active !== job || !element.isConnected) return;
            report('仿真器下载中断，正在重试（' + (attempt + 1) + '/2）…');
            await new Promise(resolve => setTimeout(resolve, 650 * (attempt + 1)));
            if (active !== job || !element.isConnected) return;
          }
        }
        if (active !== job || !element.isConnected) { vm.terminate(); return; }
        job.vm = vm;
        clearTimeout(job.guard);
        report('正在编译并仿真，最长 5 秒…');
        const result = await vm.run({
          files: { 'lab.v': input.value }, top: 'tb', flags: ['-g2005'], timeoutMs: 5000
        });
        if (active !== job) return;
        const { compile, sim } = result;
        if (compile.exitCode === 124 || sim?.timedOut) {
          report('运行超过 5 秒，已停止。请检查循环条件、时钟激励和 $finish。', true);
          return;
        }
        const failed = !sim || compile.exitCode !== 0 || sim.exitCode !== 0 || /\b(SORRY|ERROR|FATAL):/.test(sim.stdout + sim.stderr);
        const lines = [compile.stderr, compile.stdout, sim?.stderr, sim?.stdout].filter(Boolean).join('\n').trim();
        const prefix = !sim ? '编译失败，请检查 lab.v 对应行。' :
          failed ? '仿真出错' : '仿真结束';
        report(prefix + '\n' + (lines.length > 12000 ? lines.slice(0,12000) + '\n… 输出过长，已截断。' : lines || '没有文本输出。可加入 $display 观察结果。'),
          failed || /\bFAIL\b/.test(lines));
      } catch (e) {
        if (active !== job) return;
        report('仿真器未能运行。请重试或下载 lab.v 在本机运行。\n' + e.message, true);
        guide.open = true;
      } finally {
        if (active === job) stop();
      }
    };
  };
})();
