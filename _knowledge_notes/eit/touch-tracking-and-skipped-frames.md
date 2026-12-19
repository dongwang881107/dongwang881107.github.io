---
title: "漏掉一帧，EIT 会改写触点之前的位置吗？"
summary: "用四个相邻网格复算一次轨迹回溯，解释漏帧、快速滑动和抬手重触为什么需要不同的运动模型。"
topic: 电阻抗成像（EIT）
lang: zh-CN
updated: 2026-12-19
permalink: /knowledge/eit/touch-tracking-and-skipped-frames/
alternate_url: /en/knowledge/eit/touch-tracking-and-skipped-frames/
series_order: 13
---

手指沿传感面依次经过 A、B、C 三个网格。如果采集程序刚好漏掉 B，记录里就只剩下 A 和 C。即使每一幅保留下来的电阻抗成像（EIT）图都把触点标对了，跟踪器也可能坚持认为手指早已离开 A。

**摘要。** [Huuhtanen 等](https://doi.org/10.23919/Eusipco47968.2020.9287805)用网格相邻关系抑制单帧重建的跳动，在相邻移动的仿真中改善了跟踪精度。本文用一个可穷举的四格例子追问其适用范围。漏掉第 3 帧后，如果仍要求每个观测间隔只走一步，最优轨迹会把第 2 帧从 A 改成 B。按实际时间允许两步，保留帧在这个例子中全部恢复正确。若手指抬起后在远处重新落下，问题又变成了怎样识别一次新的接触。

<nav class="literature-toc" aria-label="本文目录">
  <a href="#question">实验前提</a><a href="#model">路径得分</a><a href="#results">漏帧复算</a><a href="#cross-check">拉伸实验</a><a href="#design">验证方案</a><a href="#references">参考文献</a>
</nav>

## 先看原论文让目标怎样移动
{: #question }

单帧重建的最大值可能因噪声在几个单元之间跳动。知道目标通常移动得很慢，就可以让相邻帧互相提供信息。困难在于，观测里一次看似异常的跳动也可能来自真实运动、漏帧或接触中断。

在[原论文第 IV 节、图 2–4](https://www.eurasip.org/Proceedings/Eusipco/Eusipco2020/pdfs/0001817.pdf)中，作者用 pyEIT 模拟一个小目标。正向网格有 287 个三角形，重建网格有 152 个。背景电导率为 1 S/m，目标占一个正向单元，电导率为 10 S/m。目标从随机位置出发，每个时间步随机移动到相邻单元。16 个边界电极采用对向注流，每组取 12 个测压值。

作者比较了三条路径。第一种在每帧的线性化重建上找最大值。第二种用卡尔曼滤波更新电导率，再找峰值。第三种直接把**目标所在的网格单元**作为隐马尔可夫模型（HMM）的状态，用维特比算法寻找整段得分最高的路径。后两种方法分别约束电导率场和目标位置，平滑的对象不同。

每次模拟 500 帧，每个噪声水平重复 100 次。图 3 和图 4 显示，HMM 在所测五档噪声下的目标中心均方误差均低于另两种方法。噪声从 −100 到 −20 dB，每档相差 20 dB，标度相对于原始电压 <span class="literature-math">v</span>。算法实际使用幅度更小的差分 <span class="literature-math">y = v − v₀</span>，空场参考 <span class="literature-math">v₀</span> 设为无噪声。因此这些 dB 数不能直接当作差分信号的信噪比。

这个实验检验了相邻移动。两套网格的单元也不一一对应。遇到跨格跳动或连续丢帧时，约束会怎样影响答案，需要单独检验。

## 一个零转移，为什么足以排除整条真轨迹？
{: #model }

按原文式（7）、（10）至（14）和算法 1，设 <span class="literature-math">H</span> 是线性化重建矩阵。从第 <span class="literature-math">t</span> 帧重建中取出正部，再归一化，得到每个候选单元的权重。

<div class="literature-equation">
  <math display="block" aria-label="单元权重等于该单元的正响应除以全部正响应之和"><msub><mi>w</mi><mi>it</mi></msub><mo>=</mo><mfrac><msub><mrow><mo>[</mo><msub><mrow><mo stretchy="false">(</mo><mi>H</mi><msub><mi>y</mi><mi>t</mi></msub><mo stretchy="false">)</mo></mrow><mi>i</mi></msub><mo>]</mo></mrow><mo>+</mo></msub><mrow><munder><mo>∑</mo><mi>j</mi></munder><msub><mrow><mo>[</mo><msub><mrow><mo stretchy="false">(</mo><mi>H</mi><msub><mi>y</mi><mi>t</mi></msub><mo stretchy="false">)</mo></mrow><mi>j</mi></msub><mo>]</mo></mrow><mo>+</mo></msub></mrow></mfrac><mo>.</mo></math>
</div>

<span class="literature-math">[u]₊ = max(u, 0)</span>。只要分母为正，这些权重就能加到 1。把它们当作位置后验仍是一项建模假设。若所有响应都不大于零，归一化没有定义，实际系统需单独处理无效帧。本文的例子所有权重都严格为正，专门考察运动约束。

记 <span class="literature-math">Pₖᵢ</span> 为从单元 <span class="literature-math">k</span> 到 <span class="literature-math">i</span> 的一步概率。原模型允许原地停留，或移到共用一条边或一个顶点的单元，允许的去向等概率。设 <span class="literature-math">π</span> 是平稳分布。原文用贝叶斯公式将权重换成观测似然。对同一帧所有单元共有的因子都可以在路径比较中约去，留下 <span class="literature-math">wᵢₜ / πᵢ</span>。

令 <span class="literature-math">Dₜ(i)</span> 表示截止当前帧、终点为 <span class="literature-math">i</span> 的最优路径得分。取平稳分布作初始先验，首帧有 <span class="literature-math">D₁(i) = wᵢ₁</span>。随后逐帧更新，并记下每次取得最大值的前驱。

<div class="literature-equation">
  <math display="block" aria-label="当前最优得分等于观测权重除以平稳概率，再乘以前驱得分与转移概率乘积的最大值"><msub><mi>D</mi><mi>t</mi></msub><mo stretchy="false">(</mo><mi>i</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><msub><mi>w</mi><mi>it</mi></msub><msub><mi>π</mi><mi>i</mi></msub></mfrac><munder><mo>max</mo><mi>k</mi></munder><mo>[</mo><msub><mi>D</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub><mo stretchy="false">(</mo><mi>k</mi><mo stretchy="false">)</mo><msub><mi>P</mi><mi>ki</mi></msub><mo>]</mo><mo>.</mo></math>
</div>

如果真实的相邻两次观测落在 A 和 C，而 <span class="literature-math">P<sub>AC</sub> = 0</span>，任何含有这一转移的路径得分都等于零。只要存在一条得分为正的路径，最优解就不可能同时保住这两个端点。回溯时，算法既可能改掉后一个位置，也可能改掉前一个位置。这个结论适用于整段解码，已经输出并锁定历史的在线系统会有不同的表现。

## 四个网格、五帧记录，逐条路径复算
{: #results }

把 A、B、C、D 排成直线。A 只能停留或去 B，概率各为 1/2。B 可以去 A、B、C，概率各为 1/3。另一端对称，平稳分布为 <span class="literature-math">π = (2, 3, 3, 2) / 10</span>。真值依次为 **A、A、B、C、D**。每帧把 0.97 分给正确单元，另三个各得 0.01。这样逐帧取峰值一定全对。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths-zh.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths-zh.svg' | relative_url }}" width="660" height="446" alt="第一行全帧为 AABCD。漏掉第三帧后，一步模型将第二帧改成 B，两步模型恢复为 A。再降低第二帧 B 的分数时，一步模型全程停在 A。" loading="lazy" decoding="async"></a>
  <figcaption>图 1 · 本文构造的四格路径，按原始帧号对齐。每行仅显示保留帧的最优估计。深色格为错误，短横线表示未观测。<a href="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths.csv' | relative_url }}">各组真值、最优及次优得分</a>。</figcaption>
</figure>

**第一步，删去第 3 帧。** 真值变为 AACD。若算法仍按一步转移，A 不能直接去 C，整条真路径被排除。穷举 256 条候选后，唯一最优路径为 **ABCD**，得分约 0.028169。次优路径 AAAA 得分约 0.001470。为保住后面的 C 和 D，算法把第 2 帧改成了只有 0.01 权重的 B。它把运动时间提前了一帧。

**第二步，读回时间戳。** 假定每个物理步长上的转移规律相同，丢失本身也不提供位置线索。从第 2 帧到第 4 帧实际经过两步。只在这一处把中间状态求和，得到

<div class="literature-equation">
  <math display="block" aria-label="两步中从 A 到 C 只有经过 B 一条路径，概率为六分之一"><msub><mrow><mo stretchy="false">(</mo><msup><mi>P</mi><mn>2</mn></msup><mo stretchy="false">)</mo></mrow><mi>AC</mi></msub><mo>=</mo><msub><mi>P</mi><mi>AB</mi></msub><msub><mi>P</mi><mi>BC</mi></msub><mo>=</mo><mfrac><mn>1</mn><mn>6</mn></mfrac><mo>.</mo></math>
</div>

此时 **AACD** 成为唯一最优解。<span class="literature-math">P²</span> 对未观测状态做边缘化，只求保留帧的最佳路径。一般网格可能有多条中间路线，恢复两个端点并不保证知道丢帧时手指在哪。

**第三步，改变一项观测。** 仍错用一步转移，只把第 2 帧的四个权重改为 (0.9799, 0.0001, 0.01, 0.01)。该帧更支持 A，所有单帧峰值都没变，整段最优路径却变成 **AAAA**，最后两帧一起出错。三次对照说明，错在何时取决于其他路径的相对得分。得分只在同一组候选内比较，不能当作跨实验的正确概率。

以上结果是按论文的递推结构构造的数值反例。脚本直接枚举完整序列的 1,024 条路径和每种删帧序列的 256 条路径，以有理数核对得分和并列情况。它没有使用实测电压，也没有重新估计原论文图 3 的性能曲线。

## 换成会拉伸的皮肤，位置稳定说明了什么？
{: #cross-check }

[MultiSoft 的实物实验](https://doi.org/10.1145/3264955)提供了另一种保留历史信息的办法。用户抓住同一点拉伸传感器。形变发生时，系统保存形变前的差分读数 <span class="literature-math">δV*</span>。形变解除时，用当前读数 <span class="literature-math">Vᵢ</span> 重设基线 <span class="literature-math">V<sub>H</sub> = Vᵢ − δV*</span>。只要这条基线保持不变，后续第 <span class="literature-math">j</span> 帧就有

<div class="literature-equation">
  <math display="block" aria-label="新差分等于形变前保存的差分加上从恢复时刻起的电压增量"><msub><mi>V</mi><mi>j</mi></msub><mo>−</mo><msub><mi>V</mi><mi>H</mi></msub><mo>=</mo><mi>δ</mi><msup><mi>V</mi><mo>∗</mo></msup><mo>+</mo><mo stretchy="false">(</mo><msub><mi>V</mi><mi>j</mi></msub><mo>−</mo><msub><mi>V</mi><mi>i</mi></msub><mo stretchy="false">)</mo><mo>.</mo></math>
</div>

令 <span class="literature-math">j = i</span>，差分恰好回到形变前的值。若抓点在形变期间已经移动，并在释放后保持新位置，移动造成的持续变化就有可能被吸收到新基线里。这是由更新公式推出的待测情形，原实验要求用户保持同一抓点。

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/stretch-zh.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/stretch-zh.svg' | relative_url }}" width="660" height="337" alt="相对拉伸前的估计位置，拉伸中的平均距离为 4.59 毫米，标准差 1.86 毫米。释放后为 7.59 毫米，标准差 3.22 毫米。" loading="lazy" decoding="async"></a>
  <figcaption>图 2 · 根据 <a href="https://doi.org/10.1145/3264955">Yoon 等，第 8.1 节与图 12</a>重绘。横线为均值上下各一个标准差。参照为拉伸前的定位结果。</figcaption>
</figure>

研究涉及 15 位参与者，形变分类错误的试次被排除。相对拉伸前的估计，平均距离误差从拉伸中的 **4.59 mm** 增至释放后的 **7.59 mm**，相差 3.00 mm。以拉伸前估计位置为中心，在 15 mm 见方的区域内，拉伸中和释放后的命中率分别为 96.4% 和 92.7%。作者指出释放后最初不足 10 帧对误差增大贡献明显。若只报告整段平均值，就容易忽略控制器最需要快速恢复的短暂时段。

两个研究独立采集或生成数据。一项限制路径能往哪里走，另一项改变后续重建所用的参考。前者用仿真真值计算均方误差，后者测量相对原抓点的稳定性。两项结果共同提示应加入一个对照，让触点在系统倾向于保持原位时确实发生位移。

## 怎样分辨漏帧、滑动和重新接触？
{: #design }

可以把[上一期的机械臂与测力装置]({{ '/knowledge/eit/touch-location-and-force/' | relative_url }})用于一项新的动态实验。用统一时钟记录压头位置、接触力、EIT 帧号和起止时刻。传感面会变形时，再通过光学标记把机械臂的实验室坐标换算到材料坐标。

1. **只改采样。** 在同一条慢速连续轨迹上人工删去一至数帧。比较逐帧峰值、固定一步 HMM 与按时间间隔使用 <span class="literature-math">Pᵐ</span> 的模型。保留原始帧号，分别统计缺口前后的误差。
2. **只改速度。** 保持采样完整，让触点在一帧内跨过多个单元。此时仍只经过一个采样周期。可用真实距离、时间间隔和训练轨迹估计转移范围，并在未见过的速度上测试。网格加密后也要检查同一物理速度是否仍可达。
3. **主动抬起再落下。** 让测力信号独立标记离开与重触时刻，测试带无接触状态和重新初始化的模型。记录悬空误报、首次重定位时间以及两次接触之间是否画出虚假的连续滑动。
4. **拉伸中移动。** 对照固定抓点与滑动抓点，保留形变识别失败的试次，单列释放后前 10 帧的误差。同时报告实时输出和整段回溯结果，注明允许等候多少帧。

**结论。** 排查轨迹跳动时，第一步可以先看时间戳。已知漏帧时，按实际经过的时间步数计算可达位置。时间戳连续时，再检验运动范围、接触状态和参考更新。这样才能知道一条平滑轨迹保留了哪些真实运动。

[第 12 篇 · 定位与测力]({{ '/knowledge/eit/touch-location-and-force/' | relative_url }}) · [电极移动与电导率变化]({{ '/knowledge/eit/electrode-motion-and-conductivity/' | relative_url }})

## 参考资料与复算
{: #references }

1. Huuhtanen T, Lankinen A, Jung A. [Target Tracking on Sensing Surface with Electrical Impedance Tomography](https://doi.org/10.23919/Eusipco47968.2020.9287805). EUSIPCO 2020, 1817–1821，2021 年出版。[会议全文](https://www.eurasip.org/Proceedings/Eusipco/Eusipco2020/pdfs/0001817.pdf)，式（7）、（10）至（14），算法 1，图 2–4。
2. Yoon SH, Paredes L, Huo K, Ramani K. [MultiSoft: Soft Sensor Enabling Real-Time Multimodal Sensing with Contact Localization and Deformation Classification](https://doi.org/10.1145/3264955). Proc. ACM IMWUT, 2018, 2(3), 145. 第 6、8.1 节，图 11–12。[作者全文](https://sanghoy.com/research/MultiSoft/MultiSoft.pdf)
3. Arezoomand A, Baltzer H, Azhari F. [DecisioNova: An Open-source Miniaturized Development Board for EIT-based Robotic Skins](https://doi.org/10.1109/Humanoids58906.2024.10769959). Humanoids 2024, 858–865. 图 7 的机械臂与测力装置。

[路径穷举脚本]({{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/check_paths.py' | relative_url }}) · [精确分数与次优解]({{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths.csv' | relative_url }}) · [绘图脚本]({{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/draw_paths.py' | relative_url }})。将两份脚本放在同一目录，用 Python 3.8 及以上版本先运行 check_paths.py，再运行 draw_paths.py。图 2 只使用论文公布的汇总统计。
