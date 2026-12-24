---
title: "阀门关了，为什么这个区域还有 13% 的 EIT 信号？"
summary: "从四腔通气体模的 13 种开阀组合出发，检验两件事。能否判断哪个气囊在通气？能否算出它分到了多少气体？"
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-24
permalink: /knowledge/eit/four-chamber-ventilation/
alternate_url: /en/knowledge/eit/four-chamber-ventilation/
series_order: 14
stylesheets: [/assets/eit-chambers.css]
---

只打开左腹侧气囊的阀门。电阻抗成像（EIT）显示，左腹侧占全图潮气阻抗变化的 87%，左背侧仍占 **13%**。如果呼吸机这一口送入 2 mL 气体，能据此说左背侧气囊吸进了 0.26 mL 吗？

**不能。** 13% 是一组工况中图像信号占比的平均值。要知道这条支路实际通过多少气体，还需要独立测量。本文复算了 [Borgmann 等的四腔体模实验](https://doi.org/10.1088/1361-6579/ae700f)。仅看原表均值，开阀与关阀的区域可以完全分开。进一步要求用四个固定响应和一套固定相对权重解释所有均值时，仅右侧开阀、仅左侧开阀和全开这三行就出现了矛盾。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#setup">实验原图</a><a href="#shares">切换阀门</a><a href="#model">权重实验</a><a href="#evidence">文献对照</a><a href="#next">验证方案</a><a href="#code">数据与复算</a>
</nav>

## 一个阀门能提供什么真值？
{: #setup }

研究者在直径 6 cm 的大鼠胸廓尺度体模中，用导电琼脂凝胶包围四个气囊。四条支路各有一个阀门，共用一台呼吸机。总气路的压力和流量以 200 Hz 采样。16 根针电极采用相邻激励，频率为 110 kHz，每秒采集 50 帧。仪器按 Newton–Raphson 法重建图像。研究者在每次吸气的末帧减去起始帧，得到潮气阻抗差分图。

按论文的图像方位，上方是腹侧，下方是背侧，图像左边对应体模的右侧。把四个气囊依次记为 **a 右腹侧 VR、b 左腹侧 VL、c 右背侧 DR、d 左背侧 DL**。例如 ac 表示右侧两条支路打开。字母记录阀门状态，区域名记录在图像上对哪些像素求和。

<figure class="literature-figure chamber-original">
  <a href="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/borgmann-fig3.jpg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/borgmann-fig3.jpg' | relative_url }}" width="1116" height="1073" loading="lazy" alt="原论文图 3，依次展示四腔、三腔、两腔和单腔通气时的潮气差分图，箭头指向关阀区域的残余信号"></a>
  <figcaption>图 1　原论文图 3，点击查看原图。示例为每次 2 mL、每分钟 30 次。看最下排第二幅，亮区主要在左腹侧，箭头指向左背侧的弱响应。下表汇总了多个工况，不能从这一帧读出 13%。原图未改动。© 2026 <a href="https://doi.org/10.1088/1361-6579/ae700f">Borgmann et al.</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

## 关阀区域的信号有多大？
{: #shares }

设开阀集合为 S，区域为 R<sub>r</sub>，像素 x 的差分值为 ΔZ(x)。原文按下式计算各区占全图的百分比，分母取全图的有符号总和。

<div class="literature-equation">
  <math display="block"><msub><mi>p</mi><mrow><mi>S</mi><mo>,</mo><mi>r</mi></mrow></msub><mo>=</mo><mn>100</mn><mo>×</mo><mfrac><mrow><munder><mo>∑</mo><mrow><mi>x</mi><mo>∈</mo><msub><mi>R</mi><mi>r</mi></msub></mrow></munder><mi>ΔZ</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow><mrow><munder><mo>∑</mo><mi>x</mi></munder><mi>ΔZ</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow></mfrac></math>
</div>

作者测试了 1、2、3 mL 三档潮气量及每分钟 30、65、100 次三档频率，报告了拆装重复测量，电极始终保留在原位。下表转录自论文表 1，按开阀数量重新排列，只列汇总均值。试着在 **b、d、bd** 之间切换，观察同在左侧的两个区域。

{% include chamber-table.html %}

**逐格核对。** 13 行共有 52 个区域均值。开阀的 28 格落在 21%–88%，关阀的 24 格落在 −2%–13%。事后在间隔中取 17%，可以把这些格子全部分开。四格共享分母，同一行的四个数彼此相关。这个分界没有经过独立测试，不能用作单次呼吸的判据。

原文结果段概述关阀区域的占比可达 10%，但表 1 在只开 b 时明确列出 DL 为 **13 ± 2%**（均值 ± 标准差），只开 d 时 DR 为 12 ± 1%。本文按逐格数据复算。只开 b 的四个整数相加是 101%，右腹侧还出现了 −2%。取整会改变行和，负值则来自有符号图像，不能解读为吸入了负体积。

为什么关阀一侧会亮？气囊没有精确落在象限中央，充气时可能跨过分区线。凝胶受挤压也可能推动相邻气囊里的残余气体。前两种机制见原文讨论。另一个值得检验的解释是重建算法把局部变化扩散到邻区。只有这张表，无法把 13% 分摊给这几种原因。

## 能用一套固定比例解释四个象限吗？
{: #model }

先检验一个简单的校准方案。让每个气囊 i 单独充气，得到四区响应模板 **q**<sub>i</sub>，其分量之和为 100。假设多腔同时充气时，各腔的响应形状和相对增益 g<sub>i</sub> 均保持不变。允许整幅图乘上不同的总幅度，因为计算占比时它会约掉。这个假设要求全开图位于两张分组图之间，四个区域共用同一个右侧权重 t。

<div class="literature-equation">
  <math display="block"><msub><mi mathvariant="bold">p</mi><mi>S</mi></msub><mo>=</mo><mfrac><mrow><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mi>S</mi></mrow></munder><msub><mi>g</mi><mi>i</mi></msub><msub><mi mathvariant="bold">q</mi><mi>i</mi></msub></mrow><mrow><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mi>S</mi></mrow></munder><msub><mi>g</mi><mi>i</mi></msub></mrow></mfrac></math>
  <math display="block"><msub><mi mathvariant="bold">p</mi><mtext>abcd</mtext></msub><mo>=</mo><mi>t</mi><msub><mi mathvariant="bold">p</mi><mtext>ac</mtext></msub><mo>+</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>t</mi><mo>)</mo><msub><mi mathvariant="bold">p</mi><mtext>bd</mtext></msub></math>
</div>

这里 t 等于右侧 a、c 两腔的增益之和除以四腔总增益。只看背侧两格就能试验。右侧两阀开时，DR 和 DL 分别是 49% 和 8%。左侧两阀开时，分别是 8% 和 52%。全开时，实测均值是 **26% 和 30%**。把滑块停在 50%，左背侧刚好对准 30%，右背侧却到了 28.5%。

{% include chamber-mix.html %}

**差异能由四舍五入解释吗？** 假设每格按最近的整数报告，误差至多半个百分点。两组读数加权平均时，权重相加为 1，合成误差仍至多半个百分点。再加全开读数的半个百分点，每个区域最多允许相差 1 个百分点。

<div class="literature-equation">
  <math display="block"><mo>|</mo><mn>8</mn><mo>+</mo><mn>41</mn><mi>t</mi><mo>−</mo><mn>26</mn><mo>|</mo><mo>≤</mo><mn>1</mn><mo>⇒</mo><mfrac><mn>17</mn><mn>41</mn></mfrac><mo>≤</mo><mi>t</mi><mo>≤</mo><mfrac><mn>19</mn><mn>41</mn></mfrac></math>
  <math display="block"><mo>|</mo><mn>52</mn><mo>−</mo><mn>44</mn><mi>t</mi><mo>−</mo><mn>30</mn><mo>|</mo><mo>≤</mo><mn>1</mn><mo>⇒</mo><mfrac><mn>21</mn><mn>44</mn></mfrac><mo>≤</mo><mi>t</mi><mo>≤</mo><mfrac><mn>23</mn><mn>44</mn></mfrac></math>
</div>

右背侧要求右侧权重在 **41.46%–46.34%** 之间，左背侧要求 **47.73%–52.27%**。两段不相交。滑块有步长，区间推导则覆盖了全部连续权重。

**换一个假设。** 保留四个固定的有符号模板，允许权重随开阀组合而变。文末脚本给出一组可行解。全开时取 24.3%、25.1%、22.8%、27.8% 的权重，算出 20.74%、22.95%、25.95%、30.36%，逐项取整正好还原全开行。13 组、52 格的最大偏差为 0.495 个百分点。这个构造说明表格允许这种解释。权重由表格反推，既没有独立流量测量，也没有验证唯一性。

两项计算都只检验**汇总均值与模型的相容性**。取整误差与实验标准差含义不同。逐次归一化再求平均、支路间的力学耦合和装配变化都可能影响结果。区间不相交不能代替逐次测量上的统计检验，也不能据此断定 EIT 正问题的线性化失效。

## 三项实验分别验证了什么？
{: #evidence }

- **已知阀门状态。** Borgmann 等在四阀全开时测得系统顺应性为 134 ± 10 µL/cmH₂O，只开一阀时为 70 ± 3 µL/cmH₂O。开放腔数变为四分之一，系统顺应性仍超过原来的一半。整套装置的力学响应随组合变化，单个气囊的体积分配仍需另测。
- **独立的空间参照。** [Hinz 等](https://pubmed.ncbi.nlm.nih.gov/12853539/)在猪实验中同步采集 EIT 与通气显像 SPECT，在约 4 cm 厚的对应横断层上比较区域分布，报告 R² 为 0.92。区域分布可以高度相关，回归斜率仍为 0.82。若关心每个区域的绝对误差，还要看它与参照值逐一相差多少。
- **总潮气量参照。** [Joussellin 等](https://doi.org/10.1016/j.aicoj.2026.100210)分析了 120 名受试者的数据，其中两种设备分别覆盖 74 人和 46 人。即使只做全局换算，个体间的换算系数也有明显差异。[此前的文献热点]({{ '/literature/2026-11-25/' | relative_url }})讨论了这项校准。这里多了一层难题，即使总量测准，四条支路仍有多种分配方式。

这三项研究使用不同对象、不同参照。它们共同提示应把开关识别、分布一致性和体积标定分别报告。后两项研究没有复测本体模，不能用来验证 17% 的分界。

## 下一步怎样测到每个气囊的气量？
{: #next }

1. **先补齐参照。** 在四条支路分别同步测流，按相同吸气窗口积分，并与上游总量核对。先在空载条件下测传感器附加阻力、管路压缩量和时延，再决定体积误差能分辨到什么程度。同步跟踪气囊边界，区分气体通过阀门和气囊内部位移。
2. **分开查找误差来源。** 固定一组电压数据，先只改区域划分，再只改重建正则化强度。若边界跟踪能消除残差，优先检查分区。若残差随正则化明显改变，再测重建对局部扰动的空间响应。
3. **留出整套组合做盲测。** 原表的 13 行没有两组对角开阀 ad 和 bc。新增这两组并留出整次重新装配的数据。用训练组固定所有参数，预测留出组的四路体积，分别报告关阀误判率、各支路绝对误差（mL）和总量偏差。若必须看到测试行后再拟合权重，就还没有实现预测。

**结论。** 这只体模给出了可控的开关标签。把图像占比换算成每腔气量，需要再走一步，拿独立测得的支路气量验证模型对未见组合的预测。

## 数据与复算
{: #code }

<p><a download href="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/chamber-means.csv' | relative_url }}">chamber-means.csv ↓</a> · <a download href="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/verify.py' | relative_url }}">verify.py ↓</a></p>

将两个文件放在同一目录，运行 `python3 verify.py`。脚本只用 Python 标准库，按分数运算核对区间和全部 52 个值。CSV 的 VR、VL、DR、DL 四列来自原表 1，最后一列是本文构造的千分权重，按第一列字母顺序排列。表中 bd 行的 DL 标准差在原版 PDF 中未完整显示，此处只使用均值 52%。未使用逐次呼吸原始数据。

## 参考文献

1. Borgmann S, Koussa AA, Kuhn L, Schumann S. [A ventilatable physical four compartment model of the rat thorax for electrical impedance tomography](https://doi.org/10.1088/1361-6579/ae700f). *Physiological Measurement*, 2026, 47, 055026. §2.2–2.4, Fig. 3, Tables 1–2, §4.1.
2. Hinz J, et al. [Regional ventilation by electrical impedance tomography. A comparison with ventilation scintigraphy in pigs](https://pubmed.ncbi.nlm.nih.gov/12853539/). *Chest*, 2003, 124, 314–322.
3. Joussellin V, et al. [Correspondence between tidal volume and tidal impedance variation in intubated patients](https://doi.org/10.1016/j.aicoj.2026.100210). *Annals of Intensive Care*, 100210.
