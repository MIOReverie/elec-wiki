---
title: 08 · 正弦量与相量法
description: 从三只电压表的 60 V、80 V 和 100 V 出发，用等效发热、旋转相量、R/L/C 实验与五道例题学会同频交流电路计算。
---

<script setup>
import PhasorThreeMeters from '../../.vitepress/theme/components/phasor/PhasorThreeMeters.vue'
import PhasorSumLab from '../../.vitepress/theme/components/phasor/PhasorSumLab.vue'
import PhasorElementTabs from '../../.vitepress/theme/components/phasor/PhasorElementTabs.vue'
import PhasorLessonFigure from '../../.vitepress/theme/components/phasor/PhasorLessonFigure.vue'
import '../../.vitepress/theme/styles/phasor.css'
</script>

# 08 · 正弦量与相量法

<Meta time="60 min" level="核心" />

<div class="phasor-prep">

::: details 📚 课前准备与符号速查
先会 <Prereq id="ohm" />、<Prereq id="series-parallel" />，再认一眼 <Prereq id="sine-params" />。第一次看到复数可以在第四、五节跟图学，或先翻 <Prereq id="complex-number" />。

| 符号 | 读法 |
| --- | --- |
| $u(t)$、$i(t)$ | 随时间变化的瞬时值 |
| $U_m$、$I_m$ | 峰值 |
| $U$、$I$ | 有效值 |
| $\omega$、$\psi$、$\varphi$ | 角频率、初相位、相位差 |
| $\dot U$、$\dot I$ | 本站用有效值作模的相量 |
| $j$ | 虚数单位，$j^2=-1$ |

本章写法采用**正弦基准**。完整的单位与下标见[符号与约定](../../guide/notation.md)。
:::

</div>

<div class="phasor-hero">

**线圈通交流，为什么没按 $220/10=22$ A 那样发热？**

同一个线圈，电阻档量到 **10 Ω**，接入工频交流的案例却只读到 **1.2 A**。按 1.2 A 估算，绕线铜损约 **14.4 W**；把 22 A 误当成实际电流，会估出 **4.84 kW**。从下面三只表开始，找出这个差别出在哪。

</div>

<PhasorThreeMeters />

::: warning ⚠ 两个坑最深
**$j$ 是虚数单位**，电流瞬时值写作 $i(t)$。**60 V 和 80 V 不能直接加成 140 V**，合成前先看两者的相位差。
:::

## 一、三只表读数：60 V 加 80 V 不是 140 V

**💡【初识·直觉层】** 两条起伏的曲线如果错开四分之一周期，一条到顶时，另一条刚好过零。两只表各自给出有效值，整串电压却由两条波形**在同一时刻**相加得到。

**📐【进阶·原理与解题层】** 图中的 $L$ 是理想电感。以串联电流为参考，$R$ 两端为 $60\angle0^\circ$ V，$L$ 两端为 $80\angle90^\circ$ V。

1. **定参考。** 串联回路电流相同，把它放在实轴正向。
2. **标分量。** 电阻电压与电流同相，得到实部 60；电感电压超前 $90^\circ$，得到虚部 80。
3. **取合成有效值。** $|\dot U|=|60+j80|=\sqrt{60^2+80^2}=\mathbf{100\ V}$。逐点相加后的瞬时波形峰值为 $100\sqrt2\approx141.4$ V，单位同为伏，含义不同。

::: details ⚙️【高阶·工程实践层】线圈究竟会不会发热
真实线圈会发热。起始案例给出的电流意味着端口阻抗模约 $220/1.2=183\ \Omega$，其中绕线电阻只占一小部分。交变磁场让理想电感反复储能和返还能量，绕线铜损仍按 $I^2R$ 估算，带铁心的线圈还要考虑磁滞和涡流损耗。若直接量真实线圈端电压，它的相位一般不到理想模型中的 $90^\circ$。
:::

## 二、正弦量的三要素，以及「有效值」到底指什么

**💡【初识·直觉层】** 摆钟有摆多远、多久摆一圈、从哪里起步三个信息。交流有效值回答另一个问题：换成多大的直流，才能让同一个电阻在相同时间内发出一样多的热？

<PhasorLessonFigure kind="heat" />

**📐【进阶·原理与解题层】** 对正弦电压，$u(t)=U_m\sin(\omega t+\psi)$，其中 $U_m$ 是峰值、$\omega=2\pi f=2\pi/T$ 是角频率、$\psi$ 是初相位。有效值为 $U=U_m/\sqrt2$。

