---
title: 水槽里有三个金属环，EIT 能看清环中的孔吗？
summary: 追踪 KIT4 第 3.4 号水槽照片在五份研究中的用法。对照实测图、照片匹配和同心环解析解，分别检验目标位置、内孔边界与电导率。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-04
permalink: /knowledge/eit/kit4-ring-phantom/
alternate_url: /en/knowledge/eit/kit4-ring-phantom/
series_order: 8
---

**摘要。** 盐水槽里放着一大两小三个金属环。几种 EIT 算法都在大致正确的位置重建出三个亮斑，但如果把每个亮斑都画成实心圆，目标数目和中心位置仍然可以完全正确。KIT4 公开数据的第 3.4 号案例，恰好在多篇论文中重复出现。我们以同一张实物照片为基准，核对不同方法究竟恢复了什么，并用一个可手算的同心环模型说明，为什么预测对一组边界电流仍可能漏掉内孔。[KIT4 原始数据与照片](https://zenodo.org/records/1203914)

<nav class="literature-toc" aria-label="本文目录"><a href="#question">问题与难点</a><a href="#model">同心环模型</a><a href="#results">照片匹配实验</a><a href="#evidence">五份研究对读</a><a href="#design">验证方案</a><a href="#references">参考文献</a></nav>

## 1. 什么算是“重建出一个环”？
{: #question }

可以把这个问题拆成三个能单独评分的任务。**定位**要求三个物体各自出现，并能与实物中心配对。**分辨内孔**要求在每个外轮廓之内再找到一条内边界，测出孔面积或环壁厚度。**定量电导率**则要给出环壁、孔内介质和外部盐水各自的 S/m 数值与不确定度。照片能用来标注前两项所需的几何轮廓。第三项还需要独立的材料测量，俯视照片中像素的明暗没有对应的电导率刻度。

KIT4 实验在直径 28 cm 的圆形盐水槽上使用 16 枚电极。档案提供 38 组按编号对应的照片和电压文件，包含均匀盐水参考。每个文件保存 79 种注流，每次记录 16 个相邻电极对的电位差。边界上的每个读数都受整片区域内电流分布的影响。一个环能产生可检测的电压扰动，不等于扰动中足以区别环壁与孔内液体的成分也高于测量噪声。[原始实验说明，图 2、5、9](https://arxiv.org/pdf/1704.01178)

## 2. 为什么空心环和实心圆能给出相同的边界读数？
{: #model }

考虑一个简化到可以解析求解的情形。二维圆域外半径为 <span class="literature-math">b</span>，内核半径为 <span class="literature-math">a</span>，环壁与内核的电导率分别为正常数 <span class="literature-math">k<sub>s</sub></span>、<span class="literature-math">k<sub>c</sub></span>。界面理想接触，在外圆施加一个与 <span class="literature-math">cos(nθ)</span> 成正比的电势，其中 <span class="literature-math">n ≥ 1</span> 表示角向空间阶数。

内核中有界解的径向部分正比于 <span class="literature-math">r<sup>n</sup></span>，环壁中则为 <span class="literature-math">Ar<sup>n</sup> + Br<sup>−n</sup></span>。在内边界上匹配电势与法向电流，得到 <span class="literature-math">B/A = qa<sup>2n</sup></span>。于是外圆上电流与所加电势的**幅值之比**为 <span class="literature-math">(n/b) k<sub>eff,n</sub></span>，其中

<div class="literature-equation">
<math display="block" aria-label="反差系数 q 等于环壁和内核电导率之差除以二者之和，半径比等于内半径除以外半径"><mi>q</mi><mo>=</mo><mfrac><mrow><msub><mi>k</mi><mi>s</mi></msub><mo>−</mo><msub><mi>k</mi><mi>c</mi></msub></mrow><mrow><msub><mi>k</mi><mi>s</mi></msub><mo>+</mo><msub><mi>k</mi><mi>c</mi></msub></mrow></mfrac><mo>,</mo><mspace width="1em"/><mi>ρ</mi><mo>=</mo><mfrac><mi>a</mi><mi>b</mi></mfrac></math>
<math display="block" aria-label="第 n 阶的等效电导率等于环壁电导率乘以一减 q 乘半径比的 2n 次方，再除以一加同一项"><msub><mi>k</mi><mrow><mtext>eff</mtext><mo>,</mo><mi>n</mi></mrow></msub><mo>=</mo><msub><mi>k</mi><mi>s</mi></msub><mfrac><mrow><mn>1</mn><mo>−</mo><mi>q</mi><msup><mi>ρ</mi><mrow><mn>2</mn><mi>n</mi></mrow></msup></mrow><mrow><mn>1</mn><mo>+</mo><mi>q</mi><msup><mi>ρ</mi><mrow><mn>2</mn><mi>n</mi></mrow></msup></mrow></mfrac></math>
</div>

设环壁为 4 S/m、内核为 1 S/m、内外半径比为 1/2。只测第一阶时，在相同外半径上放一个 **2.96 S/m 的均匀实心圆**就能给出同样的响应。改测第二阶，要匹配同一个环，实心圆的电导率却必须变成 **3.71 S/m**。第一种激励留下的歧义，由第二种空间激励暴露出来。这里的材料数值是演算设定。KIT4 的电极位于水槽外壁，槽内有三个独立目标，实际空间分辨能力还取决于电极宽度、噪声和可用的注流模式。Kong 等对多层结构的唯一性分析也明确区分了已知几何和可用边界激励的条件。[多层电导率反问题原文](https://doi.org/10.1088/1361-6420/ad5b82)

## 3. 对读重建图，先检查水槽照片的方向
{: #results }

Hamilton 与 Hauptmann 的图 12 第三行标注为 Phantom 3.4。我们将该行的实物照片与档案中的 38 张原照逐一比较。每张原照取四种直角旋转，并分别保留或镜像，共 **304 种组合**。将照片转为 100 × 100 灰度图后计算 Pearson 相关系数。同一张 3.4 原照按原方向比较，相关系数为 **0.496549**；顺时针旋转 90° 后升至 **0.999784**。只考察中心 74 × 74 个像素，最高值仍是同一旋转（0.999526）。换成其他布局，最相近的是 3.5 号，整幅图也只能达到 0.946965。这个小实验确定了两张照片的方向关系；重建网格中的坐标轴、电极 1 的位置及电压通道顺序还须分别核对。[论文图 12](https://doi.org/10.1109/TMI.2018.2828303) · [原始照片档案](https://zenodo.org/records/1203914)

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/kit4-ring-phantom/ring-orientation.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/kit4-ring-phantom/ring-orientation.png' | relative_url }}" width="1280" height="1240" alt="KIT4 第 3.4 号水槽的三环照片及其顺时针旋转 90 度后的布局，旋转后与论文照片的相关系数接近 1。" loading="lazy" decoding="async"></a>
<figcaption><strong>图 1. 同一组三个环的照片方向核对。</strong> 配图使用 Hauptmann、Kolehmainen、Mach、Savolainen、Seppänen 与 Siltanen（2017）的 KIT4 原始照片，展示原方向及旋转后的副本。图中的相关系数衡量两张照片的相似程度。<a href="https://zenodo.org/records/1203914">照片来源</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

[下载 304 组匹配结果（CSV）]({{ '/assets/images/knowledge/eit/kit4-ring-phantom/ring-orientation-matches.csv' | relative_url }}) · [照片匹配复算脚本]({{ '/assets/images/knowledge/eit/kit4-ring-phantom/match_ring_orientation.py' | relative_url }})

## 4. 五份研究在同一案例上看到了什么？
{: #evidence }

| 来源与原文位置 | 对照第 3.4 号实物照片，能读出什么？ |
| --- | --- |
| Hauptmann 等，数据说明图 5、12 | 平滑正则化与总变分（TV）解都在目标附近出现亮区。按图中的分辨率和色标，三个中心孔没有清晰分开。作者同时说明白色所指的高电导率区间存在不确定性。[原始图表](https://arxiv.org/pdf/1704.01178) |
| Hamilton 与 Hauptmann，图 12 | D-bar 初图经过卷积网络后可见三个大致圆形的高值区。叠加的虚线轮廓取自照片，每行单独定色标。虚线适合辅助定位，不能拿来给算法的内边界恢复打分。[原文](https://doi.org/10.1109/TMI.2018.2828303) |
| Dong 等，图 13 | 下排实物照片与 3.4 原照的全图相关系数为 0.993496。RCU-Net 图中有一大两小三处局部高值。案例身份来自照片匹配，正文没有给出生成该行时使用的电压列索引。[原文](https://doi.org/10.1016/j.compeleceng.2023.108826) |
| Denker 等，图 5 | 作者将中排明确标为 Set 3.4。FC-UNet、Deep GN-TV 等结果中可辨三处填充状区域，适合与照片核对大致布局。该行没有报告逐环孔面积或内边界偏差。[原文](https://doi.org/10.1016/bs.hna.2025.09.003) |
| Mohammadi Masiri 等，图 10 | 同一案例的联邦深度 D-bar 结果按发表色标主要呈一片连通高值区。这里描述的是图面观感；要定量统计连通分量，还需取得输出场并确定阈值。[原文](https://doi.org/10.1186/s13677-026-01000-6) |

把分割评价和电压评价放在一起看，会发现它们甚至可以给出相反的排序。Denker 等的表 3 将 Set 1–5 合并统计，Deep GN-TV 的 Dice 为 **0.775**，高于 GN-TV 的 **0.697**；它的归一化电压平方残差却是 **0.0013**，高于 GN-TV 的 **0.00037**。Masiri 等的表 8 在其 Set 1–5 组报告 Dice **0.8122**、测量误差 **0.0012**。这些都是集合统计量，无法反推出 3.4 号案例中某个内孔的误差。不同论文复用这个水槽布局，提供了比较多种方法的机会；这组材料中的独立物理布局仍只有一个。[Denker 等，表 3](https://doi.org/10.1016/bs.hna.2025.09.003) · [Masiri 等，表 8](https://doi.org/10.1186/s13677-026-01000-6)

## 5. 怎样直接检验系统能否看见内孔？
{: #design }

最有判别力的对照是固定外轮廓和位置，交替放入同材料的金属环与实心圆盘。再固定环壁和位置，只改变孔内已知介质。前一组问“边界测量是否对有无内孔敏感”，后一组问“对孔的响应是否随其电导率改变”。建议在测量温度和频率下独立测量孔内及背景介质，用适合金属量程的手段表征环壁；多次重新装配并拍摄带配准标记的照片，记录噪声和定位误差。这是从上述案例导出的验证方案。

先在开发数据上固定坐标变换、正则化和分割阈值，再分别报告三项结果：按目标配对统计漏检、误检及中心误差；按每个环报告内孔检出、内边界距离和孔面积误差；用独立材料读数评价环壁、孔内和背景各自的 S/m 偏差。最后再用重建场预测预先留出的电压，并说明激励间的线性依赖及重复测量波动。这样即使中心位置正确、回代电压吻合，内孔这一项失败也会直接体现出来。[相关专题：留出电压能识别错误先验吗？]({{ '/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

**结论。** KIT4 的照片确认了三个环，多幅重建也支持在该布局中定位导电目标。公开结果尚缺逐环的内孔误差与独立的分区电导率测量。要把“找到了三个物体”推进到“定量恢复了三个环”，最直接的下一项证据就是同外径、同位置的实心与空心对照。

## 参考文献
{: #references }

1. Hauptmann A, Kolehmainen V, Mach NM, Savolainen T, Seppänen A, Siltanen S. *Open 2D Electrical Impedance Tomography data archive* (2017). [实验说明](https://arxiv.org/abs/1704.01178) · [公开数据](https://doi.org/10.5281/zenodo.1203914)
2. Hamilton SJ, Hauptmann A. *Deep D-Bar: Real-Time Electrical Impedance Tomography Imaging With Deep Neural Networks* (2018). [论文](https://doi.org/10.1109/TMI.2018.2828303)
3. Dong Q, Zhang Y, He Q, Xu C, Pan X. *Image reconstruction method for electrical impedance tomography based on RBF and attention mechanism* (2023). [论文](https://doi.org/10.1016/j.compeleceng.2023.108826)
4. Denker A, et al. *Deep learning based reconstruction methods for EIT*. Handbook of Numerical Analysis, vol. 26, chapter 3 (2025). [书章](https://doi.org/10.1016/bs.hna.2025.09.003)
5. Mohammadi Masiri V, Salimi Shahraki A, Abbasi M. *Cloud–edge collaborative intelligence for privacy-preserving electrical impedance tomography reconstruction with federated deep D-bar* (2026). [论文](https://doi.org/10.1186/s13677-026-01000-6)
6. Kong et al. *Inverse conductivity problem with one measurement: uniqueness of multi-layer structures* (2024). [论文](https://doi.org/10.1088/1361-6420/ad5b82)
