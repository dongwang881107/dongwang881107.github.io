---
title: 多频 EIT 何时能区分不同材料？
summary: 从频谱矩阵的秩和最小奇异值出发，用公开水槽实验和可复算的四频算例说明，材料谱、空间灵敏度与接触校准怎样共同决定可分性。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-29
permalink: /knowledge/eit/multifrequency-material-separation/
alternate_url: /en/knowledge/eit/multifrequency-material-separation/
series_order: 3
---

**摘要。** 在电阻抗成像（EIT）中，不同材料在同一频率下可能呈现相近的电导率。换到另一频率后，如果它们的响应改变程度不同，多频数据就有机会分开两种材料。在一个只考察谱分离的四频算例中，频点、噪声和真实系数保持一致，两种谱的夹角从 5° 增大到 40° 时，系数的相对均方根误差从 44.2% 降到 6.0%。真实水槽还要看电极能否感知目标，以及接触阻抗或仪器响应是否产生同方向的频谱变化。实验验收应同时记录材料串扰、位置误差和空槽伪影。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#model">谱分离模型</a><a href="#simulation">四频算例</a><a href="#evidence">公开证据</a><a href="#next">水槽验证</a><a href="#references">参考文献</a>
</nav>

## 1. 两块材料在某个频率下看起来一样怎么办？
{: #question }

设盐水槽里有两个形状相同的夹杂物。单频重建可能看见两个位置，却难以判断分别是什么材料。若两个样品在 10 kHz 附近的电导率接近，而在更低或更高频率表现不同，频率方向的变化就提供了一条额外线索。这里讨论更具体的任务：给定在独立样品上测得的材料谱，能否从边界电压恢复每种成分的空间分布？最后需要单独检查两个环节。频谱能否区分材料，以及电流和电极能否看见这些材料所处的位置。 [1，§2](#ref-alberti) · [2，图 2、6](#ref-malone)

材料谱测量和水槽成像还要使用可比的参考条件。温度、盐度、接触状态和增益相位都会沿频率变化。实际仪器若测量复导纳，可把实部和虚部按同一协议建模并依据噪声协方差加权。以下四频算例只处理实数响应，以便单独考察谱分离。 [2，§IV](#ref-malone) · [3，图 6、8–10](#ref-yang)

## 2. 满秩解决谱分离，空间反演仍有自己的误差
{: #model }

在已知材料谱、固定几何和小扰动条件下，一类线性化模型可将第 <span class="literature-math">k</span> 种材料的频率响应 <span class="literature-math">s<sub>k</sub></span> 与空间系数 <span class="literature-math">a<sub>k</sub></span> 分开。设 <span class="literature-math">S</span> 的行对应频率、列对应材料，<span class="literature-math">A</span> 的各列为空间场，<span class="literature-math">M</span> 是经所需背景归一化后在模型中共享的空间灵敏度。采集数据 <span class="literature-math">Y</span> 的各列对应频率，<span class="literature-math">E</span> 汇总观测噪声和未建模误差。 [1，式 2.8、4.7](#ref-alberti)

<div class="literature-equation">
  <math display="block"><mi>Y</mi><mo>≈</mo><mi>M</mi><mi>A</mi><msup><mi>S</mi><mi>T</mi></msup><mo>+</mo><mi>E</mi></math>
</div>

当 <span class="literature-math">S</span> 满列秩时，可在频率方向做去混合，再分别用 <span class="literature-math">M</span> 反演各材料的空间分布。两条谱若在所有选用频率上成比例，谱矩阵只有一列独立信息，观测只能约束两个材料场的某个加权和。若两条谱几乎成比例，虽然谱矩阵满秩，微小测量误差仍会显著改变估计。以共同测量方向上的两种材料系数 <span class="literature-math">a</span> 为例，伪逆估计给出以下误差界。 <span class="literature-math">S<sup>†</sup></span> 表示伪逆，<span class="literature-math">σ<sub>min</sub></span> 表示最小奇异值。若所有频点的误差独立且方差相同为 <span class="literature-math">η²</span>，第二式还给出二系数联合误差的期望平方。 [1，§2.1](#ref-alberti)

<div class="literature-equation">
  <math display="block"><msub><mrow><mo>‖</mo><mover accent="true"><mi>a</mi><mo>^</mo></mover><mo>−</mo><mi>a</mi><mo>‖</mo></mrow><mn>2</mn></msub><mo>≤</mo><mfrac><msub><mrow><mo>‖</mo><mi>e</mi><mo>‖</mo></mrow><mn>2</mn></msub><msub><mi>σ</mi><mtext>min</mtext></msub></mfrac></math>
  <math display="block"><mi>𝔼</mi><msubsup><mrow><mo>‖</mo><mover accent="true"><mi>a</mi><mo>^</mo></mover><mo>−</mo><mi>a</mi><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo>=</mo><msup><mi>η</mi><mn>2</mn></msup><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mn>2</mn></munderover><mfrac><mn>1</mn><msubsup><mi>σ</mi><mi>i</mi><mn>2</mn></msubsup></mfrac></math>
</div>

在实际原始数据里，各频点的灵敏度可以不同，也可能经过频差或参考校正。设 <span class="literature-math">D</span> 是实际用的频率变换，<span class="literature-math">W</span> 在变换后的有效观测空间内白化噪声。选频时应比较 <span class="literature-math">WDS</span>，或在不可分解的模型中比较全频雅可比。频差变换可能消去某些材料方向。例如若两条谱共享平坦分量且仅斜率相反，去除平坦分量后，两列就会互为相反数。空间模型同样有限制。若某类目标的空间成分落在 <span class="literature-math">M</span> 的零空间，频谱满秩也无法用该协议恢复它。 [1，§2.1–2.3](#ref-alberti)

## 3. 相同四个频点，为什么误差会差七倍？
{: #simulation }

取 5、10、20、40 kHz 四个频点。把两条人造谱构造为同一平坦单位向量与一个正交斜率单位向量的组合，分别将斜率取正、负号，使两条谱的长度固定为 1、夹角可控。真实系数为 (0.65, 0.35)。各频点叠加均值为零、标准差相同的独立高斯噪声，用无约束最小二乘去混合。每种谱夹角和噪声水平用 20,000 次噪声抽样计算相对向量 RMSE，即先取估计系数向量的平方误差期望，再开根号并除以真实系数向量的范数。这是无量纲的谱域控制实验，轴上的频率为示意频点，两条谱均为合成数据。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.png' | relative_url }}" width="1456" height="1078" alt="上方两图比较谱夹角为 5 度和 40 度时的两条归一化材料谱。下图显示三种噪声水平下，系数估计误差随谱夹角增大而下降。" loading="lazy" decoding="async"></a>
  <figcaption><strong>图 1。同样测四个频点时，谱越接近，系数估计越不稳定。</strong> 上方两图用同一纵轴标度显示 5° 和 40° 两种谱间距。下图的线由最小二乘误差公式给出，空心点来自每种设置的 20,000 次噪声抽样，纵轴为对数尺度。</figcaption>
</figure>

当每个频点的无量纲噪声标准差为 0.02 时，谱夹角 5°、15°、40° 对应的条件数依次为 22.9、7.60、2.75，抽样得到的相对向量 RMSE 分别为 **44.2%、14.9%、6.0%**。在夹角最小且噪声最高的设置下，即使真实谱已知，RMSE 仍可超过真实系数向量的范数。算例固定了空间测量方向，数值只描述谱去混合的条件性。

另单独加入沿斜率方向的固定校准残差，大小为 0.01，不加随机噪声。相同残差在 5° 和 40° 两种设置下造成 **22.0%** 和 **2.8%** 的相对系数偏差。它恰好落在两条谱的差分方向，所以只做数据残差检验无法发现归属错误。真实的接触响应未必沿该方向，算例说明应测量仪器残余频谱并检查它与材料差异方向的重叠。 [复算脚本]({{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.py' | relative_url }}) · [完整数值 CSV]({{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.csv' | relative_url }})

## 4. 公开水槽、数学结果与接触测量各说明什么？
{: #evidence }

**水槽里的低对比频段。** Malone 等先在材料样品上测量响应，再用 32 个电极取得胡萝卜盐水背景中土豆夹杂物的数据，共 16 个成像频点，约从 640 Hz 到 1.29 MHz。论文图 2 与图 6 对照显示，两种样品谱在 30–80 kHz 接近，对应的单频图像对比度很低。使用已知材料谱直接估计体积分数时，论文图 7 显示该小、低对比目标的重建指标与加权频差法相近。论文也展示了更复杂的数值场景。水槽结论能用于解释频段选择及重建对比度，材料定量精度仍需独立验收。 [2，§IV.A、IV.D–G](#ref-malone)

**可消除的误差取决于模型。** Alberti 等的完整电极模型分析使用一个明确条件，接触阻抗的频率依赖被写成与背景谱成反比。与此相应，小形变的一阶误差项具有背景谱的频率依赖。此时可用谱运算分开若干成分。部分谱未知时，论文在特定假设下给出加权组合或只差一个乘法常数的成分。方向和支持的恢复、各区域电导率幅值的验收是各自的实验任务。 [1，§2.2–2.3、§4](#ref-alberti)

**电极接触具有自己的频谱。** Yang 等在人头上测量了 47 名健康志愿者在 10 Hz–1 MHz 内的接触阻抗。根据这些谱构建的头部仿真及独立模体实验显示，在该配置下，高频接触变化可通过改变电极下的电流分布造成伪影，低频时测量电极之间的接触不平衡也能引入电压误差。人体实测部分量化的是接触阻抗。这项研究说明仅凭材料频谱挑选频点容易遗漏设备和边界响应。 [3，图 6、8–10、12–14](#ref-yang)

## 5. 怎样验证分出来的确实是材料？
{: #next }

1. **先测样品谱和空槽。** 在与水槽匹配的温度、盐度和条件下独立测量材料谱。重复采集空槽电压以及增益、相位、接触参考，估计不同频点及通道的波动和相关性。选取等数量的两组频点，一组在重复测量估计的噪声下可分性高，另一组覆盖两种材料谱接近的频段。
2. **交换位置，分开检验分类和定位。** 用空槽、每种材料单独存在和两种材料同时存在四个状态。在不同重复中交换位置并改变目标深度，固定电流、采集次数和空间网格。在独立记录的材料区域里测各成分的串扰和系数误差，同时报告目标中心偏差和空槽伪影。
3. **复查接触变化带来的假材料。** 在材料不变时做一次可重复的接触干预，比较校准前后的频谱与材料图。若高可分性频点主要减少材料串扰，但深部定位仍差，接下来检查空间灵敏度。若空槽已在材料差异方向产生相近响应，应先检查接触或仪器校准。

在这个实验设计下，是否通过需要观察三个结果。谱分离在实测噪声下稳定，边界数据对目标位置足够敏感，空槽对照能够标出无材料变化时也会出现的频率响应。 [相关专题。单电极接触漂移]({{ '/knowledge/eit/contact-impedance-drift/' | relative_url }})

## 参考文献
{: #references }

1. <span id="ref-alberti"></span> Alberti GS, Ammari H, Jin B, Seo JK, Zhang W. *The linearized inverse problem in multifrequency electrical impedance tomography*. SIAM Journal on Imaging Sciences, 2016, 9(4), 1525–1551. [原文](https://doi.org/10.1137/16M1061564) · [全文](https://discovery.ucl.ac.uk/id/eprint/1503377/7/Jin_16M1061564.pdf)
2. <span id="ref-malone"></span> Malone E, Sato dos Santos G, Holder D, Arridge S. *Multifrequency electrical impedance tomography using spectral constraints*. IEEE Transactions on Medical Imaging, 2014, 33(2), 340–350. [原文](https://doi.org/10.1109/TMI.2013.2284966) · [全文](https://ieeexplore.ieee.org/ielx7/42/6729093/06626670.pdf)
3. <span id="ref-yang"></span> Yang L, Dai M, Xu C, et al. *The frequency spectral properties of electrode-skin contact impedance on human head and its frequency-dependent effects on frequency-difference EIT in stroke detection from 10 Hz to 1 MHz*. PLOS ONE, 2017, 12(1), e0170563. [原文与图表](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0170563)
