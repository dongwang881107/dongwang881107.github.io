---
title: Where can EIT localize a change when the event time is known?
summary: Deep local field potential triggers, event-aligned averaging, and studies using cortical arrays or parallel depth electrodes show what timing, hotspot coordinates, and independent spatial validation can establish.
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-11-29
permalink: /en/knowledge/eit/event-triggered-localization/
alternate_url: /knowledge/eit/event-triggered-localization/
series_order: 6
---

**Abstract.** When an external sensor supplies the event time, electrical impedance tomography (EIT) can align weak boundary signals across events and estimate where an average change occurs for that event class. Hannan and colleagues aligned rat hippocampal spikes using local field potentials (LFPs), acquired different current drive patterns in separate seizures, and reconstructed event-averaged images from a cortical array. The reconstructed group mean depth was approximately 3.2 mm, compared with a nominal probe target depth of 2.8 mm. Individual depths varied considerably in the original table. The experiment supports localization of a functional hotspot under its specific setup. Detecting a single event and validating absolute position or conductivity amplitude each require a dedicated test.

<nav class="literature-toc" aria-label="In this note">
  <a href="#question">Research question</a><a href="#model">Conditional averaging</a><a href="#results">Localization results</a><a href="#evidence">Published evidence</a><a href="#design">Validation design</a><a href="#references">References</a>
</nav>

