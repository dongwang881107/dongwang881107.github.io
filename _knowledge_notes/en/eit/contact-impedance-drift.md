---
title: Can contact drift at one electrode create a false target in difference EIT?
summary: A complete electrode model, controlled simulations on four meshes, and published tank measurements show how contact drift can appear as an internal change and how to test whether artifact suppression preserves real targets.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-28
permalink: /en/knowledge/eit/contact-impedance-drift/
alternate_url: /knowledge/eit/contact-impedance-drift/
---

*This note draws on the EIT project knowledge base’s evidence review of frame-to-frame drift, configuration estimation, and voltage correction. It reproduces the contact-drift experiment from the online lab.*

**Abstract.** In electrical impedance tomography (EIT), a change in contact at a single electrode can alter boundary voltages even when the interior of the phantom stays fixed. In a numerical model of a circular saline tank, we keep a conductive inclusion fixed and increase the area-specific contact impedance at E4 from 0.005 to 0.020 Ω·m². A one-step Tikhonov inversion of the voltage difference estimates conductivity alone and produces an artifact near E4. The artifact appears on all four meshes. Its area-weighted RMS falls from 0.00407 to 0.00171 S/m with refinement. Published tank measurements also show artifacts near disturbed electrodes. Projecting out contact sensitivity can suppress this interference and remove part of the true conductivity signal. An evaluation of contact correction should therefore measure both false-target suppression and true-target retention.

<nav class="literature-toc" aria-label="In this article">
  <a href="#question">Research question</a><a href="#model">Mathematical model</a><a href="#simulation">Controlled simulation</a><a href="#evidence">Cross-study evidence</a><a href="#next">Proposed tank experiment</a><a href="#references">References</a>
</nav>

