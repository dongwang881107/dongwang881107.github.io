---
title: 一个电极的接触漂移，能在差分 EIT 中制造假目标吗？
summary: 用完整电极模型、四种网格下的受控仿真和公开水槽实验，解释接触漂移为何会被重建成内部变化，以及如何检验伪影抑制是否保留真实目标。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-11-28
permalink: /knowledge/eit/contact-impedance-drift/
alternate_url: /en/knowledge/eit/contact-impedance-drift/
---

*这篇研究短文沿用「电阻抗成像」项目知识库中对跨帧漂移、配置估计和观测校正的证据梳理，并复算在线实验室的接触漂移实验。*

**摘要。** 在电阻抗成像（EIT）中，模体内部完全不变，边界电压仍可能因一个电极接触改变而变化。我们在圆形盐水槽的数值模型中固定导电夹杂物，只把 E4 的面积归一化接触阻抗从 0.005 提高到 0.020 Ω·m²。对这两帧做差，再用只估计电导率的一步 Tikhonov 反演，得到靠近 E4 的伪影。四种网格都出现伪影，面积加权 RMS 从 0.00407 降到 0.00171 S/m。公开水槽实验也观察到受扰电极附近的伪影。接触灵敏度投影可以减弱这类干扰，也会削弱一部分真实电导率信号。因此，检验补偿方法应同时测量假目标抑制和真目标保留。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">问题与难点</a><a href="#model">数学模型</a><a href="#simulation">仿真实验</a><a href="#evidence">文献交叉验证</a><a href="#next">下一步实验</a><a href="#references">参考文献</a>
</nav>

