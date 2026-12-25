---
title: "声电成像中，两组正交激励为什么仍会漏掉斜向结构？"
summary: "在二维均匀背景中，把局部电场从水平转到竖直，某些边缘依然难以分辨。拖动法线角度，观察功率密度的一阶响应，再看第三次混合激励提供了什么信息。"
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-25
permalink: /knowledge/eit/power-density-blind-directions/
alternate_url: /en/knowledge/eit/power-density-blind-directions/
series_order: 15
stylesheets: [/assets/aet-directions.css]
---

设想水槽中心有一道很浅的电导率分界。第一次激励使局部电场水平，第二次使它竖直。直觉上两个方向已经张成整个平面。可如果界面法线恰好与水平成 45°，两幅内部功率图里，这条边缘的高频变化都可能很弱。

关键在于**电导率一变，电势也会重新分布**。在下文的二维均匀模型里，沿 45° 法线的微小扰动，其直接贡献和电场重排的贡献在一阶上恰好抵消。再测一次两个激励的归一化叠加，恰好能看到这个方向。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#model">测量对象</a><a href="#symbol">抵消从何而来</a><a href="#directions">角度实验</a><a href="#cross">混合激励</a><a href="#evidence">实验对照</a><a href="#test">验证方案</a><a href="#references">文献</a>
</nav>

