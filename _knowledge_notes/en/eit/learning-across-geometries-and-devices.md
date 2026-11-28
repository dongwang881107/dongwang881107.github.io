---
title: Can learned EIT reconstruction transfer to a new chest shape or device?
summary: Tank measurements and simulations with an unseen head shape show which parts of a learned reconstruction transfer, which require adaptation, and which physical endpoints can still fail.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-29
permalink: /en/knowledge/eit/learning-across-geometries-and-devices/
alternate_url: /knowledge/eit/learning-across-geometries-and-devices/
series_order: 4
---

**Abstract.** An EIT network that accepts a new mesh solves one part of deployment. Drive protocols, measurement scales, boundary models, and initial reconstructions can also change. In one published cross-device tank case, graph networks used with different initial reconstructions returned 0.434 and 0.780 S/m for the same heart region, compared with the material reference of 0.750 S/m. In a simulation with an unseen head shape, post-processing reduced volume error while increasing the localization error for the smallest target change. Transfer claims should specify the weights reused, the adaptations applied at test time, and the independently measured physical endpoints.

<nav class="literature-toc" aria-label="In this article">
  <a href="#question">Research question</a><a href="#model">Model and error</a><a href="#evidence">Comparative evidence</a><a href="#design">Validation design</a><a href="#references">References</a>
</nav>

