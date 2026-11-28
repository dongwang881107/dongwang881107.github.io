---
title: Does a finer mesh improve EIT reconstruction?
summary: A fixed set of simulated voltages, three finite element meshes, and two regularization weights separate voltage fit from spatial resolution and target contrast.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-28
permalink: /en/knowledge/eit/mesh-refinement-and-reconstruction/
alternate_url: /knowledge/eit/mesh-refinement-and-reconstruction/
series_order: 1
---

*This note follows the EIT project knowledge base’s distinction between mesh refinement, objective scaling, and evaluation in common coordinates. It tests those ideas using the public solver from the online lab.*

**Abstract.** A finer mesh can improve the approximation of the electric potential, while the ability to resolve a smaller target also depends on voltage sensitivity, the conductivity basis, and regularization. We reconstruct a circular inclusion from the same simulated voltages on three finite element meshes at two regularization weights. With the stronger fixed weight, refining from 384 to 3,456 elements reduces the voltage fit error from 0.03615 to 0.03450 mV, while conductivity RMSE stays near 0.0512 S/m. Weaker regularization lowers conductivity RMSE to roughly 0.0472 S/m on all three meshes, yet each reconstructed peak remains below the specified segmentation threshold. Voltage fit, conductivity amplitude, and target support each need their own evaluation.

<nav class="literature-toc" aria-label="Article contents">
  <a href="#problem">Research question</a><a href="#model">Mathematical model</a><a href="#experiment">Numerical experiment</a><a href="#evidence">Published evidence</a><a href="#next">Further validation</a><a href="#references">References</a>
</nav>

