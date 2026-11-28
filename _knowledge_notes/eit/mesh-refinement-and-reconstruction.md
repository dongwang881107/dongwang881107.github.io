---
title: 网格越细，EIT 重建就越好吗？
summary: 固定模拟电压和电导率基函数，交叉比较三种有限元网格与两档正则化，区分电压拟合、空间分辨率和目标对比度。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-28
permalink: /knowledge/eit/mesh-refinement-and-reconstruction/
alternate_url: /en/knowledge/eit/mesh-refinement-and-reconstruction/
series_order: 1
---

*本文沿用电阻抗成像知识库对网格、损失尺度和共同评价坐标的区分，使用在线实验室的公开求解器重新设计了一个可复算对照。*

**摘要。** 网格加密可以改善电势的离散求解，重建能否分辨更小的目标还取决于观测灵敏度、参数化和正则化。我们用同一组模拟电压，在三种有限元网格和两档正则化下重建一个圆形夹杂物。将单元数从 384 提高到 3,456 时，较强正则档的电压拟合误差从 0.03615 mV 降至 0.03450 mV，电导率 RMSE 仍约为 0.0512 S/m。降低正则化强度后，三种网格的 RMSE 都降至约 0.0472 S/m，重建峰值依然低于预设的分割阈值。电压误差、物性幅值和目标支撑应分别验收。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#problem">问题与难点</a><a href="#model">数学模型</a><a href="#experiment">数值实验</a><a href="#evidence">文献对照</a><a href="#next">后续验证</a><a href="#references">参考文献</a>
</nav>

