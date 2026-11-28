---
title: 换胸廓、换设备，学习重建还能用吗？
summary: 对照跨设备水槽与未见头形仿真，核查图网络复用了什么、前端重新计算了什么，以及图像变清晰后哪些物理量仍可能出错。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-29
permalink: /knowledge/eit/learning-across-geometries-and-devices/
alternate_url: /en/knowledge/eit/learning-across-geometries-and-devices/
series_order: 4
---

**摘要。** EIT 网络能接收新网格，解决的是输入表示问题。换设备后还要检查注流协议、读数尺度、边界模型和初图质量。本文对照三项公开研究。一个跨设备水槽案例中，图网络沿用权重，但不同初图配套的模型对同一心脏区域给出 0.434 和 0.780 S/m，参考材料为 0.750 S/m。另一项未见头形仿真中，网络减少了体积误差，却使最小目标变化的定位偏差增大。跨域结果应同时报告权重、测试端适配及独立物理终点。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#model">模型与误差</a><a href="#evidence">实验对照</a><a href="#design">验收方案</a><a href="#references">参考文献</a>
</nav>

## 1. 换几何与换设备分别改变了什么？
{: #question }

如果一个网络在圆水槽训练，部署到胸廓设备时至少有三处会变。第一，边界与电极位置改变电流场。第二，电极数量、注流与测压方式改变实际观测。第三，新对象的组织对比度和结构可能落在训练范围之外。改变网格尺寸或图的节点数，只是这些变化的一部分。比较方法前，应写明部署时哪些几何参数可知、是否采参考帧、怎样校准电压和电导率尺度。

图网络可用邻接关系处理不规则网格，不必先把有限元解插值到同一个矩形像素阵列。Herzberg 等与 Toivanen 等都把网络放在物理重建后面，分别处理绝对电导率初图与线性差分初图。Zhang 与 Rong 的扩散模型把边界电压和粗重建同时作为条件，训练仿真预先覆盖各系统采用的协议。三者都能讨论部署适配，各自保留的物理前端和终点不同。 [1–3](#references)

## 2. 冻结权重之后，误差仍可沿前端传入
{: #model }

记设备和对象条件为 <span class="literature-math">d</span>，有限电极正演为 <span class="literature-math">F<sub>d</sub></span>，电压为 <span class="literature-math">y<sub>d</sub></span>。用目标域的几何及协议计算初图 <span class="literature-math">x<sub>0,d</sub></span>，尺度变换为 <span class="literature-math">N<sub>d</sub></span>，网格图为 <span class="literature-math">G<sub>d</sub></span>。一种物理前端加图后处理的流程可写为

<div class="literature-equation">
  <math display="block"><msub><mi>y</mi><mi>d</mi></msub><mo>=</mo><msub><mi>F</mi><mi>d</mi></msub><mo>(</mo><mi>σ</mi><mo>)</mo><mo>+</mo><msub><mi>e</mi><mi>d</mi></msub></math>
  <math display="block"><msub><mover accent="true"><mi>σ</mi><mo>^</mo></mover><mi>d</mi></msub><mo>=</mo><msubsup><mi>N</mi><mi>d</mi><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><mo>(</mo><msub><mi>g</mi><mi>θ</mi></msub><mo>(</mo><msub><mi>N</mi><mi>d</mi></msub><msub><mi>x</mi><mrow><mn>0</mn><mo>,</mo><mi>d</mi></mrow></msub><mo>,</mo><msub><mi>G</mi><mi>d</mi></msub><mo>)</mo><mo>)</mo></math>
</div>

这样，“没有重训”对应 <span class="literature-math">θ</span> 固定，新的初图、网格图和尺度仍可参与。若一个目标变化 <span class="literature-math">δσ</span> 在测量噪声尺度下满足 <span class="literature-math">‖J<sub>d</sub>δσ‖ ≪ ‖e<sub>d</sub>‖</span>，初图可能缺少可靠支撑。后处理可以压制噪声和伪影，可能也会抹掉该细小变化。是否真的抹掉，要在同一物理参考下同时检查位置、幅值与体积。

## 3. 三项研究的实验交叉对照
{: #evidence }

**实测跨设备。** Herzberg 等用 16 电极胸形模拟训练，随后将权重用于 32 电极圆形 ACT3 水槽，输入经过重新缩放并在输出后还原。表 I 的一个心脏区域，完整 TV 迭代、GNN-TV1、GNN-TV2 的区域均值分别为 0.748、0.434、0.780 S/m。TV1 与 TV2 使用不同初图和相应的已训练网络，这个差异包含初图与网络两方面。在 32 电极三维 ACT5 箱槽，作者用三维 Levenberg–Marquardt 第一步结果替换训练时的 TV 初图，并对 GNN-TV1 的输入除以 5，输出乘以 5。图 11 边缘更清晰，约 12 倍的材料对比未恢复。 [1，表 I、图 9 与 11](#ref-herzberg)

**未见头形的受控仿真。** Toivanen 等在有噪声的六层新头形中同时测试了训练未覆盖的球形扩展。接受稿表 III 的直径 15→20 mm 一例中，线性初图、二维训练图网络、三维训练图网络和非线性比较方法的质心误差分别为 5.19、9.73、7.40、1.37 cm。三维网络给出的体积误差为 1.05 cm³，较小的体积误差与较大的定位误差同时出现。质心和体积均用各自图像的半峰区域计算，这两个指标还需与实测电导率幅值分别验收。同文头槽实测沿用三维训练的头形和电极位置，提供了模拟到实测的证据。 [2，表 III、图 6–7](#ref-toivanen)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/learning-across-geometries-and-devices/transfer-evidence.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/learning-across-geometries-and-devices/transfer-evidence.png' | relative_url }}" width="1320" height="660" alt="左图比较 ACT3 水槽心脏区的参考电导率与三种重建均值，右图比较未见头形小目标变化的四种方法质心偏差。" loading="lazy" decoding="async"></a>
  <figcaption><strong>图 1。跨设备水槽的区域电导率，与未见头形仿真的质心误差。</strong> 根据 Herzberg 等表 I 和 Toivanen 等接受稿表 III 重绘。每个面板是一个指定案例，两侧指标和单位各自独立。</figcaption>
</figure>

**训练协议覆盖后的实测迁移。** Zhang 与 Rong 分别模拟了 UEF、KTC 和自建系统对应的三种激励设置，再报告三个实测系统的结果。论文结论明确把跨系统结果限定在训练仿真覆盖的协议变化内。这也解释了为什么“测试设备的实测数据没有用于重训”和“训练从未覆盖该测量协议”可以在同一篇论文中得出不同答案。 [3，§4、§6–7](#ref-mscdm)

## 4. 怎样把跨域结果做成可复核的验收？
{: #design }

可用三组同一批已知材料模体的盲测，依次只换几何、只换设备、同时更换两者。按物理模体和采集批次划分训练、适配与终验。每组保留物理初图，和锁定权重直接部署、固定规则的无标签校准、使用额外校准数据微调三种明确条件作配对比较。记录目标域的网格、参考帧、电流、输入输出缩放和通道缺失情况。

把图像几何和物性分开验收。以固定坐标的照片或结构图核对位置及体积，以同频独立测得的材料电导率核对目标与背景区域的均值和对比度。低对比度和小变化单列，因为这些情形受前端灵敏度和后处理影响最大。若网络改善图像指标但缩小真实对比或移动目标，应反馈到前端和适配流程。下一项可证伪的比较是，在相同盲测和标定预算下，物理前端加校准是否能改善跨设备的电导率误差，同时保留未见几何下的小目标定位。

**结论。** 权重可复用、输出可成图和终点可验证，是三个需要逐项核对的结果。同一实测案例只说明该协议、前端和样本条件下的表现。

## 参考文献
{: #references }

1. <span id="ref-herzberg"></span> Herzberg W, Hauptmann A, Hamilton SJ. *Domain independent post-processing with graph U-nets: Applications to electrical impedance tomographic imaging*. Physiological Measurement, 2023, 44(12), 125008. [期刊](https://doi.org/10.1088/1361-6579/ad0b3d) · [作者全文](https://www.hauptmann-research.net/files/2023_Herzberg_accept.pdf)
2. <span id="ref-toivanen"></span> Toivanen J, Kolehmainen V, Paldanius A, Hänninen A, Hauptmann A, Hamilton SJ. *Graph convolutional networks enable fast hemorrhagic stroke monitoring with electrical impedance tomography*. IEEE Transactions on Biomedical Engineering, 2026, 73(2), 851–861. [期刊](https://doi.org/10.1109/TBME.2025.3594249) · [接受稿](https://trepo.tuni.fi/bitstream/handle/10024/231076/Graph_convolutional_networks_enable_fast_hemorrhagic_stroke_monitoring_with_electrical_impedance_tomography-5.pdf?sequence=1)
3. <span id="ref-mscdm"></span> Zhang X, Rong Z. *A data-constrained and physics-guided conditional diffusion model for electrical impedance tomography image reconstruction*. Sensors, 2026, 26(5), 1728. [全文](https://doi.org/10.3390/s26051728)
