---
title: KTC2023 第五级，留出的 992 个电压提供多少条新约束？
summary: 用公开注流表计算有限边界采集的有效维数，并用均匀水槽的实测电压检验线性叠加，讨论怎样验证错设的目标数。
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-12
permalink: /knowledge/eit/ktc2023-held-out-protocol-rank/
alternate_url: /en/knowledge/eit/ktc2023-held-out-protocol-rank/
series_order: 11
---

在库奥皮奥电阻抗成像挑战赛（KTC2023）中，同一只水槽的第五级样本 5B 可以被拟合成一个或两个目标。照片里只有一块弯曲的绝缘物，两目标模型对用于拟合的电压却更吻合。能否用赛后公开的实测电压区分这两个解？先要弄清这些电压究竟向模型提出了多少个新问题。[Alexakis 等，图 4–5](https://doi.org/10.3934/ammc.2024006) · [原始数据 v3](https://zenodo.org/records/10986692)

**本篇结果。** 从赛事提供的 1,012 个读数出发，先加入同一批注流下的 352 个附加接收读数，再加入整组留出的 992 个读数，线性互易电极响应受到的独立约束依次为 **198、286、360 个**。最后一步增加 **74 个**。若直接将 992 个读数加到赛事输入上，增量则为 **162 个**。我们还在均匀水槽上实测检验了一条理应精确成立的叠加关系，31 个接收对的相对偏差为 **5.62%**。协议的代数结构与仪器实际遵守它的程度，可以分别检验。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">为什么要留出整组注流</a><a href="#model">约束怎样计数</a><a href="#results">实测复核</a><a href="#cross-check">文献对照</a><a href="#design">下一项验证</a><a href="#references">参考资料</a>
</nav>

## 为什么按注流分组？
{: #question }

32 个电极围绕水槽。每次选两个电极注入和引出电流，仪器按协议读取相邻电极对的电压差。第五级屏蔽了涉及电极 1 至 8 的测量，比赛输入只剩 44 组注流，每组 23 个接收对。赛后发布的完整版保留了同一物体全部 76 组注流、每组 31 个接收对的真实读数。于是可以把缺失部分分成两种实验。一种沿用原来的 44 组注流，只扩大接收范围。另一种在同一对象上考察比赛输入里整组不可见的 32 个注流模式。[竞赛论文，表 1](https://doi.org/10.3934/ammc.2024009) · [受限与完整采集文件](https://zenodo.org/records/10986692)

整组留出避免把同一列电压拆到拟合和检验两端，却仍有一个物理难点。若让电流依次沿两条路径流动，其中一个电极的流入与流出可以抵消，两次注流之差就与第三次注流等效。即使三次采用的电极对各不相同，模型预测也必须满足这条关系。

## 一个读数如何变成一条约束？
{: #model }

固定物体、电极、接触阻抗和频率。用 <span class="literature-math">i</span> 表示归一化到单位电流的注流模式，用 <span class="literature-math">p</span> 表示测压模式。两者的电极分量和均为零。若 <span class="literature-math">Z</span> 是电流到电极电位的线性响应，测得的转移阻抗等于下式。理想互易介质中交换注流与测压模式得到相同结果。[Harrach，§2.1](https://arxiv.org/abs/1810.04390)

<div class="literature-equation">
  <math display="block"><mi>z</mi><mo>(</mo><mi>p</mi><mo>,</mo><mi>i</mi><mo>)</mo><mo>=</mo><msup><mi>p</mi><mi>T</mi></msup><mi>Z</mi><mi>i</mi><mo>=</mo><msup><mi>i</mi><mi>T</mi></msup><mi>Z</mi><mi>p</mi></math>
</div>

设注流模式张成 <span class="literature-math">u</span> 维空间，接收模式张成 <span class="literature-math">v</span> 维空间。本协议下，前者包含于后者。以注流空间的一组基为起点，再补足接收空间，可测的响应坐标排成一个 <span class="literature-math">u × v</span> 矩形。其左上角 <span class="literature-math">u × u</span> 方块是对称的，因此独立坐标数为

<div class="literature-equation">
  <math display="block"><mi>r</mi><mo>=</mo><mi>u</mi><mi>v</mi><mo>−</mo><mfrac><mrow><mi>u</mi><mo>(</mo><mi>u</mi><mo>−</mo><mn>1</mn><mo>)</mo></mrow><mn>2</mn></mfrac></math>
</div>

第五级可见的注流连接电极 9、11、…、31。在这 12 个电极上，注流图连通且总电流为零，因此 <span class="literature-math">u = 11</span>。接收对从 9–10 一直连到 31–32，覆盖 24 个电极，给出 <span class="literature-math">v = 23</span>。将两个数代入得到 198。加回 8 个接收对，<span class="literature-math">v</span> 增至 31。再加入整组留出的注流，注流图扩展到全部 16 个奇数电极，<span class="literature-math">u</span> 增至 15。

## 协议计算与空槽实测
{: #results }

| 所用协议 | 每个目标的读数 | 注流维数 | 接收维数 | 独立响应约束 |
|---|---:|---:|---:|---:|
| 比赛输入 | 44 × 23 = 1,012 | 11 | 23 | 198 |
| 原注流，开放全部接收对 | 44 × 31 = 1,364 | 11 | 31 | 286 |
| 完整采集 | 76 × 31 = 2,356 | 15 | 31 | 360 |
| 单独取整组留出的注流 | 32 × 31 = 992 | 15 | 31 | 360 |

最后一行用更少的读数也覆盖了完整协议的响应空间，因为这 32 组注流自身已连通全部 16 个奇数电极。因此，74 是最后一个数据块在**给定前两块之后**增加的维数。我们另按真实电极对逐行构造关于对称矩阵 <span class="literature-math">Z</span> 的整数系数，在素数 1009 的有限域上消元，四项秩均达到上述解析上界。这一部分计算只用注流与接收表。这些维数描述允许任意对称电极响应时，电压可以提供的约束数量。实际电导率参数的可辨识性还取决于灵敏度和噪声。[KTC2023 v3，EvaluationData.zip](https://zenodo.org/records/10986692)

<figure class="literature-figure">
  <img src="{{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/protocol-rank.svg' | relative_url }}" width="800" height="680" alt="上图为三步累计约束，依次为 198、286 和 360。下图显示空水槽的 31 个接收对具有正负不等的叠加残差，第 30、31 对偏差方向相反。" loading="lazy" decoding="async">
  <figcaption><strong>图 1。协议增加的约束与实际仪器的叠加误差。</strong> 上图由原始协议重算，绿色段表示本步新增维数。下图由第五级均匀水槽参考电压重算，柱高为实测第 5 列转移阻抗减去第 20 与第 21 列之差。横坐标 j 表示接收电极对 j 与 j+1。</figcaption>
</figure>

原始 MATLAB 文件的第 5、20、21 列注流方向分别是 9→11、9→1、11→1，振幅分别为 1.5142、1.5142、1.4906 mA。电流归一化后，后两列相减就得到第一列。我们从同一份均匀空水槽记录取出这三列，用各列实际电流将 31 个电压差换算成欧姆。以第 5 列实测值的二范数作分母，叠加残差的相对二范数为 **5.62%**，逐接收对的均方根为 **16.70 Ω**。这个数来自一组可核对的驱动关系。要把偏差归因于通道增益、接触漂移或采集噪声，还需独立校准和重复采集。[空槽参考文件，level5/ref.mat](https://zenodo.org/records/10986692)

完整代码会输出两条收录顺序的秩，并可从原始参照文件重新导出图 1 的 31 行数据。[下载复算脚本]({{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/protocol-check.py' | relative_url }}) · [下载逐接收对数据（CSV）]({{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/empty-tank-residuals.csv' | relative_url }})

<details markdown="1">
<summary>复算空槽偏差（Python / SciPy）</summary>

从 v3 的 `EvaluationData.zip` 中取出 `evaluation_datasets/level5/ref.mat`。以下代码使用从零起算的 Python 列号，沿用原始 MATLAB 的列优先顺序。

```python
import numpy as np
from scipy.io import loadmat

data = loadmat("ref.mat")
current_a = data["Injref"].max(axis=0) / 1000
voltage_v = data["Uelref"].reshape((31, 76), order="F")
transfer_ohm = voltage_v / current_a
measured = transfer_ohm[:, 4]
residual = measured - (transfer_ohm[:, 19] - transfer_ohm[:, 20])
relative = np.linalg.norm(residual) / np.linalg.norm(measured)
rms_ohm = np.sqrt(np.mean(residual**2))
print(f"{relative:.2%}", f"{rms_ohm:.2f} ohm")
```

</details>

## 三项证据怎样互相检验？
{: #cross-check }

竞赛论文给出每级的屏蔽规则，公开档案则让读者核对哪些电压原本可见、哪些由赛后完整版补足。两者核对后，第五级可见的 1,012 项、同注流下增加的 352 项、整组留出的 992 项各有明确的实验身份。空槽参照本来就含有所有注流。使用它校准仪器时，必须单独记录哪些**目标**电压参与了选模。[竞赛论文，表 1](https://doi.org/10.3934/ammc.2024009) · [官方数据版本说明](https://zenodo.org/records/10986692)

Harrach 从互易性说明了电极测量矩阵的对称性，并研究在几何先验下如何补插缺失通道。这给出了本篇秩计算的模型依据。空槽的 5.62% 则给出一个实际偏离量，说明即使某个读数在线性代数上可以预测，把它保留下来仍能检验采集的一致性。[Harrach，§2–3](https://doi.org/10.1088/0266-5611/31/11/115008)

Alexakis 等对样本 5B 的单目标拟合终值为 **8517**（45 次迭代），双目标为 **7089**（230 次迭代），该文的电压拟合指标越小越好。样本 5A 的方向相反，真实轮廓对应四个目标，四目标和双目标的终值分别为 **5924** 和 **25057**。初值、参数量和迭代次数也随方案改变。这两例展示的是已见电压拟合与真实形状之间的张力。上面的秩计算说明可以从何处寻找额外证据，哪一个候选会在留出电压上胜出仍待测量检验。[边界积分实验，图 4–5](https://doi.org/10.3934/ammc.2024006) · [水槽照片，图 4](https://doi.org/10.3934/ammc.2024009)

## 怎样验证错误目标数能否被识别？
{: #design }

1. **冻结候选。** 保存 5B 的一目标与两目标几何、材料、接触参数和背景标定，以同一正向求解精度计算两者预测。记录决策时接触过的公开数据，避免已查看的整组目标电压回流到调参。
2. **分开接收扩展与注流扩展。** 可先用 352 个附加接收值评估哪个候选较好，再对 992 个封存值按注流组计算配对预测残差。报告每组的差异、异常接收对及误差最集中的电极，保留所有实测读数。74 个模型方向无法替代独立模体数或统计检验的自由度。
3. **让电压和形状各自回答问题。** 用 v3 修正过的内壁几何配准光学标签，同时报告绝缘物的连通域、位置与覆盖范围。若两个候选在留出电压上相近，而只有一个与照片相符，这提示该协议对两者的区分能力有限。还需在新采集的独立模体上检验结论能否推广。[v3 光学参照修订](https://zenodo.org/records/10986692)

可继续阅读[上一期·电压补全]({{ '/knowledge/eit/voltage-completion-and-independent-data/' | relative_url }}) · [留出电压与错误先验]({{ '/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})。

## 参考资料
{: #references }

1. KTC2023 组织团队. *Kuopio tomography challenge 2023 – electrical impedance tomography competition and open dataset*. 2024. [竞赛论文](https://doi.org/10.3934/ammc.2024009)
2. *Kuopio Tomography Challenge 2023 open electrical impedance tomographic dataset*, v3. [Zenodo 数据归档](https://zenodo.org/records/10986692)
3. Harrach B. *Interpolation of missing electrode data in electrical impedance tomography*. Inverse Problems, 2015, 31, 115008. [论文](https://doi.org/10.1088/0266-5611/31/11/115008)
4. Alexakis S, Stinchcombe A, Tyni T. *A boundary integral equations approach to electrical impedance tomography: Experiments on the KTC2023 data*. 2024. [论文](https://doi.org/10.3934/ammc.2024006)
