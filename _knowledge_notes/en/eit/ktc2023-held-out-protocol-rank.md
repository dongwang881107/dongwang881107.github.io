---
title: "How many new constraints do 992 held-out EIT voltages provide?"
summary: "A level-5 Kuopio tank protocol adds 74 independent response directions after 1,364 readings. A check on the measured homogeneous tank shows what the remaining readings can still reveal."
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-12
permalink: /en/knowledge/eit/ktc2023-held-out-protocol-rank/
alternate_url: /knowledge/eit/ktc2023-held-out-protocol-rank/
series_order: 11
---

In the Kuopio Tomography Challenge, an algorithm fitted the voltage data from a bent insulating object more closely when allowed to divide it into two objects. Could a second set of current injections distinguish those explanations? The public archive contains 992 level-5 voltage readings that can be reserved for that purpose. **After the original 1,012 readings and a further 352 receiver readings, those 992 physical measurements test 74 additional linear directions of an ideal reciprocal electrode response.** The order matters. If the second stage is skipped, the same 992 readings add 162 directions. A check against the measured homogeneous tank also finds information in the apparent redundancy. Three current patterns obey an exact algebraic identity, yet their recorded responses differ by 5.62% after current normalization. [Challenge dataset, version 3](https://zenodo.org/records/10986692) · [Published phantom reconstructions](https://doi.org/10.3934/ammc.2024006)

<nav class="literature-toc" aria-label="In this note">
<a href="#question">The phantom</a><a href="#rank">Counting constraints</a><a href="#results">Protocol results</a><a href="#bench">Tank measurements</a><a href="#test">Testing the candidates</a><a href="#references">References</a>
</nav>

## 1. One physical object, two fitted shapes
{: #question }

The challenge organizers imaged physical inclusions in a tank with 32 boundary electrodes. At level 5, the competition mask removes the first eight electrodes from the usable protocol. In phantom 5B, the optical reference shows one curved insulating inclusion. Alexakis, Stinchcombe and Tyni fitted a boundary-integral electrode model to the available, empty-tank-corrected voltages. Their one-object solution finished at an objective of **8,517** after 45 iterations. With two objects, the objective fell to **7,089** after 230 iterations. Each fitted contour covered part of the physical inclusion. The effect ran in the other direction on phantom 5A. There, the reference shows four objects, and fitting four gave **5,924** against **25,057** for two. The objective, contour initialization, search dimension and stopping point all matter when interpreting these comparisons. The optical reference and the fitted voltages answer different parts of the question. [Alexakis et al., Figs. 4–5](https://www.aimsciences.org/data/article/export-pdf?id=665d8b92ce1f3501b2a85daf#page=12) · [Räsänen et al., challenge design](https://doi.org/10.3934/ammc.2024009)

Version 3 of the archive contains the complete protocol as well as the measurements originally available to contestants. It therefore permits a retrospective test with fresh target channels, provided both candidate shapes and their calibration are fixed before opening the reserved target values. The relevant unit of comparison is one physical phantom observed under several current patterns. [Dataset and release description](https://zenodo.org/records/10986692)

## 2. What counts as a new constraint?
{: #rank }

Hold the conductivity, electrode positions, contacts and frequency fixed. Let <span class="literature-math">Z</span> be the electrode map from a zero-sum current to electrode potentials up to a constant. With a unit current pattern <span class="literature-math">i</span> and signed receiver pair <span class="literature-math">p</span>, the measured transfer impedance is a linear functional of that map. In a reciprocal medium the same functional can be obtained with the drive and receiving patterns exchanged.

<div class="literature-equation">
<math display="block" aria-label="Transfer impedance y of p and i equals p transpose Z i, which equals i transpose Z p."><mrow><mi>y</mi><mo>(</mo><mi>p</mi><mo>,</mo><mi>i</mi><mo>)</mo><mo>=</mo><msup><mi>p</mi><mi>T</mi></msup><mi>Z</mi><mi>i</mi><mo>=</mo><msup><mi>i</mi><mi>T</mi></msup><mi>Z</mi><mi>p</mi></mrow></math>
</div>

Write <span class="literature-math">u</span> for the dimension spanned by the applied current patterns and <span class="literature-math">v</span> for the corresponding receiver dimension. Each block considered here pairs every selected drive with every selected receiver, and the receiver space contains the drive space. Choose the first <span class="literature-math">u</span> receiver basis vectors to span those same drives. The response then contains a symmetric <span class="literature-math">u × u</span> block and an unrestricted <span class="literature-math">u × (v − u)</span> block. Counting their distinct matrix entries gives

<div class="literature-equation">
<math display="block" aria-label="Rank r equals u times v minus u times u minus one divided by two."><mrow><mi>r</mi><mo>=</mo><mi>u</mi><mi>v</mi><mo>−</mo><mfrac><mrow><mi>u</mi><mo>(</mo><mi>u</mi><mo>−</mo><mn>1</mn><mo>)</mo></mrow><mn>2</mn></mfrac></mrow></math>
</div>

The count applies to voltage functionals on a general reciprocal response matrix. Recovering conductivity from them introduces a separate, nonlinear map with its own sensitivity and conditioning. Harrach's difference-EIT work illustrates the distinction. Spatial support information can help predict missing electrode data and improve their use in numerical reconstruction. Predictions made from an assumed support would already favor some candidate shapes in a holdout comparison. [Harrach, 2015](https://doi.org/10.1088/0266-5611/31/11/115008)

## 3. The 992 readings add 74 or 162 directions, depending on what was used first
{: #results }

The rank calculation uses the electrode signs in the level-5 reference file. The retained drives connect the 12 odd electrodes from 9 through 31. They span 11 directions because all drive currents sum to zero. The visible adjacent receivers connect electrodes 9 through 32, spanning 23 directions. Opening the remaining eight receivers extends that span to 31. Adding the reserved drives connects all 16 odd electrodes and brings the drive dimension to 15. [Level-5 protocol in the public archive](https://zenodo.org/records/10986692)

| Measurements used | Raw readings | Drive × receiver dimensions | Response rank | Gain over preceding stage |
|---|---:|---:|---:|---:|
| Original 44 drives, 23 receivers | 1,012 | 11 × 23 | 198 | 198 |
| Same 44 drives, all 31 receivers | 1,364 | 11 × 31 | 286 | 88 |
| All 76 drives, all 31 receivers | 2,356 | 15 × 31 | 360 | 74 |
| Alternative calculation using only the 32 reserved drives | 992 | 15 × 31 | 360 | 162 when added directly to the original 1,012 |

The reserved drives alone span the same 15-dimensional current space as the full schedule. This explains why their rank can already reach 360. To check the count, write each signed transfer impedance in the independent entries of a symmetric matrix. Row elimination modulo the prime 1,009 returns ranks **198, 286, 360 and 360**. Each result reaches the analytical upper bound, establishing the rank over the rationals without a numerical singular-value cutoff. The 74 added directions quantify ideal-model coverage. Statistical precision depends separately on acquisition errors and their covariance.

## 4. What does the empty tank actually do?
{: #bench }

Native MATLAB drive columns 5, 20 and 21 send current from electrode 9 to 11, from 9 to 1, and from 11 to 1, respectively. At unit current, subtracting the third pattern from the second cancels electrode 1 and reproduces the first. The three current amplitudes in the archive are 1.5142, 1.5142 and 1.4906 mA. Divide each 31-entry voltage vector by its own current in amperes to obtain a transfer-impedance vector <span class="literature-math">z</span>. Current superposition alone predicts <span class="literature-math">z₅ = z₂₀ − z₂₁</span>. It uses the same receiver pair across the three injections.

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/protocol-rank.svg' | relative_url }}"><img width="800" height="680" src="{{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/protocol-rank.svg' | relative_url }}" loading="lazy" decoding="async" alt="Protocol counts and ranks at three stages, alongside the transfer-impedance residual for a three-drive superposition check on 31 empty-tank receivers."></a>
<figcaption><strong>Figure 1.</strong> The protocol count in panel A follows from the signed drive and receiver patterns. Panel B uses the measured homogeneous-tank voltages for a single triplet of drives. Its 31 differences have a root-mean-square magnitude of 16.70 Ω. <a href="https://zenodo.org/records/10986692">KTC2023 v3 data</a>.</figcaption>
</figure>

To reproduce the bench result, extract the level-5 <code>ref.mat</code> from <code>EvaluationData.zip</code>. Read <code>Injref</code>, <code>Mpat</code> and <code>Uelref</code>. Reshape the voltage vector to 31 rows by 76 columns in MATLAB column order. For the three normalized columns, form <span class="literature-math">e = z₅ − z₂₀ + z₂₁</span>. The archive gives **‖e‖₂ / ‖z₅‖₂ = 5.62%** and **‖e‖₂ / √31 = 16.70 Ω**. These describe one drive identity on a homogeneous reference. Channel gain, contact changes and acquisition order are possible contributors. Separating their effects would require calibration records or repeated acquisitions. The mismatch illustrates why the full collection of real readings is worth preserving even when some of its model functionals coincide. [Reproduction script]({{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/protocol-check.py' | relative_url }}) · [31 receiver-pair residuals (CSV)]({{ '/assets/images/knowledge/eit/ktc2023-held-out-protocol-rank/empty-tank-residuals.csv' | relative_url }})

## 5. Can the held-out drives settle the 5B case?
{: #test }

A direct test needs the actual returned contour parameters, conductivity values, calibrated electrode parameters and empty-tank correction for each candidate. The published figures and terminal objective values do not determine a unique prediction for a new injection. The following comparison therefore remains open.

1. Fix the one- and two-object solutions fitted on the 1,012 original target voltages. Record any choice made using the 352 extra receiver readings. Use identical current units, polarity and bookkeeping for both candidates.
2. Predict the target response on each of the 32 reserved drives, apply the stated empty-tank voltage correction, and compare each prediction with its paired, physically measured voltage. Report RMS voltage error in volts over all 992 readings and by drive. Preserve receiver-resolved residuals to locate channel-specific disagreements. A repeat scan, where available, can quantify instrumental variability.
3. Compare the voltage ranking with the registered optical mask for 5B. A reversal favoring the one-object geometry would be evidence about this phantom. If the extra drives still favor two contours, report that outcome alongside the optical outline and test whether their prediction difference is resolvable. Use 5A as a separate counterexample. Photographs validate shape and material labels but do not provide local conductivity in S/m.

This gives a concrete criterion for a useful new injection. It should separate the competing forward predictions by more than the measured variability. Choosing such drives prospectively would extend this protocol study from a count of accessible linear directions to an experiment that tests a particular scientific hypothesis.

## References
{: #references }

1. Räsänen M. et al. *Kuopio tomography challenge 2023 – electrical impedance tomography competition and open dataset*. Applied Mathematics for Modern Challenges 2 (2024), 93–118. [Challenge paper](https://doi.org/10.3934/ammc.2024009)
2. *Kuopio Tomography Challenge 2023 open electrical impedance tomographic dataset*, version 3. The level-5 reference acquisition supplies the protocol and the measured homogeneous-tank voltages used in Figure 1. [Zenodo record](https://zenodo.org/records/10986692)
3. Alexakis S., Stinchcombe A., Tyni T. *A boundary integral equations approach to electrical impedance tomography: Experiments on the KTC2023 data*. Applied Mathematics for Modern Challenges 2 (2024), 228–242. [Journal article](https://doi.org/10.3934/ammc.2024006)
4. Harrach B. *Interpolation of missing electrode data in electrical impedance tomography*. Inverse Problems 31 (2015), 115008. [Journal article](https://doi.org/10.1088/0266-5611/31/11/115008)

Previously in this series · [Can 32 measured EIT voltages provide 192 independent observations?]({{ '/en/knowledge/eit/voltage-completion-and-independent-data/' | relative_url }})