1. **找幅。** 读波形峰值 $U_m$，或在对称正弦波上用峰峰值除以二。
2. **找周期和起点。** 两相邻峰间隔为 $T$。在 $t=0$ 同时读电压和上升/下降趋势，以确定初相所在象限。
3. **挑对数值。** RMS 用于电阻发热与功率；峰值用于耐压核对；问具体时刻就代入 $u(t)$。例如 $220\ \text{V}_{\mathrm{RMS}}$ 的正弦电压峰值约为 **311 V**。

| 量 | 220 V、50 Hz 正弦电压 |
| --- | --- |
| 周期 $T$、角频率 $\omega$ | 20 ms、约 314 rad/s |
| 有效值 $U$、幅值 $U_m$ | 220 V、约 311 V |
| 全周期平均值 | 0 V，正负半周相消 |

::: details 🧮 查看数学积分推导（选读）
同一个电阻 $R$，一个周期内的交流热量与等效直流热量相等：

$$
\frac{1}{R}\int_0^T u^2(t)\,dt=\frac{U^2T}{R},
\qquad
U=\sqrt{\frac{1}{T}\int_0^T u^2(t)\,dt}.
$$

代入 $u(t)=U_m\sin(\omega t+\psi)$ 后，用 $\sin^2 x=(1-\cos 2x)/2$。整周期上余弦项积分为零，故 $U^2=U_m^2/2$。这个推导也解释了为什么任何周期波形都能用均方根定义，而只有正弦波可以直接用峰值除以 $\sqrt2$。
:::

