---
title: When can multifrequency EIT distinguish materials?
summary: Spectral rank, a reproducible four-frequency example, and published tank measurements show how material spectra, spatial sensitivity, and contact calibration govern separation.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-29
permalink: /en/knowledge/eit/multifrequency-material-separation/
alternate_url: /knowledge/eit/multifrequency-material-separation/
series_order: 3
---

**Abstract.** Two materials can have similar conductivity at one frequency. If their responses change by different amounts at other frequencies, electrical impedance tomography (EIT) may be able to separate them. In an example designed to isolate spectral separation, the four frequencies, noise level, and true coefficients stay fixed. Increasing the angle between the two spectra from 5° to 40° reduces the relative root-mean-square error in the coefficients from 44.2% to 6.0%. Tank measurements also depend on how well the electrodes sense each target and whether contact or instrument response changes along the same spectral direction. A tank test should report material crosstalk, localization error, and artifacts in the empty tank.

<nav class="literature-toc" aria-label="In this note">
  <a href="#question">Research question</a><a href="#model">Spectral model</a><a href="#simulation">Four-frequency example</a><a href="#evidence">Published evidence</a><a href="#next">Tank validation</a><a href="#references">References</a>
</nav>

## 1. What if two materials look alike at one frequency?
{: #question }

Consider two identically shaped inclusions in a saline tank. A single-frequency reconstruction may show both locations while leaving the material identities ambiguous. If the sample conductivities are close around 10 kHz and diverge at lower or higher frequencies, the spectral variation provides another measurement direction. The specific task here is to recover the spatial distribution of each material from boundary voltages using spectra measured independently on samples. This requires two checks. The chosen frequencies must distinguish the materials, and the current patterns and electrode measurements must be sensitive to their locations. [1, §2](#ref-alberti) · [2, Figs. 2 and 6](#ref-malone)

The sample and tank measurements need comparable reference conditions. Temperature, salinity, contact, gain, and phase can vary across a sweep. If the instrument measures complex admittivity, the forward model can treat real and imaginary components under the same protocol and weight them by the measurement noise covariance. The four-frequency example below uses real-valued responses to isolate the spectral step. [2, §IV](#ref-malone) · [3, Figs. 6 and 8–10](#ref-yang)

## 2. Full spectral rank separates the components in data space
{: #model }

With known spectra, fixed geometry, and small perturbations, one class of linearized models separates the spectral response <span class="literature-math">s<sub>k</sub></span> of material <span class="literature-math">k</span> from its spatial coefficients <span class="literature-math">a<sub>k</sub></span>. In <span class="literature-math">S</span>, rows represent frequencies and columns represent materials. The columns of <span class="literature-math">A</span> contain the material maps. The spatial sensitivity <span class="literature-math">M</span> is shared across frequencies after the background normalization required by the model. The columns of the data <span class="literature-math">Y</span> correspond to frequencies, and <span class="literature-math">E</span> collects noise and unmodeled effects. [1, Eqs. 2.8 and 4.7](#ref-alberti)

<div class="literature-equation">
  <math display="block"><mi>Y</mi><mo>≈</mo><mi>M</mi><mi>A</mi><msup><mi>S</mi><mi>T</mi></msup><mo>+</mo><mi>E</mi></math>
</div>

When <span class="literature-math">S</span> has full column rank, the spectra can be unmixed in data space, and the spatial inverse problem with <span class="literature-math">M</span> can then be solved separately for each material. If two spectra are proportional at all selected frequencies, the data constrain only a weighted sum of the two material maps. If the spectra are nearly proportional, the spectral matrix can have full rank while small measurement errors produce large errors in the estimates. For the two material coefficients <span class="literature-math">a</span> along one common measurement direction, the pseudoinverse gives the bound below. Here <span class="literature-math">S<sup>†</sup></span> is the pseudoinverse and <span class="literature-math">σ<sub>min</sub></span> is the smallest singular value. If the errors are independent and have equal variance <span class="literature-math">η²</span>, the second equation gives the expected squared error in the two coefficients jointly. [1, §2.1](#ref-alberti)

<div class="literature-equation">
  <math display="block"><msub><mrow><mo>‖</mo><mover accent="true"><mi>a</mi><mo>^</mo></mover><mo>−</mo><mi>a</mi><mo>‖</mo></mrow><mn>2</mn></msub><mo>≤</mo><mfrac><msub><mrow><mo>‖</mo><mi>e</mi><mo>‖</mo></mrow><mn>2</mn></msub><msub><mi>σ</mi><mtext>min</mtext></msub></mfrac></math>
  <math display="block"><mi>𝔼</mi><msubsup><mrow><mo>‖</mo><mover accent="true"><mi>a</mi><mo>^</mo></mover><mo>−</mo><mi>a</mi><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo>=</mo><msup><mi>η</mi><mn>2</mn></msup><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mn>2</mn></munderover><mfrac><mn>1</mn><msubsup><mi>σ</mi><mi>i</mi><mn>2</mn></msubsup></mfrac></math>
</div>

In raw measurements, sensitivities can vary with frequency. The data may also be differenced or referenced before inversion. Let <span class="literature-math">D</span> represent the actual frequency transform and <span class="literature-math">W</span> whiten noise in the effective measurement space after that transform. For a separable model, compare frequency sets using <span class="literature-math">WDS</span>. For a nonseparable model, compare them using the full frequency-dependent Jacobian. Differencing can discard a material direction. For example, if two spectra share a flat component and have opposite slopes, removing the flat component makes the two columns exact negatives of each other. Spatial sensitivity still sets a limit. Full spectral rank cannot recover a target component in the null space of <span class="literature-math">M</span>. [1, §§2.1–2.3](#ref-alberti)

## 3. Why can the same four frequencies give sevenfold different errors?
{: #simulation }

Use four illustrative frequencies at 5, 10, 20, and 40 kHz. Construct two synthetic spectra from a shared flat unit vector and an orthogonal unit slope vector. The slope has opposite signs in the two spectra, so their lengths stay at one while the angle varies. The true coefficients are (0.65, 0.35). Independent zero-mean Gaussian errors with the same variance are added at each frequency, and the coefficients are estimated by unconstrained least squares. For each angle and noise level, 20,000 draws estimate the relative vector RMSE, obtained by taking the root mean squared vector error and dividing by the norm of the true coefficients. The spectra and response units are synthetic.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.png' | relative_url }}" width="1456" height="1078" alt="The top panels compare the two normalized spectra at 5-degree and 40-degree separation. The bottom panel shows coefficient estimation error dropping as the spectral angle increases under three noise levels." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 1. Similar spectra make the coefficient estimates unstable with the same four frequencies.</strong> The top panels use the same vertical scale for 5° and 40° spectral separation. The curves below follow from the least-squares error formula. Open markers show 20,000 noise draws per setting. The vertical error axis is logarithmic.</figcaption>
</figure>

At a dimensionless per-frequency noise standard deviation of 0.02, angles of 5°, 15°, and 40° give condition numbers of 22.9, 7.60, and 2.75, with corresponding relative vector RMSEs of **44.2%, 14.9%, and 6.0%**. With the smallest angle and highest noise tested, the RMSE exceeds the norm of the true coefficients even when the true spectra are known. The example holds the spatial measurement direction fixed, so the numbers describe spectral unmixing.

In a separate check without random noise, a fixed residual of magnitude 0.01 is added along the slope. It produces relative coefficient biases of **22.0%** at 5° and **2.8%** at 40°. Because the residual lies along the difference between the spectra, a goodness-of-fit check alone cannot detect the misattribution. Real electrode contact may vary along a different direction. Measuring the system's residual spectrum shows whether it overlaps the direction used to distinguish the materials. [Reproduction script]({{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.py' | relative_url }}) · [Full numeric CSV]({{ '/assets/images/knowledge/eit/multifrequency-material-separation/spectral-conditioning.csv' | relative_url }})

## 4. What do the published tank, model, and contact data show?
{: #evidence }

**A low-contrast band in an actual tank.** Malone and colleagues measured sample responses and then imaged a potato inclusion in a carrot-saline background using a 32-electrode tank at 16 frequencies from about 640 Hz to 1.29 MHz. Figures 2 and 6 show that the spectra are close over 30–80 kHz, where the single-frequency images also show low contrast. The direct spectral-fraction and weighted frequency-difference methods have comparable reported image metrics for this small, low-contrast target in Figure 7. The authors also demonstrate more complex simulated cases. The tank experiment informs frequency selection and image contrast. Quantitative material accuracy calls for independent validation. [2, §§IV.A and IV.D–G](#ref-malone)

**The model determines which errors can be removed.** Alberti and colleagues explicitly model contact impedance as inversely proportional to the background spectrum in their complete electrode model analysis. Under that condition, the first-order terms from small boundary deformations share the background's frequency dependence. Spectral operations can then separate several components. With only partial spectral information, the paper derives weighted combinations or components known up to a scale factor under specific assumptions. Recovering support and validating regional conductivity amplitudes are distinct experimental tasks. [1, §§2.2–2.3 and 4](#ref-alberti)

**Electrode contact has a spectrum of its own.** Yang and colleagues measured contact impedance over 10 Hz–1 MHz in 47 healthy volunteers. Head simulations based on these measurements and separate phantom experiments found that, in their setup, contact could alter high-frequency current distribution under an electrode and give rise to artifacts. At low frequencies, imbalance between measurement electrodes also produced voltage errors. The human measurements quantified contact impedance. The study shows why frequency selection should account for the instrument and boundary response along with the sample spectra. [3, Figs. 6, 8–10, and 12–14](#ref-yang)

## 5. How can a tank test verify material separation?
{: #next }

1. **Measure sample spectra and an empty tank first.** Use sample measurements that match the tank temperature and salinity. Repeat empty-tank and calibration measurements for voltage, gain, phase, and contact to estimate variation and correlations across frequencies and channels. Compare two equal-size frequency sets. One should separate the spectra under the estimated noise level. The other should sample a band where the spectra are close.
2. **Swap positions to test identity and localization separately.** Record an empty tank, each material alone, and both materials together. Swap their locations and vary depth across independent runs while holding the current protocol, acquisition budget, and spatial mesh fixed. Report material crosstalk and coefficient error in independently documented regions, alongside centroid displacement and empty-tank artifacts.
3. **Check whether contact changes create spurious materials.** Reproduce a contact perturbation while the materials stay fixed, then compare the spectra and maps before and after calibration. If well-separated frequencies reduce crosstalk while deep targets remain poorly localized, examine spatial sensitivity. If the empty tank already shows a change along the material-difference direction, investigate contact or instrument calibration first.

The test needs three observations. The spectra must be separable at the measured noise level, the boundary data must be sensitive to each target location, and a material-free control must establish how much of the response can occur without a material change. [Related note on single-electrode contact drift]({{ '/en/knowledge/eit/contact-impedance-drift/' | relative_url }})

## References
{: #references }

1. <span id="ref-alberti"></span> Alberti GS, Ammari H, Jin B, Seo JK, Zhang W. *The linearized inverse problem in multifrequency electrical impedance tomography*. SIAM Journal on Imaging Sciences, 2016, 9(4), 1525–1551. [Article](https://doi.org/10.1137/16M1061564) · [Full text](https://discovery.ucl.ac.uk/id/eprint/1503377/7/Jin_16M1061564.pdf)
2. <span id="ref-malone"></span> Malone E, Sato dos Santos G, Holder D, Arridge S. *Multifrequency electrical impedance tomography using spectral constraints*. IEEE Transactions on Medical Imaging, 2014, 33(2), 340–350. [Article](https://doi.org/10.1109/TMI.2013.2284966) · [Full text](https://ieeexplore.ieee.org/ielx7/42/6729093/06626670.pdf)
3. <span id="ref-yang"></span> Yang L, Dai M, Xu C, et al. *The frequency spectral properties of electrode-skin contact impedance on human head and its frequency-dependent effects on frequency-difference EIT in stroke detection from 10 Hz to 1 MHz*. PLOS ONE, 2017, 12(1), e0170563. [Article and figures](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0170563)
