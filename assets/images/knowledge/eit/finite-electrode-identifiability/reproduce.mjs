// Node.js 22+: node reproduce.mjs path/to/lab/solver.js > scale-results.json
// Only the published laboratory solver is used. Three configurations share a 384-element mesh.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error('Pass the path to the published EIT lab solver.js');
const source = readFileSync(sourcePath, 'utf8');
const solverSha256 = createHash('sha256').update(source).digest('hex');
if (solverSha256 !== 'df3ae9799c80db9047b16ed7152606010dfc7e789a90c860a8591a2b2738b5c8') {
  throw new Error('The input solver differs from the version linked in the article.');
}

const channels = 16;
const currentA = 0.001;
const baseZ = 0.005;
const proportion = 1.2;
const cylinder = { radius: 0.10, height: 0.05, inclusionRadius: 0.022, background: 0.25, inclusion: 0.55 };
const referenceCenter = [0.035, 0.0225];

async function getResponse(lengthFactor, conductivityFactor, contact, allReadouts) {
  const constants = {
    RADIUS: cylinder.radius * lengthFactor,
    DEPTH: cylinder.height * lengthFactor,
    TARGET_RADIUS: cylinder.inclusionRadius * lengthFactor,
    BACKGROUND: cylinder.background * conductivityFactor,
    INCLUSION: cylinder.inclusion * conductivityFactor,
  };
  let model = source;
  for (const [name, value] of Object.entries(constants)) {
    model = model.replace(new RegExp(`^const ${name} = [^;]+;`, 'm'), `const ${name} = ${value};`);
  }
  if (allReadouts) {
    model = model.replace(
      'const readouts = drives.map(([a, b]) => adjacent.filter(([c, d]) => c !== a && c !== b && d !== a && d !== b));',
      'const readouts = drives.map(() => adjacent);',
    );
  }
  const { solveComparison } = await import(`data:text/javascript;base64,${Buffer.from(model).toString('base64')}`);
  const [x, y] = referenceCenter.map(value => value * lengthFactor);
  const result = solveComparison({ experiment: 'models', mode: 'forward', modelA: 'cem', modelB: 'cem',
    protocol: 'adjacent', baseZ: contact, currentA, x, y });
  const expected = allReadouts ? channels ** 2 : channels * (channels - 3);
  if (result.protocol.channelCount !== expected || result.mesh.triangles.length !== 384) {
    throw new Error('Wrong protocol or mesh');
  }
  return result.cases.A.voltageMv;
}

function compare(values, baseline) {
  const difference = values.flatMap((row, i) => row.map((value, j) => value - baseline[i][j]));
  return {
    relativeRms: Math.hypot(...difference) / Math.hypot(...baseline.flat()),
    rmsMv: Math.hypot(...difference) / Math.sqrt(difference.length),
    maxAbsMv: Math.max(...difference.map(Math.abs)),
  };
}

const baseline = await getResponse(1, 1, baseZ, true);
const matching = await getResponse(proportion, 1 / proportion, baseZ * proportion ** 2, true);
const fixedContact = await getResponse(proportion, 1 / proportion, baseZ, true);
const adjacent = await getResponse(1, 1, baseZ, false);
const syntheticMasked = baseline.map((row, i) => row.filter((_, j) => {
  const distance = (j - i + channels) % channels;
  return distance > 1 && distance < channels - 1;
}));
if (compare(adjacent, syntheticMasked).maxAbsMv !== 0) throw new Error('Mismatch in the readout mask');
const matchingStats = compare(matching, baseline);
const fixedContactStats = compare(fixedContact, baseline);
if (!(matchingStats.relativeRms < 1e-12 && fixedContactStats.relativeRms > 1e-3)) {
  throw new Error('Unexpected scale relation or control result');
}

console.log(JSON.stringify({
  solverSha256, currentA, baseline: { ...cylinder, center: referenceCenter, contact: baseZ },
  scale: proportion,
  counts: { electrodes: channels, adjacentRecords: 208, adjacentCoordinates: 104, fullRecords: 256, fullCoordinates: 120 },
  fullResponse: { matchedScale: matchingStats, fixedContact: fixedContactStats },
  firstDriveMv: { baseline: baseline[0], matchedScale: matching[0], fixedContact: fixedContact[0] },
}, null, 2));
