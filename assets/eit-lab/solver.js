// Planar P1 finite elements for the cross-section of an extruded saline tank.
// Lengths use m, conductivities S/m, currents A, and contact impedances Ω·m².
// Electrode readouts use mV at the public interface.

const RADIUS = 0.10;
const DEPTH = 0.05;
const ELECTRODES = 16;
const BACKGROUND = 0.25;
const INCLUSION = 0.55;
const TARGET_RADIUS = 0.022;
const DRIVE_CURRENT = 0.001;
const REGULARIZATION = 0.04;
const ALGORITHMS = new Set(['tikhonov', 'noser', 'landweber']);
const MODELS = new Set(['cem', 'shunt', 'gap']);
const PROTOCOLS = {
  adjacent: [1, 16],
  opposite: [8, 8],
  skip4: [5, 16],
};
const EDGE_MASS = [
  [1 / 3, 1 / 6, -1 / 2],
  [1 / 6, 1 / 3, -1 / 2],
  [-1 / 2, -1 / 2, 1],
];

// Seven-point triangle quadrature gives sub-element support to a moving disk.
const QUADRATURE = [
  [1 / 3, 1 / 3, 1 / 3, 0.225],
  [0.05971587178977, 0.47014206410512, 0.47014206410512, 0.13239415278851],
  [0.47014206410512, 0.05971587178977, 0.47014206410512, 0.13239415278851],
  [0.47014206410512, 0.47014206410512, 0.05971587178977, 0.13239415278851],
  [0.79742698535309, 0.10128650732346, 0.10128650732346, 0.12593918054483],
  [0.10128650732346, 0.79742698535309, 0.10128650732346, 0.12593918054483],
  [0.10128650732346, 0.10128650732346, 0.79742698535309, 0.12593918054483],
];