::: details ⚙️【高阶·工程实践层】True-RMS 表实际算什么
数字 True-RMS 表可对采样值平方、求均值再开方。平均值响应表通常测整流平均值，再按正弦波的比例换算，遇到削顶或脉冲可能误读。读非正弦波时要同时核对仪表带宽、峰值因数，以及量程含不含直流分量。参见 [Fluke：何时需要 True-RMS 万用表](https://www.fluke.com/en-us/learn/blog/digital-multimeters/when-do-you-need-a-true-rms-multimeter)。
:::

## 三、两个 10 V 为什么不是 20 V

**💡【初识·直觉层】** 两个人推一辆车，朝同一方向最省力，朝相反方向会抵消。两个同频电压也一样，只是这里的“方向”表示时间相位。

**📐【进阶·原理与解题层】** 当 $U_1$、$U_2$ 都用有效值时，应用余弦定理：

$$
U=\sqrt{U_1^2+U_2^2+2U_1U_2\cos\varphi}.
$$

1. **统一模的约定。** 如果题给峰值，先都除以 $\sqrt2$，再与仪表读数比较。
2. **用同一基准减初相。** $\varphi=\psi_2-\psi_1$；求模可只取夹角大小。
3. **用边界值复核。** 同相取和、反相取差的绝对值、正交按勾股合成。两个 10 V 在这三种情况下分别得到 **20 V、0 V、14.14 V**。

::: danger ⛔ 最高频错误：有效值直接相加
两个 10 V 相差 $90^\circ$，总有效值是 **14.14 V**。只有两者同相时，才得到 **20 V**。基尔霍夫定律允许直接加的是**同一时刻的瞬时值**，或带有相位的同频相量。
:::

::: details ⚙️【高阶·工程实践层】发电机并网为什么还要看相位
发电机的电压与电网幅值相等时，相位不同仍会让两边在同一时刻存在电压差。工程上的同期装置因此同时关注频率、电压幅值和相角，三相系统还要核对相序。偏差会在接入时产生冲击电流和电磁转矩。参见 [施耐德电气：电源同步](https://productinfo.se.com/emol_functional_specifications/doca0371_emol_functionalspecifications/EN/DOCA0371_EMOL_Functional_Specifications_DD00895900)。
:::

## 四、先认这个字母：$j$ 是虚数单位，不是电流

**💡【初识·直觉层】** 把指针旋转一格：乘 $j$ 就是逆时针转 $90^\circ$，连续转两次便指向原来的反方向。

<PhasorLessonFigure kind="rotate" />

**📐【进阶·原理与解题层】** 若 $z=a+jb$，那么 $jz=-b+ja$。

1. 把原向量读成坐标 $(a,b)$。
2. 乘 $j$ 后换成 $(-b,a)$，即交换坐标并把新实部变号。
3. 用模长不变来复核。例如 $3+j4$ 旋转后得到 $-4+j3$，两者的模都为 5。

::: details ⚙️【高阶·工程实践层】为什么求导带出 jω
$\sin$ 求导会变成提前四分之一周期的 $\cos$，幅值再乘 $\omega$。借助 $e^{j\omega t}$ 的表达，求导就对应相量乘以 $j\omega$；同频正弦量的积分对应除以 $j\omega$。电感与电容的相位正从这里来。
:::

## 五、复数的五件工具

**💡【初识·直觉层】** 报给别人一个坐标，可以说“往东 3、往北 4”，也可以说“朝东北偏上走 5”。同一个复数也有直角坐标和极坐标两套写法。

**📐【进阶·原理与解题层】** 对 $z=a+jb=r\angle\theta$，有 $r=\sqrt{a^2+b^2}$、$\theta=\operatorname{atan2}(b,a)$；反过来 $a=r\cos\theta$、$b=r\sin\theta$。

1. **先选表示。** 加减用代数型，实部和虚部各做各的；乘除用极坐标，模乘除、角加减。
2. **保留坐标符号。** $3+j4=5\angle53.1^\circ$，$-3-j4=5\angle(-126.9^\circ)$。模相同，方向相反。
3. **换回去验算。** 例：$5\angle53.1^\circ \times 2\angle30^\circ =10\angle83.1^\circ$，换回约 $1.20+j9.93$。两数平方和的平方根应回到 10。

<PhasorLessonFigure kind="quadrant" />

::: warning ⚠ 幅角陷阱：arctan 只知道斜率
$(-4)/(-3)=4/3$，直接求反正切得到 **+53.1°**，但 $-3-j4$ 在第三象限，主值是 **−126.9°**。优先用 **$\operatorname{atan2}(b,a)$**。手算先定象限；若实部为 0，直接从虚轴读 $\pm90^\circ$；原点的幅角未定义。
:::

::: details ⚙️【高阶·工程实践层】角度跳到 −180° 怎么办
示波器或数值工具常把相位限制在一个主值区间，于是角度穿过 $180^\circ$ 会跳到 $-180^\circ$ 一侧。比较两路接近的相位时，看按 $360^\circ$ 取模后的最小夹角；画连续频率响应时可先展开相位。
:::

## 六、相量：把两个数装进一个复数

**💡【初识·直觉层】** 两根指针同速旋转，可以挑同一时刻拍照。照片里的长度和朝向就足够记录每条正弦波的有效值与起步相位。

<PhasorSumLab />

**📐【进阶·原理与解题层】** 本章按正弦基准写 $u(t)=\sqrt2\,U\sin(\omega t+\psi)\leftrightarrow\dot U=U\angle\psi$。固定相量 $\dot U$ 不含时间；实验左图把它乘 $e^{j\omega t}$ 来展示旋转，取虚轴投影并乘 $\sqrt2$ 得到右图的瞬时电压。

1. **写有效值。** 对峰值型表达式先除 $\sqrt2$；若输入已是 RMS，直接取作模。
2. **找初相角。** 统一正弦基准和计时零点，再写成 $U\angle\psi$。
3. **化简并按需还原。** 求和时转 $a+jb$ 分别相加；求电流时用 $\dot I=\dot U/Z$。若题目要时间函数，再把结果乘回 $\sqrt2$ 并补上共同的 $\omega t$。

::: details ⚙️【高阶·工程实践层】把微积分变成代数
正弦稳态下的线性电路，各支路都用同一频率计算。瞬时 KCL、KVL 的同频正弦分量逐项匹配，于是 $\sum \dot I=0$、$\sum \dot U=0$；求导变成乘 $j\omega$，积分变成除 $j\omega$。串联常选电流为参考，并联常选端电压。
:::

## 七、三种元件的相量关系

**💡【初识·直觉层】** 电阻的电压跟着电流同步变化；线圈的电压在电流变化最快时最大；电容先有电流积累电荷，端电压随后才升起来。

<PhasorElementTabs />

**📐【进阶·原理与解题层】** 以下相位均以 $\dot I$ 为参考，条件为理想元件与同频正弦稳态。

| 元件 | 相量方程 | 电压相对于电流 |
| --- | --- | --- |
| 电阻 $R$ | $\dot U_R=R\dot I$ | 同相 |
| 电感 $L$ | $\dot U_L=j\omega L\dot I$ | 超前 $90^\circ$ |
| 电容 $C$ | $\dot U_C=\dfrac{1}{j\omega C}\dot I$ | 滞后 $90^\circ$ |

1. **先同一参考。** 串联各元件电流相同，把公共的 $\dot I$ 摆在 $0^\circ$。
2. **算阻抗。** $Z_R=R$、$Z_L=j\omega L$、$Z_C=-j/(\omega C)$，大小都用 Ω。
3. **乘 $\dot I$ 再相加。** $R$ 压降在横轴，$L$、$C$ 的压降朝虚轴相反方向。检查相量和的模与角，分别对应总电压有效值和相位。

::: details 🧮 查看 R/L/C 的微积分关系（选读）
由 $u_R=Ri$，有 $\dot U_R=R\dot I$。由 $u_L=L\,di/dt$，有 $\dot U_L=j\omega L\dot I$。由 $i_C=C\,du_C/dt$，先写 $\dot I_C=j\omega C\dot U_C$，再移项得 $\dot U_C=\dot I_C/(j\omega C)=-j\dot I_C/(\omega C)$。
:::

::: details ⚙️【高阶·工程实践层】实际元件的角度会偏
线圈的绕线电阻给阻抗加上实部，电压与电流的夹角通常小于 $90^\circ$。电容的 ESR 会让相位趋近于 0°，寄生电感则可能在自谐振频率以上主导。仪表上的相角要结合测量频率与接线判断。
:::

## 八、五道例题

五道题按难度排：前两道是纯换写与相加，第三道考读图，第四道考概念，第五道落到 220 V 的真电路上，顺便把第一节那三只表的账结掉。

<section class="phasor-example">

### 例 1 · 瞬时表达式 ↔ 相量（必会互换） {#ex-phasor-1}

**题目**　(a) 已知 $i(t)=10\sqrt2\sin(314t-60^\circ)$ A，写相量。(b) 已知 $\dot U=220\angle 30^\circ$ V、$f=50$ Hz，写瞬时表达式。

<FigBox title="两个方向都要会走" kind="结构" note="左边是时域，右边是相量域。注意两个方向的换算不对称：去的时候除 √2，回来的时候乘 √2，这是漏算最多的一步。">

<svg viewBox="0 0 470 180" role="img" aria-label="时域表达式与相量之间的双向换算框图：时域除以根号二取初相位得相量，相量乘根号二补回频率得瞬时表达式">
<defs>
  <marker id="ph-ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--vp-c-brand-1)" />
  </marker>
</defs>
<g font-size="12" fill="var(--vp-c-text-1)">
  <rect x="18" y="52" width="170" height="64" rx="8" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-brand-1)" stroke-width="1.8" />
  <text x="103" y="78" text-anchor="middle">时域</text>
  <text x="103" y="98" text-anchor="middle" fill="var(--vp-c-text-3)">u(t) = √2·U·sin(ωt+ψ)</text>
  <rect x="282" y="52" width="170" height="64" rx="8" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-brand-1)" stroke-width="1.8" />
  <text x="367" y="78" text-anchor="middle">相量域</text>
  <text x="367" y="98" text-anchor="middle" fill="var(--vp-c-text-3)">U̇ = U∠ψ（模为有效值）</text>
  <line x1="190" y1="72" x2="280" y2="72" stroke="var(--vp-c-brand-1)" stroke-width="1.6" marker-end="url(#ph-ab)" />
  <text x="235" y="64" text-anchor="middle">÷√2</text>
  <line x1="280" y1="98" x2="190" y2="98" stroke="var(--vp-c-brand-1)" stroke-width="1.6" marker-end="url(#ph-ab)" />
  <text x="235" y="116" text-anchor="middle">×√2 并补回 ω</text>
  <text x="235" y="152" text-anchor="middle" fill="var(--vp-c-text-3)">ψ 在两个方向上都照抄，不取负、不加 90°</text>
