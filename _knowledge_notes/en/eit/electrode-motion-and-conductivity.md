---
title: When an electrode moves, how much conductivity change does EIT infer?
summary: A reproducible disk experiment measures how one degree of electrode motion biases the estimated contrast of a nearby inclusion. Three tank studies show how to test whether correcting the image also recovers the geometry.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-02
permalink: /en/knowledge/eit/electrode-motion-and-conductivity/
alternate_url: /knowledge/eit/electrode-motion-and-conductivity/
series_order: 7
---

An electrode slips one degree around a saline tank. Nothing inside the tank has changed. How much conductivity change would a reconstruction assign to a nearby region? In the disk experiment below, a single adjacent drive produces an apparent **+16.42%** contrast when the inversion assumes a fixed electrode. Using all adjacent drives changes the estimate to **−0.60%**. The amount and even the sign depend on which voltages the instrument records. This note draws on the EIT knowledge base’s review of deformable-tank experiments and provides a calculation readers can repeat.

<nav class="literature-toc" aria-label="In this article">
  <a href="#question">Research question</a><a href="#model">Voltage sensitivities</a><a href="#experiment">Disk experiment</a><a href="#evidence">Tank evidence</a><a href="#validation">Validation design</a><a href="#references">References</a>
</nav>

## 1. How can motion mimic a change inside a tank?
{: #question }

An electrode moving along a fixed wall changes where the instrument injects current or reads voltage. An inclusion changing conductivity also redistributes current. If the two perturbations produce similar patterns across the recorded voltage pairs, a conductivity-only inversion can explain some of the motion by changing the image. Two controls isolate the ambiguity: move an electrode with the interior unchanged, then change an inclusion with the electrode held still. The combined condition tests whether a correction that suppresses the first artifact still preserves the second signal. A change in the electrical contact at a stationary electrode introduces another source of error. [Related note on contact impedance]({{ '/en/knowledge/eit/contact-impedance-drift/' | relative_url }})

## 2. How much of the motion enters the conductivity estimate?
{: #model }

Let <span class="literature-math">c</span> denote the fractional conductivity contrast in a region of known shape and position, and <span class="literature-math">θ</span> the angular displacement of one electrode in degrees. At the homogeneous reference, the columns <span class="literature-math">a = ∂V/∂c</span> and <span class="literature-math">b = ∂V/∂θ</span> describe how each measured voltage changes. With equal channel weights and small perturbations, fitting contrast alone gives

<div class="literature-equation">
<math display="block" aria-label="Voltage change is approximately a times c plus b times theta"><mi>ΔV</mi><mo>≈</mo><mi>a</mi><mi>c</mi><mo>+</mo><mi>b</mi><mi>θ</mi></math>
<math display="block" aria-label="The fixed-position estimate is approximately true contrast plus a dot b over a dot a times theta"><msub><mover><mi>c</mi><mo>^</mo></mover><mtext>fixed</mtext></msub><mo>=</mo><mfrac><mrow><mi>a</mi><mo>·</mo><mi>ΔV</mi></mrow><mrow><mi>a</mi><mo>·</mo><mi>a</mi></mrow></mfrac><mo>≈</mo><mi>c</mi><mo>+</mo><mfrac><mrow><mi>a</mi><mo>·</mo><mi>b</mi></mrow><mrow><mi>a</mi><mo>·</mo><mi>a</mi></mrow></mfrac><mi>θ</mi></math>
</div>

The signed cosine <span class="literature-math">ρ = (a · b)/(‖a‖ ‖b‖)</span> measures alignment. When its magnitude approaches one, motion and contrast produce nearly proportional voltage patterns. The ratio of the two column lengths then determines how much apparent contrast a degree of motion produces. Fitting both columns can separate their contributions when they are sufficiently distinct relative to measurement noise. Adding unknown electrode coordinates or free image pixels introduces additional directions of ambiguity.

## 3. What changes when all adjacent drives are used?
{: #experiment }

The experiment uses a unit-radius disk, unit background conductivity and 16 evenly spaced point electrodes. The candidate inclusion is a disk of radius 0.2214 centered at (0.6241, 0.1327), close to E1. E1 starts at (1, 0) and moves counterclockwise. The forward solution maps the inclusion to a concentric disk and evaluates the point-electrode boundary potential by a Fourier expansion. Target location and radius are supplied to both inversions. There is no added noise, contact impedance or wall deformation.

For the E1–E2 drive, 13 adjacent voltage pairs remain after excluding the drive electrodes. Cycling through all 16 adjacent drives yields 104 distinct drive/readout combinations after reciprocal duplicates are removed. Each inversion fits nonlinear forward voltages with sensitivities computed at the reference. The fixed-position fit estimates contrast only. The joint fit also estimates E1’s angular displacement.

| True change | Channels | Contrast with position fixed | Contrast with position fitted | Fitted E1 rotation |
| --- | ---: | ---: | ---: | ---: |
| E1 moves 1°, zero contrast | 13 | +16.42% | +0.63% | 0.949° |
| Target +5%, E1 stationary | 13 | +4.86% | +4.86% | 0.000° |
| Target +5% and E1 moves 1° | 13 | +21.14% | +5.19% | 0.958° |
| E1 moves 1°, zero contrast | 104 | −0.60% | −0.35% | 1.001° |
| Target +5%, E1 stationary | 104 | +4.86% | +4.86% | 0.000° |
| Target +5% and E1 moves 1° | 104 | +4.36% | +4.60% | 0.990° |

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/motion-fit.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/motion-fit.png' | relative_url }}" width="1582" height="1064" alt="The disk and electrode layout, normalized voltage sensitivities and estimated inclusion contrasts under motion only, target only and combined conditions." loading="lazy" decoding="async"></a>
<figcaption>Figure 1. The dotted bars mark the prescribed contrast. Panels C and D use the same disk and physical changes. Each includes a separate fit with the electrode held at its nominal position and a fit that can move E1.</figcaption>
</figure>

For a single drive, the signed sensitivity cosine is +0.875. Rotating through all drives changes it to −0.013. With both changes present, the 104-channel fixed-position fit produces a plausible +4.36% contrast but leaves 97.2% of the voltage-change norm unexplained. Fitting motion reduces the relative residual to 1.35%. The recovered contrast is still 4.60% because finite changes are being fitted with a first-order model. These contrasts are estimates in one prescribed region. Locating an unknown target would require fitting its position as well. [Numerical results (CSV)]({{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/motion-fit.csv' | relative_url }}) · [Reproduce the calculation and figure (Python)]({{ '/assets/images/knowledge/eit/electrode-motion-and-conductivity/reproduce.py' | relative_url }})

## 4. What have physical tanks demonstrated?
{: #evidence }

**Does compensation reduce boundary artifacts?** Soleimani, Gómez-Laberge and Adler placed two balls in a saline tank and compressed the upper rim. In their Figure 2 both algorithms located the two balls. Including electrode movement reduced the area-weighted RMS artifact measure over the outer two rings of elements from **0.134 to 0.0273**. This measures a change in the reconstructed boundary artifact. Independent tracking of each electrode and a reference conductivity measurement would be needed to judge the inferred movements and material values separately. [1, Fig. 2](#ref-soleimani)

**Can a real target induce apparent movement in the reverse direction?** Boyle, Adler and Lionheart photographed their deformable tank and compared the Fourier parameters of fitted and measured shapes. In Table I, even with the wall undeformed, the all-parameter error was **0.004** for an empty tank and **1.180** with an insulating target. These are norms in shape-parameter space. The difference illustrates a cost of letting geometry vary freely: part of a material signal can be assigned to deformation. [2, Table I](#ref-boyle)

**What extra measurement helps fix geometry?** Dardé and colleagues tested nine configurations across two physical tanks and three cross-sectional shapes. Their reconstruction estimated the contour and electrode angles, used the independently known perimeter to correct scale, then fixed the geometry and re-estimated the material and contact parameters. The comparison with photographs showed better visibility of inclusions than a reconstruction using an incorrect circular boundary, although several inclusions appeared rounder than their photographs. The perimeter was an input; the photographs supported a qualitative comparison of shape and layout. Recovering the absolute conductivity of each inclusion calls for a separate physical reference. [3, Figs. 2–4](#ref-darde)

Taken together, the first experiment measures artifact suppression, the second reveals a false inferred deformation, and the third shows how an external length measurement can constrain scale. Their error measures answer different questions. None provides a universal conversion from electrode displacement to conductivity error.

## 5. How could a prototype distinguish the two effects?
{: #validation }

Mount one sliding electrode on a rigid tank with angular markings. Use a camera registered to the tank to track its center and edges. Measure the background and inclusion conductivities independently at the acquisition temperature and frequency. For a fixed target holder, acquire four conditions in randomized order: neither change, motion alone, contrast alone, and the combination. Repeat after remounting the electrodes to measure variation between setups. Monitor contact as the electrode slides so that a contact change can be analyzed separately.

Compare a fixed-position reconstruction, one supplied with the camera position, and a joint reconstruction blinded to that position. Lock the regularization and channel exclusions on development runs. On held-out runs, report the apparent contrast in the zero-contrast controls, the error in recovering the real target, and angular error against the camera. Predict voltages from a separate set of drive patterns, keeping reciprocal duplicates on the same side of the split. A lower image artifact accompanied by a biased angle or a lost target would identify which part of the correction still needs work.

## References
{: #references }

1. <span id="ref-soleimani"></span> Soleimani M, Gómez-Laberge C, Adler A. Imaging of conductivity changes and electrode movement in EIT. *Physiological Measurement*, 2006, 27, S103–S113. [Journal article](https://doi.org/10.1088/0967-3334/27/5/S09)
2. <span id="ref-boyle"></span> Boyle A, Adler A, Lionheart WRB. Shape deformation in two-dimensional electrical impedance tomography. *IEEE Transactions on Medical Imaging*, 2012, 31, 2185–2193. [Journal article](https://doi.org/10.1109/TMI.2012.2204438) · [University manuscript](https://eprints.maths.manchester.ac.uk/1827/)
3. <span id="ref-darde"></span> Dardé J, Hyvönen N, Seppänen A, Staboulis S. Simultaneous recovery of admittivity and body shape in electrical impedance tomography: an experimental evaluation. *Inverse Problems*, 2013, 29, 085004. [Journal article](https://doi.org/10.1088/0266-5611/29/8/085004) · [Author manuscript](https://users.aalto.fi/~nhyvonen/Papers/shape.pdf)