function polar(radius, angle) {
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

function at(ring, index) {
  return ring[index % ring.length];
}

function diskMesh(radialLayers, edgesPerSpacing) {
  const points = [[0, 0]];
  const triangles = [];
  let inner = null;
  for (let layer = 1; layer <= radialLayers; layer++) {
    const count = Math.max(8, Math.round(ELECTRODES * edgesPerSpacing * layer / radialLayers));
    const radius = RADIUS * layer / radialLayers;
    const outer = Array.from({ length: count }, (_, i) => {
      points.push(polar(radius, 2 * Math.PI * i / count));
      return points.length - 1;
    });
    if (inner === null) {
      outer.forEach((node, i) => triangles.push([0, node, at(outer, i + 1)]));
    } else {
      // Merge angularly ordered rings. Each radial strip is covered exactly once.
      let i = 0;
      let j = 0;
      while (i < inner.length || j < outer.length) {
        const nextInner = i < inner.length ? (i + 1) / inner.length : Infinity;
        const nextOuter = j < outer.length ? (j + 1) / outer.length : Infinity;
        const left = at(inner, i);
        const right = at(outer, j);
        if (nextOuter <= nextInner) {
          triangles.push([left, right, at(outer, ++j)]);
        } else {
          triangles.push([left, right, at(inner, ++i)]);
        }
      }
    }
    inner = outer;
  }

  const electrodeEdges = [];
  const footprint = edgesPerSpacing / 2;
  const electrodes = Array.from({ length: ELECTRODES }, (_, index) => {
    const start = index * edgesPerSpacing - footprint / 2 + inner.length;
    for (let edge = start; edge < start + footprint; edge++) {
      electrodeEdges.push([at(inner, edge), at(inner, edge + 1), index + 1]);
    }
    return { number: index + 1, center: polar(RADIUS, 2 * Math.PI * index / ELECTRODES) };
  });
  return { points, triangles, electrodes, electrodeEdges };
}

function prepareMesh(mesh) {
  const elements = mesh.triangles.map((indices) => {
    const [a, b, c] = indices.map((index) => mesh.points[index]);
    const determinant = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (!(determinant > 0)) throw new Error('Invalid triangle in disk mesh');
    const area = determinant / 2;
    const gx = [(b[1] - c[1]) / determinant, (c[1] - a[1]) / determinant, (a[1] - b[1]) / determinant];
    const gy = [(c[0] - b[0]) / determinant, (a[0] - c[0]) / determinant, (b[0] - a[0]) / determinant];
    const stiffness = gx.map((value, i) => gx.map((other, j) => DEPTH * area * (value * other + gy[i] * gy[j])));
    const samples = QUADRATURE.map(([u, v, w, weight]) => [
      a[0] * u + b[0] * v + c[0] * w,
      a[1] * u + b[1] * v + c[1] * w,
      weight,
    ]);
    const center = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
    return { indices, area, gx, gy, stiffness, samples, center };
  });
  const edges = mesh.electrodeEdges.map(([i, j, number]) => {
    const a = mesh.points[i];
    const b = mesh.points[j];
    return { i, j, electrode: number - 1, area: DEPTH * Math.hypot(a[0] - b[0], a[1] - b[1]) };
  });
  const electrodeArea = new Float64Array(ELECTRODES);
  for (const edge of edges) electrodeArea[edge.electrode] += edge.area;
  const area = elements.reduce((sum, element) => sum + element.area, 0);
  return { elements, edges, electrodeArea, area };
}

function phantom(elements, x, y) {
  return elements.map(({ samples }) => {
    let fraction = 0;
    for (const [px, py, weight] of samples) {
      if ((px - x) ** 2 + (py - y) ** 2 <= TARGET_RADIUS ** 2) fraction += weight;
    }
    return BACKGROUND + (INCLUSION - BACKGROUND) * Math.min(1, fraction);
  });
}

function electrodeProtocol(id) {
  if (!Object.hasOwn(PROTOCOLS, id)) throw new RangeError('Unknown electrode protocol');
  const [separation, count] = PROTOCOLS[id];
  const adjacent = Array.from({ length: ELECTRODES }, (_, i) => [i + 1, (i + 1) % ELECTRODES + 1]);
  const drives = Array.from({ length: count }, (_, i) => [i + 1, (i + separation) % ELECTRODES + 1]);
  const readouts = drives.map(([a, b]) => adjacent.filter(([c, d]) => c !== a && c !== b && d !== a && d !== b));
  const channelCount = readouts.reduce((sum, row) => sum + row.length, 0);
  return { id, drives, readouts, channelCount };
}

// Store only the lower skyline. Each row starts at its earliest coupled
// degree of freedom, including possible fill-in up to the diagonal.
function skyline(first) {
  const offset = new Int32Array(first.length);
  let count = 0;
  for (let i = 0; i < first.length; i++) {
    offset[i] = count - first[i];
    count += i - first[i] + 1;
  }
  return { first, offset, values: new Float64Array(count) };
}

function cholesky({ first, offset, values }) {
  // Grounding the center makes the FEM system positive definite. Unpivoted
  // Cholesky preserves this envelope, so we can factor in place without
  // dropping any entries or changing the original dot-product order.
  const last = new Int32Array(first.length);
  for (let i = 0; i < first.length; i++) {
    const row = offset[i];
    last[first[i]] = i;
    for (let j = first[i]; j <= i; j++) {
      const other = offset[j];
      let value = values[row + j];
      for (let k = Math.max(first[i], first[j]); k < j; k++) {
        value -= values[row + k] * values[other + k];
      }
      if (i === j) {
        if (!(value > 0)) throw new Error('Finite element system lost positive definiteness');
        values[row + j] = Math.sqrt(value);
      } else {
        values[row + j] = value / values[other + j];
      }
    }
  }
  // The last row that reaches column i starts at or before i.
  for (let i = 1; i < first.length; i++) last[i] = Math.max(last[i - 1], last[i]);
  return { first, offset, values, last };
}

function solveFactor({ first, offset, values, last }, rhs) {
  const size = rhs.length;
  const solution = rhs.slice();
  for (let i = 0; i < size; i++) {
    const row = offset[i];
    let value = solution[i];
    for (let j = first[i]; j < i; j++) value -= values[row + j] * solution[j];
    solution[i] = value / values[row + i];
  }
  for (let i = size - 1; i >= 0; i--) {
    let value = solution[i];
    for (let j = i + 1; j <= last[i]; j++) {
      if (first[j] <= i) value -= values[offset[j] + i] * solution[j];
    }
    solution[i] = value / values[offset[i] + i];
  }
  return solution;
}

function addElement(matrix, indices, local, scale) {
  for (let i = 0; i < indices.length; i++) {
    if (indices[i] < 0) continue;
    const row = matrix.offset[indices[i]];
    for (let j = 0; j < indices.length; j++) {
      // Shunt constraints can merge several local nodes into one unknown.
      if (indices[j] >= 0 && indices[j] <= indices[i]) matrix.values[row + indices[j]] += scale * local[i][j];
    }
  }
}

function systemFor(model, mesh, geometry, conductivity, contact) {
  if (!MODELS.has(model)) throw new RangeError('Unknown electrode model');
  const sizeNodes = mesh.points.length;
  const nodeDof = new Int32Array(sizeNodes);
  const electrodeDof = new Int32Array(ELECTRODES);
  const owner = new Int32Array(sizeNodes).fill(-1);
  if (model === 'shunt') {
    for (const { i, j, electrode } of geometry.edges) {
      if ((owner[i] >= 0 && owner[i] !== electrode) || (owner[j] >= 0 && owner[j] !== electrode)) {
        throw new Error('Shorted electrode patches must be disjoint');
      }
      owner[i] = electrode;
      owner[j] = electrode;
    }
  }
  let size = 0;
  nodeDof[0] = -1;
  for (let i = 1; i < sizeNodes; i++) {
    if (owner[i] < 0) nodeDof[i] = size++;
  }
  if (model !== 'gap') {
    for (let e = 0; e < ELECTRODES; e++) electrodeDof[e] = size++;
    if (model === 'shunt') {
      for (let i = 1; i < sizeNodes; i++) {
        if (owner[i] >= 0) nodeDof[i] = electrodeDof[owner[i]];
      }
    }
  }

  const first = Int32Array.from({ length: size }, (_, i) => i);
  function register(indices) {
    let start = size;
    for (const index of indices) if (index >= 0) start = Math.min(start, index);
    for (const index of indices) if (index >= 0) first[index] = Math.min(first[index], start);
    return indices;
  }
  const triangles = geometry.elements.map(({ indices }) => register(indices.map(node => nodeDof[node])));
  const patches = model === 'cem'
    ? geometry.edges.map(({ i, j, electrode }) => register([nodeDof[i], nodeDof[j], electrodeDof[electrode]]))
    : [];
  const matrix = skyline(first);
  geometry.elements.forEach(({ stiffness }, index) => {
    addElement(matrix, triangles[index], stiffness, conductivity[index]);
  });
  patches.forEach((indices, index) => {
    const { area, electrode } = geometry.edges[index];
    addElement(matrix, indices, EDGE_MASS, area / contact[electrode]);
  });

  const factor = cholesky(matrix);
  const unknown = (solution, dof) => dof < 0 ? 0 : solution[dof];

  function response(source, sink, current) {
    const applied = new Float64Array(ELECTRODES);
    applied[source - 1] = current;
    applied[sink - 1] = -current;
    const rhs = new Float64Array(size);
    if (model === 'gap') {
      for (const { i, j, electrode, area } of geometry.edges) {
        const half = applied[electrode] * area / (2 * geometry.electrodeArea[electrode]);
        rhs[nodeDof[i]] += half;
        rhs[nodeDof[j]] += half;
      }
    } else {
      for (let e = 0; e < ELECTRODES; e++) rhs[electrodeDof[e]] = applied[e];
    }
    const solution = solveFactor(factor, rhs);
    const u = Float64Array.from(nodeDof, (dof) => unknown(solution, dof));
    const voltage = new Float64Array(ELECTRODES);
    const flux = new Float64Array(ELECTRODES);
    if (model === 'gap') {
      // Apply uniform flux on each patch and measure the patch-averaged u.
      // This matched input/output projection preserves reciprocity.
      for (const { i, j, electrode, area } of geometry.edges) {
        const ratio = area / geometry.electrodeArea[electrode];
        voltage[electrode] += ratio * (u[i] + u[j]) / 2;
        flux[electrode] += ratio * applied[electrode];
      }
    } else {
      for (let e = 0; e < ELECTRODES; e++) voltage[e] = solution[electrodeDof[e]];
      if (model === 'cem') {
        for (const { i, j, electrode, area } of geometry.edges) {
          flux[electrode] += area / contact[electrode] * (voltage[electrode] - (u[i] + u[j]) / 2);
        }
      } else {
        // Natural reactions on equipotential nodes summed electrode by electrode.
        geometry.elements.forEach(({ indices, stiffness }, index) => {
          indices.forEach((node, i) => {
            const e = owner[node];
            if (e >= 0) {
              let reaction = 0;
              for (let j = 0; j < 3; j++) reaction += stiffness[i][j] * u[indices[j]];
              flux[e] += conductivity[index] * reaction;
            }
          });
        });
      }
    }
    const mean = voltage.reduce((sum, value) => sum + value, 0) / ELECTRODES;
    for (let e = 0; e < ELECTRODES; e++) voltage[e] -= mean;
    let conservationErrorA = 0;
    for (let e = 0; e < ELECTRODES; e++) conservationErrorA = Math.max(conservationErrorA, Math.abs(flux[e] - applied[e]));
    conservationErrorA = Math.max(conservationErrorA, Math.abs(flux.reduce((sum, value) => sum + value, 0)));
    return { u, voltage, conservationErrorA };
  }
  return { response };
}

function pairVoltage(response, [start, end]) {
  return response.voltage[start - 1] - response.voltage[end - 1];
}

function measure(system, protocol, current) {
  const responses = protocol.drives.map(([start, end]) => system.response(start, end, current));
  const rows = responses.map((response, drive) => protocol.readouts[drive].map((pair) => pairVoltage(response, pair)));
  let maxVoltage = 0;
  let antisymmetry = 0;
  for (let i = 0; i < protocol.drives.length; i++) {
    for (let j = 0; j <= i; j++) {
      const a = pairVoltage(responses[i], protocol.drives[j]);
      const b = pairVoltage(responses[j], protocol.drives[i]);
      maxVoltage = Math.max(maxVoltage, Math.abs(a), Math.abs(b));
      antisymmetry = Math.max(antisymmetry, Math.abs(a - b));
    }
  }
  return {
    rows,
    responses,
    conservationErrorA: Math.max(...responses.map((response) => response.conservationErrorA)),
    relativeReciprocityError: antisymmetry / Math.max(maxVoltage, Number.EPSILON),
  };
}

function makeBasis(elements) {
  const centers = [];
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      if (Math.hypot(i, j) <= 3.4) centers.push([0.024 * i, 0.024 * j]);
    }
  }
  return elements.map(({ center: [x, y] }) => {
    const weights = centers.map(([cx, cy]) => Math.exp(-((cx - x) ** 2 + (cy - y) ** 2) / (2 * 0.020 ** 2)));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    return weights.map((weight) => weight / total);
  });
}

