---
title: Can EIT resolve the holes in three metal rings?
summary: Five publications show the same KIT4 tank arrangement. A photograph verifies the number and layout of the targets. A shell model and a comparison of the published images explain what it would take to verify the three holes and their conductivity.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-04
permalink: /en/knowledge/eit/kit4-ring-phantom/
alternate_url: /knowledge/eit/kit4-ring-phantom/
series_order: 8
---

**Abstract.** In Case 3.4 of the public KIT4 electrical impedance tomography (EIT) archive, a photograph shows a large hollow metal ring and two smaller ones. Several reconstructions show three bright spots in approximately the right places. A reader can recognize all three objects and still have no way to tell whether the reconstruction distinguishes a conductive wall from its interior. We trace the photograph through five publications, compare the authors’ evaluation targets and work through a concentric-shell example in which a hollow target and a solid disk produce the same response to one excitation. The open question is whether the measurements available in this particular tank distinguish the holes at their actual sizes. [Dataset](https://zenodo.org/records/1203914) · [中文版]({{ '/knowledge/eit/kit4-ring-phantom/' | relative_url }})

<nav class="literature-toc" aria-label="In this note"><a href="#question">Three questions</a><a href="#model">Shell model</a><a href="#results">Matching the photograph</a><a href="#evidence">Published reconstructions</a><a href="#design">A discriminating experiment</a><a href="#references">References</a></nav>

## 1. What would count as recovering a ring?
{: #question }

Consider three claims of increasing specificity. **Localization** means detecting three separate objects and placing their centers near the photographed centers. **Resolving a hole** means tracing a distinct inner boundary as well as the outer one. A disk centered perfectly on a ring would pass a center-location test and fail the hole test. **Recovering conductivity** means estimating physical values for the wall, lumen and surrounding saline with a stated uncertainty and an independent material reference. A photograph records light reflected by the tank and its contents. Its pixel brightness has no calibration in siemens per meter. [Data report, Figures 5 and 12](https://arxiv.org/pdf/1704.01178)

The experiment used a 28 cm diameter tank with 16 electrodes. The archive supplies currents, electrode voltage differences and photographs for 38 numbered configurations, including a saline reference. Each measurement file contains 79 current patterns and 16 adjacent voltage differences per pattern. Boundary currents and voltages average over current paths through the whole domain. A conductivity estimate therefore depends on the forward model, regularization, electrode geometry and noise. The photograph gives an independent view of the layout. It also requires a transform into the reconstruction coordinates. [Measurement protocol](https://arxiv.org/pdf/1704.01178) · [Archive and reader](https://zenodo.org/records/1203914)

## 2. How can a solid disk mimic a hollow target?
{: #model }

Take an isolated, two-dimensional circular target with outer radius <span class="literature-math">b</span>, inner radius <span class="literature-math">a</span>, shell conductivity <span class="literature-math">k<sub>s</sub></span> and core conductivity <span class="literature-math">k<sub>c</sub></span>. Both conductivities are positive and constant, with ideal contact across the interface. Apply an angular voltage pattern proportional to <span class="literature-math">cos(nθ)</span> on the outer circle. In the core, the bounded radial solution is proportional to <span class="literature-math">r<sup>n</sup></span>. The shell admits both <span class="literature-math">r<sup>n</sup></span> and <span class="literature-math">r<sup>−n</sup></span>. Matching voltage and normal current at the interface gives the following effective conductivity for mode <span class="literature-math">n ≥ 1</span>.

<div class="literature-equation">
<math display="block" aria-label="q equals shell minus core conductivity divided by their sum, and rho equals the ratio of inner to outer radius"><mi>q</mi><mo>=</mo><mfrac><mrow><msub><mi>k</mi><mi>s</mi></msub><mo>−</mo><msub><mi>k</mi><mi>c</mi></msub></mrow><mrow><msub><mi>k</mi><mi>s</mi></msub><mo>+</mo><msub><mi>k</mi><mi>c</mi></msub></mrow></mfrac><mo>,</mo><mspace width="1em"/><mi>ρ</mi><mo>=</mo><mfrac><mi>a</mi><mi>b</mi></mfrac></math>
<math display="block" aria-label="Effective conductivity in mode n equals shell conductivity times one minus q rho to the 2n, divided by one plus q rho to the 2n"><msub><mi>k</mi><mrow><mtext>eff</mtext><mo>,</mo><mi>n</mi></mrow></msub><mo>=</mo><msub><mi>k</mi><mi>s</mi></msub><mfrac><mrow><mn>1</mn><mo>−</mo><mi>q</mi><msup><mi>ρ</mi><mrow><mn>2</mn><mi>n</mi></mrow></msup></mrow><mrow><mn>1</mn><mo>+</mo><mi>q</mi><msup><mi>ρ</mi><mrow><mn>2</mn><mi>n</mi></mrow></msup></mrow></mfrac></math>
</div>

The outer normal-current amplitude divided by the imposed voltage amplitude is <span class="literature-math">(n/b) k<sub>eff,n</sub></span>. A uniform solid disk of that effective conductivity gives exactly the same response to this mode. For example, with shell and core conductivities of 4 and 1 S/m and a radius ratio of one-half, the first mode is matched by a solid disk of 2.96 S/m. The second needs 3.71 S/m. This calculation shows why a second spatial pattern can test an explanation that fits the first. Quantitative uniqueness results for layered geometries likewise specify the available boundary patterns and which geometric quantities are known. KIT4 has three separate targets and measures through finite tank electrodes, so the formula supplies an illustration rather than a resolution limit for that device. [Related layered-conductivity analysis](https://doi.org/10.1088/1361-6420/ad5b82)

## 3. Which versions of the photograph share coordinates?
{: #results }

Hamilton and Hauptmann label the third row of their Figure 12 as Phantom 3.4. To check its orientation, the EIT project compared the published photograph with all 38 archive photographs in four right-angle rotations, both with and without reflection. Each pair was converted to grayscale and resized to 100 × 100 pixels. Case 3.4 rotated 90° clockwise produced a whole-image Pearson correlation of **0.999784**. The *same photograph* in its original orientation gave **0.496549**. The same rotation also ranked first in the central 74 × 74 pixels (0.999526). The best full-image match from a different configuration was Case 3.5 at 0.946965. Those numbers measure resemblance between photographs. The electrode numbering, voltage channel order and transformation applicable to a reconstructed field each need their own check. [Archive photograph](https://zenodo.org/records/1203914) · [Hamilton and Hauptmann, Figure 12](https://doi.org/10.1109/TMI.2018.2828303)

<figure class="literature-figure">
<a href="{{ '/assets/images/knowledge/eit/kit4-ring-phantom/ring-orientation.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/kit4-ring-phantom/ring-orientation.png' | relative_url }}" width="1280" height="1240" alt="Comparison of orientations for the archived KIT4 ring photograph and its published appearance in Hamilton and Hauptmann's Figure 12. A clockwise quarter turn gives the closest match." loading="lazy" decoding="async"></a>
<figcaption><strong>Figure 1. Orientation check for the Case 3.4 photograph.</strong> The original photograph (left) and its clockwise rotation (right) come from the KIT4 dataset by Hauptmann, Kolehmainen, Mach, Savolainen, Seppänen and Siltanen (2017), licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The table compares each orientation with the published photograph. <a href="https://zenodo.org/records/1203914">KIT4 archive</a> · <a href="https://doi.org/10.1109/TMI.2018.2828303">Published comparison panel</a></figcaption>
</figure>

[Download all 304 matches (CSV)]({{ '/assets/images/knowledge/eit/kit4-ring-phantom/ring-orientation-matches.csv' | relative_url }}) · [Reproduce the comparison]({{ '/assets/images/knowledge/eit/kit4-ring-phantom/match_ring_orientation.py' | relative_url }})

## 4. What can five views of the same tank establish?
{: #evidence }

| Published record | What can be read from Case 3.4 |
| --- | --- |
| [Hauptmann et al., Figures 5 and 12](https://arxiv.org/pdf/1704.01178) | The photograph shows three rings. The smooth and total-variation reconstructions show bright regions near the objects, with their central holes unresolved at the displayed scale. The authors identify uncertainty in the upper conductivity range represented by white. |
| [Hamilton and Hauptmann, Figure 12](https://doi.org/10.1109/TMI.2018.2828303) | The CNN-refined D-bar images show three rounded high-value regions. The dashed contours were drawn from photographs, and the color scales vary by row. A dashed boundary cannot be credited as a boundary recovered from voltage. |
| [Dong et al., Figure 13](https://doi.org/10.1016/j.compeleceng.2023.108826) | The lower photograph matches Case 3.4 in the archive comparison (whole-image correlation 0.993496). RCU-Net shows one large and two smaller bright regions. The match identifies the layout in the photograph. The publication does not identify the precise file and channel selection used in that row. |
| [Denker et al., Figure 5](https://doi.org/10.1016/bs.hna.2025.09.003) | The middle row names the case. FC-UNet and Deep GN-TV show three largely filled regions, which permits a comparison of their approximate locations. The row gives no separate score for any of the three inner boundaries. |
| [Masiri et al., Figure 10](https://doi.org/10.1186/s13677-026-01000-6) | The panel labels Set 3.4. At the published color scale, the federated deep D-bar result appears mainly as one connected high-value area. This is a visual reading. Quantitative component counts would require the output field and a specified threshold. |

A score for a collection of tanks cannot be assigned to this photograph. Across Sets 1–5, Denker and colleagues report Dice of 0.775 and a normalized squared measurement residual of 0.0013 for Deep GN-TV. Conventional GN-TV has lower Dice (0.697) and a smaller residual (0.00037). Masiri and colleagues report pooled Dice of 0.8122 and measurement error of 0.0012 for their federated model. The studies do not establish a common set of held-out channels for those numbers. The five papers give several views of **one physical layout**. The pooled results and qualitative panels supply neither a case-specific conductivity error nor additional independent tank repetitions. [Denker et al., Table 3](https://doi.org/10.1016/bs.hna.2025.09.003) · [Masiri et al., Table 8](https://doi.org/10.1186/s13677-026-01000-6)

## 5. What experiment would settle the lumen question?
{: #design }

Repeat the acquisition with registered rings of known inner and outer radii. Keep each outer contour fixed and exchange the conductive ring for a solid target of the same shape and position. For a second control, hold the wall fixed and change only the lumen material by a known amount. Measure the lumen and background conductivities independently at the acquisition temperature and frequency. Characterize the wall with a method appropriate to its conductivity range. Record several independently reassembled layouts. This would separate sensitivity to the inner boundary from the easier task of detecting a conductive object.

Before final evaluation, fix the channel split, image threshold, coordinate transform and regularization settings. Score **position** by object count, false detections and matched center error. Score **holes** by the number resolved, inner-boundary displacement and per-ring lumen area error. Score **conductivity** using the returned field in S/m, with wall, lumen and exterior estimates compared separately against the independent measurements. Finally, predict electrode voltages reserved for evaluation, reporting the measurement noise and any linear dependence between drive patterns. That check tests whether the recovered field explains additional electrical observations. The geometric and material references determine which feature of the field is correct. [Related note on held-out voltage]({{ '/en/knowledge/eit/held-out-voltage-and-wrong-priors/' | relative_url }})

**Conclusion.** The photo documents three ring-shaped objects. Several published panels locate them, and the panels differ in whether neighboring bright areas remain separate. The evidence reviewed here leaves the three hole boundaries and region-specific conductivities quantitatively unverified. A same-outer-shape ring-versus-disk control would make those harder claims directly testable.

## References
{: #references }

1. Hauptmann A, Kolehmainen V, Mach NM, Savolainen T, Seppänen A, Siltanen S. *Open 2D Electrical Impedance Tomography data archive* (2017). [Data report](https://doi.org/10.48550/arXiv.1704.01178) · [Measurements, reader and photographs](https://doi.org/10.5281/zenodo.1203914)
2. Hamilton SJ, Hauptmann A. *Deep D-Bar: Real-Time Electrical Impedance Tomography Imaging With Deep Neural Networks* (2018). [Paper](https://doi.org/10.1109/TMI.2018.2828303)
3. Dong Q, Zhang Y, He Q, Xu C, Pan X. *Image reconstruction method for electrical impedance tomography based on RBF and attention mechanism* (2023). [Paper](https://doi.org/10.1016/j.compeleceng.2023.108826)
4. Denker A, et al. *Deep learning based reconstruction methods for EIT*. Handbook of Numerical Analysis, vol. 26, chapter 3 (2025). [Chapter](https://doi.org/10.1016/bs.hna.2025.09.003)
5. Mohammadi Masiri V, Salimi Shahraki A, Abbasi M. *Cloud–edge collaborative intelligence for privacy-preserving electrical impedance tomography reconstruction with federated deep D-bar* (2026). [Paper](https://doi.org/10.1186/s13677-026-01000-6)
6. Kong et al. *Inverse conductivity problem with one measurement: uniqueness of multi-layer structures* (2024). [Paper](https://doi.org/10.1088/1361-6420/ad5b82)