## 1. What changes when the mesh gets finer?
{: #problem }

Electrical impedance tomography uses a finite set of electrode voltages to infer the conductivity inside an object. In the same tank, increasing the number of finite elements changes the approximation to the current field and potential near electrode edges. Assigning a conductivity unknown to each element would also expand the inverse parameter space. Interpolating a finished image onto more pixels leaves both the physics and the parameter space as they were. Comparing images starts with identifying which operation changed. [1](#ref-gehr) · [2](#ref-winkler)

Several effects often move together. Contact impedance affects the forward solution through the boundary condition. The position and size of an inclusion determine how strongly it affects the voltages. Regularization damps weakly observed directions. For a specified acquisition, refining the computational mesh adds no electrodes or voltage records. The project knowledge base also points out that a data-term denominator that varies with the mesh changes the effective balance between fitting the data and penalizing variation, even if the nominal weight stays the same. We therefore fix the input voltages, conductivity basis, and absolute regularization coefficient within each weight setting. [2](#ref-winkler) · [3](#ref-adaptive)

## 2. Forward discretization, parameter space, and regularization
{: #model }

Let <span class="literature-math">F<sub>h</sub></span> be the voltage map of the discretized complete electrode model, with <span class="literature-math">h</span> denoting the finite element scale. Write conductivity as a background plus a linear combination of fixed basis functions with coefficients <span class="literature-math">c</span>. In the linearized model, <span class="literature-math">J<sub>h</sub></span> is the voltage derivative with respect to those coefficients, and <span class="literature-math">y</span> is the shared difference measurement. The one-step Tikhonov reconstruction minimizes the following objective.

<div class="literature-equation">
  <math display="block"><msub><mi>J</mi><mi>h</mi></msub><mo>=</mo><mi>D</mi><msub><mi>F</mi><mi>h</mi></msub><mo>(</mo><msub><mi>σ</mi><mi>b</mi></msub><mo>)</mo><mi>B</mi></math>
  <math display="block"><mover accent="true"><mi>c</mi><mo>^</mo></mover><mo>=</mo><munder><mi>argmin</mi><mi>c</mi></munder><mo>{</mo><msubsup><mrow><mo>‖</mo><msub><mi>J</mi><mi>h</mi></msub><mi>c</mi><mo>−</mo><mi>y</mi><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup><msubsup><mrow><mo>‖</mo><mi>c</mi><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo>}</mo></math>
</div>

Here <span class="literature-math">B</span> maps coefficients to a conductivity perturbation and <span class="literature-math">σ<sub>b</sub></span> is the background.

For the singular value decomposition of <span class="literature-math">J<sub>h</sub></span>, let <span class="literature-math">s<sub>i</sub></span> denote singular value <span class="literature-math">i</span>, with left and right singular vectors <span class="literature-math">u<sub>i</sub></span> and <span class="literature-math">v<sub>i</sub></span>. The reconstructed coefficient and signal retention factor in that direction are

<div class="literature-equation">
  <math display="block"><msubsup><mi>v</mi><mi>i</mi><mi>T</mi></msubsup><mover accent="true"><mi>c</mi><mo>^</mo></mover><mo>=</mo><mfrac><msub><mi>s</mi><mi>i</mi></msub><mrow><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup></mrow></mfrac><msubsup><mi>u</mi><mi>i</mi><mi>T</mi></msubsup><mi>y</mi></math>
  <math display="block"><msub><mi>g</mi><mi>i</mi></msub><mo>=</mo><mfrac><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup><mrow><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup></mrow></mfrac></math>
</div>

When <span class="literature-math">s<sub>i</sub> ≪ λ</span>, only a fraction of about <span class="literature-math">(s<sub>i</sub>/λ)<sup>2</sup></span> survives in that direction. A finer finite element mesh can improve the numerical evaluation of sensitivity. Recovering that component still requires enough voltage response to distinguish it from noise. Lowering <span class="literature-math">λ</span> admits more of the weak component and may also amplify measurement or modelling errors. If the squared data misfit is divided by <span class="literature-math">D</span>, the equivalent unnormalized penalty coefficient is <span class="literature-math">Dλ<sup>2</sup></span>. A mesh comparison should record both the denominator and the weight.

## 3. A fixed-observation numerical experiment
{: #experiment }

**Observation.** The tank has a radius of 10 cm and an effective thickness of 5 cm. It carries 16 equally spaced electrodes with contact impedance set to 0.005 Ω·m² and 1 mA current drive. The background is 0.25 S/m. The circular inclusion has a radius of 2.2 cm and conductivity of 0.55 S/m, centered at (3.5, 2.25) cm. A single 6,144-element mesh supplies two nonlinear CEM forward solutions, with and without the target. The difference is used in every reconstruction. Its 208 adjacent drive–readout records include reciprocal measurements. No noise is added.

**Comparison and evaluation.** The inverse models use 384, 1,536, and 3,456 triangles. Their sensitivities are computed at the same background. All three use the same 37 normalized Gaussian basis functions, sampled at the respective element centers. We multiply the difference-model Jacobian’s spectral norm on the **1,536-element mesh** by 0.04 and 0.01 to obtain two absolute weights, then reuse those two numbers on each mesh. We compare the returned conductivity to the analytic disk on 55,625 shared sample points. Voltage RMS is recomputed by inserting the estimated field into the nonlinear difference forward model on each inverse mesh. The segmentation threshold is 0.40 S/m, halfway between the true background and target.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/reconstruction-mesh-grid.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/reconstruction-mesh-grid.png' | relative_url }}" width="1440" height="1088" alt="Six reconstructed conductivity fields compare three meshes across two regularization settings. The target appears as a diffuse region that is brighter under weaker regularization." loading="lazy" decoding="async"></a>
  <figcaption>Figure 1. Reconstructions on three meshes and at two penalty weights. The dashed circle marks the analytic target boundary. All six maps share a color scale. The top and bottom rows use 0.04 and 0.01 times the same Jacobian norm. Conductivity RMSE in common coordinates appears below each map.</figcaption>
</figure>

| Triangles | Weight | mV RMS | S/m RMSE |
| ---: | :--- | ---: | ---: |
| 384 | 0.04 | 0.03615 | 0.05122 |
| 1,536 | 0.04 | 0.03480 | 0.05115 |
| 3,456 | 0.04 | 0.03450 | 0.05116 |
| 384 | 0.01 | 0.02658 | 0.04711 |
| 1,536 | 0.01 | 0.02563 | 0.04716 |
| 3,456 | 0.01 | 0.02545 | 0.04720 |
{: .literature-results }

At both weights, refining the mesh lowers the voltage fit error. Conductivity RMSE changes little within either weight setting. Changing the weight has the larger effect. On the 3,456-element mesh, the mean inside the true target rises from 0.32957 to 0.35096 S/m and remains below the true 0.55 S/m. All six peaks lie below 0.40 S/m, yielding zero Dice at that threshold. The color maps still show coarse localization, so the zero Dice describes the support returned by this particular threshold. The experiment covers one noiseless scenario and both forward and inverse calculations share the physical model. The reported voltage residuals are in-sample fits. [Reproduction script]({{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/reproduce.mjs' | relative_url }}) · [Numeric results]({{ '/assets/images/knowledge/eit/mesh-refinement-and-reconstruction/results.json' | relative_url }}) · [Pinned solver](https://github.com/dongwang881107/dongwang881107.github.io/blob/05cce6b450893983ffb18d1107200246d553d213/assets/eit-lab/solver.js)

## 4. What does published evidence add?
{: #evidence }

**Finite element convergence and physical resolution have different endpoints.** Gehre, Jin, and Lu analyze finite element approximation of regularized EIT under the complete electrode model. For polyhedral domains, Theorem 3.1 gives subsequential convergence of discrete minimizers to a continuous regularized minimizer under the paper’s assumptions. This concerns approximation of the specified regularized problem. Winkler and Rieder start with the voltage detectability of a perturbation and design a spatially varying conductivity discretization. Their circular-domain CEM analysis in Fig. 3 shows that resolution near the boundary and at the center responds differently to electrode size and contact conditions. These results address how closely the computation approximates its target problem and what physical perturbations the data can resolve. [1, Theorem 3.1](#ref-gehr) · [2, Fig. 3](#ref-winkler)

**Adaptive meshes can save degrees of freedom while amplitude bias persists.** In Example 5.2, Jin, Xu, and Zou simulate two smooth inclusions with 0.1% noise. In Fig. 4, the adaptive and uniform methods use 9,803 and 16,641 degrees of freedom, respectively, and yield comparable images. The paper also reports that both lose about 20% in amplitude, a consequence the authors relate to the smoothness penalty. Their iterative study differs from our one-step calculation with fixed basis functions. Both examples call for distinct assessments of resolution, computing cost, and amplitude. [3, Example 5.2 and Fig. 4](#ref-adaptive)

## 5. How should a mesh refinement study be validated?
{: #next }

1. **Check the forward solution first.** Fix the physical geometry, contact, drives, and units. Use an independent solver or analytic benchmark to check homogeneous, smooth, and piecewise constant conductivities. Compare channel-wise discretization discrepancies with repeated-measurement noise. Electrode edges and inclusion interfaces can receive separate local refinement.
2. **Freeze observations while varying the inverse basis and regularization.** With the same high-accuracy simulated or measured voltages, vary the forward mesh alone, then the conductivity basis alone, then cross the two changes. Keep objective scaling comparable. Report localization, regional amplitude, and error under both iteration and runtime budgets.
3. **Measure effective resolution in a tank.** Specify the smallest target size, contrast, locations, and false-positive rate before evaluating held-out cases. The voltages and photographs in the public KIT4 dataset can help assess target location and support. Absolute conductivity requires a separate material measurement at the same frequency. [4](#ref-kit4)

**Conclusion.** In this fixed-observation experiment, refinement improved the voltage fit while the basis and regularization limited recovered amplitude. A practical choice of mesh should start with a forward error budget, then match the inverse representation and penalty to target size, noise, and computation. [EIT Online Lab]({{ '/en/group/research/eit-lab/' | relative_url }})

## References
{: #references }

1. <span id="ref-gehr"></span> Gehre M, Jin B, Lu X. *An analysis of finite element approximation in electrical impedance tomography*. Inverse Problems, 2014, 30, 045013. [Article](https://doi.org/10.1088/0266-5611/30/4/045013) · [Open text](https://arxiv.org/abs/1312.1390)
2. <span id="ref-winkler"></span> Winkler R, Rieder A. *Resolution-controlled conductivity discretization in electrical impedance tomography*. SIAM Journal on Imaging Sciences, 2014, 7(4), 2048–2077. [Article](https://doi.org/10.1137/140958955) · [Open text](https://www.math.kit.edu/ianm3/~winkler/media/res_eit.pdf)
3. <span id="ref-adaptive"></span> Jin B, Xu Y, Zou J. *A convergent adaptive finite element method for electrical impedance tomography*. IMA Journal of Numerical Analysis, 2017, 37(3), 1520–1550. [Article](https://doi.org/10.1093/imanum/drw045) · [Accepted manuscript](https://discovery.ucl.ac.uk/id/eprint/10052336/)
4. <span id="ref-kit4"></span> Hauptmann A, Kolehmainen V, Mach NM, Savolainen T, Seppänen A, Siltanen S. *Open 2D electrical impedance tomography data archive*. 2017. [Documentation](https://arxiv.org/abs/1704.01178) · [Data](https://doi.org/10.5281/zenodo.1203914)
