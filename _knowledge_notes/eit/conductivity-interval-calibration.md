---
title: EIT 给出的电导率区间有多可信？
summary: 从高斯后验推导覆盖率与区间宽度，以可复算的强、弱灵敏度对照解释为什么名义 95% 不等于实测覆盖 95%。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-29
permalink: /knowledge/eit/conductivity-interval-calibration/
alternate_url: /en/knowledge/eit/conductivity-interval-calibration/
series_order: 5
---

**摘要。** 一张 EIT 图可以同时给出电导率估计和不确定区间，但区间的可信度取决于先验、测量误差模型与目标区的灵敏度。本文从项目知识库的覆盖率实验出发，用公开可复算的两模态线性模型隔离这些因素。先验与生成分布匹配时，两模态都达到名义 95% 覆盖。在一倍噪声标准差的固定电压偏移下，同一强模态区间的覆盖降至 85.5%，模型给出的区间宽度完全相同。弱模态可通过放宽先验提高覆盖，同时失去精度。评价 EIT 的不确定性，需要用独立终验对象同时核查覆盖率和区间宽度。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#model">数学模型</a><a href="#results">复算结果</a><a href="#cross-check">文献对照</a><a href="#design">验证方案</a><a href="#references">参考文献</a>
</nav>

## 1. 先明确区间覆盖的是哪个量
{: #question }

设目标是一个事先指定区域的平均电导率。单次反演得到后验分布，其 95% 可信区间的定义，是在指定的先验、似然和已观测电压条件下包含 95% 的后验质量。实际验收上的覆盖率是一个重复试验指标。对独立的模体或采集批次，统计真实区域均值落入所报区间的比例。真实材料、电极和几何的分布发生改变时，这个比例也可能改变。

逐体素边缘覆盖率、联合空间覆盖率与区域均值覆盖率回答不同的问题。区域均值的方差依赖空间协方差。密集网格上的体素也共享数据，不能作为独立重复来报告误差条。项目里的覆盖率基线遇到的问题正是：区间随先验放宽而变宽，弱灵敏度限制了电压对后验的约束。

## 2. 从灵敏度模式推导实际覆盖
{: #model }

考虑白化前的一个线性灵敏度模态，真实系数为 <span class="literature-math">x</span>，观测增益为 <span class="literature-math">g</span>。设随机测量噪声 <span class="literature-math">ε</span> 的标准差为 <span class="literature-math">s</span>，再加一个估计器未建模的固定偏移 <span class="literature-math">b</span>，例如几何或接触失配在该模态上的分量。反演假定零均值先验，标准差为 <span class="literature-math">τ</span>。高斯模型下的后验标准差 <span class="literature-math">s<sub>p</sub></span> 与均值 <span class="literature-math">m</span> 为

<div class="literature-equation">
  <math display="block"><mi>y</mi><mo>=</mo><mi>g</mi><mi>x</mi><mo>+</mo><mi>b</mi><mo>+</mo><mi>ε</mi></math>
  <math display="block"><msubsup><mi>s</mi><mi>p</mi><mrow><mo>−</mo><mn>2</mn></mrow></msubsup><mo>=</mo><msup><mi>τ</mi><mrow><mo>−</mo><mn>2</mn></mrow></msup><mo>+</mo><msup><mrow><mo>(</mo><mi>g</mi><mo>/</mo><mi>s</mi><mo>)</mo></mrow><mn>2</mn></msup></math>
  <math display="block"><mi>m</mi><mo>=</mo><mi>k</mi><mi>y</mi><mo>,</mo><mspace width="0.6em"/><mi>k</mi><mo>=</mo><mi>g</mi><msubsup><mi>s</mi><mi>p</mi><mn>2</mn></msubsup><mo>/</mo><msup><mi>s</mi><mn>2</mn></msup></math>
</div>

名义区间为 <span class="literature-math">m ± 1.96s<sub>p</sub></span>。制造重复试验时，令 <span class="literature-math">x</span> 与噪声独立，真实系数分布标准差为 <span class="literature-math">τ<sub>*</sub></span>。由下式可见，误差均值为 <span class="literature-math">kb</span>，方差为 <span class="literature-math">(kg−1)²τ<sub>*</sub>² + k²s²</span>。用这个正态分布对区间内概率积分，得到真实覆盖率。当 <span class="literature-math">g/s</span> 较小，后验宽度更接近先验宽度。当偏移存在，区间中心会偏，反演的后验宽度公式仍然不变。

<div class="literature-equation">
  <math display="block"><mi>m</mi><mo>−</mo><mi>x</mi><mo>=</mo><mo>(</mo><mi>k</mi><mi>g</mi><mo>−</mo><mn>1</mn><mo>)</mo><mi>x</mi><mo>+</mo><mi>k</mi><mi>b</mi><mo>+</mo><mi>k</mi><mi>ε</mi></math>
</div>

## 3. 强、弱灵敏度模态的可复算对照
{: #results }

设真实系数标准差为 0.20，噪声标准差为 0.10，强、弱模式的增益分别为 1.0、0.10。对比无偏移和偏移 0.10。所有参数使用无量纲的标准化单位。这是解析积分实验，用于展示机制；覆盖率是指定生成分布下的概率，未使用模体或患者数据。

| 模态 | 先验 SD | 无偏移 | 有偏移 | 宽度 |
| --- | ---: | ---: | ---: | ---: |
| 强 | 0.20 | 95.0% | 85.5% | 0.351 |
| 弱 | 0.10 | 67.5% | 67.4% | 0.390 |
| 弱 | 0.20 | 95.0% | 94.6% | 0.769 |
| 弱 | 0.50 | 99.9% | 99.6% | 1.753 |

在强模态下，固定偏移经增益传到后验均值，区间宽度完全看不出这项变化。弱模态对偏移反应小，但对先验宽度敏感。从标准差 0.20 放宽到 0.50 后，表中有偏移覆盖上升约 5 个百分点，宽度增至原来的约 2.28 倍。能否接受这项代价，要看具体物理任务的辨别尺度。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/conductivity-interval-calibration/coverage-and-width.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/conductivity-interval-calibration/coverage-and-width.png' | relative_url }}" width="1320" height="648" alt="双面板图。左图比较强弱模态在有无固定偏移时的实际覆盖率，右图比较两模态区间宽度随先验标准差的变化。" loading="lazy" decoding="async"></a>
  <figcaption><strong>图 1。重复试验覆盖率与模型区间宽度可以分离。</strong> 虚线为有偏移条件。固定偏移改变覆盖率，计算宽度仍沿右图同一条曲线。数据为本节解析结果。</figcaption>
</figure>

可用 Python 3 运行脚本。 [复算脚本]({{ '/assets/images/knowledge/eit/conductivity-interval-calibration/reproduce.py' | relative_url }}) · [结果 CSV]({{ '/assets/images/knowledge/eit/conductivity-interval-calibration/coverage.csv' | relative_url }})

## 4. 文献提供了哪些互补证据？
{: #cross-check }

Dunlop 与 Stuart 在无限维贝叶斯 EIT 中研究后验关于数据变化的稳定性，并用 MCMC 对比对数高斯、星形与水平集先验下的二相重建。这个结果讨论指定模型内的后验如何随数据改变。对于训练设计以外的区域物性，实际覆盖仍需通过重复终验估计。 [1，§§3–5](#ref-dunlop)

Nissinen 等在胸廓模体上评估近似误差方法，将错几何以及离散误差纳入观测误差模型，对照了绝对电导率重建。与本页固定偏移的例子相呼应，漏建物理误差会改变反演。论文验证的对象是模体重建的改善，本文讨论的是区间的重复覆盖。若把近似误差协方差用于不确定性报告，仍需测量改后的覆盖与宽度。 [2](#ref-nissinen)

## 5. 设计一次真正检验覆盖率的水槽试验
{: #design }

先定义要验收的几个区域均值，固定物理坐标与最小可辨变化。每个模体借助同频独立仪表测量导电材料，并记录参考仪表的不确定度。按物理模体及独立采集批次划分开发、校准、终测。终测覆盖接触稳定、跨帧漂移和有控制的几何失配，并按浅层／深层、对比度分档。

同时报告 90% 和 95% 的经验覆盖率、平均或中位区间宽度及区域点估计偏差。以模体或独立批次计算统计误差；共享基线和共享耗材的读数应作为同组。可把固定噪声模型、加入近似误差的模型和基于留出模体的校准规则放到同一盲测。一个可反驳的假设是，计入经过独立校准的接触与几何误差后，深部区域覆盖会改善，同时保持足以区分预定材料对比度的区间宽度。

**结论。** 可信区间的验收对象是实际输出与独立参照。名义置信水平说明模型如何表达不确定性，覆盖和宽度一起说明这些区间能否用于物理比较。

## 参考文献
{: #references }

1. <span id="ref-dunlop"></span> Dunlop MM, Stuart AM. *The Bayesian formulation of EIT: Analysis and algorithms*. Inverse Problems and Imaging, 2016, 10(4), 1007–1036. [期刊全文](https://doi.org/10.3934/ipi.2016030)
2. <span id="ref-nissinen"></span> Nissinen A, Kolehmainen V, Kaipio JP. *Compensation of errors due to incorrect model geometry in electrical impedance tomography*. Journal of Physics: Conference Series, 2010, 224, 012050. [期刊](https://doi.org/10.1088/1742-6596/224/1/012050)
