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
