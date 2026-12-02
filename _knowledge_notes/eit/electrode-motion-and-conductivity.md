---
title: 电极移动后，EIT 会把多少变化算到电导率上？
summary: 在 16 电极圆盘上把一个电极移开 1°，分别用一组和整圈相邻注流拟合。结合三项水槽研究，检验哪类测量能分开电极位移与材料变化。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-02
permalink: /knowledge/eit/electrode-motion-and-conductivity/
alternate_url: /en/knowledge/eit/electrode-motion-and-conductivity/
series_order: 7
---

均匀盐水槽里没有放入目标，只把一枚电极沿槽壁移开 1°。在下文的圆盘算例中，如果只用这枚电极和邻居注流，并把电极坐标固定在原位，算法会在预先指定的区域估出 **+16.42% 的电导率变化**。同一批电压，允许算法同时估计这枚电极的位移，假对比度降到 **+0.63%**。这个差别可以从两类变化各自在测量通道上留下的电压分布算出来。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#model">误差怎样进入估计</a><a href="#experiment">圆盘算例</a><a href="#evidence">水槽实测对照</a><a href="#validation">怎样验证</a><a href="#references">参考文献</a>
</nav>

## 参考帧能抵消哪些误差？
{: #question }

差分 EIT 用两帧电压相减。假如电极一直贴在同一处，两帧共有的位置偏差对均匀背景响应的影响可以抵消，目标的灵敏度仍可能因位置建模错误而有偏差。如果电极在两帧**之间**滑动，连均匀背景的电压都会改变。这时把差分图上的亮斑解释成材料变化，就隐含了一个需要检验的假设：这组电压中可由位移解释的成分有多大？

单个电极沿固定槽壁滑动、槽壁连同电极一起变形、电极贴在原处但接触阻抗变化，是三种不同的实验。下文用第一种情形说明估计偏差，再用第二种情形的水槽文献检查这种机制在实际仪器上的表现。第三种情形已有独立的控制实验。[接触阻抗漂移专题]({{ '/knowledge/eit/contact-impedance-drift/' | relative_url }})

## 两种变化怎样写进同一组电压？
{: #model }

设候选区域的位置已知，区域相对背景的电导率变化为 <span class="literature-math">c</span>，第一枚电极的切向角位移为 <span class="literature-math">θ</span>。在均匀参考帧附近，对每个测压通道各求两次偏导，再将结果排列成向量：<span class="literature-math">a</span> 表示单位对比度引起的响应，<span class="literature-math">b</span> 表示每度位移引起的响应。小扰动的一阶模型及固定位置时的最小二乘估计为

<div class="literature-equation">
<math display="block"><mi>Δv</mi><mo>≈</mo><mi>a</mi><mi>c</mi><mo>+</mo><mi>b</mi><mi>θ</mi></math>
<math display="block"><msub><mover><mi>c</mi><mo>^</mo></mover><mtext>固定</mtext></msub><mo>≈</mo><mi>c</mi><mo>+</mo><mfrac><mrow><msup><mi>a</mi><mi>T</mi></msup><mi>b</mi></mrow><mrow><msup><mi>a</mi><mi>T</mi></msup><mi>a</mi></mrow></mfrac><mi>θ</mi></math>
</div>

第二式来自把差分电压投影到 <span class="literature-math">a</span> 上，假定各通道等权。位置误差投到材料方向上的部分，会直接加到所估的对比度上。两向量夹角的余弦描述电压分布有多相似，而偏差有多大还取决于两向量的长度和实际位移。联合拟合使用两个方向；若二者接近平行，即使数学上有解，噪声也会放大。不同通道噪声方差差别较大时，应先按实测噪声协方差加权，再计算夹角。

## 把同一枚电极移开 1°，改变注流方式会怎样？
{: #experiment }

取单位圆盘，沿圆周等间隔放置 16 枚点电极，背景片电导和注入电流均归一为 1。以圆心为原点、E1 方向为横轴正向，候选区域的圆心约为 (0.6241, 0.1327)，半径为 0.2214。E1 的正向位移沿逆时针计。分别生成仅移动第一枚电极、仅将区域电导率提高 5%、两种变化同时发生的电压。正演在偏心圆夹杂的解析模型上计算，反演只在均匀参考状态求一次线性最小二乘；三个条件都使用相同的候选区域。先固定 E1→E2 注流，取不涉及注流电极的 13 对相邻测压；再轮换整圈 16 组相邻注流，互易配对后保留 104 个通道。

| 激励与真值 | 固定坐标估计的对比度 | 联合估计的对比度 | 联合估计的 E1 位移 |
|---|---:|---:|---:|
| 单组，仅 E1 移动 1° | +16.42% | +0.63% | +0.949° |
| 单组，仅电导率提高 5% | +4.86% | +4.86% | 约 0° |
| 单组，两种变化同时发生 | +21.14% | +5.19% | +0.958° |
| 整圈，仅 E1 移动 1° | −0.60% | −0.35% | +1.001° |
| 整圈，仅电导率提高 5% | +4.86% | +4.86% | 约 0° |
| 整圈，两种变化同时发生 | +4.36% | +4.60% | +0.990° |

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/motion-fit.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/motion-fit.png' | relative_url }}" width="1582" height="1064" alt="左上为电极和候选圆的位置，右上为一次注流下两种变化的电压响应，下方比较固定与联合估计的对比度和真值。" loading="lazy" decoding="async"></a>
<figcaption>图 1。本文圆盘实验。上排的通道曲线分别归一到单位长度，比较形状；下排虚线表示各条件的真实对比度。<a href="{{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/motion-fit.csv' | relative_url }}">下载全部 12 组拟合结果</a> · <a href="{{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/reproduce.py' | relative_url }}">下载正演、拟合与绘图脚本</a></figcaption>
</figure>

单组注流时，两种灵敏度的余弦为 **0.875**。整圈轮换时为 **−0.013**：正负内积在不同注流位置间大体抵消。再看“整圈、两种变化同时发生”这一行，固定位置得到的对比度看起来接近 5%，却留下相当于差分电压范数 **97.18%** 的残差；联合估计后残差为 **1.35%**。只核查对比度会漏掉几乎全部位移信号。上述数字来自已知区域、已知哪枚电极会动、无噪声的一步估计。更换目标位置、引入接触阻抗或让多枚电极同时移动，都会改变这两个灵敏度方向。

## 三组水槽证据分别检验了什么？
{: #evidence }

**能否减少图像伪影？** Soleimani 等在 16 电极盐水槽中放入两个不导电球，并将槽口沿一个方向压缩 5 cm。固定几何和联合重建都找到了两球。图 2 中，允许估计位移后，外侧两圈网格的加权均方根伪影指标 AAM 从 0.134 降到 0.0273。这项比较给出了边缘伪影的改善幅度；实验没有提供逐电极实测轨迹来量化位置恢复精度。[原文 §2.6、图 2](https://www.sce.carleton.ca/faculty/adler/publications/2005/soleimani-gomez-adler-2005-electrode-move.pdf#page=8)

**内部目标也会制造假位移吗？** Boyle 等给可变形水槽拍摄俯视照片，用独立坐标检查从电压反推的边界。表 I 的“无形变”组尤其重要：没有目标时，边界傅里叶系数的总误差范数为 0.004；放入绝缘目标后，该值升至 1.180。两者都是形状参数误差，不能读作毫米位移。这与上面的圆盘实验互为补充：位移可以污染材料估计，材料目标也能污染形状估计。[原文实验部分、表 I](https://www.sce.carleton.ca/faculty/adler/publications/2012/boyle-2012-eit-conformal_movement.pdf#page=8)

**几何信息来自哪里？** Dardé 等在两个水槽、三种截面上，比较了九种模体配置。实验用 16 电极、1 kHz、1 mA，分别采用固定圆形、照片测得的几何，以及从圆形初值联合估计的几何。后两种方法均能显示目标。联合估计减少了一些边缘伪影，但部分有棱角的目标变圆，槽壁轮廓也出现补偿性偏差。已知槽周长还参与了尺度校准。因而照片、周长和电压各自提供了需要单独记账的信息。[原文 §4、图 2–4](https://users.aalto.fi/~nhyvonen/Papers/shape.pdf#page=13)

## 怎样验证自己的系统确实分开了两种变化？
{: #validation }

可以在刚性槽上给 E1 安装带刻度的滑轨。用同一盐度和液位，交叉采集四组条件：电极与材料都不动、只滑动电极、只放入已知导电率的目标、两者同时改变。每次记录电极与接触面的照片，用固定标记校准像素尺度。重复拆装后重新采集，可估计安装和接触差异对结果的影响。

评价时，先固定拟合通道和正则化，再分别报告三项误差：估计位移对照片坐标的误差、目标对比度对材料测量值的误差，以及整组留出注流上的电压误差。留出应同时移走互易重复项。一个有判别力的失败情形是：只放入目标时，算法仍报告明显位移；或者只动电极时，算法仍在候选区域报告超过重复测量波动的对比度。先定位是哪一种误判，再决定补充注流、测量几何，还是重新建模接触阻抗。

## 参考文献
{: #references }

1. Soleimani M, Gómez-Laberge C, Adler A. Imaging of conductivity changes and electrode movement in EIT. *Physiological Measurement*, 2006. [期刊原文](https://doi.org/10.1088/0967-3334/27/5/S09)
2. Boyle A, Adler A, Lionheart WRB. Shape deformation in two-dimensional electrical impedance tomography. *IEEE Transactions on Medical Imaging*, 2012. [作者存档](https://eprints.maths.manchester.ac.uk/1827/)
3. Dardé J, Hyvönen N, Seppänen A, Staboulis S. Simultaneous recovery of admittivity and body shape in electrical impedance tomography: an experimental evaluation. *Inverse Problems*, 2013. [期刊原文](https://doi.org/10.1088/0266-5611/29/8/085004)
