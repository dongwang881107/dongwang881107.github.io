---
title: 把 EIT 的 32 路电压补成 192 路，究竟多知道了什么？
summary: 从八电极头模、部分边界双棒水槽和旋转电极实验出发，检验预测电压、分清目标与定量恢复电导率之间的关系。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-08
permalink: /knowledge/eit/voltage-completion-and-independent-data/
alternate_url: /en/knowledge/eit/voltage-completion-and-independent-data/
series_order: 10
---

**摘要。** 假设只能在头模上贴八枚电极。采完一帧 32 路电压，再由神经网络预测十六电极协议下的 192 路读数，送入重建器。这样的图可以比直接用八电极更接近目标。可是，哪部分改善来自这次测量，哪部分来自训练时积累的先验？本文核对三类实验：少电极头模中的学习预测、从部分边界逼近完整电极映射，以及转动电极后真正重采的水槽数据。最能区分三者的是一个反例：在完整电极模型模拟中，补全使边界映射误差从 **66.72% 降到 46.30%**，对应的图像误差却从 **25.06% 升到 27.92%**。[Shi 等，2024](https://doi.org/10.1109/JSEN.2024.3400829) · [Hauptmann，表 2](https://arxiv.org/pdf/1703.05550#page=20)

## 一帧里面有多少条信息？

Shi 等采用对置电极注流，用其余不接触驱动电极的相邻电极对测压。按论文的驱动次序，八电极系统每次保留 4 个压差，总计 32 项；十六电极系统每次保留 12 个，总计 192 项。改变电极数量，也改变了注流位置和测压算子。把 192 项想成同一张表里原有 32 个格子、其余 160 格留空，会遗漏这个物理区别。作者的网络学习的是两种配置之间的对应关系。[Shi 等，图 1–3](https://doi.org/10.1109/JSEN.2024.3400829)

设 <span class="literature-math">x</span> 为电导率变化，<span class="literature-math">y₈ = F₈(x) + ε</span> 是现场采到的电压，冻结参数的网络输出 <span class="literature-math">ŷ₁₆ = g(y₈)</span>。如果两种内部状态在八电极配置下恰好给出相同观测，网络对二者就会输出完全相同的 192 项。即使两种状态对应的真实十六电极电压有差异，单靠这次输入也无法选出正确的那一个。训练集仍然有用：如果其中某些内部状态更常出现，网络可学到平均而言更合理的补全。

在一个可微的工作点，记八电极前向模型的雅可比矩阵为 <span class="literature-math">J₈</span>，补全器对输入的雅可比矩阵为 <span class="literature-math">G</span>。由链式法则得到局部关系：

<div class="literature-equation"><math display="block" aria-label="预测数据的灵敏度为 G 乘 J8，其秩不超过 J8 的秩"><msub><mi>J</mi><mtext>预测</mtext></msub><mo>=</mo><mi>G</mi><msub><mi>J</mi><mn>8</mn></msub><mo>,</mo><mspace width="0.6em"></mspace><mi>rank</mi><mo>(</mo><mi>G</mi><msub><mi>J</mi><mn>8</mn></msub><mo>)</mo><mo>≤</mo><mi>rank</mi><mo>(</mo><msub><mi>J</mi><mn>8</mn></msub><mo>)</mo><mo>≤</mo><mn>32</mn></math></div>

这给出一个直接检验：取一个扰动方向，使 <span class="literature-math">J₈ δx = 0</span>。它在预测数据中的一阶效应 <span class="literature-math">GJ₈ δx</span> 也为零。若八电极系统所获整帧的噪声协方差为 <span class="literature-math">Σ₈</span>，微小测量噪声传给预测的协方差近似为 <span class="literature-math">GΣ₈Gᵀ</span>。它还没有包含网络对陌生体模的系统偏差。若把全部预测通道当作独立同精度测量，再和原始输入一道拟合，就可能重复计算同一信号的权重。这里的 32 是上界，互易性与选取的协议还会影响有效维数。这个推导解释的是局部可辨识性；非线性先验仍能改变图像估计的偏差和方差。

## 实验一：32 路能把另外一种配置的电压预测到什么程度？

Shi 等从三层头部模型生成配对电压，用四层卷积网络从八电极配置预测十六电极配置，再用带 ℓ¹ 正则的线性化反演重建。仿真有 9,601 个样本用于训练与验证，另生成 1,083 个测试样本，变化的主要因素是圆形目标的位置和尺寸。作者使用同一头部几何生成许多案例，因此样本数描述的是模拟目标数。原文表 I 中，无噪声和 40 dB 白噪声条件下的电压预测 <span class="literature-math">R²</span> 分别为 **0.941、0.936**；表头按 <span class="literature-math">10⁻⁵</span> 缩放的平均绝对误差系数分别为 **0.647、0.651**。这些数衡量电压预测，把它们换算成病灶区域的 S/m 误差还需要独立的物性参照。[原文表 I–II、式 5](https://doi.org/10.1109/JSEN.2024.3400829)

作者又制作了八电极头模，用 1.25 mA、50 kHz 的激励测量琼脂棒在中央和靠近边界时的响应。看图 18 时，应当在**同一目标位置**比较补全前后的重建，再跨位置比较中央和外围目标。外围结果较好，作者把它与较高的局部灵敏度联系起来。实物图和半径误差回答了“棒的位置和大小有没有改善”；这一段没有给出同一摆位另采的完整十六电极电压，因而尚不能逐通道判断预测误差。也不能把一个头模上的两个位置计作两个独立人体病例。[原文图 18–19](https://doi.org/10.1109/JSEN.2024.3400829)

## 实验二：边界数据补得更像，图像就一定更准吗？

Hauptmann 采用另一条路线。算法用部分电极读数逼近完整的**电流到电压映射**（Neumann–to–Dirichlet，ND），然后用 D-bar 方法重建电导率。它提供了一个比观察两张图更严格的对照：先比较边界映射与完整数据的差，再比较两种条件下的重建。两类相对误差各有自己的分母。[原文算法、图 4–6 和表 2](https://arxiv.org/pdf/1703.05550#page=16)

<figure class="literature-figure"><a href="{{ '/assets/images/knowledge/eit/voltage-completion-and-independent-data/completion-benchmark.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/voltage-completion-and-independent-data/completion-benchmark.png' | relative_url }}" width="1200" height="800" loading="lazy" alt="三组实验的部分数据与补全误差对照。中行完整电极模拟的映射误差下降而图像误差上升；底行 KIT4 实测两项均下降。"></a><figcaption>图 1。依据 Hauptmann 表 2 的十二个百分数重绘。每行是同一实验，左栏比较边界映射误差，右栏比较 D-bar 重建误差。两栏使用不同横轴范围，数值越小表示越接近各自的完整数据参照。<a href="https://arxiv.org/pdf/1703.05550#page=20">原文表 2</a> · <a href="{{ '/assets/images/knowledge/eit/voltage-completion-and-independent-data/completion-benchmark.csv' | relative_url }}">下载图中数据（CSV）</a></figcaption></figure>

从上到下读图。第一行在电极连续模型（ECM）模拟中，两种误差都下降。第二行改用完整电极模型（CEM），边界端下降了 20.42 个百分点，图像端上升了 2.86 个百分点。这两个差值分别由同一行表列百分数相减。一个整体矩阵误差会汇总各方向的贡献；反演对不同方向的误差放大程度可以相差很大。由此可解释两种指标为何可能反向变化，具体由哪些模式主导还需逐模式测试。

第三行是 KIT4 双棒水槽。参照采用全套 16 枚电极，部分条件取 10 枚活动电极、9 个相邻驱动。补全使映射误差从 53.02% 降至 43.66%，D-bar 重建误差从 24.23% 降至 19.55%。右栏的分母来自**完整电极数据得到的重建图**。它说明部分采集可以更接近全阵列的成像结果，而金属棒本身的真实电导率还需要另一种参照。这个实验和前述脑形水槽的几何、协议、算法、指标都不同，不能把两个百分比合并成一个总体改善率。[实测图 6 与表 2](https://arxiv.org/pdf/1703.05550#page=19)

## 实验三：真正改变观测，再来比较

Murphy、Mahara 和 Halter 在水槽中固定两个靶，转动槽体及其电极，再采一组电压。这里每增加一个角度，都有仪器实际读出的数据；只要新的场分布对原先不敏感的扰动有响应，就有机会增加可分辨性。在圆柱槽的一组比较中，联合多个角度可分开间隔更近的两个目标。可分辨性和定量准确度依旧可能分离：在乳房形水槽中，八角度、六次迭代的平均峰值／背景比为 **1.27**，而靶和盐水的标称电导率之比为 **4.4**（0.22/0.05 S/m）。背景相当接近设定值，也未能消除小靶的幅值低估。[原文图 6、10–12 与讨论](https://pmc.ncbi.nlm.nih.gov/articles/PMC5512723/)

## 下一项水槽实验，怎样让结论可以检验？

固定电流、频率、槽温、接触条件和靶位，记录均匀槽与有靶原始帧。让 A 组只用八电极数据，B 组对**同一帧**做冻结的电压补全，C 组采用真正测得的完整阵列数据。若八枚电极是从十六枚中停用一半得到的，应记录空置电极的接线、接触与位置，先核对其前向模型是否与独立八电极阵列相符。不同电极数对应的灵敏度矩阵必须与自己的协议匹配。按实体靶和摆位留出测试组，在单独的校准组确定正则参数。

每个案例保留三份结果：① 对事先封存的实测通道计算预测误差，并单独报告噪声水平；② 用照片核查靶数、中心和直径；③ 在同温同频下独立测量靶与背景的电导率，对照重建区域均值、符号偏差与重复摆位波动。再加入一对专门设计的靶位，使其八电极电压之差接近重复测量波动、完整阵列仍可分辨。补全在常见靶位上获益，却在这对靶上给出近似相同的图，就能同时说明训练先验的用途和它的边界。[关联专题：留出电压能识别错误先验吗？]({{ '/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

**结论。** 补全可以让一次有限观测更好地用于成像。证明这种改善需要说清参照：真实电压检验预测，全阵列重建检验接近已有成像系统的程度，独立材料读数检验绝对电导率。三者放在同一个实体案例中报告，才能判断哪一部分收益兑现到了最终测量。

## 参考文献

1. Shi Y, Yang K, Wang M, Su H, Yang B, Fu F. *Inadequate Data Augmentation With Convolutional Neural Network in Brain Electrical Impedance Tomography*. IEEE Sensors Journal, 2024, 24, 21490–21499. [期刊原文](https://doi.org/10.1109/JSEN.2024.3400829)
2. Hauptmann A. *Approximation of full-boundary data from partial-boundary electrode measurements*. Inverse Problems, 2017, 33, 125017. [作者公开全文](https://arxiv.org/abs/1703.05550)
3. Murphy EK, Mahara A, Halter RJ. *Absolute Reconstructions Using Rotational Electrical Impedance Tomography for Breast Cancer Imaging*. IEEE Transactions on Medical Imaging, 2017, 36, 892–903. [期刊记录](https://doi.org/10.1109/TMI.2016.2640944) · [开放全文](https://pmc.ncbi.nlm.nih.gov/articles/PMC5512723/)
