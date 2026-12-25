---
title: "Why can two orthogonal drives miss the same oblique edge in acousto-electric imaging?"
summary: "In a uniform two-dimensional background, rotating the local field by 90° can leave a directional gap. Move the edge normal, inspect both power responses and see what a mixed drive adds."
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-25
permalink: /en/knowledge/eit/power-density-blind-directions/
alternate_url: /knowledge/eit/power-density-blind-directions/
series_order: 15
stylesheets: [/assets/aet-directions.css]
---

Consider a faint conductivity interface near the centre of a tank. One drive produces a horizontal local field and a second produces a vertical field. The two vectors span the plane. Yet if the normal to the interface makes a 45° angle with the horizontal, the high-frequency signature of that edge can be weak in both internal power maps.

**Conductivity changes also redistribute the electric potential.** For a small perturbation with a 45° normal in the uniform two-dimensional model below, redistribution cancels the direct contribution at first order. A normalized sum of the two drives recovers sensitivity to that direction.

<nav class="literature-toc" aria-label="Contents">
  <a href="#model">Measurements</a><a href="#symbol">Cancellation</a><a href="#directions">Try angles</a><a href="#cross">Mixed drive</a><a href="#evidence">Experiments</a><a href="#test">Proposed test</a><a href="#references">References</a>
</nav>

