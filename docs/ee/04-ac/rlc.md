---
title: 09 · RLC 串联与阻抗
description: 对照四只交流电压表和相量图，理解感容抵消、阻抗与导纳，反求工频线圈参数。
---

<script setup>
import StudyPanel from '../../.vitepress/theme/components/circuit-study/StudyPanel.vue'
import RlcImpedanceLab from '../../.vitepress/theme/components/ac-labs/RlcImpedanceLab.vue'
import { figures } from '../../.vitepress/theme/components/ac-labs/impedance'
</script>

# 09 · RLC 串联与阻抗

<Meta time="50 min" level="核心" />

电源表读 100 V，串联电阻两端 60 V，电感两端 120 V，电容两端 40 V。**为什么单只电感已经超过电源电压？** 把四个读数排成一列，恰好丢掉了最重要的信息——每个电压在什么时候到达峰值。

## 一、先让电流指向右方

沿用[正弦量与相量法](./phasor.md)的有效值相量。串联电路处处流过同一个电流，取 $\dot I=I\angle0^\circ$，所有元件采用关联参考方向。$j^2=-1$，乘 $j$ 相当于逆时针旋转 90°。

| 元件 | 复阻抗 | 电压相量 | 在图上的方向 |
| --- | --- | --- | --- |
| 电阻 | $R$ | $R\dot I$ | 向右 |
| 电感 | $jX_L=j\omega L$ | $jX_L\dot I$ | 向上 |
| 电容 | $-jX_C=1/(j\omega C)$ | $-jX_C\dot I$ | 向下 |

这里 $\omega=2\pi f$，$X_L$ 和 $X_C$ 都表示正的电抗大小，单位为 Ω。令 $X=X_L-X_C$，由相量 KVL 得

$$
\dot U=\dot U_R+\dot U_L+\dot U_C
=\dot I\underbrace{[R+j(X_L-X_C)]}_{Z},\qquad
|Z|=\sqrt{R^2+X^2},\quad \varphi=\arctan\frac XR .
$$

<RlcImpedanceLab />

先选「感性状态」。把电容的 40 V 从向上的 120 V 中抵掉，剩下 80 V，再和水平的 60 V 合成。接着切到「容性状态」，电流大小不变，合成箭头翻到水平轴下方。最后选「串联谐振」，观察两只 600 V 电压表为什么能同时出现。

## 二、三步算清四只表

<StudyPanel v-bind="figures.comparison" />

1. **先算阻抗。** 默认 $Z=30+j(60-20)=30+j40$ Ω，模为 50 Ω，角度为 $+53.13^\circ$。正角表示总电压超前电流。
2. **再算电流和分压。** $I=100/50=2$ A。电表只报大小，$U_R=60$ V、$U_L=120$ V、$U_C=40$ V。
3. **相量验算。** $\dot U=60+j80$ V，故 $U=\sqrt{60^2+80^2}=100$ V。若题目改取电源为零度参考，则电流为 $2\angle-53.13^\circ$ A。

::: warning 电表的有效值不能带着正号直接排队相加
$U_R+U_L+U_C$ 通常不等于 $U$。容抗的负号已经写在 $-jX_C$ 中，若再把 $X_C$ 代成负值，就会错把抵消算成相加。注意 $R$ 是实部，$|Z|$ 才能与有效值相除求电流大小。
:::

## 三、调频为什么会改变性质

给定 $L,C$，频率升高时感抗增大、容抗减小。净电抗为负时电流超前，净电抗为正时电流滞后。两者相等时

$$
\omega_0=\frac1{\sqrt{LC}},\qquad
f_0=\frac1{2\pi\sqrt{LC}},\qquad
I_0=\frac UR .
$$

若电源有效值和串联电阻保持不变，谐振时电流最大。此时电感、电容仍在交换能量。串联品质因数 $Q_s=\omega_0 L/R=1/(\omega_0 CR)$，于是 $U_L=U_C=Q_sU$。实验中两只电抗滑块可独立调节，实际只改变频率时两者受同一个 $\omega$ 约束。