## 1. What changes when the geometry or device changes?
{: #question }

Consider a network trained on circular tanks and deployed on a thorax device. Boundary shape and electrode positions change the current field. Electrode count, drive patterns, and voltage readouts determine the observations. Tissue contrast and structure can also fall outside the training range. A different mesh size or number of graph nodes captures only part of this shift. A comparison must specify which geometric parameters are available at deployment, how the reference frame is obtained, and how voltage and conductivity scales are calibrated.

Graph networks can use adjacency on irregular meshes without interpolating every finite-element solution to the same rectangular grid. Herzberg and colleagues and Toivanen and colleagues both use networks after a physics-based reconstruction, with absolute conductivity and linear difference estimates as their respective inputs. Zhang and Rong condition a diffusion model on boundary voltages and coarse reconstructions. Their simulations include the protocols used by the test systems. These methods retain different physical front ends and target different endpoints. [1–3](#references)

## 2. Errors can enter through the front end after weights are frozen
{: #model }

Let <span class="literature-math">d</span> describe the device and object. Write <span class="literature-math">F<sub>d</sub></span> for the finite-electrode forward map and <span class="literature-math">y<sub>d</sub></span> for the voltages. The initial reconstruction <span class="literature-math">x<sub>0,d</sub></span> uses the target geometry and protocol. Denote the scale transform by <span class="literature-math">N<sub>d</sub></span> and the mesh graph by <span class="literature-math">G<sub>d</sub></span>. A physics front end followed by graph post-processing has the form

<div class="literature-equation">
  <math display="block"><msub><mi>y</mi><mi>d</mi></msub><mo>=</mo><msub><mi>F</mi><mi>d</mi></msub><mo>(</mo><mi>σ</mi><mo>)</mo><mo>+</mo><msub><mi>e</mi><mi>d</mi></msub></math>
  <math display="block"><msub><mover accent="true"><mi>σ</mi><mo>^</mo></mover><mi>d</mi></msub><mo>=</mo><msubsup><mi>N</mi><mi>d</mi><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><mo>(</mo><msub><mi>g</mi><mi>θ</mi></msub><mo>(</mo><msub><mi>N</mi><mi>d</mi></msub><msub><mi>x</mi><mrow><mn>0</mn><mo>,</mo><mi>d</mi></mrow></msub><mo>,</mo><msub><mi>G</mi><mi>d</mi></msub><mo>)</mo><mo>)</mo></math>
</div>

Deployment without retraining holds <span class="literature-math">θ</span> fixed. The initial image, graph, and scaling can still change. If a conductivity change <span class="literature-math">δσ</span> yields <span class="literature-math">‖J<sub>d</sub>δσ‖ ≪ ‖e<sub>d</sub>‖</span> on the relevant measurement scale, the initial reconstruction may have little reliable evidence for that target. Post-processing can suppress artifacts and noise, and may also erase the subtle change. Location, amplitude, and volume should all be checked against the same physical reference case.

## 3. Evidence from three studies
{: #evidence }

**Transfer to a new device.** Herzberg and colleagues trained on 16-electrode chest-shaped simulations and reused the weights on a 32-electrode circular ACT3 tank. They scaled the inputs into the expected background range and inverted the scaling afterward. For the heart region in one case, Table I gives 0.748, 0.434, and 0.780 S/m for full TV, GNN-TV1, and GNN-TV2. TV1 and TV2 use different initial images and separately trained networks, so the comparison includes both changes. For the 32-electrode 3D ACT5 box tank, the authors used the first 3D Levenberg–Marquardt iterate, divided the GNN-TV1 input by five, and multiplied the output by five. Figure 11 shows sharper edges, while the roughly 12-fold material contrast was still underestimated. [1, Table I and Figs. 9 and 11](#ref-herzberg)

**An unseen head shape in simulation.** Toivanen and colleagues tested a noisy six-layer head with spherical growth outside the training setup. In the accepted manuscript's Table III, for the 15→20 mm diameter case, the center of mass errors were 5.19, 9.73, 7.40, and 1.37 cm for the linear input, 2D-trained graph model, 3D-trained graph model, and nonlinear comparator. The 3D network's volume error was 1.05 cm³. Relatively small volume error coexisted with substantial localization error. Both metrics use the half-maximum regions of their respective maps. Conductivity amplitude requires a separate check. The physical tank used the same head shape and electrode positions as 3D training, providing simulation-to-measurement evidence within that geometry. [2, Table III and Figs. 6–7](#ref-toivanen)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/learning-across-geometries-and-devices/transfer-evidence.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/learning-across-geometries-and-devices/transfer-evidence.png' | relative_url }}" width="1320" height="660" alt="Left, ACT3 heart-region conductivity with the material reference and three reconstructions. Right, center of mass errors for four methods on a small change in an unseen simulated head." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 1. Regional conductivity in a tank on a new device and center of mass error in an unseen simulated head.</strong> Redrawn from Herzberg et al., Table I, and Toivanen et al., accepted manuscript Table III. Each panel shows one specified case with its own metric and units.</figcaption>
</figure>

**Transfer within protocol coverage.** Zhang and Rong simulated excitation settings for UEF, KTC, and their own system before testing on measured data from all three. The paper explicitly limits its cross-system result to protocol variations represented in simulation training. A test device can supply previously unseen measurements while its protocol was already represented in training. [3, §§4, 6–7](#ref-mscdm)

## 4. How can a transfer test support a physical claim?
{: #design }

Use matched phantoms with known materials in three test conditions. Change geometry alone, change the device alone, and change both. Split by physical object and acquisition batch. Keep the physics-only initial reconstruction as a comparator. Pair it with three explicit deployment conditions, frozen weights, fixed unlabeled calibration, and fine-tuning with separate calibration measurements. Record the target mesh, reference frame, drive currents, normalization, and missing channels.

Score spatial geometry and electrical properties independently. Use registered photos or structural images for location and volume. Use an independent same-frequency material measurement for mean conductivity and contrast in fixed regions. Report weak contrast and small changes separately because both depend strongly on front-end sensitivity and post-processing. A testable next question is whether target-domain front-end calibration improves cross-device conductivity error under a fixed calibration budget while preserving localization of small changes in unseen geometries.

**Conclusion.** Reusable weights, usable reconstructions, and valid physical endpoints each require their own checks. The results above apply to the tested protocols, front ends, and cases.

## References
{: #references }

1. <span id="ref-herzberg"></span> Herzberg W, Hauptmann A, Hamilton SJ. *Domain independent post-processing with graph U-nets: Applications to electrical impedance tomographic imaging*. Physiological Measurement, 2023, 44(12), 125008. [Journal](https://doi.org/10.1088/1361-6579/ad0b3d) · [Author manuscript](https://www.hauptmann-research.net/files/2023_Herzberg_accept.pdf)
2. <span id="ref-toivanen"></span> Toivanen J, Kolehmainen V, Paldanius A, Hänninen A, Hauptmann A, Hamilton SJ. *Graph convolutional networks enable fast hemorrhagic stroke monitoring with electrical impedance tomography*. IEEE Transactions on Biomedical Engineering, 2026, 73(2), 851–861. [Journal](https://doi.org/10.1109/TBME.2025.3594249) · [Accepted manuscript](https://trepo.tuni.fi/bitstream/handle/10024/231076/Graph_convolutional_networks_enable_fast_hemorrhagic_stroke_monitoring_with_electrical_impedance_tomography-5.pdf?sequence=1)
3. <span id="ref-mscdm"></span> Zhang X, Rong Z. *A data-constrained and physics-guided conditional diffusion model for electrical impedance tomography image reconstruction*. Sensors, 2026, 26(5), 1728. [Full text](https://doi.org/10.3390/s26051728)
