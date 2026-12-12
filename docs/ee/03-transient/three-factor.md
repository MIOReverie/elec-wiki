---
title: 07 · 三要素法 RC / RL
description: 从初值、终值和时间常数画出一阶响应，比较充放电、恒流激励和断电续流。
---

<script setup>
import StudyPanel from '../../.vitepress/theme/components/circuit-study/StudyPanel.vue'
import ThreeElementLab from '../../.vitepress/theme/components/three-element/ThreeElementLab.vue'
import { figures } from '../../.vitepress/theme/components/three-element/response'
</script>

# 07 · 三要素法 RC / RL

<Meta time="50 min" level="核心" />

一只电容从 4 V 向 12 V 充电。若按刚接通时的速度一直充，2 ms 就够了。可到 2 ms，电压表只读到 **9.06 V**。剩下的时间花在哪儿了？

## 一、把剩下的距离写成指数

对于换路后参数不变、受直流激励且有稳定终值的线性一阶电路，令 $f$ 表示待求的电压或电流。三个数就能确定换路后的曲线。

$$
\boxed{f(t)=f(\infty)+[f(0^+)-f(\infty)]e^{-t/\tau}},\quad t\ge0
$$

$f(0^+)$ 是新电路的起点，$f(\infty)$ 是最终停靠值，$\tau$ 是时间常数，单位为秒。每过一个 $\tau$，剩余差值都缩小到上一次的 $1/e$。

<ThreeElementLab />

先按「回放换路」，再停在 $1\tau$。电阻两端的电压随充电不断下降，电流变小，曲线逐渐变平。沿最初的切线才能在 $\tau$ 时碰到终值线，真实曲线此时只完成了总变化的 63.2%。

<StudyPanel v-bind="figures.sum" />

暂态项的系数允许为负。把 $t=0$ 和 $t\to\infty$ 分别代入，若得不到起点和终点，应先查括号里的减法顺序。

## 二、草稿纸上的三步法

1. **求初值。** 用旧电路求 $u_C(0^-)$ 或 $i_L(0^-)$，按[换路定则](./elements.md)带到新电路。若问的是电阻电流或电感电压，必须再列新图的 KCL 或 KVL。
2. **求终值。** 按新开关位置画直流稳态图，电容开路、电感短路。保留独立源，求同一个量，方向也保持一致。
3. **求时间常数。** 仍用新拓扑，移去储能元件，独立电压源短路、独立电流源开路。由端口向内看，得到 $R_{eq}$ 后代入下式。有受控源时保留控制关系，必要时[外加测试源](../02-methods/theorems.md)。

$$
\tau_{RC}=R_{eq}C,\qquad \tau_{RL}=\frac{L}{R_{eq}}.
$$

<StudyPanel v-bind="figures.port" />

例如左图若接 500 μF，$\tau=2\times500\times10^{-6}=1$ ms。右图若接 6 mH，$\tau=6/3=2$ ms。增大同一个等效电阻，RC 变慢，RL 却变快。

::: warning 终值图和求电阻的图不能混用
求终值时独立源仍工作。求时间常数时才把独立源置零。指数中的时间单位必须一致，若时间常数是 2 ms，指数可以写成 $-t/(2\,\mathrm{ms})$，用秒计时才写 $-500t$。
:::

## 三、从一条曲线读出另一条

<StudyPanel v-bind="figures.jump" />

串联 RC 充电时，电阻电流等于电容电流。对零初压且新电源为 $E$ 的情况，

$$
u_C=E(1-e^{-t/RC}),\qquad i_C=\frac{E-u_C}{R}=\frac ER e^{-t/RC}.
$$

初压为零、新激励非零叫**零状态响应**。新激励为零、靠旧储能维持的是**零输入响应**。两者都有时，利用线性叠加得到 $u_C=U_0e^{-t/RC}+E(1-e^{-t/RC})$。这里的零状态项也含有指数，不能把它直接等同于稳态项。

| 时刻 | 剩余差值 | 已完成变化 |
| --- | ---: | ---: |
| $\tau$ | 36.79% | 63.21% |
| $3\tau$ | 4.98% | 95.02% |
| $5\tau$ | 0.67% | 99.33% |

