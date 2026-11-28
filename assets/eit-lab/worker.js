import { solveComparison } from './solver.js';

self.addEventListener('message', ({ data: { id, settings } }) => {
  try {
    self.postMessage({ id, result: solveComparison(settings) });
  } catch (error) {
    console.error(error);
    self.postMessage({ id, failed: true });
  }
});
