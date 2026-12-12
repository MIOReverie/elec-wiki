---
title: 11 · 谐振与频率特性
description: 从两只表各读 100 V 的现象出发，比较串并联谐振、半功率带宽和 RC 滤波。
---

<script setup>
import StudyPanel from '../../.vitepress/theme/components/circuit-study/StudyPanel.vue'
import ResonanceLab from '../../.vitepress/theme/components/ac-labs/ResonanceLab.vue'
import { figures } from '../../.vitepress/theme/components/ac-labs/resonance'
</script>

# 11 · 谐振与频率特性

<Meta time="50 min" level="核心" />

电源只有 10 V。电压表跨在电感两端读 100 V，移到电容两端也读 100 V。把表跨过这两个元件一起量，竟然读到 0 V。哪一步出了错？

## 一、先看抵消的是电压还是电流

三次都可能量对。串联时电流相同，电感电压超前它 90°，电容电压滞后它 90°。两个相量等长时首尾相接，恰好回到原点。电源电压全落在电阻上。并联时各支路电压相同，能互相抵消的就换成了支路电流。

<StudyPanel v-bind="figures.dual" />

理想元件、正弦稳态下，令 $\omega=2\pi f$，并联电导 $G=1/R$。分别写出

$$
Z_s=R+j(\omega L-1/\omega C),\qquad
Y_p=G+j(\omega C-1/\omega L).
$$

令虚部为零，两式都得到 $f_0=1/(2\pi\sqrt{LC})$。实验取 $L=100/(2\pi\times1000)$ H，$C=1/(2\pi\times1000\times100)$ F，谐振时两种电抗大小均为 100 Ω。为了把两种响应都画成峰，并联实验改用恒流源。

<ResonanceLab />

试把串联电阻从 10 Ω 调至 20 Ω。峰顶电流减半，单个元件的谐振电压也减半。切到并联，增大电阻，峰反而更窄。原因藏在损耗项里。

## 二、三步从元件值走到通频带

1. **找中心。** 算出 $f_0$ 和特性阻抗 $\rho=\omega_0 L=1/(\omega_0 C)=\sqrt{L/C}$。
2. **找峰值和放大倍数。** 串联 $I_{\max}=U/R$，$Q_s=\rho/R$，谐振时 $U_L=U_C=Q_sU$。并联 $U_{\max}=I_sR$，$Q_p=R/\rho$，谐振时 $I_L=I_C=Q_pI_s$。
3. **找边界。** 固定电阻的功率正比于电流或电压的平方。幅值降到峰值的 $1/\sqrt2$ 时，功率只剩一半。两交点之差 $BW=f_2-f_1=f_0/Q$，单位 Hz。

<StudyPanel v-bind="figures.width" />

::: warning 分清电源条件与相角
并联恒压时总电流最小，恒流时端电压最大。两者都来自阻抗最大。判断性质时，串联看电抗，正值为感性。并联看电纳，正值反而为容性，因为 $Z=1/Y$。
:::

<StudyPanel v-bind="figures.phase" />

::: details 选读 · 两个半功率点为什么不一定左右等距
令 $x=f/f_0$，将串联阻抗除以 $R$，或将并联导纳除以 $G$，得到相同的归一化幅值

$$
A(x)=\frac{1}{\sqrt{1+Q^2(x-1/x)^2}}.
$$

令 $Q(x-1/x)=\pm1$，取正频率解，得到 $f_{1,2}=f_0(\sqrt{1+1/(4Q^2)}\mp1/(2Q))$。所以 $f_1f_2=f_0^2$。只有窄带近似下才常用 $f_0\pm BW/2$。实际线圈若含串联损耗，并联时要先把整个线圈阻抗取倒数再求总电纳。
:::

## 三、没有谐振峰，也能选频

串联 RC 中，低频时电容几乎承受全部输入电压，高频时它的压降趋近零。输出跨电容就是低通，跨电阻就是高通。假设信号源内阻为零、输出空载，令 $H=\dot U_o/\dot U_i$，分压得

$$
H_{\rm LP}=\frac1{1+j\omega RC},\qquad
H_{\rm HP}=\frac{j\omega RC}{1+j\omega RC}.
$$

<StudyPanel v-bind="figures.rc" />

当 $X_C=R$，两者幅值都为 $1/\sqrt2$，故 $f_c=1/(2\pi RC)$。幅值用 $20\log_{10}|H|$ 表示，截止处约为 −3.01 dB。这里没有电感，截止点也没有电抗抵消。

## 四、四道典型例题

### 例 1 · 两只表能否都读 100 V

串联 $R=10$ Ω，$L=0.1$ H，$C=10$ μF，电源 10 V。求谐振频率和各元件电压。

::: details 三步解答
1. 换算 $C=10^{-5}$ F，$\omega_0=1000$ rad/s，$f_0\approx159.15$ Hz。
2. $I=10/10=1$ A，$X_L=X_C=100$ Ω。
3. $U_R=10$ V，$U_L=U_C=100$ V。以电流为参考，$10+j100-j100=10$ V。
:::

### 例 2 · 从两个交点反推中心

半功率频率为 800 Hz 和 1250 Hz。求中心、带宽和品质因数。

::: details 三步解答
1. $f_0=\sqrt{800\times1250}=1000$ Hz，算术平均会多出 25 Hz。
2. $BW=1250-800=450$ Hz。
3. $Q=1000/450\approx2.22$，与较宽的通带相符。
:::

### 例 3 · 20 mA 的电源如何供出 200 mA

并联谐振时 $R=1$ kΩ，$\rho=100$ Ω，恒流源为 20 mA。求端电压和各支路电流。

::: details 三步解答
1. $G=1$ mS，谐振时 $U=I_s/G=20$ V。
2. $I_R=20$ mA，$I_L=I_C=20/100=0.2$ A。
3. 取电压为参考，合电流为 $0.02-j0.2+j0.2=0.02$ A。支路电流放大了 10 倍。
:::

### 例 4 · 让高频干扰衰减

$R=1$ kΩ，$C=0.1$ μF，输入 2 V，频率为截止频率的 10 倍。如何接线，输出多少？

::: details 三步解答
1. 要削弱高频，取电容两端电压。
2. $RC=10^{-4}$ s，$f_c\approx1592$ Hz，故 $\omega RC=10$。
3. $U_o=2/\sqrt{101}\approx0.199$ V，与渐近线估计的 0.2 V 接近。
:::

[下一节 · 非正弦周期电路](./non-sinusoidal.md)