function gradients(geometry, u) {
  return geometry.elements.map(({ indices, gx, gy }) => {
    let x = 0;
    let y = 0;
    for (let j = 0; j < 3; j++) {
      x += gx[j] * u[indices[j]];
      y += gy[j] * u[indices[j]];
    }
    return [x, y];
  });
}

function sensitivity(system, protocol, geometry, basis, baseline, current) {
  const driveGradient = baseline.responses.map(({ u }) => gradients(geometry, u));
  const senseGradient = Array.from({ length: ELECTRODES }, (_, i) => {
    const { u } = system.response(i + 1, (i + 1) % ELECTRODES + 1, current);
    return gradients(geometry, u);
  });
  const rows = [];
  protocol.readouts.forEach((readouts, drive) => {
    for (const [start] of readouts) {
      const row = new Float64Array(basis[0].length);
      geometry.elements.forEach(({ area }, index) => {
        const [gx, gy] = driveGradient[drive][index];
        const [hx, hy] = senseGradient[start - 1][index];
        const derivative = -DEPTH * area / current * (gx * hx + gy * hy);
        for (let b = 0; b < row.length; b++) row[b] += derivative * basis[index][b];
      });
      rows.push(row);
    }
  });
  return rows;
}

function gramMatrix(rows) {
  const count = rows[0].length;
  const gram = new Float64Array(count * count);
  for (const row of rows) {
    for (let i = 0; i < count; i++) {
      for (let j = 0; j <= i; j++) gram[i * count + j] += row[i] * row[j];
    }
  }
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < i; j++) gram[j * count + i] = gram[i * count + j];
  }
  return gram;
}