## 1. 网格加密改变了什么？
{: #problem }

电阻抗成像用有限个电极的电压推断物体内部电导率。对同一个水槽，增加有限元单元会改变电极边缘附近的电流和电势近似。若反演也改成每个单元一个未知值，又会增加可拟合的电导率自由度。若只是把输出插值到更多像素，物理模型和反演自由度都保持原样。比较两幅图时，应先弄清变化发生在哪一层。 [1](#ref-gehr) · [2](#ref-winkler)

难点在于几种变化常同时发生。接触阻抗通过边界条件影响正演，目标的位置和尺度决定其对电压的影响，正则化在弱灵敏方向上压低变化。对已给定的观测构型，加密计算网格并不会增加电极或电压记录。知识库的网格与损失尺度试验也提示，如果数据项采用的分母随网格改变，即使名义权重相同，拟合和抑制波动的相对力度也会改变。以下仿真因此冻结电压、空间基函数和每一档的绝对正则系数。 [2](#ref-winkler) · [3](#ref-adaptive)

## 2. 正演误差、参数空间与正则化
{: #model }

记离散完整电极模型的电压映射为 <span class="literature-math">F<sub>h</sub></span>，<span class="literature-math">h</span> 代表有限元网格尺度。把电导率写为背景加固定基函数的线性组合，系数向量记为 <span class="literature-math">c</span>。在线性化模型中，<span class="literature-math">J<sub>h</sub></span> 是电压对这些系数的导数，<span class="literature-math">y</span> 是同一组观测差分。本文的一步 Tikhonov 估计最小化

<div class="literature-equation">
  <math display="block"><msub><mi>J</mi><mi>h</mi></msub><mo>=</mo><mi>D</mi><msub><mi>F</mi><mi>h</mi></msub><mo>(</mo><msub><mi>σ</mi><mi>b</mi></msub><mo>)</mo><mi>B</mi></math>
  <math display="block"><mover accent="true"><mi>c</mi><mo>^</mo></mover><mo>=</mo><munder><mi>argmin</mi><mi>c</mi></munder><mo>{</mo><msubsup><mrow><mo>‖</mo><msub><mi>J</mi><mi>h</mi></msub><mi>c</mi><mo>−</mo><mi>y</mi><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup><msubsup><mrow><mo>‖</mo><mi>c</mi><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo>}</mo></math>
</div>

其中 <span class="literature-math">B</span> 把系数映射为电导率扰动，<span class="literature-math">σ<sub>b</sub></span> 表示背景。

对 <span class="literature-math">J<sub>h</sub></span> 做奇异值分解，记第 <span class="literature-math">i</span> 个奇异值为 <span class="literature-math">s<sub>i</sub></span>，左右奇异向量分别为 <span class="literature-math">u<sub>i</sub></span> 和 <span class="literature-math">v<sub>i</sub></span>。这一方向的反演系数与信号保留因子分别为

<div class="literature-equation">
  <math display="block"><msubsup><mi>v</mi><mi>i</mi><mi>T</mi></msubsup><mover accent="true"><mi>c</mi><mo>^</mo></mover><mo>=</mo><mfrac><msub><mi>s</mi><mi>i</mi></msub><mrow><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup></mrow></mfrac><msubsup><mi>u</mi><mi>i</mi><mi>T</mi></msubsup><mi>y</mi></math>
  <math display="block"><msub><mi>g</mi><mi>i</mi></msub><mo>=</mo><mfrac><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup><mrow><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup></mrow></mfrac></math>
</div>

当某个方向的 <span class="literature-math">s<sub>i</sub> ≪ λ</span>，可保留的信息比例约为 <span class="literature-math">(s<sub>i</sub>/λ)<sup>2</sup></span>。细化有限元网格可以改变灵敏度的计算精度。要让该方向可辨，还需要电压对它足够敏感，同时能与噪声区分。减小 <span class="literature-math">λ</span> 会放行更多弱方向，也可能放大测量或模型误差。若把数据平方误差除以一个量 <span class="literature-math">D</span>，原本的 <span class="literature-math">λ<sup>2</sup></span> 在未归一化形式下等效为 <span class="literature-math">Dλ<sup>2</sup></span>，因此跨网格比较要记录分母和权重。

## 3. 固定观测的数值实验
{: #experiment }

**观测设置。** 圆槽半径 10 cm、有效厚度 5 cm，16 个等距电极的接触阻抗设为 0.005 Ω·m²，载流 1 mA。背景电导率为 0.25 S/m，靶体为半径 2.2 cm、电导率 0.55 S/m 的圆柱横截面，中心坐标 (3.5, 2.25) cm。在固定的 6,144 单元网格上做两次非线性 CEM 正演，分别计算有无靶体的电压并作差。所有反演使用同样的 208 条相邻激励与读出记录，无额外噪声。记录包含互易对应的读数。

**对照与评价。** 反演用 384、1,536、3,456 个三角单元。在相同背景处比较三种网格的灵敏度。三种网格都使用同样的 37 个归一化高斯空间基函数，在各自单元中心采样。正则系数以 **1,536 单元**网格的雅可比谱范数为共同基准，分别乘 0.04 和 0.01，得到两档绝对值，随后用于三个网格。重建场在相同的 55,625 个采样点上与解析圆盘比较。电压误差是各反演网格上用重建场做非线性差分回代后的拟合 RMS。分割阈值固定为背景与靶体真值的中点 0.40 S/m。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/reconstruction-mesh-grid.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/reconstruction-mesh-grid.png' | relative_url }}" width="1440" height="1088" alt="六张重建图。横向比较三种网格，纵向比较两档正则。较弱正则的靶区更亮，三种网格下都能看出模糊的靶体。" loading="lazy" decoding="async"></a>
  <figcaption>图 1。三种有限元网格在两档正则下的重建。虚线是解析靶体边界，六幅图共用电导率色标。正则档以同一雅可比谱范数为基准，0.04 在上，0.01 在下。每幅图下方为共同坐标的电导率 RMSE。</figcaption>
</figure>

| 网格单元 | 正则档 | mV RMS | S/m RMSE |
| ---: | :--- | ---: | ---: |
| 384 | 0.04 | 0.03615 | 0.05122 |
| 1,536 | 0.04 | 0.03480 | 0.05115 |
| 3,456 | 0.04 | 0.03450 | 0.05116 |
| 384 | 0.01 | 0.02658 | 0.04711 |
| 1,536 | 0.01 | 0.02563 | 0.04716 |
| 3,456 | 0.01 | 0.02545 | 0.04720 |
{: .literature-results }

两档正则下，细网格都降低了拟合电压误差，电导率 RMSE 却只在很窄的范围内波动。改变正则档的影响更显著。以 3,456 单元为例，靶内均值从 0.32957 升到 0.35096 S/m，仍低于真实的 0.55 S/m。六幅图的峰值均未达 0.40 S/m，按该阈值分割时 Dice 为零。色彩图上可见模糊的定位信息，因此 Dice 为零描述的是固定阈值下未恢复支撑。此实验只有一个无噪声场景，且正反演共享物理模型，细网格的回代误差也只是对这组电压的拟合。 [复算脚本]({{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/reproduce.mjs' | relative_url }}) · [完整数值]({{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/results.json' | relative_url }}) · [固定版本求解器](https://github.com/dongwang881107/dongwang881107.github.io/blob/05cce6b450893983ffb18d1107200246d553d213/assets/eit-lab/solver.js)

## 4. 与已有研究交叉核对
{: #evidence }

**有限元收敛和物性分辨率对应不同终点。** Gehre、Jin 和 Lu 对完整电极模型下的正则化有限元近似给出收敛分析。多面体域的定理 3.1 在文中条件下保证离散极小解序列存在子序列收敛至连续正则化极小解。它比较的是同一正则化问题的离散与连续解。Winkler 和 Rieder 从扰动的电压可检测性出发设计空间分辨率，在圆盘 CEM 的图 3 中显示，边界和中心的分辨率随电极大小及接触条件而变。两篇分别回答计算能否逼近所设定的逆问题，以及电压能否分辨一个指定尺度的扰动。 [1，定理 3.1](#ref-gehr) · [2，图 3](#ref-winkler)

**自适应网格改善计算效率，正则偏差仍需验收。** Jin、Xu 和 Zou 的例 5.2 用两个光滑靶体和 0.1% 模拟噪声，图 4 的自适应与均匀加密结果分别用 9,803 和 16,641 个自由度，得到相近的重建。文章同时报告，两种结果的幅值均约损失 20%，并归因于所用的平滑惩罚。这套迭代反演与本页固定基函数的一步反演设置不同，但同样说明分辨率、计算成本和幅值误差需要分别报告。 [3，例 5.2 与图 4](#ref-adaptive)

## 5. 怎样验证加密确实有用？
{: #next }

1. **先验收正演。** 固定物理几何、接触、激励及输出单位，用独立求解器或解析基准分别检查均匀、平滑和阶跃电导率。按实际采集的重复噪声水平，确定哪些通道的计算差值已足够小。电极边缘与目标界面可分别做局部加密。
2. **冻结观测，再交叉改变反演表示与正则。** 在相同的高精度仿真或实测电压上，只改变正演网格、只改变电导率基函数，再做交叉对照。跨网格统一数据归一化，报告等迭代及等时间两种预算下的定位、区域幅值和误差。
3. **用水槽检验实际分辨能力。** 在未知验证病例中预先规定最小可识别目标尺寸、对比度、位置和固定域的误报率。公开 KIT4 档案的电压和目标照片可用于定位与支撑评价。若要验收绝对电导率，还需独立同频物性测量。 [4](#ref-kit4)

**结论。** 对这个固定观测的算例，网格加密改善了电压回代，而固定表示和正则化限制了可恢复的目标幅值。实际选网格时，先约束正演误差，再由目标尺寸、噪声和计算预算决定反演表示与正则权重。 [EIT 在线实验室]({{ '/group/research/eit-lab/' | relative_url }})

## 参考文献
{: #references }

1. <span id="ref-gehr"></span> Gehre M, Jin B, Lu X. *An analysis of finite element approximation in electrical impedance tomography*. Inverse Problems, 2014, 30, 045013. [原文](https://doi.org/10.1088/0266-5611/30/4/045013) · [公开全文](https://arxiv.org/abs/1312.1390)
2. <span id="ref-winkler"></span> Winkler R, Rieder A. *Resolution-controlled conductivity discretization in electrical impedance tomography*. SIAM Journal on Imaging Sciences, 2014, 7(4), 2048–2077. [原文](https://doi.org/10.1137/140958955) · [公开全文](https://www.math.kit.edu/ianm3/~winkler/media/res_eit.pdf)
3. <span id="ref-adaptive"></span> Jin B, Xu Y, Zou J. *A convergent adaptive finite element method for electrical impedance tomography*. IMA Journal of Numerical Analysis, 2017, 37(3), 1520–1550. [原文](https://doi.org/10.1093/imanum/drw045) · [作者稿](https://discovery.ucl.ac.uk/id/eprint/10052336/)
4. <span id="ref-kit4"></span> Hauptmann A, Kolehmainen V, Mach NM, Savolainen T, Seppänen A, Siltanen S. *Open 2D electrical impedance tomography data archive*. 2017. [数据说明](https://arxiv.org/abs/1704.01178) · [数据](https://doi.org/10.5281/zenodo.1203914)