</g>
</svg>

</FigBox>

::: details 查看解题步骤与验算
**起手判断**　两个方向都要走，但只有一个动作容易错，就是模的换算。相量的模是有效值，瞬时表达式前面挂的是幅值，中间差的永远是那个 $\sqrt2$。相位不参与换算，直接照抄。

**计算步骤**

1. （a）对照 $i=\sqrt2 I\sin(\omega t+\psi_i)$：$I_m=10\sqrt2$、$\omega=314$、$\psi_i=-60^\circ$。*（为什么先对照标准形式：只有标准形式才能一眼读出三个数，缺项时先补成标准形式。）*
2. 模取有效值：$I=10\sqrt2/\sqrt2=10$ A，角照抄，得 $\dot I=10\angle{-60^\circ}$ A。
3. （b）模已是有效值，还原时前面补 $\sqrt2$：

$$
u(t)=\sqrt2\times220\sin(2\pi\times50\,t+30^\circ)=311\sin(314t+30^\circ)\ \text{V}
$$

**验算**：把 (b) 的结果再转回相量，模 $311/\sqrt2=220$ V、角 $30^\circ$，回到 $\dot U=220\angle30^\circ$ ✓。来回一趟必须闭环，这是检查 $\sqrt2$ 有没有漏的唯一办法。
:::

