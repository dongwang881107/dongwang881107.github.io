---
title: "Can 32 measured EIT voltages provide 192 independent observations?"
summary: "An eight-electrode head phantom, a partial-boundary reconstruction, and a rotating tank show how to tell a useful voltage prediction from new evidence about conductivity."
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-08
permalink: /en/knowledge/eit/voltage-completion-and-independent-data/
alternate_url: /knowledge/eit/voltage-completion-and-independent-data/
series_order: 10
---

**Abstract.** An eight-electrode EIT system records 32 voltage readings. Can software estimate the 192 readings expected from a sixteen-electrode system? In a simulated head, Shi and colleagues achieved a mean <span class="literature-math">R²</span> of 0.941 without added noise. Their eight-electrode physical phantom also produced a better estimate of a target's radius after completion. Those results show that the training examples contain useful information about likely targets. The individual phantom still contributes only the original measurements. Two additional studies help locate that distinction experimentally. In one, a more accurate boundary map occasionally produced a less accurate image. In the other, physically rotating the electrodes supplied new readings, yet the reconstructed conductivity contrast remained well below the material contrast.

<nav class="literature-toc" aria-label="In this note">
  <a href="#question">The measurement question</a><a href="#model">Independent information</a><a href="#head">Head phantom</a><a href="#boundary">Partial boundary</a><a href="#rotation">Physical rotation</a><a href="#validation">A decisive test</a><a href="#references">References</a>
</nav>

