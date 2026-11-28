// Usage: node reproduce.mjs path/to/assets/eit-lab/solver.js > contact-drift-results.json
// Requires Node.js 22 or later. The solver is the code used by the online EIT laboratory.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [solverPath] = process.argv.slice(2);
if (!solverPath) throw new Error('Usage: node reproduce.mjs path/to/solver.js');
const { createExperimentSolver } = await import(pathToFileURL(resolve(solverPath)));
const parameters = {
  experiment: 'drift',
  protocol: 'adjacent',
  baseZ: 0.005,
  electrode: 4,
  driftZ: 0.02,
  x: 0.035,
  y: 0.0225,
  currentA: 0.001,
};

function rms(values) {
  return Math.hypot(...values) / Math.sqrt(values.length);
}

function peakAbsoluteChange(values, mesh, electrode) {
  const index = values.reduce((best, value, i) => Math.abs(value) > Math.abs(values[best]) ? i : best, 0);
  if (values[index] === 0) return null;
  const corners = mesh.triangles[index].map(node => mesh.points[node]);
  const [x, y] = [0, 1].map(axis => corners.reduce((sum, point) => sum + point[axis], 0) / corners.length);
  const [ex, ey] = mesh.electrodes[electrode - 1].center;
  return { valueSm: values[index], locationM: [x, y], distanceToElectrodeM: Math.hypot(x - ex, y - ey) };
}

function summarize(solver, settings) {
  const { mesh, protocol, cases } = solver.solveComparison(settings);
  const all = cases.B.differenceMv.flat();
  const touches = [];
  const omits = [];
  protocol.readouts.forEach((pairs, row) => {
    pairs.forEach((pair, column) => {
      const usesE4 = protocol.drives[row].includes(settings.electrode) || pair.includes(settings.electrode);
      (usesE4 ? touches : omits).push(cases.B.differenceMv[row][column]);
    });
  });
  const voltageRmsAMv = rms(cases.A.differenceMv.flat());
  if (voltageRmsAMv !== 0 || cases.A.artifactRmsSm !== 0) throw new Error('Stable control should be exactly zero');
  return {
    nodes: mesh.points.length,
    triangles: mesh.triangles.length,
    finalContactImpedanceOhmM2: settings.driftZ,
    channels: protocol.channelCount,
    channelsInvolvingE4: touches.length,
    channelsOmittingE4: omits.length,
    voltageRmsAMv,
    voltageRmsBMv: rms(all),
    voltageRmsInvolvingE4Mv: rms(touches),
    voltageRmsOmittingE4Mv: rms(omits),
    reconstructedChangeRmsASm: cases.A.artifactRmsSm,
    reconstructedChangeRmsBSm: cases.B.artifactRmsSm,
    peakAbsoluteChangeB: peakAbsoluteChange(cases.B.reconstruction, mesh, settings.electrode),
  };
}

const meshSweep = [];
let controls;
for (const multiplier of [1, 2, 3, 4]) {
  const solver = createExperimentSolver({ radialLayers: 6 * multiplier, edgesPerSpacing: 4 * multiplier });
  meshSweep.push(summarize(solver, parameters));
  if (multiplier === 3) {
    controls = {
      lowerContactImpedance: summarize(solver, { ...parameters, driftZ: 0.00125 }),
      noIntervention: summarize(solver, { ...parameters, driftZ: parameters.baseZ }),
    };
  }
}
const solverSha256 = createHash('sha256').update(readFileSync(solverPath)).digest('hex');
console.log(JSON.stringify({ solverSha256, parameters, meshSweep, controls }, null, 2));
