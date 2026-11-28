---
title: From continuum boundary data to finite electrodes, how many EIT measurements are enough?
summary: Reciprocity explains the independent coordinates of a 16-electrode adjacent protocol. A complete-electrode example shows how two tanks with different absolute conductivities can give the same voltages.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-29
permalink: /en/knowledge/eit/finite-electrode-identifiability/
alternate_url: /knowledge/eit/finite-electrode-identifiability/
series_order: 2
---

**Abstract.** A 16-electrode adjacent drive and readout protocol that excludes the drive electrodes records 208 voltages per frame. In an ideal real-valued reciprocal model, these give 104 independent response coordinates, leaving 16 coordinates unobserved. Even the full response can coincide for two different phantoms. A three-dimensional complete electrode model has a scale symmetry. Enlarging a circular tank from 20 cm to 24 cm while adjusting material conductivities and contact impedances leaves all 256 synthetic voltage differences equal to floating-point precision. Whether measurements are sufficient depends on the parameter class, independent calibration, and how large the voltage differences between candidates are relative to acquisition error.

<nav class="literature-toc" aria-label="In this article">
  <a href="#question">Observations</a><a href="#count">Independent readings</a><a href="#scale">Scale example</a><a href="#literature">Evidence</a><a href="#study">Validation</a><a href="#references">References</a>
</nav>