</section>

<section class="phasor-example">

### 例 2 · 同频正弦量求和（相量法标准考题） {#ex-phasor-2}

**题目**　$u_1=10\sin(\omega t+30^\circ)$ V、$u_2=10\sin(\omega t-60^\circ)$ V，求 $u=u_1+u_2$。

<FigBox title="两个相量首尾相接，合成量是对角线" kind="结构" note="虚线补出平行四边形。两量等长、夹角 90°，所以合成量落在角平分线上——相位正好是两个初相位的中间值 (−15°)，长度是 10√2。">

<svg viewBox="0 0 470 260" role="img" aria-label="相量合成图：U1 在 30 度、U2 在负 60 度，合量 14.14 在负 15 度">
<defs>
  <marker id="ph-p1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--vp-c-brand-1)" />
  </marker>
  <marker id="ph-p2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--vp-c-text-3)" />
  </marker>
</defs>
<g font-size="12" fill="var(--vp-c-text-1)">
  <line x1="30" y1="145" x2="440" y2="145" stroke="var(--vp-c-divider)" stroke-width="1" stroke-dasharray="4 4" />
  <line x1="90" y1="145" x2="159" y2="105" stroke="var(--vp-c-text-2)" stroke-width="1.8" marker-end="url(#ph-p2)" />
  <line x1="90" y1="145" x2="130" y2="214" stroke="var(--vp-c-text-2)" stroke-width="1.8" marker-end="url(#ph-p2)" />
  <line x1="90" y1="145" x2="199" y2="174" stroke="var(--vp-c-brand-1)" stroke-width="2.4" marker-end="url(#ph-p1)" />
  <line x1="159" y1="105" x2="199" y2="174" stroke="var(--vp-c-text-3)" stroke-width="1.1" stroke-dasharray="4 3" />
  <line x1="130" y1="214" x2="199" y2="174" stroke="var(--vp-c-text-3)" stroke-width="1.1" stroke-dasharray="4 3" />
  <text x="164" y="98">U₁ = 10∠30°</text>
  <text x="134" y="232">U₂ = 10∠−60°</text>
  <text x="206" y="184">U = 14.14∠−15°</text>
  <text x="96" y="132" fill="var(--vp-c-text-3)">30°</text>
  <text x="106" y="162" fill="var(--vp-c-text-3)">−60°</text>
  <text x="330" y="30" text-anchor="end" fill="var(--vp-c-text-3)">比例尺：8 px = 1 V</text>
</g>
</svg>

</FigBox>

::: details 查看解题步骤与验算
**起手判断**　题给的是幅值 $10$，所以整题都用幅值做模，最后不必再除以 $\sqrt2$。两量相位差 $30^\circ-(-60^\circ)=90^\circ$，属于正交情形，合成幅值应当是 $10\sqrt2$。先有这个预期，算出来不对就知道哪一步错了。

**计算步骤**

1. 写相量（用幅值做模）：$\dot U_{1m}=10\angle30^\circ=8.66+j5.00$，$\dot U_{2m}=10\angle{-60^\circ}=5.00-j8.66$。*（为什么先转代数型：只有代数型才能把实部、虚部分开相加，极坐标不能直接加。）*
2. 代数型相加：$\dot U_m=(8.66+5.00)+j(5.00-8.66)=13.66-j3.66$。
3. 转回极坐标：

$$
\vert\dot U_m\vert=\sqrt{13.66^2+3.66^2}=14.14\ \text{V}, \qquad \psi=\arctan\frac{-3.66}{13.66}=-15^\circ
$$

$$
u=14.14\sin(\omega t-15^\circ)\ \text{V}
$$

**验算**：用余弦定理独立算一遍，$U_m=\sqrt{10^2+10^2+2\times10\times10\cos90^\circ}=10\sqrt2=14.14$ ✓。再补一个常识检查：两个等长相量夹角 90°，合成量必在角平分线上，$(30^\circ-60^\circ)/2=-15^\circ$ ✓。

如果直接加会怎样：$10+10=20$ V，与正确答案 14.14 V 差 41%，而且相位信息全丢了。
:::

</section>

<section class="phasor-example">

### 例 3 · 从波形读三要素（工程读图题） {#ex-phasor-3}

**题目**　示波器测得某电压：波峰 100 V，周期 10 ms，$t=0$ 时 $u=50$ V 且正在上升。写瞬时表达式和相量。

<FigBox title="波形上的三个读数：峰值、周期、t=0 的值与趋势" kind="波形" note="峰值给出幅值，相邻两个峰之间给出周期；t=0 时的高度给出初相位的正弦值，上升还是下降决定取哪一个解。">

