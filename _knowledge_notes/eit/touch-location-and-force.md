---
title: "触点平均只偏 0.57 毫米，EIT 测力也准吗？"
summary: "把机械臂坐标、测力计读数和重建图放在一起，区分触点定位、接触力估计与压力分布。用五个像素检验三者之间的关系。"
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-19
permalink: /knowledge/eit/touch-location-and-force/
alternate_url: /en/knowledge/eit/touch-location-and-force/
series_order: 12
---

机械手夹起纸杯时，控制器要知道手指碰到了哪里，还要知道再用多大力会压瘪杯壁。电阻抗成像（EIT）可以把这两个读数放在同一张图上。最亮的像素给出触点，亮度可以换算成力。如果第一个读数已经精确到毫米以内，第二个读数能有多准？

**摘要。** 在 [Arezoomand 等的水凝胶皮肤实验](https://doi.org/10.1109/Humanoids58906.2024.10769959)中，神经网络的平均定位误差为 **0.57 mm**。同一研究还报告网络倾向于低估接触力，最大测力误差约 **−1.17 N**。一个数字是位置误差的平均值，另一个保留了力误差的方向，代表作者报告的极端情况。要判断这张图能否用于力控制，关键在于亮度怎样标定、在哪些位置检验，以及测力计到底提供了什么真值。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">压头与标签</a><a href="#model">位置和幅值</a><a href="#results">实测结果</a><a href="#cross-check">文献对照</a><a href="#design">验证方案</a><a href="#references">参考文献</a>
</nav>

## 一次按压能给出几种真值？
{: #question }

DecisioNova 的实验用直径 7 mm 的压头按压一块 70 mm × 70 mm 的水凝胶皮肤。16 个边界电极以 50 kHz 轮流相邻注流，每次读取其余 13 个相邻电极对，共 208 个阻抗读数。以压头悬空时的皮肤为参考，研究者一边记录电信号，一边读取机械臂坐标和测力传感器的输出。[原文图 5–7 与第 III 节](https://doi.org/10.1109/Humanoids58906.2024.10769959)

机械臂控制下压深度。水凝胶内的小气泡和边框约束让各处刚度有差异，**压下同样深度，受力也可能不同**。作者据此用测力传感器实测的总力生成标签。在 140 × 140 的黑底上，以压头坐标为中心画一个固定大小的模糊圆，零载荷对应零亮度，5.6 N 对应满亮度。网络先由全连接层生成初图，再由类似 U-Net 的结构细化图像。

这里有一个容易忽略的自由度。设接触面上的法向压力为 <span class="literature-math">p(r)</span>，一次按压给出的法向合力为

<div class="literature-equation">
  <math display="block" aria-label="合力等于接触面上的压力积分"><mi>F</mi><mo>=</mo><msub><mo>∫</mo><mi>Ω</mi></msub><mi>p</mi><mo stretchy="false">(</mo><mi>r</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>A</mi><mo>.</mo></math>
</div>

把一部分压力从圆心移向外圈，只要积分保持不变，单个测力传感器就给出相同的总力。压头坐标也可以不动。于是两种接触能得到同一张训练标签，实际峰值压力却不同。电信号或许还含有区分它们的信息，但仅凭上述标签，无法逐像素检验网络恢复的压力场。

## 亮度变了，为什么位置可以完全不动？
{: #model }

取一张有唯一峰值的灰度图 <span class="literature-math">s</span>，第 <span class="literature-math">i</span> 个像素的坐标为 <span class="literature-math">rᵢ</span>。按亮度最大值定位。为了单独考察幅值，下面另设一个线性读力规则，用峰值灰度乘以满量程 <span class="literature-math">F₀</span>。这是本文的教学模型。

<div class="literature-equation">
  <math display="block" aria-label="最大值像素决定位置，峰值乘以量程给出力"><msub><mi>i</mi><mo>∗</mo></msub><mo>=</mo><munder><mtext>arg max</mtext><mi>i</mi></munder><mspace width="0.25em"/><msub><mi>s</mi><mi>i</mi></msub><mo>,</mo><mspace width="0.7em"/><mover><mi>F</mi><mo>^</mo></mover><mo>=</mo><msub><mi>F</mi><mn>0</mn></msub><msub><mi>s</mi><msub><mi>i</mi><mo>∗</mo></msub></msub><mo>.</mo></math>
</div>

如果所有像素都变成 <span class="literature-math">s′ᵢ = a sᵢ + b</span>，其中 <span class="literature-math">a > 0</span> 且没有饱和裁剪，像素的大小顺序完全保留。触点仍在原处，力估计的变化量却是

<div class="literature-equation">
  <math display="block" aria-label="力估计变化等于增益误差项加偏置项"><mi>Δ</mi><mover><mi>F</mi><mo>^</mo></mover><mo>=</mo><mo stretchy="false">(</mo><mi>a</mi><mo>−</mo><mn>1</mn><mo stretchy="false">)</mo><mover><mi>F</mi><mo>^</mo></mover><mo>+</mo><mi>b</mi><msub><mi>F</mi><mn>0</mn></msub><mo>.</mo></math>
</div>

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-location-and-force/peaks-zh.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-location-and-force/peaks-zh.svg' | relative_url }}" width="660" height="345" alt="参考峰值为 0.50。增益降到 0.8 后峰位不动，读力从 2.80 降到 2.24 牛。右移一格则只改变位置。" loading="lazy" decoding="async"></a>
  <figcaption>图 1 · 本文构造的五像素剖面。绿色格子为峰值，像素间距取 0.5 mm，满量程取 5.6 N。<a href="{{ '/assets/images/knowledge/eit/touch-location-and-force/force.csv' | relative_url }}">查看输入与结果</a>。</figcaption>
</figure>

第二行的位置误差为零，测力偏差为 **−0.56 N**。第三行的力估计完全正确，位置却偏了半毫米。这个反例只需五个数字就能复算。它说明定位误差本身不能限定测力误差，也没有把下文的实测偏差归因于某个特定增益。

## 回到水凝胶实验，怎样读图 9 和图 10？
{: #results }

**定位实验。** 研究者在 7 × 7 个位置分别压入 2.5、3.0 和 3.5 mm，将图像峰值坐标与机械臂坐标比较。两种有限元重建结果先转为与网络相同的图像尺寸。稀疏重建以平均定位误差选取正则化参数 <span class="literature-math">λ = 0.001</span> 和先验矩阵指数 <span class="literature-math">p = 0.2</span>。[原文第 IV-B、IV-C 节，第 862–864 页](https://doi.org/10.1109/Humanoids58906.2024.10769959)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-location-and-force/position-zh.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-location-and-force/position-zh.svg' | relative_url }}" width="660" height="316" alt="同一定位实验中稀疏重建平均误差 4.84 毫米，反投影 9.37 毫米，神经网络 0.57 毫米。" loading="lazy" decoding="async"></a>
  <figcaption>图 2 · 据 <a href="https://doi.org/10.1109/Humanoids58906.2024.10769959">Arezoomand 等，第 863 页第 IV-C 节</a>报告的三项均值重绘。原文图 10 给出网络的空间误差分布，中心区域误差偏大。</figcaption>
</figure>

70 mm 横跨 140 个像素，对应 0.5 mm 的采样间距。0.57 mm 约等于 1.14 个像素间距。一个直径 7 mm 的圆斑可以有很精确的中心位置。要知道相距 1 mm 的两个触点能否分开，还要逐步改变双压头距离并统计分辨成功率。

**测力实验。** 在 49 个位置，压头以 0.02 mm/s 压到 3.5 mm，每处采集 100 组配对读数。原文图 9 的两类颜色有不同含义。有限元方法画出相对电阻率变化 <span class="literature-math">Δρ/ρ₀</span>，还需线性回归标定。网络输出的灰度已按力编码，作者直接读力。比较两行颜色的深浅会把色标与传感器响应混在一起。[原文第 IV-D 节与图 9](https://doi.org/10.1109/Humanoids58906.2024.10769959)

- 稀疏重建和反投影经标定后，作者将四次重复的最大标定误差取平均，分别报告 **+0.30 N** 和 **+0.08 N**。
- 网络直接读力，最大测力误差约 **−1.17 N**。原文还报告了中心压入 3.5 mm 时的平均实测力 **2.84 N**。文中没有把网络的极值和这个均值配成同一次观测，无法据此计算单次相对误差。

如果关心日常抓握中哪种方法测力更准，还缺一张表。它应在相同的留出试次上，给三种方法相同的标定机会，列出平均绝对误差、有符号偏差和大误差分位数。上述最大值不足以排出这个顺序。

## 另两项研究检验了什么？
{: #cross-check }

**只估坐标能做到哪一步？** [Huuhtanen 与 Jung 的表 4](https://doi.org/10.1109/MLSP49062.2020.9231818)考察单位圆盘内一个圆形异常的定位。目标中心取自 287 个网格单元，每个位置模拟 200 帧，使用对向注流的 192 维输入。四隐层回归网络 R4 的平均位置误差为 0.0203，单步高斯–牛顿法为 0.1112。这里的误差按单位圆盘坐标计算。它表明可以直接学习坐标映射，实验没有测力标签。57,400 帧按 80/20 划分也不足以证明验证位置从未出现在训练中。

**测力计何时读数？** [Yoon 等的 MultiSoft，第 7.1 节](https://doi.org/10.1145/3264955)在 15 cm 见方的传感器上划出 10 × 10 网格，报告平均定位误差 5.21 mm，标准差 3.02 mm。测力计在系统触发接触检测的瞬间记录力，平均 1.55 N，范围 0.92–2.8 N。这个量回答“要按多重系统才响应”，不能用来衡量触发后的连续读力偏差。

这三项工作使用各自的仿真或实物采集。它们能互相核对的是每个指标需要怎样的参照。把单位圆盘距离、水凝胶上的毫米误差和触发所需的牛顿数放进同一排行榜，会失去这种信息。

## 怎样检验一套既能定位又能测力的系统？
{: #design }

先检查数据划分。DecisioNova 的 57 × 57 个按压点每行另有一次悬空记录，扫描六轮。按图 7 的布置计算，<span class="literature-math">6 × (57² + 57) = 19,836</span>，其中 342 条为悬空记录。论文给出 80/10/10 的比例，未据此确认按空间区域、整轮扫描或独立皮肤分组。[原文图 6、7 与第 III-E 节](https://doi.org/10.1109/Humanoids58906.2024.10769959)

**可以先做一个诊断性实验。** 固定重建模型，让同一个力标定器分别使用机械臂真坐标和网络估计坐标。两次都输入同一幅预测图，按指定坐标提取同样大小邻域的特征。把第一次的结果作为基准，两次读力之差就能反映定位误差对读力的影响。若只有后者在边缘明显变差，应检查定位误差怎样传递到读力。若真坐标下仍有区域性偏差，则优先检查材料响应与标定曲线。这是待检验的设计。

1. 在训练区拟合全局标定曲线，再与按位置平滑变化的增益、偏置模型对照。两者冻结后，分别在连续留出的区域、全新扫描轮次和另一块皮肤上测试，报告每一组的样本数。
2. 对同一批按压同步保存位置误差和力误差。按中心与边界、载荷区间、加载与卸载分层，给出平均绝对误差和第 95 百分位绝对误差。按整次按压或独立皮肤估计不确定性，保持相邻帧成组。
3. 若目标升级到压力图，换用不同形状的压头，控制总力相同，再用独立、配准过的压力阵列检查接触面积和峰值压力。只有合力参照时，结论限定在合力。

**结论。** 0.57 mm 回答了单触点中心能定多准。把同一张图用于力控制，还要在独立按压中检查亮度与牛顿之间的关系。下一篇讨论另一种误差来源，单帧位置都对，整条轨迹也可能出错。

[第 11 篇 · 留出电压的独立约束]({{ '/knowledge/eit/ktc2023-held-out-protocol-rank/' | relative_url }}) · [第 13 篇 · EIT 跟踪与漏帧]({{ '/knowledge/eit/touch-tracking-and-skipped-frames/' | relative_url }})

## 参考资料与复算
{: #references }

1. Arezoomand A, Baltzer H, Azhari F. [DecisioNova: An Open-source Miniaturized Development Board for EIT-based Robotic Skins](https://doi.org/10.1109/Humanoids58906.2024.10769959). Humanoids 2024, 858–865. 图 5–10，第 III、IV 节。
2. Huuhtanen T, Jung A. [Anomaly Location Detection with Electrical Impedance Tomography Using Multilayer Perceptrons](https://doi.org/10.1109/MLSP49062.2020.9231818). MLSP 2020, 1–6. 第 4 节，表 4。[作者稿 PDF](https://aaltodoc.aalto.fi/server/api/core/bitstreams/37cf806f-80f6-483d-a97c-b4e014e507af/content)
3. Yoon SH, Paredes L, Huo K, Ramani K. [MultiSoft: Soft Sensor Enabling Real-Time Multimodal Sensing with Contact Localization and Deformation Classification](https://doi.org/10.1145/3264955). Proc. ACM IMWUT, 2018, 2(3), 145. 第 7.1 节。[作者全文](https://sanghoy.com/research/MultiSoft/MultiSoft.pdf)

[下载 Python 复算脚本]({{ '/assets/images/knowledge/eit/touch-location-and-force/check_force.py' | relative_url }}) · [五像素数据与计算结果]({{ '/assets/images/knowledge/eit/touch-location-and-force/force.csv' | relative_url }})。用 Python 3.8 及以上版本运行脚本即可生成两幅中英文图和数据表。图 2 使用论文报告的均值，脚本不包含原始试次数据。