## 从电极读数到内部功率图
{: #model }

常规电阻抗成像（EIT）在边界注入电流、测量电压。声电成像（AET）再用聚焦超声调制局部电导率，测量调制前后的边界响应变化。要把变化量换算成内部功率密度，需要知道声场作用范围及调制强度。焦斑有宽度，测到的信号可能混合邻近区域的贡献。

先假定上一步已经成功。设各向同性标量电导率为 <span class="literature-math">σ</span>，第 i 次激励的电势为 <span class="literature-math">uᵢ</span>，满足 <span class="literature-math">∇·(σ∇uᵢ) = 0</span>。我们要区分单次激励的功率图和两次激励之间的交叉项。

<div class="literature-equation">
  <math display="block"><mrow><msub><mi>H</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mi>σ</mi><mo>∇</mo><msub><mi>u</mi><mi>i</mi></msub><mo>·</mo><mo>∇</mo><msub><mi>u</mi><mi>j</mi></msub><mo>,</mo><mspace width="1em"/><msub><mi>P</mi><mi>i</mi></msub><mo>=</mo><msub><mi>H</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></mrow></math>
</div>

只测两幅功率图，就拿到了这个对称矩阵的两个对角元。即使已知两支向量各自有多长，也还缺少它们的夹角信息。背景中两支场恰好正交，扰动后交叉项仍然可能改变。

## 为什么偏偏在 45° 抵消？
{: #symbol }

取一小块远离边界的区域，把背景电导率归一化为 1，背景电势写成 <span class="literature-math">u₀ = e·x</span>，其中 <span class="literature-math">e</span> 是方向角为 φ 的单位向量。令 <span class="literature-math">σ = 1 + εh</span>，电势的一阶变化记为 <span class="literature-math">εv</span>。代入电势方程和功率定义，只保留 ε 的一次项。

<div class="literature-equation">
  <math display="block"><mrow><mi>Δ</mi><mi>v</mi><mo>=</mo><mo>−</mo><mi mathvariant="bold">e</mi><mo>·</mo><mo>∇</mo><mi>h</mi><mo>,</mo><mspace width="1em"/><mi>δ</mi><mi>P</mi><mo>=</mo><mi>h</mi><mo>+</mo><mn>2</mn><mi mathvariant="bold">e</mi><mo>·</mo><mo>∇</mo><mi>v</mi></mrow></math>
</div>

功率变化的第一项来自电导率本身，第二项来自电势梯度随之改变。如果把背景场固定，就只剩下第一项，也看不到方向盲区。

对非零空间频率 <span class="literature-math">ξ</span>，令 <span class="literature-math">n = ξ/|ξ|</span>，方向角记作 θ。对第一式做傅里叶变换，拉普拉斯算子给出 <span class="literature-math">−|ξ|²</span>，右端为 <span class="literature-math">−i(e·ξ)ĥ</span>。再乘一次 <span class="literature-math">iξ</span> 得到梯度的频率分量 <span class="literature-math">−n(e·n)ĥ</span>。代入第二式，单位电导率扰动在功率图中的响应系数为

<div class="literature-equation">
  <math display="block"><mrow><msub><mi>r</mi><mi>φ</mi></msub><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo><mn>1</mn><mo>−</mo><mn>2</mn><msup><mrow><mo>(</mo><mi mathvariant="bold">e</mi><mo>·</mo><mi mathvariant="bold">n</mi><mo>)</mo></mrow><mn>2</mn></msup><mo>=</mo><mo>−</mo><mi>cos</mi><mo>(</mo><mn>2</mn><mo>(</mo><mi>θ</mi><mo>−</mo><mi>φ</mi><mo>)</mo><mo>)</mo></mrow></math>
</div>

这正是 [Bal、Hoffmann 与 Knudsen 式 (11)](https://arxiv.org/pdf/1708.00621#page=5) 取指数 2、背景梯度模长为 1 时的结果。在全空间常系数模型中，它是傅里叶乘子。在有边界的模型中，这个局部计算描述高频主项。对于一条直边，**θ 沿着跨过边缘的法线取值**。当夹角是 45° 时，直接项为 1，场重排项为 −1。

## 拖动法线，寻找共同的盲区
{: #directions }

第一组场水平，响应是 <span class="literature-math">−cos(2θ)</span>。第二组场竖直，响应是 <span class="literature-math">+cos(2θ)</span>。两次测量分开保存，不会因为符号相反而被相加抵消。真正的问题是它们在 45° 和 135° **各自都为零**。下图把两项分别平方再相加，用来表示等幅、等噪声条件下两组数据对给定方向的灵敏度。

{% include aet-directions.html %}

可以按三个角度复算这条曲线。法线为 0° 时，两项是 −1 和 +1，平方和为 2。法线为 22.5° 时，两项绝对值均为 <span class="literature-math">√2/2</span>，平方和为 1。到 45° 时，平方和降为 0。

把第二组改为 45°，第二项变为 <span class="literature-math">−sin(2θ)</span>，两项平方和恒为 1。代价也可见，水平法线上的平方和从 2 降到了 1。若第二组场角度为 φ，用二倍角公式展开，平方和的最小值是 <span class="literature-math">1 − |cos(2φ)|</span>。在这个模型中，选择 45° 的理由是让最弱方向也有响应。

这个演示直接计算解析式。实际电极产生的局部场会随位置改变，场强、噪声和声焦斑也会改变方向比较。这里没有运行原型机或有限元反演。

## 两组斜交场和三次混合测量分别回答什么？
{: #cross }

如果已经采完水平与竖直两组，又希望恢复完整的功率矩阵，可以补一次归一化的和激励。在同一个线性电势模型、同一电导率和相同增益下，令 <span class="literature-math">u₊ = (u₁ + u₂)/√2</span>。展开梯度模长的平方，有 <span class="literature-math">2P₊ = P₁ + P₂ + 2H₁₂</span>。在前面的均匀正交背景下，对应的混合项一阶系数也可以直接算出。

<div class="literature-equation">
  <math display="block"><mrow><msub><mi>H</mi><mn>12</mn></msub><mo>=</mo><msub><mi>P</mi><mo>+</mo></msub><mo>−</mo><mfrac><mrow><msub><mi>P</mi><mn>1</mn></msub><mo>+</mo><msub><mi>P</mi><mn>2</mn></msub></mrow><mn>2</mn></mfrac><mo>,</mo><mspace width="1em"/><msub><mi>r</mi><mn>12</mn></msub><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo><mo>−</mo><mi>sin</mi><mo>(</mo><mn>2</mn><mi>θ</mi><mo>)</mo></mrow></math>
</div>

左式是极化恒等式，对固定电导率精确成立。右式是局部线性化的结果，来自 <span class="literature-math">−2n₁n₂</span>。法线为 45° 时，两个对角元的一阶系数都是零，交叉项为 −1。第三幅图测到了原有两幅图缺少的量。若直接把两幅功率图相加，就没有这个交叉项。

**相减要付出噪声代价。** 若三幅图的误差相互独立、均值为零且方差均为 <span class="literature-math">s²</span>，合成交叉项的误差方差为 <span class="literature-math">(1 + 1/4 + 1/4)s² = 1.5s²</span>。共用参考帧时还要保留协方差。若和激励未经归一化，则应把三幅功率之差整体除以 2。两个约定混用会在无噪声时也留下偏差。

[Bal 等的二维稳定性定理](https://doi.org/10.3934/ipi.2013.7.353)使用完整的内部矩阵、相同的边界电势、行列式正下界以及一点处已知的电导率，并控制数据及其一阶导数。这里比较两组斜交场，检验的是局部高频主项有无共同零点。单凭平方和恒为 1，尚不能推出有限电极下全局唯一或稳定的重建。

## 三组实验交叉检验到哪一步？
{: #evidence }

**方向与伪影。** [Bal、Hoffmann 与 Knudsen 图 3c、3d](https://arxiv.org/pdf/1708.00621#page=16)在指数为 2 时对比了满足椭圆性条件的两组数据和单组数据。单组重建在矩形扰动外出现条纹。[图 4、5](https://arxiv.org/pdf/1708.00621#page=17)再改变指数与场向，可以看到伪影的走向与边界方向有关。这支持按方向检验灵敏度。图 3 的比较同时改变了测量次数，无法单独量化两组等次数方案之间的收益。

**从功率图恢复电导率。** [Li 等](https://doi.org/10.1109/ACCESS.2020.2994153)用 32 电极胸腔模型计算电势。论文第 III.C 节说明，缺少式 (15) 所需的调制信息，因而直接从仿真电势生成内部功率，再向功率数据加入噪声。下面的图检验了反演阶段。

<figure class="literature-figure aet-paper">
  <a href="{{ '/assets/images/knowledge/eit/power-density-blind-directions/li-fig11.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/power-density-blind-directions/li-fig11.png' | relative_url }}" width="1155" height="997" loading="lazy" decoding="async" alt="胸腔电导率的四幅数值重建，依次为无噪声、40、20 和 10 dB。强噪声图中边界更加模糊。"></a>
  <figcaption><strong>Li 等图 11，期刊第 98515 页</strong> · 左上无噪声，右上 40 dB，左下 20 dB，右下 10 dB。最后一幅使用了更强的阻尼。 <a href="https://doi.org/10.1109/ACCESS.2020.2994153">C. Li, K. An, K. Zheng &amp; D. Lesselier (2020)</a> · PDF 局部截取 · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

40 dB、阻尼参数 β = 0.01 时，作者报告第 12 步电导率相对 L² 误差达到 0.028，之后发散。10 dB 下原参数无法收敛，作者将 β 调为 0.1，选取第 12 步显示。因此图 d 同时改变了噪声和阻尼。实测时没有电导率真值可供选步，还需预先确定停止准则。

**固定激励，换迭代方法。** [Zhu 与 Zhong 第 6.1 节表 2](https://doi.org/10.1088/1361-6420/adb3c4)使用单位圆盘边界电流 <span class="literature-math">x₁、x₂、(x₁ + x₂)/√2</span>。仿真与重建分别采用 39,748 和 16,140 个三角形，按式 (5.4) 对每幅内部功率数据以离散 <span class="literature-math"><math><msup><mi>L</mi><mn>1.01</mn></msup></math></span> 范数设置相对噪声。取几何体模和含 L¹ 项的惩罚函数，对比 Landweber–Kaczmarz 与自适应 Nesterov–Kaczmarz。

- 在 4% 噪声下，停止步数由 120 降至 27，相对 L² 误差由 0.111091 降至 0.080540。
- 在 0.8% 噪声下，停止步数由 975 降至 177，相对 L² 误差从 0.026419 降至 0.025707，相对 L¹ 误差却从 0.010945 升至 0.013132。

两种方法都用了三组激励，表格能检验迭代效率与误差指标的关系。它没有去掉第三幅功率图的对照。要测混合激励的独立贡献，需要把激励方向和求解器分开改变。

## 怎样在同一台设备上验证？
{: #test }

建议先在数值体模中放一条可旋转的弱对比度直边，保持中心、长度和对比度不变。用均匀背景和正负两个等幅扰动做中心差分，逐角比较功率图的响应。逐次减小扰动，观察 45° 附近的低谷是否趋近理论预期，再引入有限电极、接触阻抗与有限焦斑，记录低谷的位置和深度。

第二步固定总采集时间、实际注入能量和求解器。两次采集比较水平加竖直与水平加斜向。三次采集比较“水平、竖直、重复水平”和“水平、竖直、归一化混合”。用重复采集估计噪声协方差，在独立摆位上报告最差方向的响应、边缘定位偏差和漏检率。若只增加一次重复测量也取得相同改善，就需要重新评估方向信息的作用。

最后保留原始调制电压、估计的内部功率和重建电导率。若功率图有响应而重建丢边，应检查正则化与停止条件。若功率图已经缺失结构，则回查声焦斑、增益和局部场方向。边缘计分前可对照[分割距离的计算约定](/literature/2026-12-25/#method)。这是一套待验证的实验设计。

## 参考文献
{: #references }

1. Bal G., Bonnetier E., Monard F., Triki F. [Inverse diffusion from knowledge of power densities](https://doi.org/10.3934/ipi.2013.7.353). *Inverse Problems and Imaging*, 7, 353–375 (2013). Theorem 3.1.
2. Bal G., Hoffmann K., Knudsen K. [Propagation of singularities for linearised hybrid data impedance tomography](https://arxiv.org/pdf/1708.00621#page=1). arXiv:1708.00621v1 (2017). Eqs. (11), (14), Figs. 3–5.
3. Li C., An K., Zheng K., Lesselier D. [A complete framework for acousto-electric tomography with numerical examples](https://doi.org/10.1109/ACCESS.2020.2994153). *IEEE Access*, 8 (2020). Eqs. (15), (36), Figs. 10–11.
4. Zhu K., Zhong M. [Solving the acousto-electric tomography by the adaptive Nesterov method of Kaczmarz type](https://doi.org/10.1088/1361-6420/adb3c4). *Inverse Problems*, 41, 035007 (2025). Eq. (5.4), §6.1, Table 2.