## 1. Research question and challenges
{: #question }

Suppose a saline tank contains an inclusion whose location and conductivity stay fixed. We record a stable voltage frame and then change the interface at E4. If the difference inversion can vary only the conductivity inside the tank, what spatial pattern will it use to explain the new voltages? This also explains a result in the [EIT Online Lab]({{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift#experiment-settings). Frame A is the common reference. Subtracting it from itself gives an exactly zero voltage difference, so the reconstruction returns zero change everywhere. The circular inclusion in the phantom map belongs to the **absolute conductivity** shared by the two frames. The map for B shows the **estimated change** between them.

Contact impedance, target conductivity, boundary shape, and electrode position can all affect the same boundary voltages. Removing voltage measurements on the drive electrodes still leaves changes in the current density along the driven boundary. An anomalous image or a small voltage residual alone cannot establish which factor caused the change. Series resistance, partial loss of contact area, and a disconnected electrode also act through different mechanisms on real hardware. [1](#ref-cem) · [2](#ref-boyle) · [4](#ref-projection)

## 2. Why does the inversion interpret contact error as a conductivity change?
{: #model }

In the complete electrode model (CEM), the contact impedance <span class="literature-math">z<sub>ℓ</sub></span> at electrode <span class="literature-math">ℓ</span> relates the boundary potential <span class="literature-math">u</span>, the electrode potential <span class="literature-math">U<sub>ℓ</sub></span>, and the outward normal flux <span class="literature-math">j<sub>n</sub> = σ∂<sub>n</sub>u</span>. An integral constraint fixes the net current at each electrode. The rest of the boundary is insulated, and the electrode currents sum to zero. [1](#ref-cem)

<div class="literature-equation">
  <math display="block"><mo>∇</mo><mo>·</mo><mo stretchy="false">(</mo><mi>σ</mi><mo>∇</mo><mi>u</mi><mo stretchy="false">)</mo><mo>=</mo><mn>0</mn><mo>,</mo><mspace width="0.65em"/><mi>u</mi><mo>+</mo><msub><mi>z</mi><mi>ℓ</mi></msub><msub><mi>j</mi><mi>n</mi></msub><mo>=</mo><msub><mi>U</mi><mi>ℓ</mi></msub></math>
  <math display="block"><msub><mo>∫</mo><msub><mi>E</mi><mi>ℓ</mi></msub></msub><msub><mi>j</mi><mi>n</mi></msub><mi>d</mi><mi>S</mi><mo>=</mo><msub><mi>I</mi><mi>ℓ</mi></msub></math>
</div>

Even with the net current fixed, the flux can redistribute over each electrode. Let <span class="literature-math">R<sub>pq</sub></span> denote the transfer impedance for two unit-current patterns <span class="literature-math">p</span> and <span class="literature-math">q</span>. Differentiating the contact coefficient <span class="literature-math">1/z<sub>ℓ</sub></span> in the weak form of the CEM and applying reciprocity gives

<div class="literature-equation">
  <math display="block"><mfrac><mrow><mo>∂</mo><msub><mi>R</mi><mrow><mi>p</mi><mi>q</mi></mrow></msub></mrow><mrow><mo>∂</mo><msub><mi>z</mi><mi>ℓ</mi></msub></mrow></mfrac><mo>=</mo><msub><mo>∫</mo><msub><mi>E</mi><mi>ℓ</mi></msub></msub><msubsup><mi>j</mi><mi>n</mi><mi>p</mi></msubsup><msubsup><mi>j</mi><mi>n</mi><mi>q</mi></msubsup><mi>d</mi><mi>S</mi></math>
</div>

The net current on E4 may be zero in both patterns while the integral of the product of the local fluxes remains nonzero. Even drive and readout pairs that exclude E4 can therefore respond to a change in its contact. [1](#ref-cem) · [4, §2](#ref-projection)

With geometry fixed, linearize the voltage difference around the reference state. Let <span class="literature-math">a</span> denote the coefficients of the conductivity change in a spatial basis. The matrices <span class="literature-math">J<sub>σ</sub></span> and <span class="literature-math">J<sub>z</sub></span> describe sensitivity to those coefficients and to contact impedance, respectively. The term <span class="literature-math">e</span> collects noise and the linearization remainder. The one-step reconstruction estimates the conductivity coefficients as follows.

<div class="literature-equation">
  <math display="block"><mi>Δ</mi><mi>v</mi><mo>≈</mo><msub><mi>J</mi><mi>σ</mi></msub><mi>a</mi><mo>+</mo><msub><mi>J</mi><mi>z</mi></msub><mi>Δ</mi><mi>z</mi><mo>+</mo><mi>e</mi></math>
  <math display="block"><mover accent="true"><mi>a</mi><mo>^</mo></mover><mo>=</mo><msup><mrow><mo>(</mo><msubsup><mi>J</mi><mi>σ</mi><mi>T</mi></msubsup><msub><mi>J</mi><mi>σ</mi></msub><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup><mi>I</mi><mo>)</mo></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msup><msubsup><mi>J</mi><mi>σ</mi><mi>T</mi></msubsup><mi>Δ</mi><mi>v</mi></math>
</div>

If the interior stays fixed, the leading term in the voltage difference is <span class="literature-math">J<sub>z</sub>Δz</span>. When it has a component in the column space of the conductivity Jacobian, so that <span class="literature-math">J<sub>σ</sub><sup>T</sup>J<sub>z</sub>Δz ≠ 0</span>, the reconstruction returns a nonzero conductivity change. Stronger regularization can damp some components. The spatial basis and drive protocol can change the artifact's shape. The ability to distinguish contact drift from real change also depends on how much true signal remains above the noise after projection. The linearization explains how the contact error enters the inverse problem. The simulation below computes voltages for a finite contact change with two nonlinear forward solves.

## 3. Controlled simulation and mesh sensitivity
{: #simulation }

<aside class="lab-replay">
  <a href="{{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift#experiment-settings">Run the E4 experiment <span aria-hidden="true">→</span></a>
  <p>Keep the phantom fixed. Compare A with B, then set the contact impedance at E4 back to 0.005 Ω·m² and check whether the artifact disappears.</p>
</aside>

**Fixed conditions.** We model a circular tank with a radius of 10 cm, an effective thickness of 5 cm, and 16 evenly spaced electrodes. The background conductivity is 0.25 S/m. The circular inclusion has a conductivity of 0.55 S/m, a radius of 2.2 cm, and a center at (3.5, 2.25) cm. Adjacent electrodes drive 1 mA. Each of the 16 drives contributes 13 adjacent voltage readings that avoid the drive electrodes, giving 208 voltage difference records, including reciprocal measurements. The model uses area-specific contact impedance in Ω·m².

**Intervention and reconstruction.** Every electrode in the reference and in frame A has a contact impedance of 0.005 Ω·m². In B, only E4 changes to 0.020 Ω·m². The geometry and internal conductivity stay fixed. The forward solves use P1 triangular finite elements. The inversion computes sensitivities at the homogeneous background, represents the update with 37 normalized Gaussian basis functions, and sets <span class="literature-math">λ = 0.04‖J<sub>σ</sub>‖<sub>2</sub></span>. The implementation estimates the spectral norm by power iteration. As we refine the mesh, we retain the physical settings, basis construction, and parameter selection rule. No instrument noise was added.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-maps.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-maps.png' | relative_url }}" width="1440" height="1144" alt="Four tank maps show zero true change, zero reconstructed change under stable contact, and negative artifacts near E4 on coarse and fine meshes. A dashed circle marks the fixed inclusion. The panels share a scale centered at zero." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 1. With the inclusion fixed, only the cases with drift at E4 return a nonzero reconstructed change.</strong> A dashed circle marks the fixed inclusion. The last two maps use 384 and 3,456 triangles. All maps share a scale of ±0.03 S/m centered at zero. Results are from this simulation.</figcaption>
</figure>

Voltage RMS, in mV, is the root mean square across the 208 records. Artifact RMS, in S/m, is the area-weighted root mean square of the estimated conductivity change over the domain. The true change is zero throughout the tank. Both RMS values are exactly zero for frame A on every mesh because A is the reference itself. This control checks the computational chain. In measurements, independent repeat frames would establish the noise floor under stable conditions.

Select a triangle count to run that row of the experiment.
{: #mesh-results }

| Nodes | Triangles | mV RMS | S/m RMS |
| ---: | ---: | ---: | ---: |
| 225 | [384]({{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=384#experiment-settings) | 0.05260 | 0.00407 |
| 833 | [1,536]({{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=1536#experiment-settings) | 0.02909 | 0.00223 |
| 1,825 | [3,456]({{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=3456#experiment-settings) | 0.02435 | 0.00186 |
| 3,201 | [6,144]({{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift&mesh=6144#experiment-settings) | 0.02245 | 0.00171 |
{: .literature-results }

The largest absolute artifact is negative and near E4 on all four meshes. The forward voltage RMS also changes with refinement. The mesh affects the boundary discretization, sampling of the inclusion within elements, and sensitivities used for inversion. These results quantify mesh sensitivity in this case. Drift on real hardware and the numerical convergence rate require separate checks.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-sensitivity.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/contact-impedance-drift/drift-sensitivity.png' | relative_url }}" width="1440" height="688" alt="Two plots show voltage RMS for all channels, channels that use E4, and channels that omit E4, together with whole-tank artifact RMS. All values decline as the mesh is refined." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 2. Artifact amplitude depends on the mesh.</strong> The left panel shows all recorded voltages, the 52 readings that use E4 to drive or read out, and the 156 that omit E4. The right panel shows artifact RMS over the tank.</figcaption>
</figure>

**Readings that omit E4 still change.** On the 6,144-triangle mesh, the RMS voltage difference is 0.04026 mV for records involving E4 and 0.01146 mV for records omitting it. This comparison groups records in voltage space. Assessing reconstructions after removing channels would require a separate test. On the 3,456-triangle mesh, decreasing E4's contact impedance from 0.005 to 0.00125 Ω·m² switches the largest absolute artifact near E4 from −0.01325 S/m under the upward intervention to +0.00924 S/m. Holding E4 at 0.005 Ω·m² yields zero for both RMS measures in B. The upward and downward interventions differ in magnitude, so the sign of the artifact should be interpreted alongside the direction of the intervention.

Reproduce the results with Node.js 22 or later using `node reproduce.mjs path/to/solver.js`. [Pinned solver source](https://github.com/dongwang881107/dongwang881107.github.io/blob/ecc4ae8cd0bc8e692f006b459e59e760c027bb3a/assets/eit-lab/solver.js) · [Reproduction script]({{ '/assets/images/knowledge/eit/contact-impedance-drift/reproduce.mjs' | relative_url }}) · [Numeric results JSON]({{ '/assets/images/knowledge/eit/contact-impedance-drift/contact-drift-results.json' | relative_url }})

## 4. Cross-study evidence
{: #evidence }

**The artifact's shape depends on the electrode perturbation.** Section 2 of Boyle and Adler's 2010 paper notes that a large change at a single electrode can produce a nearby artifact. Their follow-up in 2011 shows in Fig. 3 that lowering contact impedance around the entire ring can produce a ring artifact in CEM simulations. Unequal contact changes across electrodes can produce artifacts spread through the image. Both studies come from the same research group. Our simulation increases contact impedance only at E4. The sign, shape, and amplitude of the artifact depend on the specific intervention and reconstruction setting. [2](#ref-boyle) · [3](#ref-boyle2011)

**Tank measurements can show whether an artifact obscures a true target.** Using the KIT5 prototype, Jääskeläinen and colleagues recorded a 32-electrode tank under four conditions. They measured the empty tank, inserted a conductive cylinder, perturbed contact alone, and combined both interventions. They disturbed contact by adding adjustable resistance to the electrode lead or by partially covering an electrode. In Fig. 6.2 of the published paper, the low-conductivity region near the electrode almost obscures the real inclusion when series resistance is added. After projection of the contact-magnitude directions, the inclusion becomes visible again and some artifacts persist. Including electrode-position sensitivities further reduces residual artifacts in that set of images. The reconstruction uses a simulated reference and assumes a known saline background. Added series resistance and partial coverage also differ from the single CEM parameter change used here. [4, §§3.2 and 4.2 and Fig. 6.2](#ref-projection)

**Suppressing contact interference can remove information about the target.** Let the columns of <span class="literature-math">Q<sub>z</sub></span> form an orthonormal basis for the column space of the contact Jacobian. With equal measurement weights, the operator below acts on both the voltage difference and the conductivity Jacobian. It eliminates the first-order contact term because <span class="literature-math">P<sub>z</sub>J<sub>z</sub> = 0</span>. It also removes any true conductivity signal in the same subspace. When channel precision varies, one can first whiten the effective measurement space using the noise covariance and then construct the projector. [4, §4 and Table 4.2](#ref-projection)

<div class="literature-equation">
  <math display="block"><msub><mi>P</mi><mi>z</mi></msub><mo>=</mo><mi>I</mi><mo>−</mo><msub><mi>Q</mi><mi>z</mi></msub><msubsup><mi>Q</mi><mi>z</mi><mi>T</mi></msubsup><mo>,</mo><mspace width="0.65em"/><msub><mi>P</mi><mi>z</mi></msub><mi>Δ</mi><mi>v</mi><mo>≈</mo><msub><mi>P</mi><mi>z</mi></msub><msub><mi>J</mi><mi>σ</mi></msub><mi>a</mi><mo>+</mo><msub><mi>P</mi><mi>z</mi></msub><mi>e</mi></math>
</div>

Table 4.2 of the same study summarizes 1,000 randomized simulations on a three-layer head model. With contact-only projection, the sample mean of the Euclidean norm of the contact signal fell from 368.57 to 1.23. The corresponding conductivity signal fell from 656.58 to 323.71. The ratios of the means give approximately **0.33%** and **49.3%** of the original signal, respectively. Both ratios describe voltage signal magnitude. Target location, image error, and clinical detection rate each require their own measurements. [4, Table 4.2](#ref-projection)

**A complete disconnection calls for different evidence.** Boverman and colleagues disconnected E15 in a 60-electrode parallel-plate saline tank. In Fig. 6, the initial reconstruction shows an artifact near the disconnected electrode. After introducing CEM contact estimation and changing the boundary-data mapping, most of the artifact disappears and a conductive target is visible in the fourth slice. The homogeneous tank control with the same disconnection also shows no visible central artifact. The comparison changes the electrode model, contact estimation, and data mapping together, so it establishes the performance of their combined procedure in this tank. Both this and the KIT5 study show that contact handling can affect whether a target remains visible. The former tests complete disconnection, while the latter studies finite contact disturbances under different drive and reconstruction settings. [5, Figs. 6–7](#ref-boverman) · [4, Fig. 6.2](#ref-projection)

## 5. How can a tank experiment test the mechanism?
{: #next }

Record independent repeats in the same tank under four conditions. Keep contact and target stable, change contact alone, change the target alone, and change both. Specify the drift magnitude, electrode, and target distance from the boundary before acquisition. Use a photograph in fixed coordinates or a physical fixture to document target geometry. Measure material conductivity independently at the excitation frequency, and log the strength of the contact intervention and each reference frame. Test a reproducible impedance intervention first. Evaluate partial coverage or electrode movement in separate runs.

Compare a one-step inversion with fixed contact, contact-sensitivity projection, and joint estimation of conductivity and contact impedance. Report the false-target rate when the target is unchanged. When the target changes, report contrast retention, localization error, and mean conductivity error in fixed regions. Set regularization, decision thresholds, and noise estimates from the development measurements. Use a separate evaluation set spanning several target distances and allow an indeterminate result. A real change close to an electrode may be harder to separate from contact drift, which can be tested by stratifying results by distance from the disturbed electrode. A testable prediction is that projection will reduce the regional artifact when only contact changes and retain enough contrast when only the target changes. If projection also markedly reduces target contrast, restrict its use or choose a drive and readout protocol more sensitive to the target.

**Conclusion.** In this circular tank simulation, contact drift at a single electrode creates a false target near the boundary. Use independent stable frames to establish the noise floor, then vary contact and the target independently to see whether correction removes the artifact while retaining the true signal. [Try the online experiment]({{ '/en/group/research/eit-lab/' | relative_url }}?experiment=drift#experiment-settings) · [Related article on wrong priors and held-out voltages]({{ '/en/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

## References
{: #references }

1. <span id="ref-cem"></span> Somersalo E, Cheney M, Isaacson D. *Existence and uniqueness for electrode models for electric current computed tomography*. SIAM Journal on Applied Mathematics, 1992, 52(4), 1023–1040. [Article](https://doi.org/10.1137/0152060)
2. <span id="ref-boyle"></span> Boyle A, Adler A. *Electrode models under shape deformation in electrical impedance tomography*. Journal of Physics: Conference Series, 2010, 224, 012051. [Article](https://doi.org/10.1088/1742-6596/224/1/012051) · [Full text](https://www.sce.carleton.ca/faculty/adler/publications/2010/boyle-EIT2010-electrode_models.pdf#page=4)
3. <span id="ref-boyle2011"></span> Boyle A, Adler A. *The impact of electrode area, contact impedance and boundary shape on EIT images*. Physiological Measurement, 2011, 32(7), 745–754. [Article](https://doi.org/10.1088/0967-3334/32/7/S02) · [Full text](https://sce.carleton.ca/faculty/adler/publications/2011/boyle-2011-contact-boundary.pdf#page=6)
4. <span id="ref-projection"></span> Jääskeläinen A, Toivanen J, Hänninen A, Kolehmainen V, Hyvönen N. *Projection-based preprocessing for electrical impedance tomography to reduce the effect of electrode contacts*. SIAM Journal on Imaging Sciences, 2025, 18(3), 1681–1706. [Article](https://doi.org/10.1137/24M1719517) · [Published full text](https://acris.aalto.fi/ws/portalfiles/portal/197538648/Projection-Based_Preprocessing_for_Electrical_Impedance_Tomography_to_Reduce_the_Effect_of_Electrode_Contacts.pdf)
5. <span id="ref-boverman"></span> Boverman G, Isaacson D, Saulnier GJ, Newell JC. *Methods for compensating for variable electrode contact in EIT*. IEEE Transactions on Biomedical Engineering, 2009, 56(12), 2762–2772. [Article](https://doi.org/10.1109/TBME.2009.2027129) · [Full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC2862904/#F6)