<svg viewBox="0 0 480 250" role="img" aria-label="正弦波形：峰值 100 伏，周期 10 毫秒，t 等于 0 时 u 等于 50 伏且正在上升">
<defs>
  <marker id="ph-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--vp-c-text-3)" />
  </marker>
</defs>
<g font-size="11.5" fill="var(--vp-c-text-1)">
  <line x1="34" y1="120" x2="470" y2="120" stroke="var(--vp-c-divider)" stroke-width="1.2" />
  <line x1="40" y1="210" x2="40" y2="34" stroke="var(--vp-c-divider)" stroke-width="1.2" />
  <polyline fill="none" stroke="var(--vp-c-brand-1)" stroke-width="2" points="40.0,166.8 46.0,159.9 52.0,152.4 58.0,144.4 64.0,136.0 70.0,127.3 76.0,118.5 82.0,109.8 88.0,101.2 94.0,92.9 100.0,85.0 106.0,77.7 112.0,71.0 118.0,65.1 124.0,60.1 130.0,56.1 136.0,53.0 142.0,51.0 148.0,50.1 154.0,50.2 160.0,51.5 166.0,53.9 172.0,57.3 178.0,61.7 184.0,67.0 190.0,73.2 196.0,80.1 202.0,87.6 208.0,95.6 214.0,104.0 220.0,112.7 226.0,121.5 232.0,130.2 238.0,138.8 244.0,147.1 250.0,155.0 256.0,162.3 262.0,169.0 268.0,174.9 274.0,179.9 280.0,183.9 286.0,187.0 292.0,189.0 298.0,189.9 304.0,189.8 310.0,188.5 316.0,186.1 322.0,182.7 328.0,178.3 334.0,173.0 340.0,166.8 346.0,159.9 352.0,152.4 358.0,144.4 364.0,136.0 370.0,127.3 376.0,118.5 382.0,109.8 388.0,101.2 394.0,92.9 400.0,85.0 406.0,77.7 412.0,71.0 418.0,65.1 424.0,60.1 430.0,56.1 436.0,53.0 442.0,51.0 448.0,50.1 454.0,50.2 460.0,51.5" />
  <line x1="100" y1="85" x2="100" y2="120" stroke="var(--vp-c-text-3)" stroke-width="1" stroke-dasharray="3 3" />
  <circle cx="100" cy="85" r="3" fill="var(--vp-c-brand-1)" />
  <text x="104" y="106">u(0) = 50 V ↑</text>
  <line x1="148" y1="50" x2="148" y2="34" stroke="var(--vp-c-text-3)" stroke-width="1" stroke-dasharray="3 3" />
  <text x="152" y="44">U_m = 100 V</text>
  <line x1="148" y1="218" x2="448" y2="218" stroke="var(--vp-c-text-3)" stroke-width="1" marker-start="url(#ph-t)" marker-end="url(#ph-t)" />
  <text x="298" y="236" text-anchor="middle">T = 10 ms</text>
  <text x="34" y="134" text-anchor="end" fill="var(--vp-c-text-3)">0</text>
  <text x="46" y="30" fill="var(--vp-c-text-3)">u/V</text>
  <text x="468" y="136" text-anchor="end" fill="var(--vp-c-text-3)">t</text>
</g>
</svg>

</FigBox>

::: details 查看解题步骤与验算
**起手判断**　这类题不考计算，考的是哪个数对应三要素中的哪一个。峰值对应幅值，两个相邻峰的间隔对应周期，$t=0$ 的高度和斜率对应初相位。三样取齐，答案唯一。

**计算步骤**

1. 幅值 $U_m=100$ V → 有效值 $U=100/\sqrt2=70.7$ V。*（先分清楚后面写相量时要用有效值，所以这一步不能省。）*
2. $T=10$ ms → $f=1/T=100$ Hz → $\omega=2\pi f=628$ rad/s。
3. 初相位：$u(0)=100\sin\psi=50$，得 $\sin\psi=0.5$，两个解 $30^\circ$ 与 $150^\circ$；题目说正在上升，取 $30^\circ$。*（为什么另一个解不行：$150^\circ$ 附近 $\cos\psi<0$，对应下降段。）*

$$
u(t)=100\sin(628t+30^\circ)\ \text{V}, \qquad \dot U=70.7\angle30^\circ\ \text{V}
$$

