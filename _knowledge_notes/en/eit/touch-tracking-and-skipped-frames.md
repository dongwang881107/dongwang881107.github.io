---
title: "Can a dropped frame change where EIT thinks a finger was?"
summary: "Trace a touch across four cells to see why a missing frame, a fast slide and a fresh contact call for different motion models."
topic: Electrical Impedance Tomography (EIT)
lang: en
updated: 2026-12-19
permalink: /en/knowledge/eit/touch-tracking-and-skipped-frames/
alternate_url: /knowledge/eit/touch-tracking-and-skipped-frames/
series_order: 13
---

A finger slides across cells A, B and C on a sensing surface. If the acquisition system drops the frame at B, only A and C remain in the record. Even when every surviving electrical impedance tomography (EIT) image puts the touch in the right place, a tracker may conclude that the finger left A earlier than it did.

**In brief.** [Huuhtanen and colleagues](https://doi.org/10.23919/Eusipco47968.2020.9287805) used mesh adjacency to reduce jitter in individual reconstructions. Tracking improved in simulations where the target moved between neighboring cells. We test the limits of that assumption with a four-cell example small enough to check every path. After we drop frame 3, a tracker that allows just one step between observations revises its estimate for frame 2 from A to B. Allowing two steps for the elapsed time recovers every retained position in this example. If the finger lifts and lands some distance away, the tracker faces a different question. How can it recognize the start of a new contact?

<nav class="literature-toc" aria-label="In this note">
  <a href="#question">Simulated motion</a><a href="#model">Path scores</a><a href="#results">Dropped frame</a><a href="#cross-check">Stretch test</a><a href="#design">Validation plan</a><a href="#references">References</a>
</nav>

## How did the target move in the original study?
{: #question }

Noise can make the peak of a reconstruction jump from one cell to another. If a target usually moves slowly, neighboring frames can help locate it. The difficulty is that a sudden jump can also reflect real motion, a dropped frame or an interruption in contact.

In [Section IV and Figures 2–4 of the paper](https://www.eurasip.org/Proceedings/Eusipco/Eusipco2020/pdfs/0001817.pdf), the authors simulated a small target in pyEIT. The forward mesh had 287 triangles and the reconstruction mesh had 152. The background conductivity was 1 S/m. The target occupied one forward mesh element and had a conductivity of 10 S/m. It started at a random location and moved to a randomly chosen neighboring element at each time step. The simulation used 16 boundary electrodes, with current driven through opposite electrodes and 12 voltage measurements per drive pattern.

The authors compared three ways to track the target. The first picked the peak of each linearized reconstruction. The second used a Kalman filter to update the conductivity field before finding its peak. The third treated **the cell containing the target** as the state of a hidden Markov model (HMM) and used the Viterbi algorithm to find the highest-scoring path through the entire sequence. The Kalman filter smoothed the conductivity estimates. The HMM constrained the movement of the target itself.

Each simulation ran for 500 frames, with 100 trials per noise level. Figures 3 and 4 show that the HMM had a lower mean squared error for the target center than either alternative at all five noise levels. Noise ranged from −100 to −20 dB in 20 dB increments, relative to the raw voltage <span class="literature-math">v</span>. The algorithms used the much smaller voltage difference <span class="literature-math">y = v − v₀</span>, with a noise-free empty-surface reference <span class="literature-math">v₀</span>. The signal-to-noise ratio of that difference therefore needs a separate calculation.

This experiment tested motion between adjacent elements. The two meshes also lack a one-to-one correspondence between elements. We still need to test what happens when the target skips a cell or several frames go missing in a row.

## How can one zero rule out the entire true path?
{: #model }

Following equations (7) and (10)–(14) and Algorithm 1 in the paper, let <span class="literature-math">H</span> be the linearized reconstruction matrix. Keep the positive part of the reconstruction at frame <span class="literature-math">t</span> and normalize it to assign a weight to each candidate cell.

<div class="literature-equation">
  <math display="block" aria-label="The weight of a cell is its positive response divided by the sum of all positive responses"><msub><mi>w</mi><mi>it</mi></msub><mo>=</mo><mfrac><msub><mrow><mo>[</mo><msub><mrow><mo stretchy="false">(</mo><mi>H</mi><msub><mi>y</mi><mi>t</mi></msub><mo stretchy="false">)</mo></mrow><mi>i</mi></msub><mo>]</mo></mrow><mo>+</mo></msub><mrow><munder><mo>∑</mo><mi>j</mi></munder><msub><mrow><mo>[</mo><msub><mrow><mo stretchy="false">(</mo><mi>H</mi><msub><mi>y</mi><mi>t</mi></msub><mo stretchy="false">)</mo></mrow><mi>j</mi></msub><mo>]</mo></mrow><mo>+</mo></msub></mrow></mfrac><mo>.</mo></math>
</div>

Here <span class="literature-math">[u]₊ = max(u, 0)</span>. Whenever the denominator is positive, the weights sum to 1. Treating them as posterior probabilities of location is a modeling assumption. If every response is zero or negative, normalization is undefined and a real system needs a separate rule for invalid frames. All the weights in our example are strictly positive so that we can isolate the effect of the motion constraint.

Write <span class="literature-math">Pₖᵢ</span> for the probability of moving from cell <span class="literature-math">k</span> to cell <span class="literature-math">i</span> in one step. The model allows the target to stay put or move to any cell that shares an edge or a vertex with its current cell. All allowed destinations are equally likely. Let <span class="literature-math">π</span> be the stationary distribution. The authors use Bayes’ rule to convert the weights into observation likelihoods. Factors common to every cell in a given frame cancel when we compare paths, leaving <span class="literature-math">wᵢₜ / πᵢ</span>.

Let <span class="literature-math">Dₜ(i)</span> be the best score so far for a path ending at cell <span class="literature-math">i</span>. With the stationary distribution as the initial prior, the first frame gives <span class="literature-math">D₁(i) = wᵢ₁</span>. At each subsequent frame we update the scores and record which predecessor gave each maximum.

<div class="literature-equation">
  <math display="block" aria-label="Divide the observation weight by the stationary probability and multiply by the largest product of predecessor score and transition probability"><msub><mi>D</mi><mi>t</mi></msub><mo stretchy="false">(</mo><mi>i</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><msub><mi>w</mi><mi>it</mi></msub><msub><mi>π</mi><mi>i</mi></msub></mfrac><munder><mo>max</mo><mi>k</mi></munder><mo>[</mo><msub><mi>D</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub><mo stretchy="false">(</mo><mi>k</mi><mo stretchy="false">)</mo><msub><mi>P</mi><mi>ki</mi></msub><mo>]</mo><mo>.</mo></math>
</div>

Suppose the true positions in two consecutive observations are A and C, and <span class="literature-math">P<sub>AC</sub> = 0</span>. Every path containing this transition scores zero. As long as some path has a positive score, the optimum must miss at least one of these two positions. Backtracking can change either the earlier estimate or the later one. This result applies when decoding the entire sequence. An online system that commits to each output as it goes can behave differently.

## Four cells, five frames and every possible path
{: #results }

Arrange A, B, C and D in a line. From A the target can stay or move to B with probability 1/2 each. From B it can move to A, B or C with probability 1/3 each. The other end is symmetric, giving a stationary distribution of <span class="literature-math">π = (2, 3, 3, 2) / 10</span>. The true sequence is **A, A, B, C, D**. Assign a weight of 0.97 to the correct cell in each frame and 0.01 to each of the other three. Picking the peak independently in every frame gives a perfect result.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths-en.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths-en.svg' | relative_url }}" width="660" height="446" alt="The full sequence is AABCD. When frame 3 is missing, one step changes frame 2 to B and two steps restore A. Lowering the weight of B in frame 2 makes the one-step path stay at A throughout." loading="lazy" decoding="async"></a>
  <figcaption>Figure 1 · A constructed four-cell example aligned by original frame number. Each row shows the best path over the retained frames. Dark cells mark errors and dashes mark missing observations. <a href="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths.csv' | relative_url }}">Scores for the true path, the best path and the runners-up</a>.</figcaption>
</figure>

**Step 1. Drop frame 3.** The true sequence becomes AACD. With one step per observation, the tracker cannot go directly from A to C, so the true path is impossible. Of the 256 candidates, **ABCD** is the unique winner with a score of about 0.028169. The runner-up, AAAA, scores about 0.001470. To keep C and D at the end, the tracker changes frame 2 to B despite its weight of just 0.01. It places the movement one frame too early.

**Step 2. Check the timestamps.** Assume the same transition rule applies at every physical time step and that losing a frame tells us nothing about location. Two steps elapsed between frames 2 and 4. For this gap alone, we sum over the possible intermediate states. Only B connects A to C in two steps.

<div class="literature-equation">
  <math display="block" aria-label="The only two-step route from A to C passes through B and has probability one sixth"><msub><mrow><mo stretchy="false">(</mo><msup><mi>P</mi><mn>2</mn></msup><mo stretchy="false">)</mo></mrow><mi>AC</mi></msub><mo>=</mo><msub><mi>P</mi><mi>AB</mi></msub><msub><mi>P</mi><mi>BC</mi></msub><mo>=</mo><mfrac><mn>1</mn><mn>6</mn></mfrac><mo>.</mo></math>
</div>

Now **AACD** is the unique winner. The matrix <span class="literature-math">P²</span> marginalizes over the unobserved state and lets us find the best path over the retained frames. On a general mesh, several intermediate routes may connect the same endpoints. Recovering both endpoints can still leave the location at the missing frame uncertain.

**Step 3. Change one observation.** Return to the incorrect one-step rule and change only the weights in frame 2 to (0.9799, 0.0001, 0.01, 0.01). This frame now favors A more strongly. All individual peaks remain unchanged, yet the best path becomes **AAAA**, missing both of the last two positions. Where the errors fall depends on the relative scores of competing paths. Scores rank candidates within each case. They do not give probabilities of correctness across experiments.

This numerical counterexample uses the structure of the published recurrence. The script enumerates all 1,024 full-length paths and 256 paths per dropped-frame case, checking scores and ties with exact fractions. It uses synthetic weights throughout. The performance curves in Figure 3 of the original paper remain a separate simulation result.

## What does a stable position mean on stretchable skin?
{: #cross-check }

[The MultiSoft hardware study](https://doi.org/10.1145/3264955) illustrates another way to use past observations. A participant holds the sensor at a fixed point and stretches it. When deformation begins, the system saves the preceding differential reading <span class="literature-math">δV*</span>. When the stretch ends, it uses the current reading <span class="literature-math">Vᵢ</span> to reset the baseline to <span class="literature-math">V<sub>H</sub> = Vᵢ − δV*</span>. While that baseline remains fixed, the difference at any subsequent frame <span class="literature-math">j</span> follows directly.

<div class="literature-equation">
  <math display="block" aria-label="The new difference equals the saved difference before deformation plus the voltage change since release"><msub><mi>V</mi><mi>j</mi></msub><mo>−</mo><msub><mi>V</mi><mi>H</mi></msub><mo>=</mo><mi>δ</mi><msup><mi>V</mi><mo>∗</mo></msup><mo>+</mo><mo stretchy="false">(</mo><msub><mi>V</mi><mi>j</mi></msub><mo>−</mo><msub><mi>V</mi><mi>i</mi></msub><mo stretchy="false">)</mo><mo>.</mo></math>
</div>

Setting <span class="literature-math">j = i</span> gives exactly the difference recorded before deformation. Suppose the contact moved during stretching and stayed at its new position after release. The new baseline could absorb the persistent change caused by the movement. This possibility follows from the update rule and needs a separate test. The original study asked participants to hold the same point throughout.

<figure class="literature-figure">
  <a href="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/stretch-en.svg' | relative_url }}"><img src="{{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/stretch-en.svg' | relative_url }}" width="660" height="337" alt="Mean distance from the estimate before stretching was 4.59 mm during stretching with a standard deviation of 1.86 mm, and 7.59 mm after release with a standard deviation of 3.22 mm." loading="lazy" decoding="async"></a>
  <figcaption>Figure 2 · Redrawn from <a href="https://doi.org/10.1145/3264955">Yoon et al., Section 8.1 and Figure 12</a>. Each horizontal line spans one standard deviation on either side of the mean. Distances use the estimated position before stretching as the reference.</figcaption>
</figure>

The study involved 15 participants. The analysis excluded trials in which the system misclassified the deformation. Mean distance from the pre-stretch estimate increased by 3.00 mm, from **4.59 mm** during stretching to **7.59 mm** after release. A 15 mm square centered on the estimated position before the stretch captured 96.4% of estimates during stretching and 92.7% after release. The authors attributed much of the increase in error to a brief interval of fewer than 10 frames immediately after release. Averaging over the whole sequence can hide the brief period when rapid recovery matters most to a controller.

The two studies used independent data. One constrained where a path could go and measured mean squared error against simulated ground truth. The other changed the reference for subsequent reconstructions and measured stability relative to the original grip. Together they suggest a useful control experiment. Move the contact precisely when the system has the strongest reason to keep it in place.

## How can we distinguish a dropped frame, a slide and a new contact?
{: #design }

We could adapt [the robotic arm and load cell from the previous note]({{ '/en/knowledge/eit/touch-location-and-force/' | relative_url }}) for a dynamic experiment. Use a common clock to record probe position, contact force, EIT frame numbers and each frame’s start and end times. When the sensor deforms, use optical markers to convert the robot’s laboratory coordinates into coordinates tied to the material.

1. **Vary sampling alone.** Remove one or more frames from the same slow, continuous trajectory. Compare framewise peaks, a fixed one-step HMM and a model using <span class="literature-math">Pᵐ</span> for gaps of m steps. Keep the original frame numbers and report errors before and after each gap separately.
2. **Vary speed alone.** Keep all frames and let the contact cross several cells in one sampling period. Only one period has elapsed. Use physical distance, elapsed time and training trajectories to estimate the range of possible transitions, then test at previously unseen speeds. After refining the mesh, check whether the model still allows the same physical speed.
3. **Lift and touch down again.** Use the force signal to mark the times of lift-off and renewed contact independently. Test a model that includes a no-contact state and reinitializes on contact. Record false detections while the probe is in the air, time to the first correct location and any spurious continuous slide between contacts.
4. **Move during stretching.** Compare a fixed grip with a sliding one. Keep trials with deformation classification errors and report the first 10 frames after release separately. Report both real-time outputs and estimates after full backtracking, specifying the delay allowed in frames.

**Conclusion.** When a track jumps, check the timestamps first. If frames went missing, use the number of physical steps that elapsed to determine which locations are reachable. If the timestamps are continuous, examine the allowed range of motion, the contact state and the baseline update. These checks reveal which real movements survive the smoothing.

[Note 12 · Location and force]({{ '/en/knowledge/eit/touch-location-and-force/' | relative_url }}) · [Electrode motion and conductivity changes]({{ '/en/knowledge/eit/electrode-motion-and-conductivity/' | relative_url }})

## References and reproducible calculations
{: #references }

1. Huuhtanen T, Lankinen A, Jung A. [Target Tracking on Sensing Surface with Electrical Impedance Tomography](https://doi.org/10.23919/Eusipco47968.2020.9287805). EUSIPCO 2020, 1817–1821, published in 2021. [Conference paper](https://www.eurasip.org/Proceedings/Eusipco/Eusipco2020/pdfs/0001817.pdf), equations (7) and (10)–(14), Algorithm 1, Figures 2–4.
2. Yoon SH, Paredes L, Huo K, Ramani K. [MultiSoft: Soft Sensor Enabling Real-Time Multimodal Sensing with Contact Localization and Deformation Classification](https://doi.org/10.1145/3264955). Proc. ACM IMWUT, 2018, 2(3), 145. Sections 6 and 8.1, Figures 11–12. [Author’s copy](https://sanghoy.com/research/MultiSoft/MultiSoft.pdf)
3. Arezoomand A, Baltzer H, Azhari F. [DecisioNova: An Open-source Miniaturized Development Board for EIT-based Robotic Skins](https://doi.org/10.1109/Humanoids58906.2024.10769959). Humanoids 2024, 858–865. Figure 7 shows the robotic arm and force measurement setup.

[Path enumeration script]({{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/check_paths.py' | relative_url }}) · [Exact scores and runners-up]({{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/paths.csv' | relative_url }}) · [Plotting script]({{ '/assets/images/knowledge/eit/touch-tracking-and-skipped-frames/draw_paths.py' | relative_url }}). Save both scripts in the same directory and run check_paths.py followed by draw_paths.py with Python 3.8 or later. Figure 2 uses only the published summary statistics.