function dominantEigenvalue(matrix, size) {
  let vector = new Float64Array(size).fill(1 / Math.sqrt(size));
  let eigenvalue = 0;
  for (let i = 0; i < 35; i++) {
    const mapped = new Float64Array(size);
    for (let j = 0; j < size; j++) {
      for (let k = 0; k < size; k++) mapped[j] += matrix[j * size + k] * vector[k];
    }
    const norm = Math.hypot(...mapped);
    if (norm === 0) throw new Error('Sensitivity matrix contains no usable response');
    eigenvalue = mapped.reduce((sum, value, index) => sum + value * vector[index], 0);
    vector = mapped.map((value) => value / norm);
  }
  return eigenvalue;
}

function subtract(left, right) {
  return left.map((row, i) => row.map((value, j) => value - right[i][j]));
}

function rms(values) {
  return Math.sqrt(values.reduce((sum, value) => sum + value ** 2, 0) / values.length);
}

function channelStats(observation, reference) {
  const change = rms(subtract(observation, reference).flat());
  return 100 * change / Math.max(rms(reference.flat()), Number.EPSILON);
}

function weightedSquare(values, elements) {
  return values.reduce((sum, value, i) => sum + elements[i].area * value ** 2, 0);
}

function vectorGradient(rows, residual) {
  const weights = new Float64Array(rows[0].length);
  rows.forEach((row, i) => {
    for (let j = 0; j < weights.length; j++) weights[j] += row[j] * residual[i];
  });
  return weights;
}