## From electrodes to internal power
{: #model }

Conventional electrical impedance tomography (EIT) injects current and measures voltages on the boundary. Acousto-electric tomography (AET) also modulates the local conductivity with focused ultrasound and measures the resulting change in boundary response. Inferring an internal power density requires information about the modulation strength and spatial extent. A finite focal spot can mix neighbouring contributions.

Suppose this first step has succeeded. For isotropic scalar conductivity <span class="literature-math">σ</span>, let the potential for drive i satisfy <span class="literature-math">∇·(σ∇uᵢ) = 0</span>. Single-drive power maps and cross terms occupy different entries of a symmetric matrix.

<div class="literature-equation">
  <math display="block"><mrow><msub><mi>H</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mi>σ</mi><mo>∇</mo><msub><mi>u</mi><mi>i</mi></msub><mo>·</mo><mo>∇</mo><msub><mi>u</mi><mi>j</mi></msub><mo>,</mo><mspace width="1em"/><msub><mi>P</mi><mi>i</mi></msub><mo>=</mo><msub><mi>H</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></mrow></math>
</div>

Two power maps give its two diagonal entries. Two vector lengths leave the angle between them undetermined. Even if the background fields are orthogonal, the cross term can change under a perturbation.

## Why cancellation occurs at 45°
{: #symbol }

In a small region away from the boundary, normalize the background conductivity to one. Write the background potential as <span class="literature-math">u₀ = e·x</span> for a unit vector <span class="literature-math">e</span> with angle φ. Put <span class="literature-math">σ = 1 + εh</span> and denote the first change in potential by <span class="literature-math">εv</span>. Keeping only the coefficients of ε in the potential equation and the power gives

<div class="literature-equation">
  <math display="block"><mrow><mi>Δ</mi><mi>v</mi><mo>=</mo><mo>−</mo><mi mathvariant="bold">e</mi><mo>·</mo><mo>∇</mo><mi>h</mi><mo>,</mo><mspace width="1em"/><mi>δ</mi><mi>P</mi><mo>=</mo><mi>h</mi><mo>+</mo><mn>2</mn><mi mathvariant="bold">e</mi><mo>·</mo><mo>∇</mo><mi>v</mi></mrow></math>
</div>

The first term in the power variation comes directly from the conductivity. The second comes from a change in the gradient. Freezing the field would discard the second term and hide the angular dependence.

For a nonzero spatial frequency <span class="literature-math">ξ</span>, let <span class="literature-math">n = ξ/|ξ|</span> have angle θ. Fourier transformation turns the Laplacian into <span class="literature-math">−|ξ|²</span> and the right side into <span class="literature-math">−i(e·ξ)ĥ</span>. Multiplying the transformed potential by <span class="literature-math">iξ</span> gives the gradient component <span class="literature-math">−n(e·n)ĥ</span>. Inserting it into the power variation gives the response per unit perturbation.

<div class="literature-equation">
  <math display="block"><mrow><msub><mi>r</mi><mi>φ</mi></msub><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo><mn>1</mn><mo>−</mo><mn>2</mn><msup><mrow><mo>(</mo><mi mathvariant="bold">e</mi><mo>·</mo><mi mathvariant="bold">n</mi><mo>)</mo></mrow><mn>2</mn></msup><mo>=</mo><mo>−</mo><mi>cos</mi><mo>(</mo><mn>2</mn><mo>(</mo><mi>θ</mi><mo>−</mo><mi>φ</mi><mo>)</mo><mo>)</mo></mrow></math>
</div>

This is [Eq. (11) of Bal, Hoffmann and Knudsen](https://arxiv.org/pdf/1708.00621#page=5) at exponent 2 and a unit background gradient. It is a Fourier multiplier for the constant-coefficient whole-space model. In a bounded domain the local argument describes the leading high-frequency term. For a straight edge, **θ follows the normal across the edge**. At a relative angle of 45° the direct contribution is 1 and redistribution contributes −1.

## Find the common blind directions
{: #directions }

The horizontal field gives <span class="literature-math">−cos(2θ)</span> and the vertical one gives <span class="literature-math">+cos(2θ)</span>. Opposite signs are harmless when we retain the two observations separately. The difficulty is that **each response vanishes** at 45° and 135°. The plot adds the squared responses, a measure of directional sensitivity for equal field magnitudes and equally weighted observations.

{% include aet-directions.html %}

Three angles give a quick check. At a normal angle of 0° the two responses are −1 and +1, giving a sum of squares of 2. At 22.5° each magnitude is <span class="literature-math">√2/2</span> and the sum is 1. At 45° it falls to zero.

Change the second field to 45°. Its response becomes <span class="literature-math">−sin(2θ)</span> and the sum of squares stays at 1. The sensitivity squared along the horizontal normal has fallen from 2 to 1. For a second field at φ, expanding the double angles gives a minimum of <span class="literature-math">1 − |cos(2φ)|</span> over all normals. A 45° separation maximizes this worst-direction response in the model.

The controls evaluate the analytic expression directly. Real electrodes produce spatially varying fields. Field magnitude, the acoustic focus and unequal noise can all affect the comparison. No prototype acquisition or finite-element inversion is involved here.

## Two oblique fields or three measurements?
{: #cross }

Suppose the horizontal and vertical observations are already available and the goal is to recover the full matrix. Acquire a normalized sum drive under the same conductivity, linear potential model and gain. For <span class="literature-math">u₊ = (u₁ + u₂)/√2</span>, expanding the squared gradient gives <span class="literature-math">2P₊ = P₁ + P₂ + 2H₁₂</span>. The second expression below gives the linearized cross response in our uniform orthogonal background.

<div class="literature-equation">
  <math display="block"><mrow><msub><mi>H</mi><mn>12</mn></msub><mo>=</mo><msub><mi>P</mi><mo>+</mo></msub><mo>−</mo><mfrac><mrow><msub><mi>P</mi><mn>1</mn></msub><mo>+</mo><msub><mi>P</mi><mn>2</mn></msub></mrow><mn>2</mn></mfrac><mo>,</mo><mspace width="1em"/><msub><mi>r</mi><mn>12</mn></msub><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo><mo>−</mo><mi>sin</mi><mo>(</mo><mn>2</mn><mi>θ</mi><mo>)</mo></mrow></math>
</div>

The polarization identity on the left is exact at fixed conductivity. The response on the right follows from <span class="literature-math">−2n₁n₂</span>. At a 45° normal, both diagonal coefficients vanish and the cross coefficient is −1. Adding the first two power maps after acquisition cannot generate this missing cross term.

**Noise propagates through subtraction.** For independent zero-mean errors of variance <span class="literature-math">s²</span> in each map, the synthesized cross term has error variance <span class="literature-math">(1 + 1/4 + 1/4)s² = 1.5s²</span>. A shared reference frame requires covariance terms. With an unnormalized sum drive, divide the entire difference of the three powers by two. Mixing these conventions produces bias even in a noiseless calculation.

[The two-dimensional stability theorem of Bal and colleagues](https://doi.org/10.3934/ipi.2013.7.353) uses the full power matrix, common boundary potentials, determinants bounded away from zero and conductivity known at one point. Its data norm controls first derivatives. Our comparison of two field directions only tests for common zeros of the leading local response. A constant sum of squares cannot establish global uniqueness or stable recovery from finitely many electrodes.

## How far does the experimental evidence reach?
{: #evidence }

**Direction and artifacts.** At exponent 2, [Fig. 3c,d of Bal, Hoffmann and Knudsen](https://arxiv.org/pdf/1708.00621#page=16) compares an elliptic two-measurement example with a single measurement. The latter shows streaks outside the rectangle. [Figures 4 and 5](https://arxiv.org/pdf/1708.00621#page=17) vary the exponent and field direction and show how propagation interacts with the object boundary. This supports directional tests. Figure 3 also changes the number of measurements, so it cannot quantify the difference between two equal-count designs.

**Conductivity from power maps.** [Li et al.](https://doi.org/10.1109/ACCESS.2020.2994153) computed potentials in a 32-electrode thorax model. Section III.C explains that the modulation information needed in Eq. (15) was unavailable. They generated internal powers from simulated potentials and added noise to the powers. The figure tests the inversion stage.

<figure class="literature-figure aet-paper">
  <a href="{{ '/assets/images/knowledge/eit/power-density-blind-directions/li-fig11.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/power-density-blind-directions/li-fig11.png' | relative_url }}" width="1155" height="997" loading="lazy" decoding="async" alt="Four numerical thorax reconstructions for noise-free data and 40, 20 and 10 dB. Boundaries soften at high noise."></a>
  <figcaption><strong>Li et al., Fig. 11, p. 98515</strong> · Top row, noise-free and 40 dB. Bottom row, 20 and 10 dB. The last case uses stronger damping. <a href="https://doi.org/10.1109/ACCESS.2020.2994153">C. Li, K. An, K. Zheng &amp; D. Lesselier (2020)</a> · PDF excerpt · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

At 40 dB and damping β = 0.01 the reported relative L² conductivity error reached 0.028 at step 12 before divergence. At 10 dB the original setting failed to converge. The authors raised β to 0.1 and displayed step 12. Both noise and damping change in panel (d). A physical acquisition would require a stopping rule specified without access to the true conductivity.

**Different solvers under fixed drives.** [Zhu and Zhong, §6.1, Table 2](https://doi.org/10.1088/1361-6420/adb3c4) use boundary currents <span class="literature-math">x₁, x₂, (x₁ + x₂)/√2</span> on the unit disk. Their forward and inverse meshes contain 39,748 and 16,140 triangles respectively. Equation (5.4) sets the relative noise in each power map using a discrete <span class="literature-math"><math><msup><mi>L</mi><mn>1.01</mn></msup></math></span> norm. For the geometric phantom with the penalty containing an L¹ term, compare Landweber–Kaczmarz with adaptive Nesterov–Kaczmarz.

- At 4% noise the stopping index fell from 120 to 27. Relative L² error fell from 0.111091 to 0.080540.
- At 0.8% noise the stopping index fell from 975 to 177. Relative L² error fell slightly from 0.026419 to 0.025707, while relative L¹ error rose from 0.010945 to 0.013132.

Both methods used three drives. The table tests computational efficiency and error criteria. An estimate of the contribution of the mixed drive would require holding the solver fixed and changing the acquisition.

## A proposed test on one instrument
{: #test }

Start with a rotating weak straight edge in a numerical phantom. Fix its centre, length and contrast. Take central differences of simulated power maps using positive and negative perturbations of equal size around a homogeneous background. Reduce the amplitude to check the predicted dip near 45°. Add finite electrodes, contact impedance and a finite acoustic focus in stages. Record how the depth and angle of the dip change.

Hold acquisition time, delivered energy and solver fixed. For two acquisitions compare horizontal plus vertical against horizontal plus oblique. For three compare repeating the horizontal drive against adding the normalized mixed drive. Estimate noise covariance from repetitions and report worst-direction response, edge localization error and misses on independent placements. If a repeat offers the same improvement, reconsider whether directional information explains the gain.

Keep the modulated voltages, estimated powers and reconstructed conductivity separately. A visible response lost during inversion calls for checks of regularization and stopping. If the power map itself lacks contrast, inspect the focus, gain and local field directions. Before scoring recovered boundaries, specify the [surface-distance convention](/en/literature/2026-12-25/#method). These comparisons remain to be tested.

## References
{: #references }

1. Bal G., Bonnetier E., Monard F., Triki F. [Inverse diffusion from knowledge of power densities](https://doi.org/10.3934/ipi.2013.7.353). *Inverse Problems and Imaging*, 7, 353–375 (2013). Theorem 3.1.
2. Bal G., Hoffmann K., Knudsen K. [Propagation of singularities for linearised hybrid data impedance tomography](https://arxiv.org/pdf/1708.00621#page=1). arXiv:1708.00621v1 (2017). Eqs. (11), (14), Figs. 3–5.
3. Li C., An K., Zheng K., Lesselier D. [A complete framework for acousto-electric tomography with numerical examples](https://doi.org/10.1109/ACCESS.2020.2994153). *IEEE Access*, 8 (2020). Eqs. (15), (36), Figs. 10–11.
4. Zhu K., Zhong M. [Solving the acousto-electric tomography by the adaptive Nesterov method of Kaczmarz type](https://doi.org/10.1088/1361-6420/adb3c4). *Inverse Problems*, 41, 035007 (2025). Eq. (5.4), §6.1, Table 2.
