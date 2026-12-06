---
title: Can a high whole-image score hide a missing central target in EIT?
summary: A tank reconstruction scored 0.89 in structural similarity while missing one of two agar targets. A second experiment with an optical reference and a reproducible image comparison show how to evaluate the individual target.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-06
permalink: /en/knowledge/eit/weak-target-and-global-scores/
alternate_url: /knowledge/eit/weak-target-and-global-scores/
series_order: 9
---

**Abstract.** In a tank photograph reported by Tian and colleagues, one agar cylinder sits at the center and an identical cylinder sits near the electrodes. A U-Net reconstruction shows only the outer cylinder and still attains a whole-image structural similarity index (SSIM) of 0.89. A second reconstruction shows both cylinders and scores 0.91. How meaningful is a difference of 0.02 when the scientific question is whether the central object exists? We compare the tank results with a micro-EIT experiment in which a microscope independently shows three objects. A reproducible calculation then isolates the effect of spatial averaging. Taken together, the cases suggest reporting a target decision alongside the image score, with separate reference measurements for geometry and conductivity. [Tian et al., Figures 12 and 14](https://doi.org/10.1109/JBHI.2023.3265385) · [Liu et al., Figure 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC12670993/#fig5) · [中文版]({{ '/knowledge/eit/weak-target-and-global-scores/' | relative_url }})

<nav class="literature-toc" aria-label="In this note"><a href="#question">The missing target</a><a href="#model">What the score measures</a><a href="#results">Controlled comparison</a><a href="#evidence">Two physical experiments</a><a href="#design">A target-level test</a><a href="#references">References and data</a></nav>

## 1. What makes the central target weak?
{: #question }

In Tian et al.’s tank configuration P5, both cylinders have a radius of 1 cm, their centers are 7 cm apart and the tank radius is 8.5 cm. At 20 °C, the authors report conductivity values of 0.67 S/m for agar and 0.24 S/m for the surrounding solution. The two targets thus have the same nominal material contrast of +0.43 S/m. “Weak” describes the central target's influence on the electrical measurements and initial reconstruction. The authors attribute its reduced visibility to the spatial sensitivity of the electrode arrangement and to three-dimensional current spreading. They do not report separate measured voltage amplitudes or a center-to-edge signal ratio for this pair. [Tian et al., Figures 7, 10 and 12, pp. 3287–3288](https://ieeexplore.ieee.org/document/10097473/)

A linearized difference model illustrates the distinction. A target changes the voltages by approximately its contrast times the integral of the sensitivity over its support. Two supports of the same size and contrast can therefore contribute different vectors to the electrode readings. If one contribution is small or resembles a change in the other, deciding between one target and two depends on noise and the available current patterns. The tank photograph independently establishes that two objects were present. The reconstruction must supply the second object from electrical evidence and any assumptions learned during training. [Tian et al., equations (1)–(3) and Figure 1](https://doi.org/10.1109/JBHI.2023.3265385)

## 2. How can an omitted target have little effect on a score?
{: #model }

Consider an ideal image with a small uniform inclusion of area <span class="literature-math">|T|</span> in an evaluation domain of area <span class="literature-math">|Ω|</span>. Suppose a returned image is otherwise exact but replaces every target pixel with background. If the contrast is <span class="literature-math">d</span>, then the mean absolute error (MAE) depends on the fraction of pixels occupied by the target. The mean error *inside* the target retains the full contrast.

<div class="literature-equation">
<math display="block" aria-label="Whole-domain mean absolute error equals target area fraction times absolute contrast, while target-region mean absolute error equals the full absolute contrast"><msub><mtext>MAE</mtext><mi>Ω</mi></msub><mo>=</mo><mfrac><mrow><mo>|</mo><mi>T</mi><mo>|</mo></mrow><mrow><mo>|</mo><mi>Ω</mi><mo>|</mo></mrow></mfrac><mo>|</mo><mi>d</mi><mo>|</mo><mo>,</mo><mspace width="1em"/><msub><mtext>MAE</mtext><mi>T</mi></msub><mo>=</mo><mo>|</mo><mi>d</mi><mo>|</mo></math>
</div>

In the ideal circular P5 cross-section the central cylinder occupies about **1.38%** of the tank area. Erasing that cylinder alone from a calibrated, otherwise exact map would contribute about **0.0060 S/m** to the whole-tank MAE and **0.43 S/m** to its local MAE. These are geometric calculations from the nominal tank dimensions and material values. The paper's displayed images and MAE bars do not provide the calibration required to assign these errors to its algorithms.

SSIM measures a different property. Its usual local-window implementation combines luminance, contrast and covariance and then averages the similarity over positions. A small region can affect several windows around its edges, but many windows still see the unchanged background. The exact score depends on window, mask and intensity range. Tian et al. give their SSIM formula in equation (14), with image moments and covariance. They give no target-specific score or enough implementation detail to reproduce their 0.89 from the published panels. The following calculation specifies its own score and mask. [Wang et al., SSIM method and implementation](https://ece.uwaterloo.ca/~z70wang/research/ssim/) · [Tian et al., equations (13)–(14)](https://doi.org/10.1109/JBHI.2023.3265385)

## 3. Can two scores rank the same images in opposite orders?
{: #results }

Create a circular domain of radius 60 pixels on a 129 × 129 grid. A central disk of radius 4 contains 49 of the domain's 11,289 pixels (0.434%). Its reference conductivity is 0.50 S/m against a background of 0.30 S/m. From this reference image, remove the disk, blur it, or preserve it and add a sinusoidal background ripple across the field. These are prescribed image changes. No voltages or reconstruction algorithms enter this experiment.

For each image, compute the mean in the known disk and subtract the mean in a fixed surrounding annulus (radii 10 to 13 pixels). Dividing that difference by the reference contrast of 0.20 S/m gives the local contrast recovery. SSIM uses Gaussian-weighted 11 × 11 windows with standard deviation 1.5 pixels, a fixed intensity range of 1 S/m, and the same 8,497 window centers in a radius-52 disk. All windows lie inside the circular domain. [Script]({{ '/assets/images/knowledge/eit/weak-target-and-global-scores/reproduce.py' | relative_url }}) · [Full results]({{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.csv' | relative_url }})

| Constructed image | Mean SSIM | Target minus annulus (S/m) | Contrast recovery |
| --- | ---: | ---: | ---: |
| Exact reference | 1.0000 | 0.2000 | 100% |
| Target erased | 0.9843 | 0.0000 | 0% |
| Target blurred | 0.9942 | 0.1402 | 70.1% |
| Target plus ripple | 0.9650 | 0.2000 | 100% |

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.png' | relative_url }}" width="1120" height="1060" alt="Four images of a disk show the reference, an erased target, a blurred target and a preserved target with background ripple. The erased target scores higher on mean SSIM than the preserved target with ripple." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 1. Whole-domain similarity and local contrast recovery disagree.</strong> The images show 33 × 33 pixel crops. The SSIM values use all eligible window centers in the evaluation disk. The CSV records the target and annulus means separately.</figcaption>
</figure>

Erasing the target leaves SSIM at **0.9843** even though local contrast vanishes. Blurring with the 11 × 11 Gaussian lifts SSIM to 0.9942 while losing nearly 30% of the local contrast. In the last image the ripple has amplitude 0.015 S/m. It lowers SSIM to **0.9650**, below the erased image, while its positive and negative parts cancel within each symmetric region and preserve the measured mean contrast. A 100% contrast recovery can therefore coexist with a widespread artifact. It also presupposes knowledge of the target location. Neither of these two scalar scores measures a blind detector's probability of finding the disk.

## 4. What do two independent imaging experiments show?
{: #evidence }

**Agar cylinders in a centimeter-scale tank.** The team used 16 electrodes, opposing current electrodes, adjacent voltage measurements and a 50 kHz excitation of 0.5 mA amplitude. They subtracted a target-free reference frame. Damped least squares produced the starting image, and the enhanced encoder–decoder (EED) learned to refine it using features extracted at multiple spatial scales. Training used two-dimensional simulations with one or two targets. The physical tests included a three-target placement. Compare the photograph and the reconstruction in Figure 12 before reading the SSIM bar in Figure 14. [Tian et al., Figures 1, 4, 12 and 14](https://ieeexplore.ieee.org/document/10097473/)

| Physical placement | Photograph | U-Net return and whole-image SSIM | EED return and whole-image SSIM |
| --- | --- | --- | --- |
| P5 | One central and one outer target | Only the outer target is visible, **0.89** | Both visible, **0.91** |
| P9 | One central and two outer targets | The two outer targets are visible, **0.84** | All three visible, **0.90** |

The 0.02 increase in P5 accompanies a change from one visible object to two. For P6 and P8, where the center separation was reduced to 5 cm, the U-Net result merges the two objects. Distinguishing an omission from a merge requires an object-by-object comparison. These observations come from specific layouts read against the photographs. Estimating a detection rate would require a decision rule and a denominator of independent positive cases. A calibrated conductivity error would also require a quantitative reference on the same spatial grid. [Tian et al., Figures 7, 12 and 14](https://doi.org/10.1109/JBHI.2023.3265385)

**Three zebrafish eggs in a transparent microfluidic chip.** Liu and colleagues acquired electrical measurements on a 4 mm diameter chip with 16 electrodes at 10 kHz and 1 μA. The optical image gives a separate view of the objects in the same field. In the three-egg example, adjacent current drive and adjacent voltage readout (ad–ad) yield a TV map missing the middle egg and a CNN map in which it is barely visible. With opposing current drive and the same adjacent readout (op–ad), the CNN pipeline resolves all three. TV still shows little response at the middle egg. The two protocols have separate optical photographs with different target positions. Compare CNN with TV against each protocol's own photograph. A controlled estimate of the effect of changing only the drive would require a fixed registered geometry. [Liu et al., Figure 5B](https://pmc.ncbi.nlm.nih.gov/articles/PMC12670993/#fig5)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/liu-fig5b.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/weak-target-and-global-scores/liu-fig5b.png' | relative_url }}" width="1567" height="620" alt="Figure 5B pairs optical images of two and three eggs with EIT reconstructions under adjacent and opposing current drive. In the three-egg example the more central egg becomes distinct in the opposing-drive CNN map." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 2. Look first for the middle egg in the optical image, then trace it through the electrical reconstructions.</strong> Panel B cropped, with the original shared column labels and color scale repositioned, from Figure 5 of Chang Liu, Xingyang Chen, Thomas E. Winkler and Iordania Constantinou, <em>ACS Sensors</em> (2025). The authors reduced glare in the optical images and provide the originals in Figure S9. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12670993/#fig5">Original figure</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
</figure>

The optical and tank examples establish a common observation across different scales and materials. A visually dominant outer object can coexist with an undetected central one, and changing the measurement or reconstruction pipeline can change which objects appear. The micro-EIT paper supplies independent geometric evidence. Its simulated image metrics and its separate set of circle-fitting errors cannot be assigned to the middle egg in Figure 5B. Neither experiment reports a calibrated local conductivity error for that target. [Liu et al., main text and supporting information](https://doi.org/10.1021/acssensors.5c03758)

## 5. A physical test that separates detectability, position and amplitude
{: #design }

1. **Establish the references before reconstruction.** Within each independent tank setup, randomize a blank, a center-only target, an outer-only target and both together. Register photographs to electrode landmarks for the centers and masks, and measure material conductivity independently at the acquisition frequency and temperature. Acquire a fresh reference and record repeated frames to estimate short-term voltage variation. Reassemble the tank across runs to measure between-setup variation.
2. **Test what the voltages distinguish.** Compare the both-target and outer-only voltage vectors. Estimate measurement covariance from repeats and check the size of this difference against repeat variability. For each protocol, reserve entire current patterns in advance, reconstruct with the remainder and predict the reserved readings. Report this predictive check alongside the target decision. A good fit to reserved voltages can still leave several target layouts plausible.
3. **Score each target and each false alarm.** Fix a detection threshold and spatial matching tolerance on separate calibration runs. Match returned connected components to photographed objects one-to-one. A merged pair can match at most one target. Count central-target sensitivity, false positives per central-negative setup, and the fraction of ambiguous merges. For matched targets report center displacement in millimeters and size error. Separately report contrast in *every* prespecified central region, including misses, when independent conductivity values are available.
4. **Compare at matched operating conditions.** Plot detection results against radius, separation, material contrast and drive pattern with acquisition count and noise level reported. Put global SSIM beside the local measures and report uncertainty across independent setups. The GREIT framework already distinguishes amplitude response, position error, resolution, shape deformation and ringing. Those measures motivate a spatially resolved comparison. An explicit object-matching rule extends it to the two-target question. [Adler et al., GREIT evaluation framework](https://doi.org/10.1088/0967-3334/30/6/S03)

In P5 the U-Net image scored 0.89 in global similarity and missed the central object visible in the photograph. The broader research question is whether different drive patterns can raise central detection at a fixed false-positive rate across independent setups. That question has a measurable physical outcome, even when the mean image scores of the competing pipelines are close.

## 6. References and reproducible material
{: #references }

1. X. Tian et al. *Effective Electrical Impedance Tomography Based on Enhanced Encoder–Decoder Using Atrous Spatial Pyramid Pooling Module*. IEEE Journal of Biomedical and Health Informatics 27, 3282–3291 (2023). Figures 7, 12 and 14 connect the prescribed layouts, returned images and image scores. [Publisher](https://doi.org/10.1109/JBHI.2023.3265385)
2. C. Liu, X. Chen, T. E. Winkler and I. Constantinou. *A Comparative Evaluation of Microimpedance Tomography Reconstruction Algorithms for in Vitro Imaging*. ACS Sensors 10, 9093–9102 (2025). Figure 5B shows the optical reference and electrical reconstructions separately for each drive protocol. [Open article](https://pmc.ncbi.nlm.nih.gov/articles/PMC12670993/) · [Supporting information](https://doi.org/10.1021/acssensors.5c03758.s001)
3. A. Adler et al. *GREIT: a unified approach to 2D linear EIT reconstruction of lung images*. Physiological Measurement 30, S35–S55 (2009). [Publisher](https://doi.org/10.1088/0967-3334/30/6/S03)
4. Z. Wang, A. C. Bovik, H. R. Sheikh and E. P. Simoncelli. *Image quality assessment: from error visibility to structural similarity*. IEEE Transactions on Image Processing 13, 600–612 (2004). [Authors’ supplementary material and implementation](https://ece.uwaterloo.ca/~z70wang/research/ssim/)
5. The image-domain comparison in Section 3 uses Python, NumPy, SciPy and Matplotlib. Running the script regenerates the figure and CSV beside the script. [Download script]({{ '/assets/images/knowledge/eit/weak-target-and-global-scores/reproduce.py' | relative_url }}) · [Results table]({{ '/assets/images/knowledge/eit/weak-target-and-global-scores/target-metrics.csv' | relative_url }})
