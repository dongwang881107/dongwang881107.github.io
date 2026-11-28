// Usage: node reproduce.mjs /path/to/solver.js > results.json
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const source = readFileSync(process.argv[2] ?? 'solver.js', 'utf8');
const solverSha256 = createHash('sha256').update(source).digest('hex');
if (solverSha256 !== 'df3ae9799c80db9047b16ed7152606010dfc7e789a90c860a8591a2b2738b5c8') {
  throw new Error('Use the pinned solver version linked in the article.');
}
// Expose unchanged solver primitives for this separate experiment.
const solver = await import('data:text/javascript;base64,' + Buffer.from(source
  + '\nexport {diskMesh, prepareMesh, phantom, measure, systemFor, electrodeProtocol, sensitivity, '
  + 'makeBasis, gramMatrix, dominantEigenvalue, regularizedCoefficients, physicalField, contactVector};\n').toString('base64'));

const settings = { centerM: [.035, .0225], radiusM: .022, backgroundSm: .25, targetSm: .55,
  currentA: .001, contactOhmM2: .005, thresholdSm: .40, protocol: 'adjacent',
  samplingRadiusM: .0998, samplingStepM: .00075, referenceMesh: [24, 16] };
const protocol = solver.electrodeProtocol(settings.protocol);
const contact = solver.contactVector(settings.contactOhmM2);

function setup(radialLayers, edgesPerSpacing) {
  const mesh = solver.diskMesh(radialLayers, edgesPerSpacing);
  const geometry = solver.prepareMesh(mesh);
  const uniform = mesh.triangles.map(() => settings.backgroundSm);
  const forward = field => solver.measure(solver.systemFor('cem', mesh, geometry, field, contact), protocol, settings.currentA);
  const system = solver.systemFor('cem', mesh, geometry, uniform, contact);
  const baseline = solver.measure(system, protocol, settings.currentA);
  return { mesh, geometry, forward, baseline, system };
}

const reference = setup(...settings.referenceMesh);
const inclusion = solver.phantom(reference.geometry.elements, ...settings.centerM);
const included = reference.forward(inclusion);
const y = included.rows.map((row, r) => row.map((voltage, c) => voltage - reference.baseline.rows[r][c]));
const targetAt = (x, y) => Math.hypot(x - settings.centerM[0], y - settings.centerM[1]) <= settings.radiusM;
const samples = [];
const { samplingRadiusM: radius, samplingStepM: step } = settings;
for (let i = 0; i <= Math.floor(2 * radius / step); i++) {
  for (let j = 0; j <= Math.floor(2 * radius / step); j++) {
    const x = -radius + i * step;
    const y = -radius + j * step;
    if (Math.hypot(x, y) <= radius) samples.push([x, y, targetAt(x, y)]);
  }
}

function locate(mesh) {
  const width = .01;
  const side = 21;
  const bucket = (x, y) => Math.floor((x + .101) / width) + side * Math.floor((y + .101) / width);
  const cells = new Map();
  const elements = mesh.triangles.map(triangle => triangle.map(id => mesh.points[id]));
  const orient = ([a,b], [c,d], x, y) => (c-a)*(y-b) - (d-b)*(x-a);
  elements.forEach((vertices, id) => {
    const xs = vertices.map(point => point[0]), ys = vertices.map(point => point[1]);
    const rowMin = Math.floor((Math.min(...ys) + .101) / width), rowMax = Math.floor((Math.max(...ys) + .101) / width);
    const colMin = Math.floor((Math.min(...xs) + .101) / width), colMax = Math.floor((Math.max(...xs) + .101) / width);
    for (let row = rowMin; row <= rowMax; row++) {
      for (let col = colMin; col <= colMax; col++) {
        const key = row * side + col;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(id);
      }
    }
  });
  return samples.map(([x, y]) => {
    const id = (cells.get(bucket(x,y)) ?? []).find(index => {
      const [a,b,c] = elements[index];
      return orient(a,b,x,y) >= -1e-14 && orient(b,c,x,y) >= -1e-14 && orient(c,a,x,y) >= -1e-14;
    });
    if (id === undefined) throw new Error('Common-grid scoring point is outside the mesh.');
    return id;
  });
}

function imageMetrics(elementIds, conductivity) {
  let squared = 0, targetSum = 0, targetCount = 0, thresholdCount = 0, overlap = 0;
  elementIds.forEach((element, i) => {
    const value = conductivity[element];
    const target = samples[i][2];
    squared += (value - (target ? settings.targetSm : settings.backgroundSm)) ** 2;
    if (target) {
      targetSum += value;
      targetCount++;
    }
    if (value >= settings.thresholdSm) {
      thresholdCount++;
      if (target) overlap++;
    }
  });
  return { rmseSm: Math.sqrt(squared / samples.length),
    peakSm: Math.max(...conductivity), targetMeanSm: targetSum / targetCount,
    dice: 2 * overlap / (targetCount + thresholdCount), targetSamples: targetCount };
}

function inverse(radialLayers, edgesPerSpacing) {
  const { mesh, geometry, system, forward, baseline } = setup(radialLayers, edgesPerSpacing);
  const basis = solver.makeBasis(geometry.elements);
  const jacobian = solver.sensitivity(system, protocol, geometry, basis, baseline, settings.currentA);
  const gram = solver.gramMatrix(jacobian);
  return { mesh, forward, baseline, basis, jacobian, gram };
}

const discretizations = [[6,4], [12,8], [18,12]];
const inverses = discretizations.map(mesh => inverse(...mesh));
const anchor = inverses[1];
const norm = Math.sqrt(solver.dominantEigenvalue(anchor.gram, anchor.basis[0].length));
const penalties = [.04, .01].map(factor => ({ factor, lambda: norm * factor }));
const configurations = [];
const maps = [];
for (const [i, state] of inverses.entries()) {
  const indices = locate(state.mesh);
  const entries = [];
  const fields = [];
  for (const weight of penalties) {
    const coefficient = solver.regularizedCoefficients(state.jacobian, state.gram, y, weight.lambda ** 2);
    const conductivity = solver.physicalField(state.basis, coefficient);
    const fitted = state.forward(conductivity);
    const errors = fitted.rows.flatMap((row, r) => row.map((voltage, c) => voltage - state.baseline.rows[r][c] - y[r][c]));
    const voltageRmseMv = 1000 * Math.sqrt(errors.reduce((sum, v) => sum + v ** 2, 0) / errors.length);
    entries.push({ ...weight, ...imageMetrics(indices, conductivity), voltageRmseMv });
    fields.push(conductivity);
  }
  configurations.push({ discretization: discretizations[i], nodes: state.mesh.points.length, triangles: state.mesh.triangles.length, entries });
  if (process.argv[3] === '--maps') maps.push({ mesh: state.mesh, fields });
}
const checks = [included, reference.baseline, ...inverses.map(state => state.baseline)];
if (checks.some(item => item.conservationErrorA > 1e-10 || item.relativeReciprocityError > 1e-10)) {
  throw new Error('A forward solve failed the conservation or reciprocity check.');
}
console.log(JSON.stringify({ solverSha256, settings, basisParameters: anchor.basis[0].length,
  referenceNodes: reference.mesh.points.length, referenceTriangles: reference.mesh.triangles.length,
  observationCount: protocol.channelCount, sampleCount: samples.length, configurations,
  ...(maps.length ? { maps } : {}) }, null, maps.length ? 0 : 2));
