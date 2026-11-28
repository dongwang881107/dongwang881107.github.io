---
title: 从连续边界到有限电极，多少测量才够？
summary: 用互易性复核 16 电极相邻协议的有效坐标，并用完整电极模型构造两个绝对电导率不同却给出相同电压的模体。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-29
permalink: /knowledge/eit/finite-electrode-identifiability/
alternate_url: /en/knowledge/eit/finite-electrode-identifiability/
series_order: 2
---

**摘要。** 采用 16 电极相邻注流和相邻测压、避开驱动电极时，一帧有 208 个读数。在理想实数互易模型下，它们对应完整响应的 104 个独立坐标，仍缺 16 个坐标。即使补齐所有读数，也可能遇到不同模体产生相同电压的情况。本文给出一个三维完整电极模型的尺度等价例子。圆槽直径从 20 cm 放大到 24 cm，同时调整材料电导率和接触阻抗，256 个合成电压差仍在浮点精度内一致。测量是否够用，取决于要辨识的参数、可独立校准的量，以及候选电压差与采集误差之间的距离。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#count">读数与信息量</a><a href="#scale">尺度反例</a><a href="#literature">文献证据</a><a href="#study">验证方案</a><a href="#references">参考文献</a>
</nav>

## 1. 连续边界数据与仪器读数
{: #question }

考虑两个测量任务。一个只想估计已知位置圆柱的电导率，另一个希望同时恢复圆柱大小、绝对位置、电导率和边界接触。即使使用相同的 16 个电极，这两个任务对观测的要求也不同。因此应先规定候选电导率及几何的范围、允许变化的接触参数，以及最终要报告的物理量。

连续 Calderón 问题的边界数据是一个算子。例如，Neumann-to-Dirichlet（NtD）算子把任意兼容的边界通量映射到相应边界电势。完整电极模型（CEM）则规定有限个电极的总电流，在各电极表面用接触阻抗耦合端电位和物体边界电势。设 <span class="literature-math">R</span> 为零和电流空间上的电流到电极电位映射。实际协议测量的是选中的电压差 <span class="literature-math">q<sup>T</sup>Rp</span>，其中 <span class="literature-math">p</span> 为注流向量，<span class="literature-math">q</span> 规定电位差。接触阻抗、几何、驱动和读出协议都决定这张观测表如何生成。 [1](#ref-cem) · [2](#ref-harrach)

## 2. 208 个读数对应多少独立坐标？
{: #count }

将电极按圆周编号，定义第 <span class="literature-math">i</span> 个相邻组合为 <span class="literature-math">g<sub>i</sub> = e<sub>i</sub> − e<sub>i+1</sub></span>，末尾连回第一个电极。把这些向量排成矩阵 <span class="literature-math">G</span>。全相邻驱动、全相邻测压得到的理想转移阻抗矩阵为

<div class="literature-equation">
  <math display="block"><mi>B</mi><mo>=</mo><msup><mi>G</mi><mi>T</mi></msup><mi>R</mi><mi>G</mi><mo>,</mo><mspace width="0.6em"/><mi>B</mi><mo>=</mo><msup><mi>B</mi><mi>T</mi></msup><mo>,</mo><mspace width="0.6em"/><mi>B</mi><mn mathvariant="bold">1</mn><mo>=</mo><mn>0</mn></math>
</div>

互易性给出对称性，沿环的相邻差分之和为零。16 个相邻向量张成 15 维零和空间，所以全响应有 <span class="literature-math">15×16/2 = 120</span> 个独立坐标。也可直接从矩阵看出，120 个上三角非对角元素可自由指定，行和约束随即确定对角线。

如果排除所有用到当前驱动电极的测压组合，每组驱动去掉三个相邻测压对，保留 13 对。于是 16 组驱动共有 208 个读数，各非对角读数及其互易对应各被记录一次，留下 104 个独立坐标。缺失的 16 项为上三角中对应**共享一个电极的两个相邻组合**。全矩阵的对角线可由行和补出，前提是其余非对角项都已知。这里的 104 和 120 是理想线性观测算子在对称响应矩阵空间上的秩，未假定每个坐标对应一个可辨识的组织参数。实际互易读数也可以用于重复性和仪器偏差检查。

<figure class="literature-figure">
  <img src="{{ '/assets/images/knowledge/eit/finite-electrode-identifiability/adjacent-protocol-mask.png' | relative_url }}" width="1440" height="1152" alt="十六行十六列矩阵，48 个共享驱动电极的读数被屏蔽，其余 208 个关于对角线对称。菱形标出一组互易读数。" loading="lazy" decoding="async">
  <figcaption><strong>图 1。16 电极圆环的相邻驱动和读出掩码。</strong> 行列索引 1 对应 E1–E2，索引 16 对应 E16–E1。菱形标出一组互易读数。图由协议规则生成。</figcaption>
</figure>

## 3. 补齐电压后，什么仍然无法区分？
{: #scale }

**三维等比缩放。** 设原模体的点为 <span class="literature-math">x</span>，放大后的点为 <span class="literature-math">x′ = ax</span>，所有长度（包括电极宽度、槽深、夹杂的半径和位置）都乘以 <span class="literature-math">a</span>。同时令 <span class="literature-math">u′(ax) = u(x)</span>、<span class="literature-math">σ′(ax) = σ(x)/a</span>、<span class="literature-math">z′ = a²z</span>。这里 <span class="literature-math">z</span> 是以 Ω·m² 计的面积归一化接触阻抗。三维的外法向通量 <span class="literature-math">j<sub>n</sub></span> 于是变为原来的 <span class="literature-math">1/a²</span>。反向变化的面积因子抵消了通量密度变化，Robin 跳量也保持不变。

<div class="literature-equation">
  <math display="block"><msubsup><mi>j</mi><mi>n</mi><mo>′</mo></msubsup><mo>=</mo><msup><mi>a</mi><mrow><mo>−</mo><mn>2</mn></mrow></msup><msub><mi>j</mi><mi>n</mi></msub><mo>,</mo><mspace width="0.5em"/><mi>d</mi><msup><mi>S</mi><mo>′</mo></msup><mo>=</mo><msup><mi>a</mi><mn>2</mn></msup><mi>d</mi><mi>S</mi></math>
  <math display="block"><msub><mo>∫</mo><msup><mi>E</mi><mo>′</mo></msup></msub><msubsup><mi>j</mi><mi>n</mi><mo>′</mo></msubsup><mi>d</mi><msup><mi>S</mi><mo>′</mo></msup><mo>=</mo><msub><mo>∫</mo><mi>E</mi></msub><msub><mi>j</mi><mi>n</mi></msub><mi>d</mi><mi>S</mi><mo>,</mo><mspace width="0.5em"/><msup><mi>z</mi><mo>′</mo></msup><msubsup><mi>j</mi><mi>n</mi><mo>′</mo></msubsup><mo>=</mo><mi>z</mi><msub><mi>j</mi><mi>n</mi></msub></math>
</div>

域内守恒方程及非电极面的绝缘条件同样保持。因此，给两个模体施加相同的电极总电流，得到相同的电极电压。这个等价族的前提是几何尺度、接触阻抗和材料电导率都可随候选改变。在已经独立固定几何和电极的逆问题里，这条尺度方向不再属于候选类。 [1](#ref-cem)

**数值复核。** 采用在线实验室的圆形截面挤出槽，上下端面绝缘，侧壁电极贯穿高度。正演使用同拓扑的 384 个 P1 三角形和 16 个环形排列的有限宽电极，每次注流 1 mA。A 槽直径 20 cm、高 5 cm，背景与导电圆柱分别为 0.25 和 0.55 S/m，接触阻抗 0.005 Ω·m²。B 槽全部尺寸放大 1.2 倍，材料电导率除以 1.2，接触阻抗增至 0.0072 Ω·m²。为比较完整响应，仿真保留经过驱动电极的测压对，每槽输出 256 个读数。

B 与 A 的全部读数之间，相对二范数差为 **1.48 × 10<sup>−15</sup>**，最大绝对差 **1.85 × 10<sup>−13</sup> mV**。作为对照，将 B 的接触阻抗固定为 A 值，其他设置相同，相对差升至 **5.01%**，最大绝对差 **4.45 mV**。相对误差用 A 的整个电压向量二范数归一化。该结果检验的是合成 CEM 的精确尺度关系，浮点差值不代表仪器噪声或分辨率。对照的完整响应包括驱动电极电压，也不能直接作为屏蔽协议下的检出阈值。

<figure class="literature-figure">
  <img src="{{ '/assets/images/knowledge/eit/finite-electrode-identifiability/scale-equivalent-response.png' | relative_url }}" width="1440" height="1184" alt="使用相同物理比例绘制的两个圆槽直径不同。下方 E1 到 E2 激励的电压图显示，等比调整电导率和接触的两个槽曲线重合，固定接触的对照存在差异。" loading="lazy" decoding="async">
  <figcaption><strong>图 2。不同物理尺寸和电导率的圆槽可以给出相同电压。</strong> 上图按同一比例画圆槽与夹杂截面，下图展示 E1–E2 注流的 16 个相邻电压差。误差汇总用全部 16 组驱动。</figcaption>
</figure>

复算可用 Node.js 22 运行 <code>node reproduce.mjs path/to/solver.js</code>。 [固定版本的在线实验室求解器](https://github.com/dongwang881107/dongwang881107.github.io/blob/ecc4ae8cd0bc8e692f006b459e59e760c027bb3a/assets/eit-lab/solver.js) · [复算脚本]({{ '/assets/images/knowledge/eit/finite-electrode-identifiability/reproduce.mjs' | relative_url }}) · [数值结果 JSON]({{ '/assets/images/knowledge/eit/finite-electrode-identifiability/scale-results.json' | relative_url }})

## 4. 文献中的“足够”指什么？
{: #literature }

**在固定模型类上有稳定性。** Harrach 的定理 3.1 对固定有限维分片解析电导率类给出 CEM 非线性唯一性和 Lipschitz 稳定性。假设包括已知的光滑边界邻域电导率、固定几何和各电极相同的正接触阻抗。电极配置满足覆盖及面积比例等条件，电极数沿该配置族足够大，并使用完整电极映射。结论控制同一候选类中的电导率差。实际只记录部分电压时，还需要检查该掩码保留了哪些响应方向。 [2，§3.1](#ref-harrach)

**离散观测可以逼近连续算子。** Felisi 与 Rondi 在规定的覆盖与形状条件下，证明校正的 CEM 响应经过离散注流和电势延拓后，以最大电极直径的平方根阶逼近绝对 NtD 算子。结合网格、噪声与正则化同步收缩，他们获得离散问题的极限结论，极限值属于相应连续数据的解集。Garde 与 Hyvönen 的二维结果针对**相对同配置参考的 NtD 算子差**，在边界附近电导率满足相应条件和布点经共形映射确定时，分别控制采样与有限电极宽度的误差。两篇工作都把电极响应关联到连续算子，使用的基准、函数范数和布点条件不同。 [3，定理 3.4、5.1](#ref-felisi) · [4，推论 6.2](#ref-garde)

**实测支持什么输出，取决于评价量。** Escobar 等用八电极系统成像不同空腔的琼脂模体，独立测过材料电导率。图 12 的电极平面图能区分大和中号空腔，未能区分中号和小号，而图像派生的全局指标仍能区分体积。这项实测说明标量监测和空间辨识可以有不同的表现。它没有测量本文的等比变换组合，也没有给出通用的最低电极数。 [5，图 12–16](#ref-escobar)

## 5. 怎样为一个模体任务选协议？
{: #study }

先规定槽尺寸、目标位置和材料对比度的候选范围。比较仅保留驱动外读数、补充部分驱动相关读数、以及额外提供独立长度或物性测量这三种方案。先在相同的归一化参数尺度下，对原始电压做重复采集，用实际有效读数和噪声估计构造加权灵敏度。最小奇异值能定位局部最难分辨的参数组合；再对有限幅度、理论上应区分的候选做成对正演，以免把局部线性结果误当成全局保证。

水槽验收则可把一组电压留在选参之外，同时用未参与拟合的目标尺寸或同频物性测量评价返回结果。比较候选在封存电压中的差异和稳定复采噪声，报告正确识别、误判和无法区分三种结果。尺度族提示了一个优先检验的预测。若几何和接触都未知，增加同一装置的注流模式无法辨识这一精确尺度方向；独立长度测量可以剔除该族中几何尺度错误的候选，其他参数之间的混淆仍要分别验证。

**结论。** 描述“多少测量才够”时，同时给出要识别的参数类、去掉互易重复之后的观测结构，以及控制几何、接触和噪声的独立证据。把电极数或原始通道数当成跨场景的分辨率指标，会掩盖决定成像是否可辨的条件。 [相关专题。留出电压能识别错误先验吗？]({{ '/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

## 参考文献
{: #references }

1. <span id="ref-cem"></span> Somersalo E, Cheney M, Isaacson D. *Existence and uniqueness for electrode models for electric current computed tomography*. SIAM Journal on Applied Mathematics 52, 1023–1040 (1992). [原文](https://doi.org/10.1137/0152060)
2. <span id="ref-harrach"></span> Harrach B. *Uniqueness and Lipschitz stability in electrical impedance tomography with finitely many electrodes*. Inverse Problems 35, 024005 (2019). [原文](https://doi.org/10.1088/1361-6420/aaf6fc) · [开放全文](https://www.math.uni-frankfurt.de/~harrach/publications/stability.pdf)
3. <span id="ref-felisi"></span> Felisi A, Rondi L. *Full discretization and regularization for the Calderón problem*. Journal of Differential Equations 410, 513–577 (2024). [原文](https://doi.org/10.1016/j.jde.2024.07.040) · [作者全文](https://arxiv.org/html/2112.11489)
4. <span id="ref-garde"></span> Garde H, Hyvönen N. *Mimicking relative continuum measurements by electrode data in two-dimensional electrical impedance tomography*. Numerische Mathematik 147, 579–609 (2021). [开放全文](https://doi.org/10.1007/s00211-020-01170-8)
5. <span id="ref-escobar"></span> Escobar FA, Rengifo CF, Mosquera VH. *Eight-channel high-speed electrical impedance tomography device implemented on a programmable system on a chip*. HardwareX 23, e00667 (2025). [原文](https://doi.org/10.1016/j.ohx.2025.e00667) · [开放全文](https://pmc.ncbi.nlm.nih.gov/articles/PMC12284055/)