## 1. What would it take to predict a second array?
{: #question }

Imagine fitting eight electrode pads on a head-shaped tank. A technician drives current between opposite electrodes, records adjacent-pair voltage differences away from the drive electrodes, and works through the prescribed pattern. A colleague wants to use an inverse solver built for sixteen electrodes. A function that predicts the measurements expected by that solver could be valuable, especially if it has learned where targets are likely to lie. The question is whether those predictions reveal a feature specific to this tank that the eight-electrode measurements could not distinguish.

There are two physically different experiments. Masking channels from a sixteen-electrode recording leaves the apparatus and its boundary conditions fixed. Installing eight electrodes instead changes which currents can be applied and can change contact areas and current paths. Thus, an eight-electrode vector need not be a literal subset of a sixteen-electrode vector. Comparing them requires separate measurement models, a common physical target, and documented current, orientation, reference state and voltage convention. [Shi et al., Figs. 1–3](https://doi.org/10.1109/JSEN.2024.3400829)

## 2. Why can predictions improve images without adding measurements?
{: #model }

Let <span class="literature-math">F₈</span> and <span class="literature-math">F₁₆</span> denote the two acquisition protocols, <span class="literature-math">σ</span> the conductivity field, and <span class="literature-math">ε</span> the measurement error. After training, fix the completion rule <span class="literature-math">g</span>. The physical and predicted readings then satisfy

<div class="literature-equation">
  <math display="block"><msub><mi>y</mi><mn>8</mn></msub><mo>=</mo><msub><mi>F</mi><mn>8</mn></msub><mo>(</mo><mi>σ</mi><mo>)</mo><mo>+</mo><mi>ε</mi><mo>,</mo><mspace width="0.6em"/><msub><mover accent="true"><mi>y</mi><mo>^</mo></mover><mn>16</mn></msub><mo>=</mo><mi>g</mi><mo>(</mo><msub><mi>y</mi><mn>8</mn></msub><mo>)</mo><mo>.</mo></math>
</div>

Take two conductivity fields that produce the same noiseless eight-electrode readings. The fixed rule receives the same input for both fields and must return the same prediction, even if the real sixteen-electrode responses would differ. In a differentiable local model, write <span class="literature-math">J₈</span> for the eight-electrode sensitivity matrix. The chain rule gives the sensitivity of the predicted measurements to a small change in conductivity,

<div class="literature-equation">
  <math display="block"><msub><mi>J</mi><mtext>pred</mtext></msub><mo>=</mo><mi>D</mi><mi>g</mi><msub><mi>J</mi><mn>8</mn></msub><mo>,</mo><mspace width="0.6em"/><mi mathvariant="normal">rank</mi><mo>(</mo><msub><mi>J</mi><mtext>pred</mtext></msub><mo>)</mo><mo>≤</mo><mi mathvariant="normal">rank</mi><mo>(</mo><msub><mi>J</mi><mn>8</mn></msub><mo>)</mo><mo>≤</mo><mn>32</mn><mo>.</mo></math>
</div>

The upper bound counts real-valued input readings in this example. Sensitivities shared between channels can lower the effective rank further. The trained rule can still help by favouring one of several plausible solutions, reducing noise or making a downstream solver usable. Its predictions inherit shared input noise and model bias. Counting all 192 prediction errors as independent measurement errors can make a solver overconfident. A new physical acquisition, such as another electrode placement, changes the first equation and can probe directions that were previously weak.

## 3. What did the 32-to-192 head experiment establish?
{: #head }

Shi and colleagues used a three-layer head geometry derived from CT. They simulated a single circular inclusion with a radius of 3–30 mm. A convolutional neural network learned paired eight- and sixteen-electrode responses using mean squared error. It returned voltages, which a separate sparsity-regularized inverse solver converted into an image. The study used 9,601 simulated examples for training and validation in an 80/20 split and generated another 1,083 examples for testing. The test count refers to simulated configurations drawn under this modelling setup. [Shi et al., §§II–IV](https://doi.org/10.1109/JSEN.2024.3400829)

| Simulated test condition | Mean absolute error, coefficient on the paper's ×10⁻⁵ scale | Mean R² |
|---|---:|---:|
| No added noise | 0.647 | 0.941 |
| White Gaussian noise at 40 dB | 0.651 | 0.936 |
| Head long axis increased by 10% | 0.791 | 0.940 |
| Head short axis increased by 10% | 0.794 | 0.939 |

The first two rows assess one noise level against a clean baseline. The last two change a geometric parameter. A high <span class="literature-math">R²</span> can coexist with larger absolute deviations when the expected voltages span a large range. These averages give no per-channel error bound for a particular target or electrode contact. The authors also illustrate an aggregate obtained by averaging signed voltage changes before taking the absolute value. Errors of opposite sign can cancel in that summary. [Shi et al., Eq. 9, Fig. 6 and Tables I–II](https://doi.org/10.1109/JSEN.2024.3400829)

The physical experiment used a plaster skull, saline compartments and an agar rod, with eight electrodes and 1.25 mA drive at 50 kHz. Two placements tested a near-boundary target and a more central one. Figures 18–19 compare images and error in the estimated blur radius against the rod radius. The authors report improved radius estimates after completion, while the central target remains harder to reconstruct. This tests an image feature against a physical object. The phantom experiment reports neither paired measured sixteen-electrode target voltages nor regional conductivity errors in S/m. A nonuniform placement of the electrodes would also require retraining under the authors' method. [Shi et al., §IV.D, Figs. 18–19 and conclusion](https://doi.org/10.1109/JSEN.2024.3400829)

## 4. Does a more accurate boundary map always improve the image?
{: #boundary }

Hauptmann used a physical model to estimate the missing coefficients of a boundary current-to-voltage map. A background measurement was subtracted, a regularized fit extended the partial voltage traces, and a D-bar inverse solver converted the estimated difference map into an image. In the KIT4 tank, ten active electrodes and nine remaining adjacent drives supplied the partial data. A full sixteen-electrode recording of the same two rods provided a reference. The estimated matrix rank rose from 9 to 15. Here rank describes a matrix built from measured **and estimated** coefficients. It can rise even though the instrument never visited another drive pattern. [Hauptmann, Eqs. 3.7–3.9 and Fig. 6](https://arxiv.org/pdf/1703.05550#page=19)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/voltage-completion-and-independent-data/completion-benchmark.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/voltage-completion-and-independent-data/completion-benchmark.png' | relative_url }}" width="1200" height="800" loading="lazy" decoding="async" alt="Partial versus completed boundary-map and image errors for two simulations and a KIT4 tank. Boundary-map error falls in all three. In the complete-electrode simulation the image error increases from 25.06 to 27.92 percent."></a>
  <figcaption><strong>Figure 1. Boundary-map error and image error after completion.</strong> Each row compares partial and completed data within one experiment. The left panel uses the full-boundary difference map as its reference. The right panel uses the D-bar image formed from the full data. Values are relative ℓ² errors. Original graphic from the published numbers in <a href="https://arxiv.org/pdf/1703.05550#page=20">Hauptmann, Table 2</a>. · <a href="{{ '/assets/images/knowledge/eit/voltage-completion-and-independent-data/completion-benchmark.csv' | relative_url }}">Download figure data (CSV)</a></figcaption>
</figure>

Read the middle row across. In the complete electrode model (CEM) simulation the boundary-map error fell from **66.72% to 46.30%**, yet the image error rose from **25.06% to 27.92%**. Figure 5 of the paper shows that the two peaks became easier to distinguish. Peak separation and whole-image error can move in different directions. With the electrode continuum model (ECM), the changes were 68.21% to 58.12% for the map and 18.49% to 17.73% for the image. The simulated full-data references had no additional measurement noise. In the ECM example the author used the full map to select a regularization weight, an advantage that would usually be unavailable in deployment. [Hauptmann, Figs. 4–5 and Table 2](https://arxiv.org/pdf/1703.05550#page=20)

In the measured tank, map error fell from **53.02% to 43.66%** and image error from **24.23% to 19.55%**. The reference for the latter is the full-electrode reconstruction. Both endpoints include information shared with the partial acquisition. Table 2 does not isolate the error on excluded raw channels or compare the returned conductivity of each rod against an independent material measurement. Its three rows represent three experiments with distinct models and references. They cannot be combined into an average gain for new patients or new tanks. [Hauptmann, §§4.4–4.5](https://arxiv.org/pdf/1703.05550#page=19)

## 5. What changes when the additional readings come from the instrument?
{: #rotation }

Murphy, Mahara and Halter suspended two targets and physically rotated the tank and its electrodes around them. For each angle they acquired 1,456 drive/readout combinations in the cylindrical tank or 1,320 in the breast-shaped tank. Their joint inversion gave each angle its own electrode geometry and forward sensitivity. In the cylindrical tank, four or eight angles with the rotating-mesh reconstruction resolved both targets at a 0.5 cm gap for the tested radial positions of 2–5 cm under the authors' stricter peak-to-trough criterion. In the breast-shaped tank, small rotations could yield voltage differences comparable to noise. The number of rotations alone cannot predict the gain in spatial resolution. [Murphy et al., Figs. 6 and 13](https://pmc.ncbi.nlm.nih.gov/articles/PMC5512723/)

The breast-shaped tank also illustrates the limits of apparent accuracy. With eight angles and six iterations, the mean peak-to-background conductivity ratio reached **1.27**. The nominal gel-to-saline material ratio was **4.4**, from 0.22 and 0.05 S/m, although mean background error was within 0.5%. Thus a well-recovered background can accompany a substantially attenuated target contrast. Each rotation supplied a fresh physical reading of the same target setup. The paper did not score a final image by predicting a sealed angle or by comparing each target region with an independently metered sample. [Murphy et al., Figs. 10–13](https://pmc.ncbi.nlm.nih.gov/articles/PMC5512723/)

## 6. An experiment that could discriminate among these explanations
{: #validation }

Use the same tank to compare three routes: direct reconstruction from the measured sparse protocol, reconstruction after learned completion, and reconstruction from a physically measured dense protocol. First conduct a masked-channel experiment on a fixed sixteen-electrode array. Then run a physically separate eight-electrode acquisition for the same target position. Record drive currents, electrode locations, voltage references and calibration states for both configurations. Keep whole target arrangements and acquisition sessions together when separating training, tuning and final testing. Calibrate any mapping between the two instruments before revealing the held-out target data.

Score each route on three endpoints. **Voltage prediction:** seal entire measured drive groups, including reciprocal counterparts when relevant, and report errors by group relative to repeat-measurement noise. **Image prediction:** forward-solve each returned conductivity field on the sealed physical protocol and compare against measured voltages. This tests whether the image explains data independently of the completion module. **Physical recovery:** use registered target positions and same-frequency, independently measured material contrasts to report location, radius and regional S/m errors. Include blanks, off-centre and central inclusions, and mismatched electrode contacts. Select regularization on development phantoms for each method with the same tuning budget. Report uncertainty across independent setups or sessions.

A completion method that improves these three endpoints has made a stronger case for its practical value. If its image becomes sharper while it fails to predict measured channels or attenuates the target contrast, the useful application may instead be restricted to shape or localization under the tested conditions.

## References
{: #references }

1. Y. Shi, K. Yang, M. Wang, H. Su, B. Yang and F. Fu (2024). Inadequate Data Augmentation With Convolutional Neural Network in Brain Electrical Impedance Tomography. *IEEE Sensors Journal*, 24, 21490–21499. [Journal article](https://doi.org/10.1109/JSEN.2024.3400829)
2. A. Hauptmann (2017). Approximation of full-boundary data from partial-boundary electrode measurements. *Inverse Problems*, 33, 125017. [Journal article](https://doi.org/10.1088/1361-6420/aa8410) · [Author manuscript, Table 2](https://arxiv.org/pdf/1703.05550#page=20)
3. E. K. Murphy, A. Mahara and R. J. Halter (2017). Absolute Reconstructions Using Rotational Electrical Impedance Tomography for Breast Cancer Imaging. *IEEE Transactions on Medical Imaging*, 36, 892–903. [Journal article](https://doi.org/10.1109/TMI.2016.2640944) · [Author manuscript](https://pmc.ncbi.nlm.nih.gov/articles/PMC5512723/)
