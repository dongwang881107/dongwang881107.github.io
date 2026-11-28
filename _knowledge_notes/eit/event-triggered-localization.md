---
title: 知道事件何时发生后，EIT 能把变化定位到哪里？
summary: 从深部 LFP 触发的条件平均出发，对照皮层阵列与并行深部电极实验，说明时间对齐、热点坐标和独立空间验收各自支持什么。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-29
permalink: /knowledge/eit/event-triggered-localization/
alternate_url: /en/knowledge/eit/event-triggered-localization/
series_order: 6
---

**摘要。** 如果外部传感器已经告诉我们事件的时刻，EIT 可以将弱边界信号跨事件对齐，估计某类事件的平均变化位置。Hannan 等用局部场电位（LFP）对齐大鼠海马棘波，以不同发作取得多组注流，通过皮层阵列得到条件平均图。重建的群体平均深度约为 3.2 mm，探头的设计目标为 2.8 mm。原表中的个体深度有明显差别。这个实验支持特定布置下的功能热点定位。要进一步证明单次事件检出、绝对位置精度或电导率幅值，需要针对这些任务另设验证。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#model">条件平均</a><a href="#results">实测定位</a><a href="#evidence">文献对照</a><a href="#design">验证方案</a><a href="#references">参考文献</a>
</nav>

