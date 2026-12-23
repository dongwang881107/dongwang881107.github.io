// Run with Node.js 22+ from the repository root: node --test tools/test_eit_solver.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createExperimentSolver, solveComparison } from '../assets/eit-lab/solver.js';

const study = JSON.parse(readFileSync(new URL(
  '../assets/images/knowledge/eit/contact-impedance-drift/contact-drift-results.json', import.meta.url
), 'utf8'));

function close(actual, expected, label) {
  const tolerance = 1e-12 + 1e-10 * Math.abs(expected);
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: got ${actual}, expected ${expected}`);
}

function stable(frame) {
  assert.equal(frame.artifactRmsSm, 0);
  assert.ok(frame.differenceMv.flat().every(value => value === 0));
  assert.ok(frame.reconstruction.every(value => value === 0));
}

for (const [index, reference] of study.meshSweep.entries()) {
  test(`E4 drift and restored contact, ${reference.triangles} elements`, () => {
    const scale = index + 1;
    const solver = createExperimentSolver({ radialLayers: 6 * scale, edgesPerSpacing: 4 * scale });
    const { mesh, protocol, cases: { A, B } } = solver.solveComparison(study.parameters);
    assert.equal(mesh.points.length, reference.nodes);
    assert.equal(mesh.triangles.length, reference.triangles);
    assert.equal(protocol.channelCount, reference.channels);
    stable(A);
    const differences = B.differenceMv.flat();
    close(Math.hypot(...differences) / Math.sqrt(differences.length), reference.voltageRmsBMv, 'voltage RMS');
    close(B.artifactRmsSm, reference.reconstructedChangeRmsBSm, 'artifact RMS');
    const peak = B.reconstruction.reduce((a, b) => Math.abs(a) >= Math.abs(b) ? a : b);
    close(peak, reference.peakAbsoluteChangeB.valueSm, 'signed peak');

    const reset = solver.solveComparison({ ...study.parameters, driftZ: study.parameters.baseZ });
    stable(reset.cases.A);
    stable(reset.cases.B);
    if (reference.triangles === study.controls.lowerContactImpedance.triangles) {
      const lower = study.controls.lowerContactImpedance;
      const changed = solver.solveComparison({ ...study.parameters, driftZ: lower.finalContactImpedanceOhmM2 });
      stable(changed.cases.A);
      close(changed.cases.B.artifactRmsSm, lower.reconstructedChangeRmsBSm, 'lower contact RMS');
    }
  });
}

// The dense solver identified by study.solverSha256, on the default 384 elements.
// Each row gives the first voltage (mV) and relative errors (%) when changing
// the forward model or the inverse model while keeping the other model at CEM.
const denseReference = [
  ['adjacent', 'cem',   -7.104604773080146, 16.06226455884824, 16.06226455884824],
  ['adjacent', 'shunt', -6.445122900260063, 18.662729669637965, 16.662737521873687],
  ['adjacent', 'gap',   -8.43576711376317, 20.321909400103948, 21.324676341619202],
  ['opposite', 'cem',   16.485344593928165, 16.940325825329875, 16.940325825329875],
  ['opposite', 'shunt', 15.626017237364838, 18.740078351272686, 17.731786297458548],
  ['opposite', 'gap',   17.97069486362633, 20.15914621197073, 20.240325626271947],
  ['skip4', 'cem',      20.430915841031364, 17.089224897042712, 17.089224897042712],
  ['skip4', 'shunt',    19.545778450910586, 18.758830292946367, 17.5768698810573],
  ['skip4', 'gap',      21.917456069676785, 19.3161977885655, 20.295891755997417],
];

for (const [protocol, modelA, voltage, forwardError, inverseError] of denseReference) {
  test(`${protocol} with ${modelA} vs CEM`, () => {
    const settings = { experiment: 'models', protocol, modelA, modelB: 'cem', baseZ: 0.005, x: 0.035, y: 0.0225 };
    const forward = solveComparison({ ...settings, mode: 'forward' });
    const inverse = solveComparison({ ...settings, mode: 'inverse' });
    close(forward.cases.A.voltageMv[0][0], voltage, 'first voltage');
    close(forward.cases.A.relativeErrorPercent, forwardError, 'forward comparison');
    close(inverse.cases.A.relativeErrorPercent, inverseError, 'inverse comparison');
    assert.deepEqual(inverse.cases.A.voltageMv, inverse.cases.B.voltageMv);
    assert.deepEqual(forward.cases.B.reconstruction, inverse.cases.B.reconstruction);
  });
}

const comparison = { experiment: 'algorithms', protocol: 'adjacent', baseZ: 0.005, x: 0.035, y: 0.0225 };
const rms = array => Math.hypot(...array) / Math.sqrt(array.length);

test('the algorithm comparison uses the original CEM inverse at zero noise and default λ', () => {
  const { cases: { A, B }, measurement } = solveComparison({ ...comparison, noisePercent: 0, methodB: 'tikhonov' });
  const reference = solveComparison({ ...comparison, experiment: 'models', mode: 'inverse', modelA: 'cem', modelB: 'cem' });
  assert.equal(measurement.noiseRmsMv, 0);
  assert.deepEqual(A.voltageMv, reference.cases.A.voltageMv);
  assert.deepEqual(A.reconstruction, reference.cases.A.reconstruction);
  assert.deepEqual(B.reconstruction, A.reconstruction);
  close(A.fitResidualMv, A.cleanResidualMv, 'zero noise');
});

test('the same seed and protocol reproduce one shared observation with the requested noise RMS', () => {
  const settings = { ...comparison, seed: 12345, noisePercent: 2, protocol: 'opposite' };
  const { cases: { A, B }, measurement } = solveComparison(settings);
  const { cleanMv, noiseMv, noiseRmsMv } = measurement;
  assert.deepEqual(A.voltageMv, B.voltageMv);
  assert.deepEqual(A.currentDensityApm2, B.currentDensityApm2);
  const clean = cleanMv.flat();
  const noise = noiseMv.flat();
  close(rms(noise), 0.02 * rms(clean), 'noise ratio');
  close(rms(noise), noiseRmsMv, 'noise RMS');
  const measured = A.voltageMv.flat();
  measured.forEach((v, i) => close(v, clean[i] + noise[i], 'observation'));
  for (const frame of [A, B]) {
    const predicted = frame.fittedMv.flat();
    close(frame.cleanResidualMv, rms(predicted.map((v, i) => v - clean[i])), 'clean residual');
    close(frame.fitResidualMv, rms(predicted.map((v, i) => v - measured[i])), 'fit residual');
  }
  const swapped = solveComparison({ ...settings, methodA: 'noser', methodB: 'tikhonov' });
  assert.deepEqual(swapped.measurement.noiseMv, noiseMv);
  assert.notDeepEqual(A.reconstruction, B.reconstruction);
  assert.deepEqual(swapped.cases.A.reconstruction, B.reconstruction);
  assert.deepEqual(swapped.cases.B.reconstruction, A.reconstruction);
  const tuned = solveComparison({ ...settings, lambdaA: 0.3 });
  assert.notDeepEqual(tuned.cases.A.reconstruction, A.reconstruction);
  assert.deepEqual(tuned.cases.B.reconstruction, B.reconstruction);
  const resampled = solveComparison({ ...settings, seed: 12346 });
  assert.deepEqual(resampled.measurement.cleanMv, cleanMv);
  assert.notDeepEqual(resampled.measurement.noiseMv, noiseMv);
});

// Replay from the public export in observation space, without using the
// solver's Gram matrix, factorization or gradient implementation.
test('exported coefficients satisfy both regularized normal equations and Landweber updates', () => {
  const settings = { ...comparison, protocol: 'skip4', lambdaA: 0.02, lambdaB: 0.085 };
  const { cases, measurement, verification } = JSON.parse(JSON.stringify(solveComparison(settings)));
  const J = measurement.jacobianVPerSm;
  const columns = J[0].map((_, j) => J.map(row => row[j]));
  assert.equal(columns.length, 37);
  const baseline = measurement.baselineMv.flat();
  const r = cases.A.voltageMv.flat().map((v, i) => (v - baseline[i]) / 1000);
  const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
  const gradient = c => {
    const residual = J.map((row, i) => r[i] - dot(row, c));
    return columns.map(column => dot(column, residual));
  };
  const norms = columns.map(column => Math.hypot(...column));
  const mean = norms.reduce((a, b) => a + b, 0) / norms.length;
  for (const [side, { algorithm }] of Object.entries(cases)) {
    const g = gradient(algorithm.coefficients);
    const penalty = verification.spectralScale * settings['lambda' + side] ** 2;
    g.forEach((v, i) => close(v, penalty * (side === 'A' ? 1 : norms[i] / mean) * algorithm.coefficients[i], 'stationarity'));
  }
  const iteration = solveComparison({ ...settings, methodA: 'landweber', methodB: 'landweber', iterationsA: 1, iterationsB: 25 });
  const step = 1 / Math.max(...columns.map(a => columns.reduce((sum, b) => sum + Math.abs(dot(a, b)), 0)));
  close(step, iteration.cases.A.algorithm.step, 'step');
  let coefficients = columns.map(() => 0);
  for (let k = 1; k <= 25; k++) {
    coefficients = gradient(coefficients).map((v, i) => coefficients[i] + step * v);
    if (k !== 1 && k !== 25) continue;
    const frame = iteration.cases[k === 1 ? 'A' : 'B'];
    coefficients.forEach((v, i) => close(frame.algorithm.coefficients[i], v, 'iteration ' + k));
  }
  assert.notDeepEqual(iteration.cases.A.reconstruction, iteration.cases.B.reconstruction);
});

test('the linked 4% noise example separates fitting error from reconstruction error', () => {
  const { cases: { A, B } } = solveComparison({
    ...comparison, methodA: 'tikhonov', methodB: 'tikhonov', lambdaA: 0.003, lambdaB: 0.02, noisePercent: 4, seed: 42,
  });
  assert.ok(A.fitResidualMv < B.fitResidualMv);
  assert.ok(A.cleanResidualMv > B.cleanResidualMv);
  assert.ok(A.relativeErrorPercent > B.relativeErrorPercent);
});

test('reject invalid reconstruction, noise and early stopping settings', () => {
  for (const invalid of [
    { methodA: 'unknown' }, { lambdaA: 0 }, { lambdaB: 1.01 },
    { noisePercent: NaN }, { noisePercent: 6 }, { seed: 0 }, { seed: 1.5 },
    { methodB: 'landweber', iterationsB: 5001 }, { methodA: 'landweber', iterationsA: 2.3 },
  ]) assert.throws(() => solveComparison({ ...comparison, ...invalid }), RangeError);
});