function regularizedCoefficients(gram, rhs, ridgeSquared, noser) {
  const size = rhs.length;
  const regularized = skyline(new Int32Array(size));
  // Scale the NOSER prior to unit mean diagonal. Its overall magnitude is
  // then comparable with the identity prior and independent of drive current.
  const diagonal = noser && Float64Array.from(rhs, (_, i) => Math.sqrt(gram[i * (size + 1)]));
  const mean = noser && diagonal.reduce((a, b) => a + b, 0) / size;
  for (let i = 0; i < size; i++) {
    const row = regularized.offset[i];
    regularized.values.set(gram.subarray(i * size, i * size + i + 1), row);
    regularized.values[row + i] += ridgeSquared * (noser ? diagonal[i] / mean : 1);
  }
  return solveFactor(cholesky(regularized), rhs);
}

function landweber(gram, rhs, iterations) {
  const size = rhs.length;
  // For symmetric G = J'J, the largest absolute row sum bounds its spectral
  // radius. This gives a conservative step even if power iteration is inexact.
  let bound = 0;
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let j = 0; j < size; j++) sum += Math.abs(gram[i * size + j]);
    bound = Math.max(bound, sum);
  }
  const step = 1 / bound;
  let x = new Float64Array(size);
  let next = new Float64Array(size);
  for (let k = 0; k < iterations; k++) {
    for (let i = 0; i < size; i++) {
      let gradient = rhs[i];
      for (let j = 0; j < size; j++) gradient -= gram[i * size + j] * x[j];
      next[i] = x[i] + step * gradient;
    }
    [x, next] = [next, x];
  }
  return { coefficients: x, step };
}