## 1. Continuum boundary data and instrument readings
{: #question }

Consider two tasks. The first estimates the conductivity of a cylinder at a known location. The second estimates the cylinder's size, absolute position, conductivity, and the boundary contact. The two tasks place different demands on the same 16 electrodes. Defining the range of candidate conductivities, geometries, and contact parameters is part of deciding what measurements are sufficient.

In the continuum Calderón problem, the data take the form of a boundary operator. The Neumann-to-Dirichlet (NtD) operator, for example, maps any compatible boundary flux to its boundary potential. The complete electrode model (CEM) prescribes the net current on each of a finite number of electrodes and couples the electrode and body-surface potentials through a contact impedance. Write <span class="literature-math">R</span> for the electrode current-to-potential map on the zero-sum current space. An instrument records selected differences <span class="literature-math">q<sup>T</sup>Rp</span>, where <span class="literature-math">p</span> specifies the drive and <span class="literature-math">q</span> the voltage readout. Contact impedance, geometry, and the drive and readout protocols determine the observations. [1](#ref-cem) · [2](#ref-harrach)

## 2. How many independent coordinates do 208 readings give?
{: #count }

Index the electrodes around the ring. Write <span class="literature-math">g<sub>i</sub> = e<sub>i</sub> − e<sub>i+1</sub></span> for the adjacent-pair vector, wrapping the last electrode back to the first. Arrange these vectors as columns of <span class="literature-math">G</span>. The ideal transfer impedance matrix for all adjacent drive and readout pairs satisfies

<div class="literature-equation">
  <math display="block"><mi>B</mi><mo>=</mo><msup><mi>G</mi><mi>T</mi></msup><mi>R</mi><mi>G</mi><mo>,</mo><mspace width="0.6em"/><mi>B</mi><mo>=</mo><msup><mi>B</mi><mi>T</mi></msup><mo>,</mo><mspace width="0.6em"/><mi>B</mi><mn mathvariant="bold">1</mn><mo>=</mo><mn>0</mn></math>
</div>

Reciprocity makes the matrix symmetric, and the sum of the differences around the ring is zero. The 16 adjacent vectors span a 15-dimensional zero-sum space, so the full response has <span class="literature-math">15×16/2 = 120</span> independent coordinates. Equivalently, the 120 upper-triangular off-diagonal entries can be chosen freely, and each row-sum constraint determines the corresponding diagonal.

If readouts using a drive electrode are excluded, each drive loses three adjacent pairs and retains 13. This gives 208 recorded entries across 16 drives. Every retained off-diagonal entry has its reciprocal counterpart in the data, yielding 104 independent coordinates. The 16 missing upper-triangular entries correspond to **pairs that share one electrode**. The diagonals can be recovered from the row-sum constraints once the off-diagonals are known. These counts are the ranks of ideal linear observation operators on a space of symmetric response matrices. The number of tissue parameters that can be resolved requires separate analysis. Actual reciprocal readings can also be used to evaluate repeatability and instrument bias.

<figure class="literature-figure">
  <img src="{{ '/assets/images/knowledge/eit/finite-electrode-identifiability/adjacent-protocol-mask.png' | relative_url }}" width="1440" height="1152" alt="A symmetric 16-by-16 matrix shows 208 retained readings. Another 48 use at least one drive electrode and are omitted. Diamonds mark a reciprocal pair." loading="lazy" decoding="async">
  <figcaption><strong>Figure 1. The adjacent drive and readout mask for a 16-electrode ring.</strong> Pair index 1 means E1–E2, and index 16 means E16–E1. Diamonds mark a reciprocal pair. The mask is calculated from the protocol rules.</figcaption>
</figure>

## 3. What can remain indistinguishable with the full response?
{: #scale }

**Three-dimensional scaling.** Map each point <span class="literature-math">x</span> in the original phantom to <span class="literature-math">x′ = ax</span> in the enlarged one. All lengths scale by <span class="literature-math">a</span>, including electrode width, tank height, inclusion radius, and inclusion position. Set <span class="literature-math">u′(ax) = u(x)</span>, <span class="literature-math">σ′(ax) = σ(x)/a</span>, and <span class="literature-math">z′ = a²z</span>, where <span class="literature-math">z</span> is the area-specific contact impedance in Ω·m². The outward normal flux <span class="literature-math">j<sub>n</sub></span> then scales by <span class="literature-math">1/a²</span>. The area factor cancels the change in flux density, leaving both the net current and the Robin voltage drop unchanged.

<div class="literature-equation">
  <math display="block"><msubsup><mi>j</mi><mi>n</mi><mo>′</mo></msubsup><mo>=</mo><msup><mi>a</mi><mrow><mo>−</mo><mn>2</mn></mrow></msup><msub><mi>j</mi><mi>n</mi></msub><mo>,</mo><mspace width="0.5em"/><mi>d</mi><msup><mi>S</mi><mo>′</mo></msup><mo>=</mo><msup><mi>a</mi><mn>2</mn></msup><mi>d</mi><mi>S</mi></math>
  <math display="block"><msub><mo>∫</mo><msup><mi>E</mi><mo>′</mo></msup></msub><msubsup><mi>j</mi><mi>n</mi><mo>′</mo></msubsup><mi>d</mi><msup><mi>S</mi><mo>′</mo></msup><mo>=</mo><msub><mo>∫</mo><mi>E</mi></msub><msub><mi>j</mi><mi>n</mi></msub><mi>d</mi><mi>S</mi><mo>,</mo><mspace width="0.5em"/><msup><mi>z</mi><mo>′</mo></msup><msubsup><mi>j</mi><mi>n</mi><mo>′</mo></msubsup><mo>=</mo><mi>z</mi><msub><mi>j</mi><mi>n</mi></msub></math>
</div>

The interior conservation law and insulation away from the electrodes also hold on the rescaled domain. Thus, applying the same total electrode currents gives the same electrode voltages. The ambiguity requires that geometry, contact impedance, and material conductivities can vary together. Independently fixing the geometry and electrode dimensions removes this direction from the candidate class. [1](#ref-cem)

**Numerical check.** We used the extruded circular tank from the online lab, with insulating end caps and electrodes spanning the height. Both configurations used the same topology of 384 P1 triangles and 16 finite-width electrodes, with a drive current of 1 mA. Tank A had diameter 20 cm and height 5 cm. The background and conductive cylinder had conductivities of 0.25 and 0.55 S/m, respectively, and the contact impedance was 0.005 Ω·m². For tank B, we multiplied all lengths by 1.2, divided both conductivities by 1.2, and set the contact impedance to 0.0072 Ω·m². The simulation retained voltage differences using the drive electrodes to give 256 readings per tank.

Across all readings, the relative Euclidean difference between A and B was **1.48 × 10<sup>−15</sup>**, and the maximum absolute difference was **1.85 × 10<sup>−13</sup> mV**. For a control, we held contact impedance in B at the value used in A while retaining the other settings for B. The relative difference rose to **5.01%**, and the maximum absolute difference reached **4.45 mV**. The relative difference is normalized by the Euclidean norm of the complete voltage vector for A. The near-zero difference verifies the scaling relation in this synthetic CEM experiment. Instrument noise and resolution require measurements. The fixed-contact control includes voltages measured on the drive electrodes, so its error cannot set a detection threshold for the masked protocol.

<figure class="literature-figure">
  <img src="{{ '/assets/images/knowledge/eit/finite-electrode-identifiability/scale-equivalent-response.png' | relative_url }}" width="1440" height="1184" alt="Two tanks drawn to the same physical scale have different diameters. Their voltage traces for E1–E2 overlap after scaling conductivity and contact, while the fixed-contact control deviates." loading="lazy" decoding="async">
  <figcaption><strong>Figure 2. Tanks with different dimensions and conductivities can give identical voltages.</strong> The upper panels draw the tank and inclusion cross-sections to the same scale. The lower panel shows all 16 adjacent voltage differences for the E1–E2 drive. The reported error uses all 16 drives.</figcaption>
</figure>

Run <code>node reproduce.mjs path/to/solver.js</code> with Node.js 22 to reproduce the calculation. [Pinned lab solver](https://github.com/dongwang881107/dongwang881107.github.io/blob/ecc4ae8cd0bc8e692f006b459e59e760c027bb3a/assets/eit-lab/solver.js) · [Reproduction script]({{ '/assets/images/knowledge/eit/finite-electrode-identifiability/reproduce.mjs' | relative_url }}) · [Numeric results JSON]({{ '/assets/images/knowledge/eit/finite-electrode-identifiability/scale-results.json' | relative_url }})

## 4. What does “enough” mean in the literature?
{: #literature }

**Stability on a fixed model class.** Harrach's Theorem 3.1 proves nonlinear uniqueness and Lipschitz stability in the CEM on a fixed finite-dimensional class of piecewise analytic conductivities. The assumptions include known smooth conductivity near the boundary, a fixed domain, and the same positive contact impedance at each electrode. The result uses sufficiently many electrodes in a configuration family satisfying coverage and electrode-area conditions and uses the full electrode response. For a protocol recording only selected differences, the response directions preserved by the mask require a separate check. [2, §3.1](#ref-harrach)

**Discrete observations approximate continuum operators.** Under their coverage and shape assumptions, Felisi and Rondi show that a corrected CEM response, composed with a current projection and a voltage extension, approximates the absolute NtD operator at a rate proportional to the square root of the maximum electrode diameter. With the finite element mesh, noise, and regularization scaled together, the discrete solutions have limits in the solution set for the corresponding continuum data. Garde and Hyvönen's two-dimensional result concerns an NtD **difference relative to a reference with the same setup**. For conductivity satisfying the specified boundary-neighborhood condition and electrode locations derived from a conformal map, they bound the errors from sampling and finite electrode width separately. Both papers relate electrode responses to continuum data under different reference, norm, and layout conditions. [3, Theorems 3.4 and 5.1](#ref-felisi) · [4, Corollary 6.2](#ref-garde)

**Real measurements can support different outputs to different degrees.** Escobar and colleagues used an eight-electrode system to image agar phantoms with cavities and measured material conductivity independently. The electrode-plane reconstructions in Fig. 12 distinguished the large cavity from the medium one. The image did not distinguish the medium and small cavities by size, while an image-derived global index still separated their volumes. Spatial identification and scalar monitoring can therefore perform differently on the same data. The experiment did not test the coordinated scaling above or establish a minimum electrode count for other tasks. [5, Figs. 12–16](#ref-escobar)

## 5. How should a tank protocol be selected?
{: #study }

First specify ranges for tank dimensions, target locations, and material contrasts. Compare a protocol that excludes drive-electrode readouts, a protocol that adds some of those channels, and a protocol supplemented by an independent dimension or conductivity measurement. Repeat the raw voltage measurements and construct a noise-weighted sensitivity matrix from the actual readouts, with parameters placed on comparable scales. The smallest singular value identifies the locally hardest parameter combination to recover. Forward predictions for candidate pairs at finite separations then test whether the local result extends across the intended range.

For tank validation, hold one voltage block out of parameter selection and assess the result using target dimensions or conductivity measurements at the same frequency that were kept out of fitting. Compare candidate separation on the held-out readings with noise measured in repeat acquisitions. Report correct decisions, mistakes, and indeterminate cases. The scale family gives a direct prediction. If geometry and contact are both unknown, adding drive patterns on the same interface cannot resolve that exact scale direction. An independent length measurement rules out the wrongly scaled members of the family; other ambiguities must still be tested.

**Conclusion.** A claim that some number of measurements is sufficient should specify the class of parameters to recover, the observation structure after accounting for reciprocity, and independent evidence about geometry, contact, and noise. A raw channel count alone leaves out the conditions that determine whether two candidates can be distinguished. [Related article on wrong priors and held-out voltages]({{ '/en/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

## References
{: #references }

1. <span id="ref-cem"></span> Somersalo E, Cheney M, Isaacson D. *Existence and uniqueness for electrode models for electric current computed tomography*. SIAM Journal on Applied Mathematics 52, 1023–1040 (1992). [Article](https://doi.org/10.1137/0152060)
2. <span id="ref-harrach"></span> Harrach B. *Uniqueness and Lipschitz stability in electrical impedance tomography with finitely many electrodes*. Inverse Problems 35, 024005 (2019). [Article](https://doi.org/10.1088/1361-6420/aaf6fc) · [Open full text](https://www.math.uni-frankfurt.de/~harrach/publications/stability.pdf)
3. <span id="ref-felisi"></span> Felisi A, Rondi L. *Full discretization and regularization for the Calderón problem*. Journal of Differential Equations 410, 513–577 (2024). [Article](https://doi.org/10.1016/j.jde.2024.07.040) · [Author manuscript](https://arxiv.org/html/2112.11489)
4. <span id="ref-garde"></span> Garde H, Hyvönen N. *Mimicking relative continuum measurements by electrode data in two-dimensional electrical impedance tomography*. Numerische Mathematik 147, 579–609 (2021). [Open full text](https://doi.org/10.1007/s00211-020-01170-8)
5. <span id="ref-escobar"></span> Escobar FA, Rengifo CF, Mosquera VH. *Eight-channel high-speed electrical impedance tomography device implemented on a programmable system on a chip*. HardwareX 23, e00667 (2025). [Article](https://doi.org/10.1016/j.ohx.2025.e00667) · [Open full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC12284055/)
