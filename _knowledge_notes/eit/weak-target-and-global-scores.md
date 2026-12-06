---
title: 整幅 EIT 图像的 SSIM 达到 0.89，为什么还会漏掉中央目标？
summary: 从琼脂水槽的两组漏检和透明芯片上的三枚卵出发，对照实物、重建图与评分，再用一个可复算的小实验检验整图相似度与局部对比度的关系。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-06
permalink: /knowledge/eit/weak-target-and-global-scores/
alternate_url: /en/knowledge/eit/weak-target-and-global-scores/
series_order: 9
---

Tian 等在水槽中央和靠近槽壁的位置各放了一根相同的琼脂柱。照片里有两根，U-Net 重建图中只看得到靠近槽壁的那根，整幅图的结构相似性指数（SSIM）却达到 **0.89**。换用另一种网络，SSIM 提高到 **0.91**，中央那根柱子也显现了。对需要找到每一个目标的人来说，这 0.02 的变化究竟意味着什么？把原文的实物照片、重建图和评分逐例对齐，才能回答。[Tian 等，图 12、14](https://doi.org/10.1109/JBHI.2023.3265385)

<nav class="literature-toc" aria-label="本文目录"><a href="#tank">水槽证据</a><a href="#model">数学解释</a><a href="#experiment">复算实验</a><a href="#chip">芯片对照</a><a href="#validation">验证方案</a><a href="#references">参考文献</a></nav>

## 1. 同样的材料，为什么中央那根更难看见？
{: #tank }

实验采用半径 8.5 cm 的水槽和 16 枚电极，以 50 kHz、0.5 mA 对向注流，在相邻电极间测压。先测无靶背景，再放入琼脂柱取电压差。作者给出的 20 °C 背景与琼脂电导率分别为 0.24 和 0.67 S/m。在 P5 与 P9 两种布置里，中心和外围目标的半径均为 1 cm，中心靶与外围靶的圆心相距 7 cm。“弱”描述的是中央靶在这一测量与重建条件下的可见性。实验中使用相同材质，也没有单独测得中央靶对外围靶的电压幅值比。[原文，第 3286–3289 页](https://doi.org/10.1109/JBHI.2023.3265385)

测量如何变成一幅图？在固定背景、边界和电极条件下，记电导率的小扰动为 <span class="literature-math">δσ</span>，电压差为 <span class="literature-math">δv</span>，则一阶近似为 <span class="literature-math">δv ≈ Jδσ + ε</span>。灵敏度矩阵 <span class="literature-math">J</span> 的不同列描述各位置的扰动怎样影响整组电压，<span class="literature-math">ε</span> 包含噪声与近似误差。相同大小、相同反差的目标移到另一处，所激起的电压变化会随之改变。Tian 等先用阻尼最小二乘从电压差求初始图，再将图像交给网络。其增强编码器–解码器（EED）通过不同膨胀率的卷积分支提取多个尺度的特征，在解码时融合细节。网络还原出中央结构后，仍可再问一次：把这个结构加入正模型，能否更好地预测独立测量？

| 水槽布置 | 照片中的目标 | U-Net 重建图与 SSIM | EED 重建图与 SSIM |
| --- | --- | --- | --- |
| P5 | 中央 1 个、外围 1 个 | 只见外围，0.89 | 两个均可见，0.91 |
| P9 | 中央 1 个、外围 2 个 | 只见外围两个，0.84 | 三个均可见，0.90 |

逐行比较可见，两种布置中，中央靶能否在图中辨认的差异都被一个整图数字压缩了。表内“可见”依据发表图与作者描述。两例没有预先设定的盲判阈值或独立重复摆位次数，所以不能把这两行换算成中央靶检出率。照片能核对位置和个数，单凭照片也无从判断重建图中央的数值是否真的达到 0.67 S/m。[原文，图 10–14](https://ieeexplore.ieee.org/document/10097473/)

## 2. 整图评分怎样把局部误差平均掉？
{: #model }

先看一个可以精确计算的例子。在同一物理量纲下，对评分域内的像素等权求平均绝对误差（MAE）。设真实中央靶区占比为 <span class="literature-math">p</span>，靶内、靶外平均误差分别为 <span class="literature-math">E<sub>靶</sub></span> 和 <span class="literature-math">E<sub>余</sub></span>。将像素按是否属于靶区分组，就有

<div class="literature-equation">
<math display="block" aria-label="全图平均绝对误差等于 p 乘靶区误差，加上一减 p 乘其余区域误差"><msub><mi>E</mi><mtext>全图</mtext></msub><mo>=</mo><mi>p</mi><msub><mi>E</mi><mtext>靶</mtext></msub><mo>+</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>p</mi><mo>)</mo><msub><mi>E</mi><mtext>余</mtext></msub></math>
</div>

如果靶外完全正确，真实靶区的电导率比背景高 <span class="literature-math">a</span>，重建却把整个靶区填成了背景，整图 MAE 就只有 <span class="literature-math">p|a|</span>。只知道整图误差时，对靶区误差能给出的上界是 <span class="literature-math">E<sub>全图</sub>/p</span>。靶区越小，这个上界越难用来保证局部精度。按 P5 的标称尺寸计算，中央柱截面只占槽截面的 1.38%。假设其余部分都重建正确，仅抹掉这一柱，靶内误差可达 0.43 S/m，而全槽 MAE 仅约 0.0060 S/m。这是理想几何的演算值，实际重建图的色标未提供同等的物性标定。

SSIM 比较亮度、对比度与结构，需要单独计算。在常用的滑窗实现中，远离靶区的相同窗口仍然得到 1，这些窗口也参与最终的平均。窗口大小、计算域和数值动态范围都会影响结果。Tian 等式（14）给出了图像均值、方差与协方差的表达式，未给出足以复现所有掩膜与窗口设置的信息。下面固定每项设置，以便读者看到局部漏检如何改变两种指标。[Wang 等，指标定义及作者实现](https://ece.uwaterloo.ca/~z70wang/research/ssim/)

## 3. 删除中央靶，再给整幅图评分
{: #experiment }

在 129 × 129 像素网格中画一个半径 60 像素的圆槽，背景设为 0.30 S/m。中央半径 4 像素的圆靶设为 0.50 S/m，共 49 个像素，占槽内 11,289 个像素的 **0.434%**。由真值生成三个候选图：完全抹掉圆靶、用标准差 1.5 像素的高斯核模糊、保留圆靶并加幅值 0.015 S/m 和周期 16 像素的正弦条纹。各图均用同一数值标尺。这是专门检验评分的图像实验，输入由公式构造，无需注流或求解逆问题。

局部对比度取已知圆靶的均值减去周围背景环（半径 10–13 像素）的均值，再除以真值对比度 0.20 S/m，得到恢复率。SSIM 使用 11 × 11 高斯窗（标准差 1.5 像素）、固定动态范围 1 S/m、常数系数 0.01 与 0.03，在半径 52 像素内的 8,497 个窗中心取平均，每个窗口都完全位于槽内。

| 候选图 | 整图 SSIM | 靶区对比度恢复率 |
| --- | ---: | ---: |
| 真值 | 1.0000 | 100% |
| 完全抹掉中央靶 | **0.9843** | **0%** |
| 高斯模糊 | 0.9942 | 70.08% |
| 保留中央靶并叠加条纹 | 0.9650 | 100% |

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.png' | relative_url }}" width="1120" height="1060" alt="四种构造图像的中心放大图。完全抹靶后白色虚线内已与背景相同，整图 SSIM 仍为 0.984；叠加条纹时靶仍存在，整图评分更低。" loading="lazy" decoding="async"></a>
<figcaption><strong>图 1. 局部放大与整图评分。</strong> 四幅图显示相同的中央 33 × 33 像素，白色虚线标记真实靶边界。SSIM 在上文指定的整个有效圆域计算。各幅共用下方色标。</figcaption>
</figure>

抹靶图的 SSIM 高于条纹图，靶区对比度的排序恰好相反。条纹图的局部恢复率达到 100%，是因为这组正弦条纹关于中心为奇对称，在圆靶和背景环内的平均值都为零。这个局部数字也会漏掉肉眼可见的条纹。两种指标各自揭示了一种错误。读者可以改动脚本中的目标半径或平移条纹，检验这种排序在什么条件下改变。

[下载四组结果（CSV）]({{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.csv' | relative_url }}) · [下载 Python 复算脚本]({{ '/assets/images/knowledge/eit/weak-target-and-global-scores/reproduce.py' | relative_url }})

## 4. 换一套装置，中央目标还会消失吗？
{: #chip }

Liu 等使用带有 16 个电极的透明微型芯片，成像区直径 4 mm，可以用显微镜独立确认其中有几枚斑马鱼卵。图 5B 上排有两枚，下排有三枚。左右两组各有一张实物照片，分别对应 10 kHz、1 μA 下的相邻注流与对向注流，两组均用相邻电极对测压。每组三列从左到右是显微照片、CNN 和 TV 重建。比较下排时，要用各组自己的照片作参照，两种协议下卵的位置有所不同。[Liu 等，图 5B](https://pmc.ncbi.nlm.nih.gov/articles/PMC12670993/#fig5)

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/liu-fig5b.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/liu-fig5b.png' | relative_url }}" width="1567" height="620" alt="透明芯片中三枚卵的显微参照，以及相邻和对向注流条件下的 CNN 与 TV 重建；中央那枚卵在不同组合下的可见性不同。" loading="lazy" decoding="async"></a>
<figcaption><strong>图 2. 两个和三个目标的光学参照与重建。</strong> 摘自 Chang Liu、Xingyang Chen、Thomas E. Winkler、Iordania Constantinou（2025）的图 5，裁取 B 面板，并将原图共享的列名和归一化电导率色标移至面板上下方。照片由原作者做过去反光处理，原始照片见其补图 S9。<a href="https://doi.org/10.1021/acssensors.5c03758">原文</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

相邻注流时，总变分（TV）重建漏掉中间那枚卵，CNN 也只呈现很弱的响应。改用对向注流时，CNN 图中可分辨三枚，TV 图中间的响应仍弱。水槽和芯片在几何尺度、材料及激励条件上都不同，却都能用独立的光学图像指出“实物确实存在，重建中却难以分辨”的位置。芯片实验还说明，直接拿相邻注流下的 TV 与对向注流下的 CNN 比较，会同时改变采集方案和算法，因而无法将改善单独归给网络。两篇论文提供逐例实物证据，尚不能合并计算一个跨设备检出率。[Liu 等，正文与补充材料](https://doi.org/10.1021/acssensors.5c03758)

## 5. 下一步怎样验证一种方法确实找回了中央靶？
{: #validation }

**先把几种失败分开记。** 以照片标注每个目标，在开发集上预定配准、候选区域阈值和最大配对距离，再由不知道算法名称的评估者逐例匹配。若三靶只找到两个，记录“2/3”、漏检位置和任何误检；定位误差只针对配对成功的目标报告，同时保留分母。如果两个靶融合成一团，还应单列粘连。GREIT 对位置误差、幅值响应、分辨率、形状变形和振铃分别评价，为记录一个靶“找到了以后恢复得怎样”提供了可复用的量。[Adler 等，GREIT](https://doi.org/10.1088/0967-3334/30/6/S03)

**再改变测量，让硬件和算法各自经受检验。** 保持材料、直径与水槽不动，在有无中央靶之间切换，重复放置并保留空槽参考。再以同一组中央、外围位置交叉比较注流协议和重建算法。按径向位置报告中央检出率、误检数、匹配后的定位误差与重复摆位波动，并与电压数据中“加靶前后”的差异对照。若目标是恢复定量电导率，应在同温同频下独立测量材料，对每个靶报告 S/m 偏差。若要检验网络补出的结构是否受到电压支持，可事先留出有额外信息的激励，在相同电极模型上比较含靶与无靶预测的误差。[相关专题：留出电压能识别错误先验吗？]({{ '/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

**结论。** 对 P5，读者需要同时知道“整图 SSIM 为 0.89”和“已知两根柱子只看见一根”。前者描述整图相似性，后者回答这次成像有没有完成找靶任务。给出逐靶结果、实物参照和失败位置，才能判断下一步应改善电极激励、重建方法，还是评价方式。

## 参考文献
{: #references }

1. Tian X, Liu X, Zhang T, et al. *Effective Electrical Impedance Tomography Based on Enhanced Encoder–Decoder Using Atrous Spatial Pyramid Pooling Module*. IEEE Journal of Biomedical and Health Informatics, 27, 3282–3291 (2023). [论文](https://doi.org/10.1109/JBHI.2023.3265385)
2. Liu C, Chen X, Winkler TE, Constantinou I. *A Comparative Evaluation of Microimpedance Tomography Reconstruction Algorithms for in Vitro Imaging*. ACS Sensors, 10, 9093–9102 (2025). [论文](https://doi.org/10.1021/acssensors.5c03758) · [补充材料](https://doi.org/10.1021/acssensors.5c03758.s001)
3. Wang Z, Bovik AC, Sheikh HR, Simoncelli EP. *Image Quality Assessment: From Error Visibility to Structural Similarity*. IEEE Transactions on Image Processing, 13, 600–612 (2004). [论文及作者实现](https://ece.uwaterloo.ca/~z70wang/research/ssim/)
4. Adler A, Arnold JH, Bayford R, et al. *GREIT: a unified approach to 2D linear EIT reconstruction of lung images*. Physiological Measurement, 30, S35–S55 (2009). [论文](https://doi.org/10.1088/0967-3334/30/6/S03)
