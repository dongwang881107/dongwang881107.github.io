---
title: "With a mean EIT location error of 0.57 mm, how accurate is the force estimate?"
summary: "Robot coordinates, load cell readings and a five-pixel example show what it takes to validate contact location, total force and pressure distribution separately."
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-19
permalink: /en/knowledge/eit/touch-location-and-force/
alternate_url: /knowledge/eit/touch-location-and-force/
series_order: 12
---

When a robotic hand picks up a paper cup, the controller needs to know where the fingers touch the cup and how much harder they can squeeze before the wall buckles. Electrical impedance tomography (EIT) can encode both readings in one image. The brightest pixel locates the contact, and its intensity can be converted to force. If the first reading is accurate to a fraction of a millimeter, how reliable is the second?

**In brief.** In [a hydrogel skin experiment by Arezoomand and colleagues](https://doi.org/10.1109/Humanoids58906.2024.10769959), a neural network achieved a mean localization error of **0.57 mm**. The same study found that the network tended to underestimate contact force, with a reported maximum force error of about **−1.17 N**. The first figure averages distances. The second describes an extreme case and retains the sign of the error. To judge whether the image can guide force control, we need to know how the researchers calibrated intensity, where they tested it and what the load cell actually measured.

<nav class="literature-toc" aria-label="In this note">
  <a href="#question">Contact labels</a><a href="#model">Location and intensity</a><a href="#results">Measurements</a><a href="#cross-check">Other studies</a><a href="#design">Validation plan</a><a href="#references">References</a>
</nav>

## What ground truth does a single press provide?
{: #question }

In the DecisioNova experiment, a 7 mm diameter indenter pressed on a 70 mm × 70 mm sheet of hydrogel. The system injected current at 50 kHz through each adjacent pair of the 16 boundary electrodes in turn. For each injection, it measured the other 13 adjacent pairs that shared neither drive electrode, yielding 208 impedance readings per frame. The researchers used the untouched skin as a reference and recorded the electrical signals alongside the robot coordinates and load cell output. [Section III and Figures 5–7](https://doi.org/10.1109/Humanoids58906.2024.10769959)

The robot controlled indentation depth. Tiny air bubbles in the hydrogel and constraints at the edges made the sheet stiffer in some places than in others. **The same indentation depth could therefore produce different forces.** The researchers used the total force measured by the load cell to construct each training label. They placed a blurred disk of fixed size at the indenter coordinates on a black 140 × 140 image. Intensity ranged from zero at no load to full brightness at 5.6 N. A fully connected layer produced an initial image, which a U-Net–like architecture then refined.

The label leaves an important degree of freedom. If <span class="literature-math">p(r)</span> denotes the normal pressure across the contact area, the total normal force is

<div class="literature-equation">
  <math display="block" aria-label="Total force is the integral of pressure over the contact area"><mi>F</mi><mo>=</mo><msub><mo>∫</mo><mi>Ω</mi></msub><mi>p</mi><mo stretchy="false">(</mo><mi>r</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>A</mi><mo>.</mo></math>
</div>

Move some pressure from the center of the disk toward its rim while keeping the integral constant. The load cell still reads the same total force, and the indenter can stay at the same coordinates. Two contacts with different peak pressures can thus produce identical training labels. The electrical signals might distinguish the contacts, but the labels alone cannot validate the reconstructed pressure at each pixel.

## Why can the peak stay put as intensity changes?
{: #model }

Consider a grayscale image <span class="literature-math">s</span> with a single peak. Pixel <span class="literature-math">i</span> has coordinates <span class="literature-math">rᵢ</span>. We locate the contact at the brightest pixel. To isolate the effect of intensity, this worked example uses a simple linear rule for force. We multiply the peak intensity by the full-scale force <span class="literature-math">F₀</span>.

<div class="literature-equation">
  <math display="block" aria-label="The brightest pixel gives the location. Peak intensity times full-scale force gives the force estimate."><msub><mi>i</mi><mo>∗</mo></msub><mo>=</mo><munder><mtext>arg max</mtext><mi>i</mi></munder><mspace width="0.25em"/><msub><mi>s</mi><mi>i</mi></msub><mo>,</mo><mspace width="0.7em"/><mover><mi>F</mi><mo>^</mo></mover><mo>=</mo><msub><mi>F</mi><mn>0</mn></msub><msub><mi>s</mi><msub><mi>i</mi><mo>∗</mo></msub></msub><mo>.</mo></math>
</div>

Now transform every pixel according to <span class="literature-math">s′ᵢ = a sᵢ + b</span>. With <span class="literature-math">a > 0</span> and no clipping, the ordering of all pixel values stays the same. The estimated contact stays in place, while the estimated force changes by

<div class="literature-equation">
  <math display="block" aria-label="The change in estimated force is the sum of gain and offset contributions."><mi>Δ</mi><mover><mi>F</mi><mo>^</mo></mover><mo>=</mo><mo stretchy="false">(</mo><mi>a</mi><mo>−</mo><mn>1</mn><mo stretchy="false">)</mo><mover><mi>F</mi><mo>^</mo></mover><mo>+</mo><mi>b</mi><msub><mi>F</mi><mn>0</mn></msub><mo>.</mo></math>
</div>

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-location-and-force/peaks-en.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-location-and-force/peaks-en.svg' | relative_url }}" width="660" height="345" alt="The reference peak is 0.50. A gain of 0.8 leaves the peak in place and lowers the force reading from 2.80 to 2.24 N. Shifting the profile one pixel to the right changes only the location." loading="lazy" decoding="async"></a>
  <figcaption>Figure 1 · A synthetic five-pixel profile. Green marks the peak. The pixel spacing is 0.5 mm and the full-scale force is 5.6 N. <a href="{{ '/assets/images/knowledge/eit/touch-location-and-force/force.csv' | relative_url }}">View the inputs and results</a>.</figcaption>
</figure>

The second row has zero position error and a force error of **−0.56 N**. The third gives the exact force but misses the location by half a millimeter. Five pixel values suffice to show that the position error alone cannot bound the force error. This example leaves open what caused the measured bias in the hydrogel experiment.

## Reading Figures 9 and 10 of the hydrogel study
{: #results }

**Localization.** The researchers indented the skin to depths of 2.5, 3.0 and 3.5 mm at each point on a 7 × 7 grid. They compared the coordinates of the image peak with the robot coordinates, first converting both finite element reconstructions to the same image dimensions as the network output. For the sparsity-based method, minimizing mean localization error gave a regularization parameter of <span class="literature-math">λ = 0.001</span> and a prior matrix exponent of <span class="literature-math">p = 0.2</span>. [Sections IV-B and IV-C, pp. 862–864](https://doi.org/10.1109/Humanoids58906.2024.10769959)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-location-and-force/position-en.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-location-and-force/position-en.svg' | relative_url }}" width="660" height="316" alt="Mean localization errors in the same experiment were 4.84 mm for sparse reconstruction, 9.37 mm for back-projection and 0.57 mm for the neural network." loading="lazy" decoding="async"></a>
  <figcaption>Figure 2 · The three means reported by <a href="https://doi.org/10.1109/Humanoids58906.2024.10769959">Arezoomand et al., Section IV-C, p. 863</a>. Figure 10 in the paper maps the network’s errors across the skin, with larger errors near the center.</figcaption>
</figure>

Spanning 70 mm with 140 pixels gives a sampling interval of 0.5 mm. The mean error of 0.57 mm amounts to about 1.14 pixel spacings. The center of a 7 mm spot can be located quite precisely. To find out whether the system can distinguish two contacts 1 mm apart, we would need to vary the distance between two indenters and measure how often the system resolves them.

**Force measurement.** At each of 49 locations, the indenter advanced at 0.02 mm/s to a depth of 3.5 mm while the researchers collected 100 paired readings. The colors in Figure 9 of the paper have two distinct meanings. The finite element methods display fractional resistivity change <span class="literature-math">Δρ/ρ₀</span>, which the researchers calibrated to force by linear regression. The network already encodes force in grayscale, so the authors read force directly. Comparing shades across rows would mix the effects of the color scales with the sensor response. [Section IV-D and Figure 9](https://doi.org/10.1109/Humanoids58906.2024.10769959)

- For sparse reconstruction and back-projection, the authors averaged the maximum calibration errors across four repetitions and reported **+0.30 N** and **+0.08 N**, respectively.
- With the direct network readout, the reported maximum force error was about **−1.17 N**. The paper also gives a mean measured force of **2.84 N** at a central indentation of 3.5 mm. It does not pair that mean with the network’s extreme error in a single observation, so those numbers cannot establish a relative error for an individual press.

Which method would measure force most accurately during routine grasping? To answer that question, we still need a comparison that gives each method the same opportunity for calibration and reports mean absolute error, signed bias and upper quantiles of absolute error on the same held-out trials. The reported maxima alone cannot establish that ranking.

## What did two other studies test?
{: #cross-check }

**How far can coordinate prediction alone take us?** [Huuhtanen and Jung](https://doi.org/10.1109/MLSP49062.2020.9231818) report results in Table 4 for a single circular anomaly in a unit disk. They simulated 200 frames at each of 287 mesh element centers, with 192 inputs from opposite-pair current injection. Their four-hidden-layer regression network R4 achieved a mean position error of 0.0203 in unit-disk coordinates, compared with 0.1112 for one-step Gauss–Newton. The experiment shows that a network can learn to predict coordinates directly. There were no force labels. An 80/20 split of the 57,400 frames also leaves open whether any validation locations appeared in training.

**When did the force gauge take a reading?** In [MultiSoft, Section 7.1](https://doi.org/10.1145/3264955), Yoon and colleagues tested a 10 × 10 grid on a 15 cm square sensor. They reported a mean localization error of 5.21 mm with a standard deviation of 3.02 mm. The gauge recorded the force at the instant the system detected contact. This force averaged 1.55 N and ranged from 0.92 to 2.8 N. It tells us how hard one must press to trigger a response. It leaves the accuracy of continuous force readings after activation untested.

Each study used its own simulations or physical measurements. Together they show which reference each metric requires. Ranking the studies by unit-disk distances, millimeter errors on hydrogel and activation forces in newtons would obscure those distinctions.

## How should we validate a system that reports both location and force?
{: #design }

Start with the data split. DecisioNova scanned a 57 × 57 grid six times, with one extra hover reading per row. The layout in Figure 7 gives <span class="literature-math">6 × (57² + 57) = 19,836</span> records, including 342 hover readings. The reported 80/10/10 split leaves unclear whether the researchers kept entire spatial regions, scans or independent sheets of skin in separate sets. [Figures 6 and 7 and Section III-E](https://doi.org/10.1109/Humanoids58906.2024.10769959)

**A proposed diagnostic experiment.** Freeze the reconstruction model. Run the same force calibration twice on each predicted image, first with the robot coordinates and then with the network’s estimated coordinates. Extract features from a neighborhood of the same size around each supplied point. The difference between the two force estimates reveals how much the readout depends on the inferred location. If performance near the edge deteriorates only with the estimated coordinates, examine how position error propagates into force. If regional bias persists with the true coordinates, inspect the material response and calibration curve first.

1. Fit a global calibration curve on the training region. Compare it with a model whose gain and offset vary smoothly across the surface. Freeze both and test them separately on a contiguous held-out region, an entirely new scan and a different sheet of skin. Report the sample count for each test.
2. Record position and force errors together for each press. Report the mean and 95th percentile of absolute error by center versus edge, load range and loading versus unloading. Estimate uncertainty across whole presses or independent sheets, keeping adjacent frames together.
3. To validate a pressure map, vary the indenter shape while holding total force constant. Check contact area and peak pressure with an independent, spatially registered pressure array. If only total force is available as a reference, limit the claim to total force.

**Conclusion.** The 0.57 mm figure tells us how precisely the system located the center of a single contact. Using the same image for force control requires independent presses to check the conversion from brightness to newtons. The next note examines a different source of error. Even when every frame points to the correct location, the estimated trajectory can go wrong.

[Note 11 · Independent constraints from held-out voltages]({{ '/en/knowledge/eit/ktc2023-held-out-protocol-rank/' | relative_url }}) · [Note 13 · EIT tracking and skipped frames]({{ '/en/knowledge/eit/touch-tracking-and-skipped-frames/' | relative_url }})

## References and reproducible calculations
{: #references }

1. Arezoomand A, Baltzer H, Azhari F. [DecisioNova: An Open-source Miniaturized Development Board for EIT-based Robotic Skins](https://doi.org/10.1109/Humanoids58906.2024.10769959). Humanoids 2024, 858–865. Figures 5–10, Sections III and IV.
2. Huuhtanen T, Jung A. [Anomaly Location Detection with Electrical Impedance Tomography Using Multilayer Perceptrons](https://doi.org/10.1109/MLSP49062.2020.9231818). MLSP 2020, 1–6. Section 4, Table 4. [Author manuscript PDF](https://aaltodoc.aalto.fi/server/api/core/bitstreams/37cf806f-80f6-483d-a97c-b4e014e507af/content)
3. Yoon SH, Paredes L, Huo K, Ramani K. [MultiSoft: Soft Sensor Enabling Real-Time Multimodal Sensing with Contact Localization and Deformation Classification](https://doi.org/10.1145/3264955). Proc. ACM IMWUT, 2018, 2(3), 145. Section 7.1. [Authors’ full text](https://sanghoy.com/research/MultiSoft/MultiSoft.pdf)

[Download the Python script]({{ '/assets/images/knowledge/eit/touch-location-and-force/check_force.py' | relative_url }}) · [Five-pixel inputs and results]({{ '/assets/images/knowledge/eit/touch-location-and-force/force.csv' | relative_url }}). Run the script with Python 3.8 or later to generate both figures in English and Chinese and the data table. Figure 2 uses the published means. The script contains no individual trial records.