**验算**：$t=0$ 代入得 $100\sin30^\circ=50$ V ✓；求导 $u^{\prime}(0)=100\omega\cos30^\circ>0$，确实是上升 ✓；峰值应出现在相位 $90^\circ$ 处，即 $t=(90^\circ-30^\circ)/360^\circ\times10=1.67$ ms，与图上第一个峰的位置对得上 ✓。
:::

</section>

<section class="phasor-example">

### 例 4 · 概念辨析（判断题高频） {#ex-phasor-4}

**题目**　判断下列说法对错并说明理由。(a) 两个正弦电压频率不同，也可以画在同一张相量图上比较相位。(b) 相量 $\dot U$ 是一个随时间旋转的矢量。(c) 相量等于瞬时值，只是写法不同。

<FigBox title="能画 / 不能画，差别只在频率是否相同" kind="结构" note="左：同频时两个相量的夹角恒等于相位差，画在纸上永远是那个角度。右：异频时相位差本身随时间变化，图上画出来的角度到下一个瞬间就作废了。">

<svg viewBox="0 0 460 200" role="img" aria-label="对比图：同频两个相量夹角固定可画，异频两个相量夹角随时间变化不可画">
<defs>
  <marker id="ph-c1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--vp-c-brand-1)" />
  </marker>
</defs>
<g font-size="11.5" fill="var(--vp-c-text-1)">
  <text x="114" y="22" text-anchor="middle" font-weight="700">同频：夹角固定，可以画</text>
  <rect x="16" y="34" width="196" height="152" rx="8" fill="none" stroke="var(--vp-c-divider)" />
  <line x1="56" y1="166" x2="156" y2="166" stroke="var(--vp-c-brand-1)" stroke-width="2" marker-end="url(#ph-c1)" />
  <line x1="56" y1="166" x2="106" y2="79" stroke="var(--vp-c-text-2)" stroke-width="2" marker-end="url(#ph-c1)" />
  <path d="M 102 166 A 46 46 0 0 0 79 126.2" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.2" />
  <text x="108" y="152" fill="var(--vp-c-text-3)">φ 恒定</text>
  <text x="114" y="178" text-anchor="middle" fill="var(--vp-c-text-3)">夹角就是相位差</text>
  <text x="344" y="22" text-anchor="middle" font-weight="700">异频：夹角随时间变，不能画</text>
  <rect x="246" y="34" width="196" height="152" rx="8" fill="none" stroke="var(--vp-c-divider)" />
  <line x1="286" y1="166" x2="386" y2="166" stroke="var(--vp-c-brand-1)" stroke-width="2" marker-end="url(#ph-c1)" />
  <line x1="286" y1="166" x2="336" y2="79" stroke="var(--vp-c-text-2)" stroke-width="2" marker-end="url(#ph-c1)" />
  <path d="M 332 166 A 46 46 0 0 0 309 126.2" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.2" stroke-dasharray="4 3" />
  <text x="340" y="152" fill="var(--vp-c-text-3)">φ(t) 在变</text>
  <text x="344" y="178" text-anchor="middle" fill="var(--vp-c-text-3)">没有固定的夹角</text>
</g>
</svg>

</FigBox>

::: details 查看解题步骤与验算
**起手判断**　三道题问的是同一件事，相量到底存了什么、丢了什么。抓住一句：相量只存有效值和初相位，频率是被同频假设从外部固定住的参数，不在相量里。所以相量一旦离开「同频」这个前提就没有意义。

**逐项辨析**

(a) 错。相量图上相量之间的夹角代表相位差，而不同频率的两个量，相位差 $\varphi(t)=(\omega_1-\omega_2)t+(\psi_1-\psi_2)$ 本身随时间变化，没有固定值可画。相量图只对同频量有意义。

(b) 错。相量是复数，是一对固定的数，一个模一个幅角。「旋转相量」是理解其来历的教学模型：真正随时间旋转的是 $U_me^{j(\omega t+\psi)}$，相量是以有效值为模的参考快照，并且保留初相位。快照不会自己转。

(c) 错。理由同 (b)。相量携带的是有效值加初相位，丢掉了随时间变化这部分信息，因为频率已被同频假设定死，不需要携带。所以 $\dot U\neq u(t)$，两者不是同一种东西的两种写法，而是同一个物理量的两个不同侧面。

**验算**（反证）：如果 (c) 成立，那么 $\dot U$ 应当能直接代入 $u=Ri$ 算出瞬时值；但 $\dot U$ 不含 $t$，代入后右边与时间无关，与「电压随时间正弦变化」矛盾 ✓。
:::

</section>

<section class="phasor-example">

### 例 5 · RLC 串联：用相量法算电流与各元件电压 {#ex-phasor-5}