function noiseFor(rows, percent, seed) {
  // Park–Miller draws in (0,1), then Box–Muller. Normalize the *sample* RMS
  // across all voltage pairs so the input specifies the realized noise level.
  const draw = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const z = rows.map(row => row.map(() => Math.sqrt(-2 * Math.log(draw())) * Math.cos(2 * Math.PI * draw())));
  const scale = percent / 100 * rms(rows.flat()) / rms(z.flat());
  return z.map(row => row.map(value => value * scale));
}

function algorithmSettings(input, side) {
  const method = input['method' + side] ?? (side === 'A' ? 'tikhonov' : 'noser');
  if (!ALGORITHMS.has(method)) throw new RangeError('Unknown reconstruction method');
  if (method === 'landweber') {
    const iterations = input['iterations' + side] ?? 100;
    if (!Number.isInteger(iterations) || iterations < 1 || iterations > 5000) throw new RangeError('Invalid iteration count');
    return { method, iterations };
  }
  const lambda = input['lambda' + side] ?? REGULARIZATION;
  if (!Number.isFinite(lambda) || lambda < 0.001 || lambda > 1) throw new RangeError('Invalid relative regularization');
  return { method, lambda };
}

function physicalField(basis, coefficients) {
  return basis.map((row) => {
    const value = row.reduce((sum, weight, i) => sum + weight * coefficients[i], BACKGROUND);
    return Math.min(1, Math.max(0.05, value));
  });
}

function milli(rows) {
  return rows.map((row) => row.map((value) => value * 1000));
}

function contactVector(value, electrode, changed) {
  const contact = new Float64Array(ELECTRODES).fill(value);
  if (electrode !== undefined) contact[electrode - 1] = changed;
  return contact;
}

function parseSettings(input) {
  const { experiment, mode, modelA, modelB, protocol, baseZ, driftZ, electrode, x, y, currentA = DRIVE_CURRENT } = input;
  if (!['models', 'drift', 'algorithms'].includes(experiment)) throw new RangeError('Unknown experiment');
  if (experiment === 'models' && (mode !== 'forward' && mode !== 'inverse')) throw new RangeError('Unknown comparison mode');
  if (experiment === 'models' && (!MODELS.has(modelA) || !MODELS.has(modelB))) throw new RangeError('Unknown electrode model');
  if (!Number.isFinite(baseZ) || baseZ <= 0) throw new RangeError('Contact impedance must be positive');
  if (experiment === 'drift' && (!Number.isFinite(driftZ) || driftZ <= 0 || !Number.isInteger(electrode) || electrode < 1 || electrode > ELECTRODES)) {
    throw new RangeError('Invalid electrode drift setting');
  }
  if (!Number.isFinite(currentA) || currentA <= 0) throw new RangeError('Drive current must be positive');
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x, y) > RADIUS - TARGET_RADIUS) {
    throw new RangeError('The full inclusion must fit inside the circular phantom');
  }
  if (experiment === 'algorithms') {
    const { noisePercent = 0.5, seed = 42 } = input;
    if (!Number.isFinite(noisePercent) || noisePercent < 0 || noisePercent > 5) throw new RangeError('Invalid voltage noise');
    if (!Number.isInteger(seed) || seed < 1 || seed > 999999) throw new RangeError('Invalid noise seed');
    const algorithms = { A: algorithmSettings(input, 'A'), B: algorithmSettings(input, 'B') };
    return { experiment, protocol, baseZ, x, y, currentA, algorithms, noisePercent, seed };
  }
  return { experiment, mode, modelA, modelB, protocol, baseZ, driftZ, electrode, x, y, currentA };
}