## 四、并联时用导纳，实部也要重新算

串联用 $Z_s=\sum Z_k$，并联用 $Y_p=\sum Y_k$，最后 $Z_p=1/Y_p$。导纳单位是西门子 S，$G$ 是电导，$B$ 是电纳。

$$
Y=\frac1{R+jX}=\frac{R-jX}{R^2+X^2}=G+jB.
$$

<StudyPanel v-bind="figures.reciprocal" />

::: warning 复数取倒数不能逐项取倒数
$Z=3+j4$ Ω 时，$G=3/25$ S，$B=-4/25$ S。感性阻抗对应负电纳。并联时先加实部、虚部，再求模，不能先把各支路的模相加。
:::

## 五、从三个表读数反推真实线圈

<StudyPanel v-bind="figures.coil" />

用串联 $R,L$ 描述工频下的等效损耗和储能。已知 $U,I,P$，先求 $|Z|=U/I$，再用 $R=P/I^2$，最后算 $L=\sqrt{|Z|^2-R^2}/(2\pi f)$。若 $P>UI$，应先检查表的量程、倍率和读数。

<details>
<summary>选读 · 为什么电感和电容的虚部符号相反？</summary>

用 $e^{j\omega t}$ 表示正弦稳态，求导相当于乘以 $j\omega$。由 $u_L=L\,\mathrm di/\mathrm dt$ 得 $\dot U_L=j\omega L\dot I$。由 $i_C=C\,\mathrm du/\mathrm dt$ 得 $\dot U_C=\dot I/(j\omega C)$。由于 $1/j=-j$，两个电压正好反向。

</details>

<details>
<summary>选读 · 线圈的交流等效电阻为什么可能大于直流电阻？</summary>

在给定频率和工作点，$P/I^2$ 把绕组和铁芯损耗一并折算到串联电阻。频率、磁通或温度变化后，参数会漂移。接近线圈自谐振频率时，寄生电容也要纳入模型。

</details>

## 六、四道典型例题

### 例 1 · 容性电路的电流相角

$\dot U=100\angle0^\circ$ V，$R=30$ Ω，$X_L=20$ Ω，$X_C=60$ Ω。求电流相量。

::: details 三步解答 · 先定符号再做除法
1. $X=20-60=-40$ Ω，故为容性。
2. $Z=30-j40=50\angle-53.13^\circ$ Ω。
3. $\dot I=\dot U/Z=2\angle53.13^\circ$ A，电流超前，符合预判。
:::

### 例 2 · 由电表读数反找容压

总电压 100 V，电阻电压 80 V，电感电压 90 V。已知整体感性，求电容电压。

::: details 三步解答 · 开平方后还要选符号
1. $|U_L-U_C|=\sqrt{100^2-80^2}=60$ V。
2. 感性要求 $U_L-U_C>0$，故 $90-U_C=60$。
3. $U_C=30$ V。若删去感性条件，150 V 也能满足表读数。
:::

### 例 3 · 谐振时电容承受多少电压

串联电路 $R=10$ Ω、$L=0.1$ H、$C=100$ μF，在谐振频率下接 100 V 正弦源。求谐振频率与电容电压。

::: details 三步解答 · 换单位、匹配电抗、求分压
1. $C=10^{-4}$ F，$f_0=1/(2\pi\sqrt{LC})\approx50.33$ Hz。
2. $X_C=X_L=\sqrt{L/C}\approx31.62$ Ω，$I_0=100/10=10$ A。
3. $U_C=I_0X_C\approx316.23$ V，与电感电压相互抵消。
:::

### 例 4 · 工频线圈辨识

图中 50 Hz 线圈的读数为 100 V、2 A、120 W，求等效电阻和电感。

::: details 三步解答 · 求模、求实部、求虚部
1. $|Z|=100/2=50$ Ω。
2. $R=120/2^2=30$ Ω。
3. $X_L=\sqrt{50^2-30^2}=40$ Ω，所以 $L=40/(2\pi\times50)\approx127.3$ mH。
:::

[下一节 · 功率与功率因数](./power.md)
