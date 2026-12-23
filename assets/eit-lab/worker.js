import { createExperimentSolver, solveComparison } from './solver.js?v=algorithms-1';

// Use the same four disk meshes as the contact drift study. Keep only the
// active refined mesh so that its inverse cache can be released on a switch.
let refined;
let activeMesh = 384;
function solverFor(mesh = 384) {
  if (mesh !== activeMesh) {
    const scale = Math.sqrt(mesh / 384);
    if (![1, 2, 3, 4].includes(scale)) throw new RangeError('Unsupported mesh');
    refined = scale === 1 ? null : createExperimentSolver({ radialLayers: 6 * scale, edgesPerSpacing: 4 * scale });
    activeMesh = mesh;
  }
  return refined ? refined.solveComparison : solveComparison;
}

self.addEventListener('message', ({ data: { id, settings } }) => {
  try {
    const result = solverFor(settings.mesh)(settings);
    self.postMessage({ id, result });
  } catch (error) {
    console.error(error);
    self.postMessage({ id, failed: true });
  }
});