## 1. 问题与难点
{: #question }

设盐水槽里放着一块导电材料，位置和电导率始终相同。先采一帧稳定电压，再改变 E4 的电极界面。若差分反演只允许槽内电导率变化，它会用哪些空间结构解释新的电压？这个问题也解释了[在线实验室]({{ '/group/research/eit-lab/' | relative_url }}?experiment=drift#experiment-settings)的一个现象。A 是仿真的共同参考，减去自身后电压差恰好为零，因此 A 图有完整的重建结果，其变化量处处为零。模体图中的圆形夹杂物属于两帧共有的**绝对电导率**。B 图显示的是两帧之间的**估计变化**。

困难在于，接触阻抗、目标电导率、边界几何和电极位移共享同一组边界电压。就算剔除了驱动电极上的电压读数，驱动边界上的电流分布仍会改变。仅凭一张异常图或一个较小的电压拟合残差，无法判断异常来自哪个因素。真实设备中，串联电阻、接触面积减小和电极完全脱落也对应不同的误差机制。 [1](#ref-cem) · [2](#ref-boyle) · [4](#ref-projection)

## 2. 为什么接触误差会被解释成电导率变化？
{: #model }

完整电极模型（CEM）在第 <span class="literature-math">ℓ</span> 个电极表面用 <span class="literature-math">z<sub>ℓ</sub></span> 连接物体边界电势 <span class="literature-math">u</span>、电极电势 <span class="literature-math">U<sub>ℓ</sub></span> 和外法向通量 <span class="literature-math">j<sub>n</sub> = σ∂<sub>n</sub>u</span>。积分约束固定每个电极的净注流。其余边界绝缘，所有电极的净注流之和为零。 [1](#ref-cem)

<div class="literature-equation">
  <math display="block"><mo>∇</mo><mo>·</mo><mo stretchy="false">(</mo><mi>σ</mi><mo>∇</mo><mi>u</mi><mo stretchy="false">)</mo><mo>=</mo><mn>0</mn><mo>,</mo><mspace width="0.65em"/><mi>u</mi><mo>+</mo><msub><mi>z</mi><mi>ℓ</mi></msub><msub><mi>j</mi><mi>n</mi></msub><mo>=</mo><msub><mi>U</mi><mi>ℓ</mi></msub></math>
  <math display="block"><msub><mo>∫</mo><msub><mi>E</mi><mi>ℓ</mi></msub></msub><msub><mi>j</mi><mi>n</mi></msub><mi>d</mi><mi>S</mi><mo>=</mo><msub><mi>I</mi><mi>ℓ</mi></msub></math>
</div>

即使净注流固定，电极不同位置的通量仍能重新分布。对于两个单位电流模式 <span class="literature-math">p</span>、<span class="literature-math">q</span>，将电极响应记为转移阻抗 <span class="literature-math">R<sub>pq</sub></span>。对 CEM 弱式中的接触系数 <span class="literature-math">1/z<sub>ℓ</sub></span> 求导，并利用互易性，得到

<div class="literature-equation">
  <math display="block"><mfrac><mrow><mo>∂</mo><msub><mi>R</mi><mrow><mi>p</mi><mi>q</mi></mrow></msub></mrow><mrow><mo>∂</mo><msub><mi>z</mi><mi>ℓ</mi></msub></mrow></mfrac><mo>=</mo><msub><mo>∫</mo><msub><mi>E</mi><mi>ℓ</mi></msub></msub><msubsup><mi>j</mi><mi>n</mi><mi>p</mi></msubsup><msubsup><mi>j</mi><mi>n</mi><mi>q</mi></msubsup><mi>d</mi><mi>S</mi></math>
</div>

两种模式下 E4 的净电流即使都是零，局部通量的乘积积分仍可能非零。这解释了为什么完全避开 E4 的注流与测压组合，仍可能对它的接触变化有响应。 [1](#ref-cem) · [4，§2](#ref-projection)

对固定几何，将两帧电压在参考状态附近线性化。令 <span class="literature-math">a</span> 表示电导率变化在空间基函数中的系数，<span class="literature-math">J<sub>σ</sub></span> 和 <span class="literature-math">J<sub>z</sub></span> 分别为对系数和接触阻抗的灵敏度。<span class="literature-math">e</span> 汇总噪声及线性化余项。只估计电导率的一步反演为

<div class="literature-equation">
  <math display="block"><mi>Δ</mi><mi>v</mi><mo>≈</mo><msub><mi>J</mi><mi>σ</mi></msub><mi>a</mi><mo>+</mo><msub><mi>J</mi><mi>z</mi></msub><mi>Δ</mi><mi>z</mi><mo>+</mo><mi>e</mi></math>
  <math display="block"><mover accent="true"><mi>a</mi><mo>^</mo></mover><mo>=</mo><msup><mrow><mo>(</mo><msubsup><mi>J</mi><mi>σ</mi><mi>T</mi></msubsup><msub><mi>J</mi><mi>σ</mi></msub><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup><mi>I</mi><mo>)</mo></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msup><msubsup><mi>J</mi><mi>σ</mi><mi>T</mi></msubsup><mi>Δ</mi><mi>v</mi></math>
</div>

若内部无变化，电压差的一阶主项为 <span class="literature-math">J<sub>z</sub>Δz</span>。只要它与电导率灵敏度的列空间有重叠，即 <span class="literature-math">J<sub>σ</sub><sup>T</sup>J<sub>z</sub>Δz ≠ 0</span>，求解器就会给出非零电导率变化。增大正则化可以压低某些分量，空间基函数和注流协议会改变伪影的形状。是否能从电压中分辨两种来源，还取决于投影后剩余的真实信号与噪声的比例。这里的线性化解释误差如何进入反演，下节的有限接触变化则直接用两次非线性正演计算。

## 3. 受控仿真与网格敏感性
{: #simulation }

<aside class="lab-replay">
  <a href="{{ '/group/research/eit-lab/' | relative_url }}?experiment=drift#experiment-settings">运行 E4 接触漂移实验 <span aria-hidden="true">→</span></a>
  <p>保持模体不变，先比较 A、B 两组。再把 B 组 E4 的接触阻抗调回 0.005 Ω·m²，观察伪影是否消失。</p>
</aside>

**固定量。** 仿真取半径 10 cm、有效厚度 5 cm 的圆槽横截面，使用 16 个等距电极。背景电导率为 0.25 S/m，圆形夹杂物为 0.55 S/m，半径 2.2 cm，圆心坐标 (3.5, 2.25) cm。采用 1 mA 相邻注流，16 组激励各保留 13 个避开驱动电极的相邻读数，共 208 个电压差记录，其中包含互易对应的读数。接触使用面积归一化阻抗 Ω·m²。

**干预与反演。** 参考和 A 的全部电极均设为 0.005 Ω·m²。B 只将 E4 改为 0.020 Ω·m²，几何和内部电导率逐帧固定。两帧正演使用 P1 三角有限元。差分反演在均匀背景处构造灵敏度，用 37 个归一化高斯基函数表示更新，取 <span class="literature-math">λ = 0.04‖J<sub>σ</sub>‖<sub>2</sub></span>（实现用幂迭代估计谱范数）。网格细化时保留物理设置、基函数生成方式与选参规则。仿真没有添加仪器噪声。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-maps.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-maps.png' | relative_url }}" width="1440" height="1144" alt="四幅圆槽图显示真值变化为零、稳定参考重建为零，以及粗细网格中靠近 E4 的负伪影。虚线标记始终存在的夹杂物位置。所有图共用零中心色标。" loading="lazy" decoding="async"></a>
  <figcaption><strong>图 1。固定夹杂物时，只有 E4 漂移组出现非零的重建变化。</strong> 虚线标记固定夹杂物，粗细网格图分别用 384 和 3,456 个单元。四图共用 ±0.03 S/m 的零中心色标。结果来自本节仿真。</figcaption>
</figure>

电压差以 mV 计，RMS 在 208 个记录上取均方根。伪影以 S/m 计，RMS 是全域估计变化量的面积加权均方根，本实验的真实变化处处为零。稳定 A 帧的两个 RMS 在所有网格上均为零，因为 A 本身就是参考。这一自差对照核查了计算链，实际采集中的零变化底噪应通过独立重复帧估计。

点击表中的单元数，可用对应网格复现这一行的实验。
{: #mesh-results }

| 节点 | 单元 | 电压 RMS | 伪影 RMS |
| ---: | ---: | ---: | ---: |
| 225 | [384]({{ '/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=384#experiment-settings) | 0.05260 | 0.00407 |
| 833 | [1,536]({{ '/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=1536#experiment-settings) | 0.02909 | 0.00223 |
| 1,825 | [3,456]({{ '/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=3456#experiment-settings) | 0.02435 | 0.00186 |
| 3,201 | [6,144]({{ '/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=6144#experiment-settings) | 0.02245 | 0.00171 |
{: .literature-results }

四种网格中，最大绝对伪影都出现在 E4 附近，且符号均为负。正演电压 RMS 也随网格细化而变化。边界离散、夹杂物的单元内采样和逆问题的离散灵敏度都随网格改变，因此这组数据衡量的是该算例的网格敏感性。实际设备的漂移幅值与数值收敛率需要另外验证。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-sensitivity.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-sensitivity.png' | relative_url }}" width="1440" height="688" alt="双面板曲线显示四种网格下的全体电压 RMS、涉及或避开 E4 的两组电压 RMS，以及全域伪影 RMS，数值均随加密下降。" loading="lazy" decoding="async"></a>
  <figcaption><strong>图 2。伪影幅值随所用网格而变。</strong> 左图分别统计全部读数、E4 参与注流或测压的 52 个读数、完全避开 E4 的 156 个读数。右图给出全槽伪影 RMS。</figcaption>
</figure>

**避开 E4 的读数也会变。** 在 6,144 单元网格上，涉及 E4 的读数 RMS 为 0.04026 mV，完全避开 E4 的读数仍为 0.01146 mV。这里在电压域对记录分组，未对删去通道后重新反演的性能作估计。另在 3,456 单元网格中，把 E4 接触阻抗从 0.005 降到 0.00125 Ω·m²，E4 附近最大的绝对变化从阻抗升高时的 −0.01325 S/m 改为 +0.00924 S/m。保持 E4 为 0.005 Ω·m² 时，B 的两项 RMS 均为零。两次扰动的变化量并不等幅，图中伪影的符号应和干预方向一起解释。

可用 Node.js 22 及以上版本运行 `node reproduce.mjs path/to/solver.js` 复算。 [公开求解器版本](https://github.com/dongwang881107/dongwang881107.github.io/blob/ecc4ae8cd0bc8e692f006b459e59e760c027bb3a/assets/eit-lab/solver.js) · [复算脚本]({{ '/assets/images/knowledge/eit/contact-impedance-drift/reproduce.mjs' | relative_url }}) · [数值结果 JSON]({{ '/assets/images/knowledge/eit/contact-impedance-drift/contact-drift-results.json' | relative_url }})

## 4. 文献交叉验证
{: #evidence }

**仿真的伪影形态与电极扰动方式有关。** Boyle 和 Adler 在 2010 年论文第 2 节指出，单个电极明显变化时可在附近出现伪影。2011 年同一研究组的扩展研究中，图 3 的 CEM 仿真显示，全环接触阻抗一起降低时可出现环状伪影，各电极的接触变化不一致时则可出现分散异常。两篇属于同一研究谱系。本文单独增加 E4 阻抗，研究的是局部干预，仿真结果的符号、形状与幅值应按各自设置解释。 [2](#ref-boyle) · [3](#ref-boyle2011)

**实体水槽能检验伪影是否遮盖真目标。** Jääskeläinen 等使用 KIT5 原型机，对 32 电极水槽分别设置空槽、仅放入导电圆柱、仅扰动接触和两者同时出现的测量。两类干预为在导线上接入可调电阻，以及部分遮盖电极。正式版图 6.2 中，串联电阻造成的近电极低电导率区域几乎掩盖真实夹杂物。投影掉接触强度方向后，仍可见部分伪影，目标位置重新可见。把电极位置灵敏度也纳入投影后，该组图中的残余伪影进一步减弱。该重建用模拟数据作为参考，结论对应已知盐水背景下的设置。串联电阻和局部遮挡也与本页只改变一个 CEM 参数的控制试验有别。 [4，§3.2、§4.2 与图 6.2](#ref-projection)

**抑制接触干扰有信息代价。** 设 <span class="literature-math">Q<sub>z</sub></span> 的列构成接触灵敏度列空间的正交基。在等权读出时，用如下算子同时处理电压差和电导率灵敏度。一阶接触项满足 <span class="literature-math">P<sub>z</sub>J<sub>z</sub> = 0</span>，同时落在同一空间内的真实电导率信号也会被去掉。通道精度不同时，可以先用噪声协方差在有效测量空间内白化，再构造投影。 [4，§4 和表 4.2](#ref-projection)

<div class="literature-equation">
  <math display="block"><msub><mi>P</mi><mi>z</mi></msub><mo>=</mo><mi>I</mi><mo>−</mo><msub><mi>Q</mi><mi>z</mi></msub><msubsup><mi>Q</mi><mi>z</mi><mi>T</mi></msubsup><mo>,</mo><mspace width="0.65em"/><msub><mi>P</mi><mi>z</mi></msub><mi>Δ</mi><mi>v</mi><mo>≈</mo><msub><mi>P</mi><mi>z</mi></msub><msub><mi>J</mi><mi>σ</mi></msub><mi>a</mi><mo>+</mo><msub><mi>P</mi><mi>z</mi></msub><mi>e</mi></math>
</div>

同一论文的表 4.2 汇总三层头模型的 1,000 组随机模拟。仅做接触投影，接触信号二范数的样本均值由 368.57 降到 1.23，电导率信号则由 656.58 降到 323.71。按均值之比分别约为原来的 **0.33%** 和 **49.3%**。两个比例描述电压信号大小。目标位置、图像误差和临床检出率需要各自的实测终点。 [4，表 4.2](#ref-projection)

**完全断开的处理需要不同证据。** Boverman 等在 60 电极的平行板盐水槽中断开 E15。图 6 的初始重建出现电极附近伪影，加入 CEM 接触估计并更换边界数据映射后，伪影大多消退，第四层切片可见导电目标。同样断开 E15 的均匀水槽对照也未显示该中心伪影。这个案例同时改变了模型、接触估计及数据映射，只支持组合方案在该水槽图像中的表现。将它与 KIT5 研究对照，二者都说明边界接触处理能影响目标可见性，分别覆盖**完全断开**与**有限接触扰动**，并采用不同驱动和成像设置。 [5，图 6–7](#ref-boverman) · [4，图 6.2](#ref-projection)

## 5. 下一步如何做成可证伪的水槽实验？
{: #next }

在同一个水槽完成四组独立重复采集，分别为接触和目标均稳定、仅改变接触、仅改变目标、同时改变两者。漂移幅度、漂移电极及目标与边界的距离在采集前锁定。用固定坐标的照片或支架记录目标几何，以独立的同频物性测量报告材料电导率，并记录接触干预量与每次参考帧。先用可复现的阻抗干预检查机制，再单独测试局部遮挡或电极位置偏移。

比较固定接触的一步反演、接触方向投影和电导率／接触阻抗联合估计。报告无目标变化时的假目标率，以及真目标变化时的对比度保留率、定位误差与固定区域的平均电导率误差。正则化、判定阈值和重复采集噪声在开发组确定，验收组覆盖多种距离，并保留“无法区分”这一结果。近电极真变化与接触方向可能更难分离，可以按目标距受扰电极的距离分层检验。一个可直接检验的预测是，投影在“仅改变接触”时降低区域伪影，同时在“仅改变目标”时保留足够的目标对比度。若后一项也明显下降，则应缩小投影适用范围，或为该目标选择更有分辨力的注流与读出。

**结论。** 在本页的圆槽仿真里，一个电极接触漂移已经足以产生邻近边界的假目标。工程上要先用独立稳定帧估计噪声，再用真假目标交叉干预判断补偿是否有效。 [在线复现实验]({{ '/group/research/eit-lab/' | relative_url }}?experiment=drift#experiment-settings) · [相关专题。留出电压能识别错误先验吗？]({{ '/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

## 参考文献
{: #references }

1. <span id="ref-cem"></span> Somersalo E, Cheney M, Isaacson D. *Existence and uniqueness for electrode models for electric current computed tomography*. SIAM Journal on Applied Mathematics, 1992, 52(4), 1023–1040. [原文](https://doi.org/10.1137/0152060)
2. <span id="ref-boyle"></span> Boyle A, Adler A. *Electrode models under shape deformation in electrical impedance tomography*. Journal of Physics: Conference Series, 2010, 224, 012051. [原文](https://doi.org/10.1088/1742-6596/224/1/012051) · [作者全文](https://www.sce.carleton.ca/faculty/adler/publications/2010/boyle-EIT2010-electrode_models.pdf#page=4)
3. <span id="ref-boyle2011"></span> Boyle A, Adler A. *The impact of electrode area, contact impedance and boundary shape on EIT images*. Physiological Measurement, 2011, 32(7), 745–754. [原文](https://doi.org/10.1088/0967-3334/32/7/S02) · [作者全文](https://sce.carleton.ca/faculty/adler/publications/2011/boyle-2011-contact-boundary.pdf#page=6)
4. <span id="ref-projection"></span> Jääskeläinen A, Toivanen J, Hänninen A, Kolehmainen V, Hyvönen N. *Projection-based preprocessing for electrical impedance tomography to reduce the effect of electrode contacts*. SIAM Journal on Imaging Sciences, 2025, 18(3), 1681–1706. [原文](https://doi.org/10.1137/24M1719517) · [正式版全文](https://acris.aalto.fi/ws/portalfiles/portal/197538648/Projection-Based_Preprocessing_for_Electrical_Impedance_Tomography_to_Reduce_the_Effect_of_Electrode_Contacts.pdf)
5. <span id="ref-boverman"></span> Boverman G, Isaacson D, Saulnier GJ, Newell JC. *Methods for compensating for variable electrode contact in EIT*. IEEE Transactions on Biomedical Engineering, 2009, 56(12), 2762–2772. [原文](https://doi.org/10.1109/TBME.2009.2027129) · [作者全文](https://pmc.ncbi.nlm.nih.gov/articles/PMC2862904/#F6)