::: warning 进入阴影区是否够用要看误差要求
若规定相对初始差值的误差不超过 1%，需 $t\ge\tau\ln100\approx4.605\tau$。初终值相同则没有过渡幅度，也无法由水平线读出唯一的切线交点。
:::

## 四、电感断电后，电流往哪里走

<StudyPanel v-bind="figures.fly" />

电流原来由上向下。断开后，电感为了维持原电流，会使下端电位升高。若把导通的续流二极管近似为短路，线圈电阻是 $R$，则 $L\,\mathrm di/\mathrm dt+Ri=0$，电流按 $I_0e^{-Rt/L}$ 衰减。没有闭合回路时，不能把断口的无穷大电阻直接代进这个公式。

<details>
<summary>选读 · 初始切线为什么恰好交在一个时间常数处？</summary>

令 $g=f-f(\infty)$。一阶方程 $\tau g'+g=0$ 给出 $g(t)=g(0^+)e^{-t/\tau}$，初始斜率为 $[f(\infty)-f(0^+)]/\tau$。切线要跨过全部差值，所需时间就是差值除以斜率，等于 $\tau$。含两个独立储能状态的网络通常有两个自然模态，可能振荡，单一指数无法概括。

</details>

<details>
<summary>选读 · 同一个 RC 网络怎样近似微分或积分？</summary>

对串联 RC，输入为 $u_i$。当信号频带内 $\omega RC\ll1$，取电阻电压可得 $u_R\approx RC\,\mathrm du_i/\mathrm dt$。当 $\omega RC\gg1$，取电容电压可得 $u_C\approx\int u_i\,\mathrm dt/(RC)$，还要考虑初始条件。实际二极管有正向压降，续流过程需要按导通、截止分段处理。

</details>

## 五、四道典型例题

### 例 1 · 零输入放电到阈值

12 V 的 500 μF 电容经 4 Ω 放电，多久降到 3 V？

::: details 三步解答 · 找端点、写指数、取对数
1. 初值 12 V，终值 0 V。
2. $\tau=4\times500\,\mu\mathrm F=2$ ms，故 $u_C=12e^{-t/(2\,\mathrm{ms})}$ V。
3. $3/12=e^{-t/\tau}$，得 $t=2\ln4$ ms，约 2.77 ms。
:::

### 例 2 · 充电电路带并联负载

12 V 经 6 Ω 接到一个结点，结点对地并联 3 Ω 和零初压的 500 μF 电容。求 1 ms 时的电压。

::: details 三步解答 · 分压、并联、代入
1. 初值 0 V，终值由分压得 $12\times3/9=4$ V。
2. 电源短接后 $R_{eq}=6\parallel3=2$ Ω，故 $\tau=1$ ms。
3. $u_C(1\,\mathrm{ms})=4(1-e^{-1})\approx2.53$ V。
:::

### 例 3 · 全响应求电流

4 V 的 500 μF 电容经 4 Ω 改接 12 V，求充电电流和 2 ms 时的电容电压。

::: details 三步解答 · 先求电压，再由压差求电流
1. $u_C(0^+)=4$ V，$u_C(\infty)=12$ V，$\tau=2$ ms。
2. $u_C=12-8e^{-t/\tau}$ V，故 $i_C=(12-u_C)/4=2e^{-t/\tau}$ A。
3. 一个时间常数后 $u_C=12-8/e\approx9.06$ V，电流仍约 0.736 A。
:::

### 例 4 · 恒流源驱动并联 RL

3 A 恒流源在零时刻接入 4 Ω 与 8 mH 的并联组合，电感初流为零。求电感电流和端电压。

::: details 三步解答 · 先分流，再找电阻，最后用 KCL
1. 起初 3 A 全走电阻，电感电流由 0 向稳态的 3 A 增长。
2. 恒流源开路后只剩 4 Ω，$\tau=8\,\mathrm{mH}/4\,\Omega=2$ ms。
3. $i_L=3(1-e^{-t/\tau})$ A，$u_L=4(3-i_L)=12e^{-t/\tau}$ V，初始电压为 12 V。
:::

[下一节 · 正弦量与相量法](../04-ac/phasor.md)
