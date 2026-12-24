---
title: "Why does a region with a closed valve still show 13% of the EIT signal?"
summary: "Thirteen valve settings in a four-chamber phantom let us ask two questions. Which balloons receive air? How much air does each receive?"
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-24
permalink: /en/knowledge/eit/four-chamber-ventilation/
alternate_url: /knowledge/eit/four-chamber-ventilation/
series_order: 14
stylesheets: [/assets/eit-chambers.css]
---

Only the left ventral valve is open. Its quadrant accounts for 87% of the tidal impedance change in the electrical impedance tomography (EIT) image. The left dorsal quadrant still accounts for **13%**. If the ventilator delivers 2 mL, can we conclude that 0.26 mL entered the left dorsal balloon?

**No.** The 13% is an average share of the image signal across several settings. Measuring the volume of air entering that branch requires an independent reference. In this reanalysis of [Borgmann and colleagues’ phantom experiment](https://doi.org/10.1088/1361-6579/ae700f), the reported regional means separate open and closed valves perfectly. Yet just three rows of the table rule out a simple model that assigns each balloon a fixed response pattern and a fixed relative gain.

<nav class="literature-toc" aria-label="Contents">
  <a href="#setup">Original images</a><a href="#shares">Valve settings</a><a href="#model">Mixing test</a><a href="#evidence">Other evidence</a><a href="#next">Next experiment</a><a href="#code">Data and code</a>
</nav>

## What do the valves tell us?
{: #setup }

The researchers placed four balloons in conductive agar gel inside a rat-sized thorax phantom, 6 cm in diameter. Four individually valved lines shared one ventilator. Pressure and flow were sampled at 200 Hz in the common airway. Sixteen needle electrodes delivered adjacent current patterns at 110 kHz. The system acquired 50 frames per second. After Newton–Raphson reconstruction, the investigators subtracted the image at the start of inspiration from the image at its end.

The top of the image is ventral and the left side of the image corresponds to the phantom’s right. We label the balloons **a ventral right (VR), b ventral left (VL), c dorsal right (DR) and d dorsal left (DL)**. Thus ac means both right valves are open. The letters specify the air lines. The quadrants specify which pixels we sum.

<figure class="literature-figure chamber-original">
  <a href="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/borgmann-fig3.jpg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/borgmann-fig3.jpg' | relative_url }}" width="1116" height="1073" loading="lazy" alt="Tidal difference images for four, three, two and one open valves, with arrows marking responses in quadrants whose valves are closed."></a>
  <figcaption>Figure 1. Original Figure 3, reproduced unchanged. Click to enlarge. These examples use 2 mL at 30 breaths per minute. In the second image from the left in the bottom row, the arrow marks a faint left dorsal response. The 13% comes from several settings pooled in Table 1. © 2026 <a href="https://doi.org/10.1088/1361-6579/ae700f">Borgmann et al.</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

## How large is the response in a closed quadrant?
{: #shares }

Let S denote the open valves, R<sub>r</sub> a quadrant and ΔZ(x) the tidal change at pixel x. The study expresses the regional sum as a percentage of the signed sum across the image.

<div class="literature-equation">
  <math display="block"><msub><mi>p</mi><mrow><mi>S</mi><mo>,</mo><mi>r</mi></mrow></msub><mo>=</mo><mn>100</mn><mo>×</mo><mfrac><mrow><munder><mo>∑</mo><mrow><mi>x</mi><mo>∈</mo><msub><mi>R</mi><mi>r</mi></msub></mrow></munder><mi>ΔZ</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow><mrow><munder><mo>∑</mo><mi>x</mi></munder><mi>ΔZ</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow></mfrac></math>
</div>

The investigators tested tidal volumes of 1, 2 and 3 mL at 30, 65 and 100 breaths per minute. They repeated measurements after reassembly, keeping the electrodes in place. The table below reorders the means from their Table 1 by number of open valves. Try **b, d and bd** and watch the two quadrants on the left side of the phantom.

{% include chamber-table.html %}

**Reading all 52 cells.** The 28 open-valve means range from 21% to 88%. The 24 closed-valve means range from −2% to 13%. A cut at 17%, chosen retrospectively inside this gap, separates all 52 cells. The four values in each row share a denominator. These correlated summaries cannot establish a threshold for individual breaths.

The results text mentions residual shares of up to 10%. Table 1 specifically gives **13 ± 2%** for DL when only b is open, and 12 ± 1% for DR when only d is open (mean ± SD). We use the tabulated values. The b row sums to 101% after rounding, and VR reads −2%. Signed reconstruction values can be negative. A negative value does not imply that a balloon inhaled a negative volume.

The paper discusses two possible sources of residual signal. An off-centre balloon can expand across the quadrant boundary. Deformation of the gel might also displace residual air in a neighbouring balloon. A separate hypothesis worth testing is spatial spread from the reconstruction algorithm. These means alone cannot tell us how much each mechanism contributed.

## Can one set of weights explain all four quadrants?
{: #model }

Consider a calibration in which each balloon i has a fixed response template **q**<sub>i</sub> with four signed entries summing to 100. Suppose its relative gain g<sub>i</sub> is also fixed whenever it is connected. An overall scale factor may vary because normalization cancels it. Under this model, the all-open image must lie on the line between the two paired images. All four quadrants must share the same right-side weight t.

<div class="literature-equation">
  <math display="block"><msub><mi mathvariant="bold">p</mi><mi>S</mi></msub><mo>=</mo><mfrac><mrow><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mi>S</mi></mrow></munder><msub><mi>g</mi><mi>i</mi></msub><msub><mi mathvariant="bold">q</mi><mi>i</mi></msub></mrow><mrow><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mi>S</mi></mrow></munder><msub><mi>g</mi><mi>i</mi></msub></mrow></mfrac></math>
  <math display="block"><msub><mi mathvariant="bold">p</mi><mtext>abcd</mtext></msub><mo>=</mo><mi>t</mi><msub><mi mathvariant="bold">p</mi><mtext>ac</mtext></msub><mo>+</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>t</mi><mo>)</mo><msub><mi mathvariant="bold">p</mi><mtext>bd</mtext></msub></math>
</div>

Here t is the combined gain of a and c divided by the total gain. Two quadrants suffice to test the model. With the right pair open, DR and DL read 49% and 8%. With the left pair open they read 8% and 52%. The all-open targets are **26% and 30%**. At a 50% weight, DL is exactly 30% but DR reaches 28.5%.

{% include chamber-mix.html %}

**Could rounding account for the gap?** Assume each reported mean lies within half a percentage point of its unrounded value. The error of a weighted average is still at most half a point because the nonnegative weights sum to one. Allow another half point for the all-open target. Each prediction may then differ from its target by at most one point.

<div class="literature-equation">
  <math display="block"><mo>|</mo><mn>8</mn><mo>+</mo><mn>41</mn><mi>t</mi><mo>−</mo><mn>26</mn><mo>|</mo><mo>≤</mo><mn>1</mn><mo>⇒</mo><mfrac><mn>17</mn><mn>41</mn></mfrac><mo>≤</mo><mi>t</mi><mo>≤</mo><mfrac><mn>19</mn><mn>41</mn></mfrac></math>
  <math display="block"><mo>|</mo><mn>52</mn><mo>−</mo><mn>44</mn><mi>t</mi><mo>−</mo><mn>30</mn><mo>|</mo><mo>≤</mo><mn>1</mn><mo>⇒</mo><mfrac><mn>21</mn><mn>44</mn></mfrac><mo>≤</mo><mi>t</mi><mo>≤</mo><mfrac><mn>23</mn><mn>44</mn></mfrac></math>
</div>

DR requires **41.46%–46.34%** and DL requires **47.73%–52.27%**. These intervals are disjoint. The proof covers every continuous weight, including values between slider steps.

**What if the weights vary?** Keep four fixed signed templates but allow the relative weights to depend on the open valves. The accompanying script constructs one feasible example. For all four valves, weights of 24.3%, 25.1%, 22.8% and 27.8% yield 20.74%, 22.95%, 25.95% and 30.36%. Each rounds to the published value. Across 13 settings the largest absolute deviation is 0.495 percentage points. We fitted these weights to the same table. We have neither independent branch flows nor evidence of uniqueness.

Both calculations test **compatibility with rounded means**. Rounding tolerance is distinct from experimental standard deviation. Averaging after normalization, mechanical coupling and reassembly can all affect the result. The disjoint intervals provide no statistical test on individual breaths and do not establish failure of a linearized EIT forward model.

## What did the three experiments validate?
{: #evidence }

- **Known valve states.** Borgmann and colleagues measured system compliance of 134 ± 10 µL/cmH₂O with four balloons connected and 70 ± 3 µL/cmH₂O with one. A fourfold reduction in the number of connected chambers left over half of the system compliance. Mechanics depend on configuration. Individual balloon volumes remain unknown.
- **Independent spatial reference.** [Hinz and colleagues](https://pubmed.ncbi.nlm.nih.gov/12853539/) compared simultaneous EIT and ventilation SPECT in pigs over a corresponding cross-section about 4 cm thick. Regional ventilation distributions showed strong correlation (R² = 0.92), yet the fitted slope was 0.82. Absolute agreement requires examining the differences from the reference.
- **Reference for total volume.** [Joussellin and colleagues](https://doi.org/10.1016/j.aicoj.2026.100210) analysed 120 participants, with 74 monitored by one device and 46 by another. Even the global volume conversion varied considerably among individuals. [Our earlier reading]({{ '/en/literature/2026-11-25/' | relative_url }}) examines this calibration. Here we have a further problem. Many regional allocations are consistent with one exact total.

These studies address valve identification, spatial agreement and volume calibration with different reference measurements. Neither comparison study retested this phantom or validated a 17% cut.

## How could we measure volume in each branch?
{: #next }

1. **Establish the reference.** Synchronize four branch flow sensors, integrate over a common inspiratory window and compare their sum with the upstream measurement. Characterize added resistance, gas compression in the tubing and timing offsets first. Track balloon boundaries to separate flow through a valve from internal displacement.
2. **Isolate sources of error.** Reuse one voltage acquisition. Change only the quadrant boundaries, then only the reconstruction regularization strength. If tracking the balloon boundaries removes the residual, investigate segmentation first. If regularization changes it appreciably, measure the spatial response to a local perturbation.
3. **Hold out entire settings.** The original table omits the diagonal pairs ad and bc. Acquire both and reserve data from an entire reassembly. Freeze parameters before predicting the four branch volumes. Report false positives in closed branches, absolute errors in mL per branch and bias in total volume. Fitting new weights after seeing each test row would defeat this prediction test.

**Conclusion.** This phantom provides controlled labels for which branches are connected. To convert regional signal shares to air volumes, we need predictions for unseen valve settings checked against independently measured flow in each branch.

## Data and reproduction
{: #code }

<p><a download href="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/chamber-means.csv' | relative_url }}">chamber-means.csv ↓</a> · <a download href="{{ '/assets/images/knowledge/eit/four-chamber-ventilation/verify.py' | relative_url }}">verify.py ↓</a></p>

Save both files together and run `python3 verify.py`. The script uses the Python standard library and exact fractions to check the intervals and all 52 entries. The VR, VL, DR and DL columns come from Table 1. The final column contains our constructed weights in parts per thousand, ordered by the valve letters. The printed SD for DL in row bd is incomplete in the source PDF. We use only the mean of 52%. No individual breath data were used.

## References

1. Borgmann S, Koussa AA, Kuhn L, Schumann S. [A ventilatable physical four compartment model of the rat thorax for electrical impedance tomography](https://doi.org/10.1088/1361-6579/ae700f). *Physiological Measurement*, 2026, 47, 055026. §2.2–2.4, Fig. 3, Tables 1–2, §4.1.
2. Hinz J, et al. [Regional ventilation by electrical impedance tomography. A comparison with ventilation scintigraphy in pigs](https://pubmed.ncbi.nlm.nih.gov/12853539/). *Chest*, 2003, 124, 314–322.
3. Joussellin V, et al. [Correspondence between tidal volume and tidal impedance variation in intubated patients](https://doi.org/10.1016/j.aicoj.2026.100210). *Annals of Intensive Care*, 100210.
