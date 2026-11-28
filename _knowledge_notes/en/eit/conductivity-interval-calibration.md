---
title: How reliable are EIT conductivity intervals?
summary: A reproducible comparison of strong and weak measurement modes shows how model bias and prior scale affect the coverage and width of nominal 95% intervals.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-29
permalink: /en/knowledge/eit/conductivity-interval-calibration/
alternate_url: /knowledge/eit/conductivity-interval-calibration/
series_order: 5
---

**Abstract.** EIT can return a conductivity estimate with an uncertainty interval. Its reliability depends on the prior, the measurement error model, and sensitivity to the region of interest. A reproducible two-mode example isolates these factors. When the prior matches the data-generating distribution, both modes attain 95% coverage. A fixed voltage offset of one noise standard deviation reduces coverage in the strong mode to 85.5%, with exactly the same reported width. In the weak mode, a wider prior can raise coverage at the cost of much wider intervals. Assessment requires independent reference cases and should report coverage and width together.

<nav class="literature-toc" aria-label="In this article">
  <a href="#question">Research question</a><a href="#model">Mathematical model</a><a href="#results">Results</a><a href="#cross-check">Published evidence</a><a href="#design">Validation design</a><a href="#references">References</a>
</nav>

## 1. What quantity should the interval cover?
{: #question }

Suppose the target is mean conductivity in a region selected beforehand. A 95% credible interval contains 95% of the posterior mass under the specified prior, likelihood, and observed voltages. Empirical coverage is a different quantity measured across independent phantoms or acquisition batches. It is the fraction of reported intervals containing the reference regional mean. Changes in materials, electrode contacts, or geometry can change that fraction.

Voxelwise marginal coverage, joint spatial coverage, and coverage for a regional mean answer different questions. The variance of a regional mean depends on spatial covariance. Mesh elements share measurement data and do not supply independent repeats. The baseline coverage study in the EIT knowledge base motivated this example by showing how strongly prior width can affect uncertainty when the measurements are weakly informative.

## 2. Deriving actual coverage for a sensitivity mode
{: #model }

Consider a single linear measurement mode. Let <span class="literature-math">x</span> be the true coefficient, <span class="literature-math">g</span> the measurement gain, and <span class="literature-math">s</span> the standard deviation of Gaussian noise <span class="literature-math">ε</span>. Add a fixed offset <span class="literature-math">b</span> missing from the estimator, such as a component of geometry or contact mismatch. The inversion assumes a zero-mean prior with standard deviation <span class="literature-math">τ</span>. The Gaussian posterior standard deviation <span class="literature-math">s<sub>p</sub></span> and mean <span class="literature-math">m</span> are

<div class="literature-equation">
  <math display="block"><mi>y</mi><mo>=</mo><mi>g</mi><mi>x</mi><mo>+</mo><mi>b</mi><mo>+</mo><mi>ε</mi></math>
  <math display="block"><msubsup><mi>s</mi><mi>p</mi><mrow><mo>−</mo><mn>2</mn></mrow></msubsup><mo>=</mo><msup><mi>τ</mi><mrow><mo>−</mo><mn>2</mn></mrow></msup><mo>+</mo><msup><mrow><mo>(</mo><mi>g</mi><mo>/</mo><mi>s</mi><mo>)</mo></mrow><mn>2</mn></msup></math>
  <math display="block"><mi>m</mi><mo>=</mo><mi>k</mi><mi>y</mi><mo>,</mo><mspace width="0.6em"/><mi>k</mi><mo>=</mo><mi>g</mi><msubsup><mi>s</mi><mi>p</mi><mn>2</mn></msubsup><mo>/</mo><msup><mi>s</mi><mn>2</mn></msup></math>
</div>

The nominal interval is <span class="literature-math">m ± 1.96s<sub>p</sub></span>. To define repeated trials, draw <span class="literature-math">x</span> from a zero-mean normal distribution independent of the noise, with standard deviation <span class="literature-math">τ<sub>*</sub></span>. The equation below gives an error mean of <span class="literature-math">kb</span> and variance <span class="literature-math">(kg−1)²τ<sub>*</sub>² + k²s²</span>. Integrating the normal error distribution between the nominal bounds gives actual coverage. Small <span class="literature-math">g/s</span> leaves interval width closer to the prior width. A missing offset moves the center while leaving the width formula unchanged.

<div class="literature-equation">
  <math display="block"><mi>m</mi><mo>−</mo><mi>x</mi><mo>=</mo><mo>(</mo><mi>k</mi><mi>g</mi><mo>−</mo><mn>1</mn><mo>)</mo><mi>x</mi><mo>+</mo><mi>k</mi><mi>b</mi><mo>+</mo><mi>k</mi><mi>ε</mi></math>
</div>

## 3. Strong and weak modes
{: #results }

The true coefficient standard deviation is 0.20 and the noise standard deviation is 0.10. The strong and weak gains are 1.0 and 0.10. We compare offsets of zero and 0.10 in dimensionless scaled units. The table uses exact Gaussian probabilities under this specified distribution. It uses no phantom or patient data.

| Mode | Prior SD | No offset | Offset | Width |
| --- | ---: | ---: | ---: | ---: |
| Strong | 0.20 | 95.0% | 85.5% | 0.351 |
| Weak | 0.10 | 67.5% | 67.4% | 0.390 |
| Weak | 0.20 | 95.0% | 94.6% | 0.769 |
| Weak | 0.50 | 99.9% | 99.6% | 1.753 |

In the strong mode, the offset moves the posterior mean and leaves no trace in the interval width. The weak mode is less sensitive to this offset and more sensitive to prior width. Increasing the prior standard deviation from 0.20 to 0.50 gives about five percentage points more coverage with the offset, while making the interval about 2.28 times as wide. Whether this trade-off is acceptable depends on the spatial and material contrast the experiment must distinguish.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/conductivity-interval-calibration/coverage-and-width.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/conductivity-interval-calibration/coverage-and-width.png' | relative_url }}" width="1320" height="648" alt="Two panels show actual coverage with and without a fixed offset for strong and weak modes, and interval width against prior standard deviation." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 1. Actual coverage and reported interval width can separate.</strong> Dashed lines use an offset. The offset changes coverage, while the interval width still follows the same curve on the right. Both panels use the analytical example above.</figcaption>
</figure>

The script runs with Python 3. [Reproduction script]({{ '/assets/images/knowledge/eit/conductivity-interval-calibration/reproduce.py' | relative_url }}) · [Results CSV]({{ '/assets/images/knowledge/eit/conductivity-interval-calibration/coverage.csv' | relative_url }})

## 4. Complementary evidence from published EIT studies
{: #cross-check }

Dunlop and Stuart analyzed posterior stability with respect to data in an infinite-dimensional Bayesian EIT formulation. Their MCMC experiments compared log-Gaussian, star-shaped, and level-set priors for binary reconstruction. Stability concerns how the posterior changes within a specified model. Empirical coverage outside the calibration conditions still requires repeated validation. [1, §§3–5](#ref-dunlop)

Nissinen and colleagues evaluated the approximation-error approach on a thorax phantom. Their measurement-error model accounted for inaccurate geometry and discretization, and they evaluated absolute conductivity reconstructions. Those experiments provide a concrete example of physical modeling error. They assessed reconstruction performance, while the example above isolates interval coverage. A model that uses approximation-error covariance for interval reporting still needs checks of both coverage and width. [2](#ref-nissinen)

## 5. How to test coverage in a tank
{: #design }

Predefine regional means, physical coordinates, and the minimum contrast the study needs to resolve. Measure material conductivity independently at the same frequency and characterize uncertainty in that instrument. Split development, calibration, and final evaluation by phantom and independent acquisition batch. Include stable contacts, contact drift, and controlled geometry mismatch. Report results by target depth and contrast.

Report empirical coverage at both 90% and 95%, typical interval width, and regional point-estimate bias. Quantify sampling uncertainty by phantom or batch, grouping records that share a reference or consumables. Compare a fixed-noise model, an approximation-error model, and a coverage adjustment fitted on separate phantoms. One hypothesis is that modeling independently calibrated contact and geometry errors will improve coverage for deep regions while leaving intervals narrow enough to resolve the prespecified contrast.

**Conclusion.** A credible interval describes uncertainty under a model. Coverage and width evaluated against an independent reference determine whether the interval serves the physical task.

## References
{: #references }

1. <span id="ref-dunlop"></span> Dunlop MM, Stuart AM. *The Bayesian formulation of EIT: Analysis and algorithms*. Inverse Problems and Imaging, 2016, 10(4), 1007–1036. [Full text](https://doi.org/10.3934/ipi.2016030)
2. <span id="ref-nissinen"></span> Nissinen A, Kolehmainen V, Kaipio JP. *Compensation of errors due to incorrect model geometry in electrical impedance tomography*. Journal of Physics: Conference Series, 2010, 224, 012050. [Journal](https://doi.org/10.1088/1742-6596/224/1/012050)