## 1. What does an external timing trigger provide?
{: #question }

An EIT frame requires multiple combinations of current drive and voltage readout. When a change occurs faster than the instrument cycles through those combinations, an external sensor can supply a time zero for each repeat event. Voltages from different events can then be combined at the same relative time. This works with repeatable events and a clearly defined alignment procedure. It answers a specific question about the location of the average change following a known event of a given class.

Three limitations matter. First, the external trigger supplies the event time. To evaluate autonomous EIT detection, withhold that information from the algorithm. Second, when different drive patterns come from separate sets of seizures, the retained events need comparable distributions across those sets. Third, localization can depend on atlas registration, display thresholds, and the electrode model. A nominal probe coordinate, a local electrical potential, and the actual three-dimensional conductivity field each describe a different spatial quantity.

## 2. Can multiple drive patterns measure one average field?
{: #model }

Let <span class="literature-math">d<sub>jk</sub></span> be the recording for event <span class="literature-math">k</span> under drive pattern <span class="literature-math">j</span>, at time <span class="literature-math">τ</span> relative to the trigger. In a linear approximation, <span class="literature-math">J<sub>j</sub></span> is the sensitivity for that pattern, <span class="literature-math">x<sub>jk</sub></span> is the true change field, and <span class="literature-math">e<sub>jk</sub></span> collects measurement and modeling errors. For the events retained under pattern <span class="literature-math">j</span>, write <span class="literature-math">μ<sub>j</sub></span> for the conditional mean field and <span class="literature-math">η<sub>j</sub></span> for the mean error. If the solver fits every pattern using one common field <span class="literature-math">μ</span>, the residual satisfies

<div class="literature-equation">
  <math display="block"><msub><mi>d</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub><mo>≈</mo><msub><mi>J</mi><mi>j</mi></msub><msub><mi>x</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub><mo>+</mo><msub><mi>e</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub></math>
  <math display="block"><msub><mover accent="true"><mi>d</mi><mo>¯</mo></mover><mi>j</mi></msub><mo>−</mo><msub><mi>J</mi><mi>j</mi></msub><mi>μ</mi><mo>≈</mo><msub><mi>J</mi><mi>j</mi></msub><mo>(</mo><msub><mi>μ</mi><mi>j</mi></msub><mo>−</mo><mi>μ</mi><mo>)</mo><mo>+</mo><msub><mi>η</mi><mi>j</mi></msub></math>
</div>

Averaging more repeats can reduce some random noise. A systematic term can persist if the drive groups differ in event type, amplitude, or baseline drift. When selecting events or channels by the strength of the observed EIT signal, check whether the selection shifts the conditional mean error. Timing alignment imposes another limit. Trigger jitter can smooth a brief peak, while the image output interval only specifies when each image is calculated.

## 3. What did the rat hippocampal experiment localize?
{: #results }

Hannan and colleagues measured boundary responses with a 54-electrode cortical array and used deep LFP recordings to select and align spikes. The team recorded 162 seizures across five rats, with one EIT drive pattern per seizure. Spikes of the same class were first aligned and averaged within each seizure. The authors then combined the per-seizure drive records for reconstruction. The drive patterns used in 53 seizures showed the significant in-phase impedance change defined by the authors. In those records, the maximum impedance decrease was 0.041 ± 0.013%. The denominator is the number of seizure records. The independent statistical unit remains the animal or a controlled recording session. [1, §§2.6–3.3](#ref-hannan)

Images were calculated every 1 ms. The reported temporal resolution of boundary-signal demodulation was about 2 ms. Figure 5 shows t-score maps relative to the LFP peak. A local hotspot is visible at −2 ms and peaks at 0 ms. The five individual centroid depths at the peak were 3.2, 2.9, 3.8, 3.5, and 2.6 mm, with a reported mean of about 3.2 mm. The nominal probe depth of 2.8 mm assumes no swelling of the brain surface. The resulting group mean difference of 0.4 mm is a one-dimensional depth comparison under that assumption. Individual discrepancies and actual three-dimensional localization error require separate assessment. [1, Figs. 5–7 and Table 1](#ref-hannan)

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/event-triggered-localization/triggered-localization-depth.png' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/event-triggered-localization/triggered-localization-depth.png' | relative_url }}" width="1196" height="598" alt="Dot plot showing EIT hotspot centroid depths for five rats compared with a shared nominal probe depth. Individual centroid depths range from 2.6 to 3.8 millimeters." loading="lazy" decoding="async"></a>
  <figcaption><strong>Figure 1. Individual reconstructed depths at the peak and the nominal probe position.</strong> Redrawn from Table 1 of Hannan and colleagues. The dashed line marks the nominal design position, and the solid line marks the reported group mean. Segments show differences from the nominal depth along one axis. Actual probe positions in individual animals were unavailable for this plot.</figcaption>
</figure>

## 4. How does parallel acquisition compare?
{: #evidence }

Witkowska-Wrobel and colleagues used frequency-division multiplexing with depth and subdural electrodes to collect drive patterns in parallel during the same seizure in pigs. Their reconstruction targeted slow impedance responses on the scale of seconds. The paper reports 37 seizures with a localizable onset in three pigs, comprising 23 focal seizures and 14 that secondarily generalized. The onset hotspot was 9 ± 1.5 mm from the induction cannula and 7.5 ± 1.1 mm from the nearest stereo-EEG (SEEG) contact. The study reports means with 95% confidence limits. Parallel acquisition reduced the need to assemble drive patterns across seizures. The electrode layout, response timescale, and spatial reference differ from the rat study, so the distances should be interpreted within each study. [2](#ref-witkowska)

Baseline and post-mortem controls in the rat experiment support an association between the significant hotspot and the recorded event. The supplement also shows a case without clear impedance change when the drive electrodes were far from the recording probe. The depth probe supplied a reference for functional localization. It may alter local current flow, and the forward model did not explicitly represent it. The evidence suggests an order for validation. First establish that the signal is observable, then assess hotspot location, and finally use an independent measurement of the same physical quantity to validate conductivity amplitude. [1, §4.1 and Supplementary Fig. S2](#ref-hannan)

## 5. How can the timing and spatial endpoints be tested?
{: #design }

Start with a tank of known geometry. Use an external clock to control a localized conductive change and independently record its location with images in fixed coordinates or with a positioning device. Compare parallel acquisition within an event against drive patterns cycled across events. Give both methods the same current and measurement budget. Include irregular intervals, low-contrast targets, and sham operations near the boundary. Set channel selection, thresholds, and the background reference during development. On final evaluation, report missed detections, false hotspots, localization error, timing error, output latency, and regional statistics.

In an experiment on functional localization given a known trigger, the recorded event time can be an input. To test autonomous detection, give the algorithm continuous raw voltages and reserve the independent times for final scoring. Pair drive patterns by physical event identifier and summarize results by phantom or independent recording session. This tests whether parallel excitation reduces localization bias from mismatched event distributions at the same acquisition budget.

**Conclusion.** An external time trigger helps reveal weak signals. Reliable hotspot localization depends on whether the drive patterns sample comparable event states and on the independent physical reference used to validate position.

## References
{: #references }

1. <span id="ref-hannan"></span> Hannan S, Faulkner M, Aristovich K, Avery J, Walker MC, Holder DS. *In vivo imaging of deep neural activity from the cortical surface during hippocampal epileptiform events in the rat brain using electrical impedance tomography*. NeuroImage, 2020, 209, 116525. [Full text](https://discovery.ucl.ac.uk/id/eprint/10089720/) · [Supplement](https://ars.els-cdn.com/content/image/1-s2.0-S1053811920300124-mmc1.pdf)
2. <span id="ref-witkowska"></span> Witkowska-Wrobel A, Aristovich K, Crawford A, Perkins JD, Holder D. *Imaging of focal seizures with Electrical Impedance Tomography and depth electrodes in real time*. NeuroImage, 2021, 234, 117972. [Full text](https://doi.org/10.1016/j.neuroimage.2021.117972)