export function createExperimentSolver({ radialLayers = 6, edgesPerSpacing = 4 } = {}) {
  if (!Number.isInteger(radialLayers) || radialLayers < 2 ||
      !Number.isInteger(edgesPerSpacing) || edgesPerSpacing < 4 || edgesPerSpacing % 4 !== 0) {
    throw new RangeError('The mesh needs at least two rings and a multiple of four edges per electrode spacing');
  }
  const mesh = diskMesh(radialLayers, edgesPerSpacing);
  const geometry = prepareMesh(mesh);
  const background = mesh.triangles.map(() => BACKGROUND);
  const basis = makeBasis(geometry.elements);
  const inverseCache = new Map();

  function observed(model, field, contact, protocol, current) {
    return measure(systemFor(model, mesh, geometry, field, contact), protocol, current);
  }

  function prepareInverse(model, baseZ, protocol, current) {
    const key = `${model}/${baseZ}/${protocol.id}/${current}`;
    if (inverseCache.has(key)) return inverseCache.get(key);
    const contact = contactVector(baseZ);
    const system = systemFor(model, mesh, geometry, background, contact);
    const baseline = measure(system, protocol, current);
    const rows = sensitivity(system, protocol, geometry, basis, baseline, current);
    const gram = gramMatrix(rows);
    const prepared = { baseline, rows, gram };
    if (inverseCache.size >= 12) inverseCache.delete(inverseCache.keys().next().value);
    inverseCache.set(key, prepared);
    return prepared;
  }

  function solveComparison(input) {
    const start = performance.now();
    const settings = parseSettings(input);
    const { experiment, mode, modelA, modelB, baseZ, driftZ, electrode, currentA, x, y, algorithms } = settings;
    const protocol = electrodeProtocol(settings.protocol);
    const truth = phantom(geometry.elements, x, y);
    const differenceMode = experiment === 'drift';
    const forwardComparison = experiment === 'models' && mode === 'forward';
    const refContact = contactVector(baseZ);
    const generatorA = forwardComparison ? modelA : 'cem';
    const generatorB = forwardComparison ? modelB : 'cem';
    const obsA = observed(generatorA, truth, refContact, protocol, currentA);
    const obsB = differenceMode
      ? observed('cem', truth, contactVector(baseZ, electrode, driftZ), protocol, currentA)
      : generatorB === generatorA ? obsA : observed(generatorB, truth, refContact, protocol, currentA);
    const fixed = prepareInverse('cem', baseZ, protocol, currentA);
    // The original model and drift experiments share one CEM ridge penalty.
    const spectralScale = dominantEigenvalue(fixed.gram, basis[0].length);
    const ridgeSquared = REGULARIZATION ** 2 * spectralScale;
    const truthNorm = weightedSquare(truth, geometry.elements);
    const noise = algorithms && noiseFor(obsA.rows, settings.noisePercent, settings.seed);
    const sharedRows = algorithms && obsA.rows.map((row, i) => row.map((v, j) => v + noise[i][j]));

    // In inversion mode the measured data and physical current field are both
    // shared. Only the inverse assumptions change.
    const density = (observation) => observation.responses.map(({ u }) =>
      gradients(geometry, u).map(([gx, gy], i) => truth[i] * Math.hypot(gx, gy)));
    const densityA = density(obsA);
    const densityB = obsB === obsA ? densityA : density(obsB);

    function runCase(observation, generator, assumedModel, currentDensityApm2, algorithm) {
      const started = performance.now();
      const inverse = assumedModel === 'cem' ? fixed : prepareInverse(assumedModel, baseZ, protocol, currentA);
      const measured = sharedRows || observation.rows;
      const difference = differenceMode ? subtract(observation.rows, obsA.rows) : null;
      const residual = difference ?? subtract(measured, inverse.baseline.rows);
      const rhs = vectorGradient(inverse.rows, residual.flat());
      const solution = algorithm?.method === 'landweber'
        ? landweber(inverse.gram, rhs, algorithm.iterations)
        : { coefficients: regularizedCoefficients(inverse.gram, rhs,
          algorithm ? algorithm.lambda ** 2 * spectralScale : ridgeSquared, algorithm?.method === 'noser') };
      const { coefficients } = solution;
      const estimated = physicalField(basis, coefficients);
      const fitted = observed(assumedModel, estimated, refContact, protocol, currentA);
      const fittedRows = differenceMode ? subtract(fitted.rows, inverse.baseline.rows) : fitted.rows;
      const comparisonError = differenceMode ? estimated.map((value) => value - BACKGROUND) : estimated.map((value, i) => value - truth[i]);
      const errorSquared = weightedSquare(comparisonError, geometry.elements);
      return {
        generator,
        assumedModel,
        currentDensityApm2,
        voltageMv: milli(measured),
        ...(algorithm && {
          algorithm: { ...algorithm, step: solution.step, coefficients: Array.from(coefficients) },
          cleanResidualMv: 1000 * rms(subtract(fittedRows, observation.rows).flat()),
        }),
        differenceMv: differenceMode ? milli(difference) : null,
        fittedMv: milli(fittedRows),
        reconstruction: differenceMode ? comparisonError : estimated,
        fitResidualMv: 1000 * rms(subtract(fittedRows, difference ?? measured).flat()),
        relativeErrorPercent: differenceMode ? null : 100 * Math.sqrt(errorSquared / truthNorm),
        artifactRmsSm: Math.sqrt(errorSquared / geometry.area),
        conservationErrorA: Math.max(observation.conservationErrorA, fitted.conservationErrorA),
        relativeReciprocityError: Math.max(observation.relativeReciprocityError, fitted.relativeReciprocityError),
        voltageChangePercent: channelStats(observation.rows, obsA.rows),
        solvedMs: performance.now() - started,
      };
    }

    const compareModels = experiment === 'models' && mode === 'inverse';
    const A = runCase(obsA, generatorA, compareModels ? modelA : 'cem', densityA, algorithms?.A);
    const B = runCase(obsB, generatorB, compareModels ? modelB : 'cem', densityB, algorithms?.B);
    return {
      mesh,
      protocol,
      truth,
      target: { x, y, radiusM: TARGET_RADIUS },
      backgroundSm: BACKGROUND,
      driveCurrentA: currentA,
      reconstructionKind: differenceMode ? 'difference' : 'absolute',
      cases: { A, B },
      ...(algorithms && {
        measurement: {
          cleanMv: milli(obsA.rows), baselineMv: milli(fixed.baseline.rows), noiseMv: milli(noise),
          // Rows follow protocol.readouts.flat(), in V/(S/m) for replaying
          // the inverse problem directly from the downloaded JSON.
          jacobianVPerSm: fixed.rows.map(row => Array.from(row)),
          noiseRmsMv: 1000 * rms(noise.flat()), noisePercent: settings.noisePercent, seed: settings.seed,
        },
      }),
      verification: {
        conservationErrorA: Math.max(A.conservationErrorA, B.conservationErrorA),
        relativeReciprocityError: Math.max(A.relativeReciprocityError, B.relativeReciprocityError),
        ...(algorithms ? { spectralScale } : { regularizationWeight: Math.sqrt(ridgeSquared) }),
      },
      elapsedMs: performance.now() - start,
    };
  }
  return { solveComparison };
}

const defaultSolver = createExperimentSolver();
export const solveComparison = defaultSolver.solveComparison;