## 1. 时间触发提供了什么？
{: #question }

一帧 EIT 需要多个注流与测压组合。变化快于轮询时，可以用外部传感器给每次重复事件定一个时间零点，再跨多次事件合成同一个相对时刻的电压。这个办法适用于重复、同步方式明确的事件。由它回答的问题是“在某类已触发事件发生后，平均变化主要在哪里”。

三项限制尤其重要。第一，外部触发已经用掉了事件时间的信息，要评价 EIT 自主检出，需要把该信息从算法输入中去掉。第二，不同注流若来自不同批次的发作，需要相近的入选事件分布。第三，定位可能依赖图谱配准、显示阈值和电极模型。标称探头坐标、局部电位与真实三维电导率改变各有不同的空间支持。

## 2. 多个驱动能否合成同一个平均场？
{: #model }

设第 <span class="literature-math">j</span> 组驱动的第 <span class="literature-math">k</span> 个事件，在相对触发时刻 <span class="literature-math">τ</span> 的记录为 <span class="literature-math">d<sub>jk</sub></span>。在线性近似下，<span class="literature-math">J<sub>j</sub></span> 是对应驱动的灵敏度，<span class="literature-math">x<sub>jk</sub></span> 是真实变化场，<span class="literature-math">e<sub>jk</sub></span> 汇总测量及模型误差。用 <span class="literature-math">μ<sub>j</sub></span> 表示该驱动入选事件的条件平均场，<span class="literature-math">η<sub>j</sub></span> 为入选后的平均误差。若求解器用同一个 <span class="literature-math">μ</span> 拟合全部驱动，偏差中会出现

<div class="literature-equation">
  <math display="block"><msub><mi>d</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub><mo>≈</mo><msub><mi>J</mi><mi>j</mi></msub><msub><mi>x</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub><mo>+</mo><msub><mi>e</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub></math>
  <math display="block"><msub><mover accent="true"><mi>d</mi><mo>¯</mo></mover><mi>j</mi></msub><mo>−</mo><msub><mi>J</mi><mi>j</mi></msub><mi>μ</mi><mo>≈</mo><msub><mi>J</mi><mi>j</mi></msub><mo>(</mo><msub><mi>μ</mi><mi>j</mi></msub><mo>−</mo><mi>μ</mi><mo>)</mo><mo>+</mo><msub><mi>η</mi><mi>j</mi></msub></math>
</div>

更多重复事件可以降低一部分随机噪声。若驱动分组对应不同类型、不同幅值或不同基线漂移，右侧的系统项仍可能保留。按 EIT 观测显著程度筛选事件或通道时，也应检查条件误差是否偏移。另一项时间限制来自对齐误差。触发点的抖动会平滑短暂峰值，图像输出步长只能说明在什么时刻计算图像。

## 3. 大鼠海马实验定位到了什么？
{: #results }

Hannan 等以 54 电极皮层阵列测量边界响应，并用深部 LFP 选择和对齐棘波。五只大鼠共记录 162 次发作，每次对应一组 EIT 注流；先在每次发作内对齐并平均同类棘波，再合并不同发作对应的注流数据重建。53 次发作对应的注流组出现了文中定义的显著同相阻抗变化。符合该条件的记录最大阻抗降幅为 0.041±0.013%。这个分母是发作记录数，统计独立单位仍是动物或受控采集场次。 [1，§§2.6–3.3](#ref-hannan)

图像每 1 ms 计算一次。文中的边界信号解调时间分辨率约为 2 ms。图 5 用 t-score 显示相对 LFP 峰的变化，−2 ms 可见局部热点，0 ms 达到峰值。五只动物在峰时的质心深度为 3.2、2.9、3.8、3.5 和 2.6 mm，论文报告均值约 3.2 mm。设计探头深度 2.8 mm 假设脑表面没有肿胀。0.4 mm 是该假设下的组均值深度差，图中的单体偏差和真正三维定位误差需要分别考察。 [1，图 5–7、表 1](#ref-hannan)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/event-triggered-localization/triggered-localization-depth.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/event-triggered-localization/triggered-localization-depth.png' | relative_url }}" width="1196" height="598" alt="点图显示五只大鼠的 EIT 热点质心深度和统一名义探头深度，个体质心在 2.6 到 3.8 毫米之间。" loading="lazy" decoding="async"></a>
  <figcaption><strong>图 1。峰时的个体重建深度与名义探头位置。</strong> 依据 Hannan 等表 1 重绘。虚线为统一设计位置，实线为文中报告的组均值。线段表示与名义位置的分轴差，个体探头真实位置未作为本图输入。</figcaption>
</figure>

## 4. 与并行采集怎样对照？
{: #evidence }

Witkowska‑Wrobel 等使用猪模型，以频分复用在同次发作中并行采集，采用深部与硬膜下电极，重建秒级慢阻抗响应。论文报告三只猪共 37 次起始可辨的发作，其中 23 次为局灶发作，14 次为局灶继发全身发作，起始热点距干预套管 9±1.5 mm，距最近的立体脑电（SEEG）接点 7.5±1.1 mm。原文以均值 ± 95% 置信界限报告这两项距离。并行采集减少了为凑齐驱动而跨发作拼帧的依赖。电极布置、响应时间尺度和位置参照都与大鼠研究不同，因此两组距离需要按原实验分别解释。 [2](#ref-witkowska)

大鼠实验的基线与死后对照支持其显著热点与测得事件有关。补件还给出驱动电极远离记录探头时未检出清楚阻抗变化的例子。深部探头的位置支持功能定位，探头可能改变附近电流分布，作者的正演没有显式建模。由这些证据可提出一个更清楚的验收顺序，先检查信号是否可见，再检验热点位置，最后用独立同量参照判断电导率幅值。 [1，§4.1 和附录图 S2](#ref-hannan)

## 5. 如何验证时间与空间端点？
{: #design }

可以先在已知几何的水槽中用外部时钟控制局部导电目标变化，另用固定坐标的图像或定位装置记录真实位置。比较同一事件内并行采集与跨事件轮换驱动。给两者相同电流和测量预算，并加入随机间隔、低对比度与靠近边界的空操作条件。在开发阶段锁定通道筛选、阈值和背景参考，终测报告漏检与假热点、定位误差、时间偏差、输出延迟和区域统计量。

若研究是已知触发下的功能定位，外部时点可作为输入。若研究是自主检测，应以原始连续电压作为算法输入，把独立时点只用于终验。各驱动按同一物理事件编号配对，并以模体或独立场次汇总。这样才能检验一个明确假设，在同等采集预算下，并行激励是否减少了事件分布不匹配造成的定位偏差。

**结论。** 外部时间触发有助于看见弱信号。热点能定位到哪里，还取决于采集是否覆盖相同事件状态，以及定位采用何种独立物理参照。

## 参考文献
{: #references }

1. <span id="ref-hannan"></span> Hannan S, Faulkner M, Aristovich K, Avery J, Walker MC, Holder DS. *In vivo imaging of deep neural activity from the cortical surface during hippocampal epileptiform events in the rat brain using electrical impedance tomography*. NeuroImage, 2020, 209, 116525. [全文](https://discovery.ucl.ac.uk/id/eprint/10089720/) · [附录](https://ars.els-cdn.com/content/image/1-s2.0-S1053811920300124-mmc1.pdf)
2. <span id="ref-witkowska"></span> Witkowska-Wrobel A, Aristovich K, Crawford A, Perkins JD, Holder D. *Imaging of focal seizures with Electrical Impedance Tomography and depth electrodes in real time*. NeuroImage, 2021, 234, 117972. [全文](https://doi.org/10.1016/j.neuroimage.2021.117972)