**题目**　$R=6\ \Omega$ 的电感线圈（$L=44.6$ mH）与 $C=530\ \mu$F 串联，接在 $220$ V、50 Hz 的正弦电源上。求电流相量、各元件电压，并验证 KVL。

<CircuitFig kind="rlc-series" title="串联 RLC：同一电流，三个电压相量按相位差摆放" note="电源电压是三个元件电压的矢量和，不是代数和——这就是「220 V 加不出 220 V」的地方。" />

::: details 查看解题步骤与验算
**起手判断**　这是第一次把相量法用到真电路上。方法选择很清楚：串联电路电流相同。计算时以题给电源电压为参考，先算总阻抗，再求公共电流。全程只做复数乘除，不解微分方程。

**计算步骤**

1. 算两个电抗（$X_L$、$X_C$ 是感抗与容抗，单位都是 Ω）：

$$
X_L=\omega L=314\times44.6\times10^{-3}=14\ \Omega, \qquad X_C=\frac{1}{\omega C}=\frac{1}{314\times530\times10^{-6}}=6\ \Omega
$$

2. 写总阻抗 $Z=R+j(X_L-X_C)=6+j(14-6)=6+j8\ \Omega$，转极坐标 $Z=10\angle53.1^\circ\ \Omega$。*（为什么电抗要相减：电感电压超前 90°、电容电压滞后 90°，两个 $j$ 方向相反，在复平面上互相抵消一部分。）*
3. 设电源电压为参考相量 $\dot U=220\angle0^\circ$ V，则

$$
\dot I=\frac{\dot U}{Z}=\frac{220\angle0^\circ}{10\angle53.1^\circ}=22\angle{-53.1^\circ}\ \text{A}
$$

4. 各元件电压，同一个 $\dot I$ 分别乘三种阻抗：

$$
\dot U_R=R\dot I=6\times22\angle{-53.1^\circ}=132\angle{-53.1^\circ}\ \text{V}
$$

$$
\dot U_L=jX_L\dot I=14\angle90^\circ\times22\angle{-53.1^\circ}=308\angle36.9^\circ\ \text{V}
$$

$$
\dot U_C=-jX_C\dot I=6\angle{-90^\circ}\times22\angle{-53.1^\circ}=132\angle{-143.1^\circ}\ \text{V}
$$

**验算**（KVL 相量相加）：$132\angle{-53.1^\circ}+308\angle36.9^\circ+132\angle{-143.1^\circ}$。先把三个都写成代数型：$79.2-j105.6$、$246.4+j184.8$、$-105.6-j79.2$，实部 $79.2+246.4-105.6=220.0$，虚部 $-105.6+184.8-79.2=0$，得 $220+j0$，正好等于电源电压 ✓。几何上更好看：$\sqrt{132^2+(308-132)^2}=\sqrt{17424+30976}=220$ V ✓。

两个反直觉结果值得留意：电流滞后电压 $53.1^\circ$，是感性；而 $U_L=308$ V 比电源电压 220 V 还大。串联谐振附近这很常见，所以电感、电容的耐压要单独考核，不能按电源电压选。

回到第一节那三只表：若电阻上 60 V、电感上 80 V，两者相位差正好 $90^\circ$，总电压就是 $\sqrt{60^2+80^2}=100$ V。140 V 是把两个有效值作为同相量相加的结果。这个电路的总有效值是 100 V，瞬时峰值约为 141.4 V。
:::

</section>

五道题走完，动作已经齐了：换写、相加、读图、辨析、上电路，最后一道落在 220 V 的真电路上。这些动作回到真实场合，决定的是仪表怎么读、器件怎么选、发电机怎么并网。

## 九、相量法什么时候不能用

**💡【初识·直觉层】** 两只钟走得一样快，分针的夹角才能一直保持。不同频率的波形没有固定的相位差。

**📐【进阶·原理与解题层】** 先用三个问题确认条件：

1. **是否同频？** 同频相量可以直接合成；异频分量各自列式、回时域叠加。
2. **是否线性、已进入稳态？** 一次频率的相量解只描述相应的正弦稳态响应。开关暂态或铁心饱和需要另建模型。
3. **是否用同一标尺？** 峰值与有效值的比为 $\sqrt2$；角度描述的是时间相位。全题统一单位、正弦基准和计时起点。

::: details ⚙️【高阶·工程实践层】含谐波时怎么继续算
线性网络可按频率分别建立相量方程。例如同一电感在三次谐波下的感抗是基波的三倍。求出各次谐波后恢复为各自的时间表达式再相加；非线性元件产生哪些谐波，则需由模型或测量确定。
:::
