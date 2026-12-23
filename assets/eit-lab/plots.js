const palettes = {
  conductivity: ['#13274a', '#206490', '#379b9b', '#9dcaa1', '#fad774'],
  signed: ['#215993', '#80b2d1', '#f5f5f1', '#dd9e80', '#9b342a']
};

const labels = {
  en: {
    absoluteTitles: { truth: 'True phantom', a: 'A · Absolute conductivity', b: 'B · Absolute conductivity' },
    differenceTitles: { truth: 'Reference phantom with target', a: 'A · Δσ without drift', b: 'B · Δσ with contact drift' },
    stableB: 'B · Δσ without drift',
    zeroSummary: 'All elements have zero conductivity change.',
    delta: 'Change in reconstruction, B − A',
    drive: (source, sink) => `Current enters E${source} and leaves E${sink}.`,
    voltage: 'Electrode voltage difference (mV)',
    fitDifference: 'Fit − observed (mV)',
    changeVoltage: 'B − A (mV)',
    changeResidual: '|Fit error B| − |Fit error A| (mV)',
    readout: 'Readout electrodes',
    heatX: 'Adjacent readout start electrode',
    abOverlay: 'A and B voltage curves',
    observationFitOverlay: 'Observed voltages and the A/B fits',
    observed: 'Observed input',
    traceA: 'A voltage',
    traceB: 'B voltage',
    fitA: 'A prediction',
    fitB: 'B prediction',
    absScale: 'Shared conductivity scale',
    truthScale: 'True conductivity scale',
    changeScale: 'Shared change scale (Δσ)',
    deltaScale: 'Difference scale (B − A)',
    missing: '—',
    metric: 'Metric',
    voltageShift: 'Voltage change vs. A',
    differenceRms: 'Voltage difference from reference (RMS)',
    residual: 'Voltage fit residual (RMS)',
    cleanResidual: 'Residual against clean voltages (RMS)',
    algorithmScope: (rms, seed) => `Both methods use all channels. Noise RMS is ${rms} mV (seed ${seed}). Compare the fit to the observed voltages with the error against the true conductivity.`,
    truthError: 'Conductivity error vs. truth',
    fieldRms: 'Conductivity error (RMS)',
    apparentRms: 'Apparent conductivity change (RMS)',
    currentScale: 'Shared current density scale',
    current: label => `Current density for ${label}`,
    driftElectrode: number => `Contact drift at E${number}.`,
    fitScope: 'These metrics use all valid channels. The voltage plot shows the selected drive.',
    driftScope: 'The true conductivity change is zero. The change maps show apparent conductivity changes caused by contact drift.',
    heatDesc: (kind, count) => `${kind} across ${count} drives. The selected drive is outlined; empty cells indicate unavailable readouts.`
  },
  zh: {
    absoluteTitles: { truth: '模体真值', a: 'A 组 · 绝对电导率', b: 'B 组 · 绝对电导率' },
    differenceTitles: { truth: '参考模体（含目标）', a: 'A 组 · Δσ（无漂移）', b: 'B 组 · Δσ（接触漂移）' },
    stableB: 'B 组 · Δσ（无漂移）',
    zeroSummary: '所有单元的电导率变化均为零。',
    delta: '重建差值 B − A',
    drive: (source, sink) => `电流由 E${source} 注入，E${sink} 流出。`,
    voltage: '电极电压差（mV）',
    fitDifference: '预测值 − 观测值（mV）',
    changeVoltage: 'B − A（mV）',
    changeResidual: '|B 组拟合误差| − |A 组拟合误差|（mV）',
    readout: '读出电极对',
    heatX: '相邻读出起始电极',
    abOverlay: 'A、B 两组电压曲线',
    observationFitOverlay: '锁定的观测电压与 A、B 两组预测',
    observed: '固定的观测值',
    traceA: 'A 组电压',
    traceB: 'B 组电压',
    fitA: 'A 组预测',
    fitB: 'B 组预测',
    absScale: '统一电导率色标',
    truthScale: '真值色标',
    changeScale: '统一变化量色标（Δσ）',
    deltaScale: '差值色标（B − A）',
    missing: '—',
    metric: '指标',
    voltageShift: '整组电压相对 A 的变化',
    differenceRms: '相对参考帧的电压差（均方根）',
    residual: '电压拟合残差（均方根）',
    cleanResidual: '对无噪声电压的残差（均方根）',
    algorithmScope: (rms, seed) => `两组共用全部通道，噪声均方根为 ${rms} mV（种子 ${seed}）。请对照观测电压的拟合残差和电导率相对真值的误差。`,
    truthError: '相对真值的电导率误差',
    fieldRms: '电导率误差（均方根）',
    apparentRms: '表观电导率变化（均方根）',
    currentScale: '统一电流密度色标',
    current: label => `${label}组电流密度`,
    driftElectrode: number => `接触阻抗改变的电极为 E${number}。`,
    fitScope: '指标使用全部有效通道，电压曲线显示所选激励。',
    driftScope: '真实电导率变化为零，变化图显示接触漂移造成的表观电导率变化。',
    heatDesc: (kind, count) => `${count} 次激励的${kind}热图。描边行对应当前激励，空白格表示该读出在本次激励中不可用。`
  }
};

const select = (root, attr, value) => root.querySelector(
  `[data-eit-live-${attr}${value ? `="${value}"` : ''}]`
);
const colorProbes = new WeakMap();
const heatBoxes = new WeakMap();

function themeColors(root) {
  let probe = colorProbes.get(root);
  if (!probe) {
    probe = document.createElement('span');
    probe.hidden = true;
    root.append(probe);
    colorProbes.set(root, probe);
  }
  function color(name, fallback) {
    probe.style.color = `var(${name}, ${fallback})`;
    return getComputedStyle(probe).color;
  }
  return {
    paper: color('--eit-live-plot-paper', '#f7f9fc'),
    ink: color('--ink', '#1d2934'),
    muted: color('--muted', '#526273'),
    grid: color('--eit-live-plot-grid', '#dbe4ec'),
    a: color('--eit-live-trace-a', '#275d87'),
    b: color('--eit-live-trace-b', '#a44939')
  };
}

function canvasContext(canvas, colors) {
  if (!canvas) return null;
  const { width, height } = canvas.getBoundingClientRect();
  if (width < 10 || height < 10) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
  const pixelWidth = Math.max(1, Math.round(width * ratio));
  const pixelHeight = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  return { ctx, width, height };
}

function extrema(arrays) {
  let min = Infinity;
  let max = -Infinity;
  for (const values of arrays) {
    for (const value of values) {
      if (Number.isFinite(value)) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
  }
  return Number.isFinite(min) ? [min, max] : [0, 0];
}

function absoluteRange(arrays) {
  const [min, max] = extrema(arrays);
  const step = Math.max(0.05, 10 ** Math.floor(Math.log10(Math.max(max - min, 0.05))) / 5);
  const low = Math.floor(min / step) * step;
  const high = Math.ceil(max / step) * step;
  return [low, Math.max(low + step, high)];
}

function signedRange(arrays, floor) {
  const [min, max] = extrema(arrays);
  const bound = Math.max(Math.abs(min), Math.abs(max), floor);
  const magnitude = 10 ** Math.floor(Math.log10(bound));
  const hi = Math.ceil(2 * bound / magnitude) * magnitude / 2;
  return [-hi, hi];
}

function colorAt(value, range, palette) {
  // Palette stop interpolation is shared by map and heatmap.
  const [min, max] = range;
  const position = Math.max(0, Math.min(1, (value - min) / (max - min))) * (palette.length - 1);
  const previous = Math.floor(position);
  const next = Math.min(previous + 1, palette.length - 1);
  const low = Number.parseInt(palette[previous].slice(1), 16);
  const high = Number.parseInt(palette[next].slice(1), 16);
  const weight = position - previous;
  const rgb = [16, 8, 0].map((shift) =>
    Math.round(((low >> shift) & 255) * (1 - weight) + ((high >> shift) & 255) * weight)
  );
  return `rgb(${rgb.join(',')})`;
}

function drawMap(canvas, mesh, values, range, palette, drive, colors, title, driftElectrode = null) {
  if (!canvas) return;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', title);
  const chart = canvasContext(canvas, colors);
  if (!chart) return;

  const { ctx, width, height } = chart;
  const radius = mesh.points.reduce((max, [x, y]) => Math.max(max, Math.hypot(x, y)), 0);
  const screenRadius = Math.min(width, height) / 2 - (width < 200 ? 19 : 25);
  const map = ([x, y]) => [width / 2 + x * screenRadius / radius, height / 2 - y * screenRadius / radius];
  const points = mesh.points.map(map);
  mesh.triangles.forEach(([i, j, k], index) => {
    ctx.beginPath();
    ctx.moveTo(...points[i]);
    ctx.lineTo(...points[j]);
    ctx.lineTo(...points[k]);
    ctx.closePath();
    ctx.fillStyle = colorAt(values[index], range, palette);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 0.6;
    ctx.fill();
    ctx.stroke();
  });

  ctx.textAlign = 'center';
  ctx.font = `${width < 200 ? 9 : 11}px system-ui, sans-serif`;
  mesh.electrodes.forEach(({ center, number }) => {
    const [x, y] = map(center);
    const [lx, ly] = map(center.map(value => value * (1 + (width < 200 ? 11 : 15) / screenRadius)));
    const isSource = drive[0] === number;
    const isSink = drive[1] === number;
    const active = isSource || isSink;

    ctx.beginPath();
    ctx.arc(x, y, active ? 4.5 : 2.2, 0, Math.PI * 2);
    ctx.fillStyle = isSource ? '#b84421' : isSink ? '#29548e' : '#f7faff';
    ctx.lineWidth = 1;
    ctx.strokeStyle = active ? '#ffffff' : '#263648';
    ctx.fill();
    ctx.stroke();
    if (active) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 2.2, y);
      ctx.lineTo(x + 2.2, y);
      if (isSource) {
        ctx.moveTo(x, y - 2.2);
        ctx.lineTo(x, y + 2.2);
      }
      ctx.stroke();
    }
    if (number === driftElectrode) {
      ctx.beginPath();
      ctx.arc(x, y, active ? 7.5 : 6, 0, Math.PI * 2);
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = colors.b;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = colors.ink;
    ctx.fillText(String(number), lx, ly);
  });
}

function subtract(a, b) {
  return Array.from(a, (value, index) => value - b[index]);
}

function axisLimits(arrays, centered) {
  const [min, max] = extrema(arrays);
  const span = centered ? Math.max(Math.abs(min), Math.abs(max)) * 2 : max - min;
  const target = Math.max(span / 4, 1e-4);
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const factor = [1, 2, 2.5, 5, 10].find((value) => value * magnitude >= target);
  const step = (factor || 10) * magnitude;
  if (centered) {
    const count = Math.max(1, Math.ceil(Math.max(Math.abs(min), Math.abs(max)) / step));
    return [-count * step, count * step, step];
  }
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  return [lo, Math.max(lo + step, hi), step];
}

function chartRows(a, b, fits) {
  return fits
    ? a.fittedMv.map((row, i) => Array.from(row, (predicted, j) => {
      const observed = a.voltageMv[i][j];
      return Math.abs(b.fittedMv[i][j] - observed) - Math.abs(predicted - observed);
    }))
    : b.voltageMv.map((row, i) => subtract(row, a.voltageMv[i]));
}

function drawVoltage(canvas, result, index, fits, colors, text, format) {
  if (!canvas) return;
  const { protocol, cases } = result;
  const { A, B } = cases;
  const pairs = protocol.readouts[index];
  const seen = A.voltageMv[index];
  const series = fits ? [
    { data: seen, color: colors.muted, dash: [], marker: false },
    { data: A.fittedMv[index], color: colors.a, dash: [6, 4], marker: true },
    { data: B.fittedMv[index], color: colors.b, dash: [2, 4], marker: true }
  ] : [
    { data: seen, color: colors.a, dash: [], marker: false },
    { data: B.voltageMv[index], color: colors.b, dash: [6, 4], marker: true }
  ];
  const lower = fits ? [
    { data: subtract(A.fittedMv[index], seen), color: colors.a, dash: [6, 4], marker: true },
    { data: subtract(B.fittedMv[index], seen), color: colors.b, dash: [2, 4], marker: true }
  ] : [
    { data: subtract(B.voltageMv[index], seen), color: colors.b, dash: [], marker: true }
  ];
  const changeTitle = fits ? text.fitDifference : text.changeVoltage.trim();
  const figureTitle = fits ? text.observationFitOverlay : text.abOverlay;
  const [minChange, maxChange] = extrema(lower.map(row => row.data));
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${figureTitle}. ${text.drive(...protocol.drives[index])} ${changeTitle}: ${format(minChange)} – ${format(maxChange)}.`);

  const chart = canvasContext(canvas, colors);
  if (!chart) return;
  const { ctx, width, height } = chart;
  const left = 53;
  const right = width - 20;
  const plotTop = 27;
  const midpoint = Math.round(height * 0.55);
  const segments = [
    { rows: series, label: text.voltage, top: plotTop, bottom: midpoint - 22 },
    { rows: lower, label: changeTitle, top: midpoint + 12, bottom: height - 42, centered: true }
  ];
  const x = (j) => left + (right - left) * j / Math.max(1, pairs.length - 1);
  for (const { rows, label, top, bottom, centered } of segments) {
    const [min, max, step] = axisLimits(rows.map(({ data }) => data), centered);
    const y = value => bottom - (bottom - top) * (value - min) / (max - min);
    ctx.textAlign = 'left';
    ctx.fillStyle = colors.ink;
    ctx.fillText(label, left, top - 13);
    ctx.textAlign = 'right';
    const tickCount = Math.min(10, Math.round((max - min) / step));
    for (let i = 0; i <= tickCount; i += 1) {
      const tick = Number((min + i * step).toPrecision(10));
      ctx.beginPath();
      ctx.moveTo(left, y(tick));
      ctx.lineTo(right, y(tick));
      ctx.strokeStyle = centered && tick === 0 ? colors.muted : colors.grid;
      ctx.lineWidth = tick === 0 ? 1 : 0.8;
      ctx.stroke();
      ctx.fillStyle = colors.muted;
      ctx.fillText(format(tick), left - 6, y(tick));
    }

    for (const { data, color, dash, marker } of rows) {
      ctx.beginPath();
      ctx.setLineDash(dash);
      for (let j = 0; j < data.length; j += 1) {
        if (j === 0) ctx.moveTo(x(j), y(data[j]));
        else ctx.lineTo(x(j), y(data[j]));
      }
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.setLineDash([]);
      if (!marker) continue;
      ctx.fillStyle = color;
      for (let j = 0; j < data.length; j += 1) {
        ctx.beginPath();
        ctx.arc(x(j), y(data[j]), 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const last = pairs.length - 1;
  const step = Math.max(1, Math.ceil(42 * last / (right - left)));
  ctx.fillStyle = colors.muted;
  ctx.textAlign = 'center';
  pairs.forEach((pair, j) => {
    if (j === 0 || j === last || (j % step === 0 && last - j >= step)) {
      ctx.fillText(pair.join('–'), x(j), height - 29);
    }
  });
  ctx.fillText(text.readout, (left + right) / 2, height - 12);
}

function drawHeatmap(canvas, result, index, fits, colors, text, format) {
  if (!canvas) return;
  const { protocol, cases: { A, B }, mesh } = result;
  const rows = chartRows(A, B, fits);
  const range = signedRange(rows, 1e-4);
  const label = fits ? text.changeResidual : text.changeVoltage.trim();
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', text.heatDesc(label, rows.length));
  const chart = canvasContext(canvas, colors);
  if (!chart) return;
  const { ctx, width, height } = chart;
  const box = { left: 50, top: 30, w: width - 66, h: height - 89, rows: rows.length };
  heatBoxes.set(canvas, box);
  const cols = mesh.electrodes.length;
  const cw = box.w / cols;
  const ch = box.h / rows.length;
  ctx.fillStyle = colors.ink;
  ctx.textAlign = 'left';
  ctx.fillText(label, box.left, 15);
  rows.forEach((values, row) => {
    values.forEach((value, j) => {
      const col = protocol.readouts[row][j][0] - 1;
      ctx.fillStyle = colorAt(value, range, palettes.signed);
      ctx.fillRect(box.left + col * cw + 0.35, box.top + row * ch + 0.35, cw - 0.7, ch - 0.7);
    });
  });
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 0.7;
  ctx.strokeRect(box.left, box.top, box.w, box.h);
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(box.left - 1, box.top + index * ch, box.w + 2, ch);
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = colors.ink;
  protocol.drives.forEach((drive, row) => {
    if (rows.length < 12 || row === index || row % 2 === 0) {
      if (row !== index && Math.abs(row - index) === 1 && ch < 11) return;
      ctx.fillText(drive.join('–'), box.left - 5, box.top + ch * (row + 0.5));
    }
  });
  ctx.textAlign = 'center';
  for (let col = 0; col < cols; col += 1) {
    if (col % (width < 410 ? 3 : 2) === 0) {
      ctx.fillText(`E${col + 1}`, box.left + cw * (col + 0.5), box.top + box.h + 11);
    }
  }
  ctx.fillText(text.heatX, box.left + box.w / 2, box.top + box.h + 26);
  const barLeft = Math.max(box.left + 36, width / 2 - 45);
  const barWidth = Math.min(90, width / 3);
  const y = height - 21;
  const gradient = ctx.createLinearGradient(barLeft, 0, barLeft + barWidth, 0);
  palettes.signed.forEach((color, i, palette) => gradient.addColorStop(i / (palette.length - 1), color));
  ctx.fillStyle = gradient;
  ctx.fillRect(barLeft, y, barWidth, 7);
  ctx.fillStyle = colors.muted;
  ctx.textAlign = 'right';
  ctx.fillText(format(range[0]), barLeft - 5, y + 3.5);
  ctx.textAlign = 'left';
  ctx.fillText(`${format(range[1])} mV`, barLeft + barWidth + 5, y + 3.5);
}

function updateScale(el, description, range, palette, format, unit = 'S/m') {
  if (!el) return;
  const span = (content, className) => {
    const node = document.createElement('span');
    node.className = className;
    node.textContent = content;
    return node;
  };
  const bar = span('', 'eit-live-scale-bar');
  bar.style.background = `linear-gradient(90deg, ${palette.join(',')})`;
  bar.setAttribute('aria-hidden', 'true');
  const scaleValues = span('', 'eit-live-scale-range');
  scaleValues.append(
    span(format(range[0]), 'eit-live-scale-bound'),
    bar,
    span(`${format(range[1])} ${unit}`, 'eit-live-scale-bound')
  );
  el.replaceChildren(span(description, 'eit-live-scale-label'), scaleValues);
}

function voltageKey(el, fits, text) {
  if (!el) return;
  const items = fits
    ? [[text.observed, 'observed'], [text.fitA, 'fit-a'], [text.fitB, 'fit-b']]
    : [[text.traceA, 'a'], [text.traceB, 'b']];
  el.replaceChildren(...items.map(([name, series]) => {
    const key = document.createElement('span');
    key.className = `eit-live-voltage-series eit-live-voltage-series--${series}`;
    key.textContent = name;
    return key;
  }));
}

function updateMetrics(node, result, text, format) {
  if (!node) return;
  const { cases: { A, B }, reconstructionKind, measurement } = result;
  const r = reconstructionKind;
  const rows = [
    ...(!measurement ? [[text.voltageShift, 'voltageChangePercent', '%']] : []),
    [text.differenceRms, 'differenceMv', ' mV'],
    [text.residual, 'fitResidualMv', ' mV'],
    ...(measurement ? [[text.cleanResidual, 'cleanResidualMv', ' mV']] : []),
    [text.truthError, 'relativeErrorPercent', '%'],
    [r === 'difference' ? text.apparentRms : text.fieldRms, 'artifactRmsSm', ' S/m']
  ];
  const table = document.createElement('table');
  table.className = 'eit-live-metrics-table';
  const caption = table.createCaption();
  caption.textContent = measurement ? text.algorithmScope(format(measurement.noiseRmsMv), measurement.seed)
    : r === 'difference' ? text.driftScope : text.fitScope;
  const headings = table.createTHead().insertRow();
  for (const name of [text.metric, 'A', 'B']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = name;
    headings.append(th);
  }
  const body = table.createTBody();
  for (const [label, metric, units] of rows) {
    if (metric === 'relativeErrorPercent' && r === 'difference') continue;
    if (metric === 'differenceMv' && r !== 'difference') continue;
    const row = body.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = label;
    row.append(th);
    for (const entry of [A, B]) {
      const td = row.insertCell();
      let val = entry[metric];
      if (metric === 'differenceMv') {
        const values = val.flat();
        val = Math.hypot(...values) / Math.sqrt(values.length);
      }
      if (Number.isFinite(val)) {
        const value = document.createElement('span');
        value.className = 'eit-live-metric-value';
        const driftMetric = r === 'difference' && (metric === 'differenceMv' || metric === 'artifactRmsSm');
        value.textContent = driftMetric && val >= 1e-5 ? val.toFixed(5) : units === '%' ? `${format(val)}%` : format(val);
        td.append(value);
        if (units !== '%') td.append(units);
      } else {
        td.textContent = text.missing;
      }
    }
  }
  node.replaceChildren(table);
}

function algorithmTitle(side, { method, iterations, lambda }) {
  const name = { tikhonov: 'Tikhonov', noser: 'NOSER', landweber: 'Landweber' }[method];
  const tuning = method === 'landweber' ? 'N = ' + iterations : 'λ = ' + lambda;
  return `${side} · ${name} · ${tuning}`;
}

export function renderComparison(root, result, settings, driveIndex = 0) {
  const en = (root.ownerDocument.documentElement.lang || 'zh').toLowerCase().startsWith('en');
  const text = labels[en ? 'en' : 'zh'];
  const format = new Intl.NumberFormat(en ? 'en' : 'zh-CN', { maximumSignificantDigits: 3 }).format;
  // The axis should suppress residuals at floating point precision.
  const axisFormat = value => format(Math.abs(value) < 5e-8 ? 0 : value);
  const { mesh, truth, protocol, cases: { A, B }, reconstructionKind } = result;
  const i = Math.max(0, Math.min(protocol.drives.length - 1, Number(driveIndex) || 0));
  const drive = protocol.drives[i];
  const algorithms = settings.experiment === 'algorithms';
  const fits = algorithms || (settings.experiment === 'models' && settings.mode === 'inverse');
  const isDifference = reconstructionKind === 'difference';
  const colors = themeColors(root);
  const reconRange = isDifference
    ? signedRange([A.reconstruction, B.reconstruction], 0.03)
    : absoluteRange([truth, A.reconstruction, B.reconstruction]);
  const truthRange = isDifference ? absoluteRange([truth]) : reconRange;
  const delta = subtract(B.reconstruction, A.reconstruction);
  // A is identically zero in drift mode. Keep the study scale across meshes,
  // expanding it only if the chosen perturbation exceeds the reference range.
  const deltaRange = isDifference ? reconRange : signedRange([delta], 0.005);
  const reconPalette = isDifference ? palettes.signed : palettes.conductivity;
  const driveLabel = text.drive(...drive);
  const stable = isDifference && settings.driftZ === settings.baseZ;
  const driftElectrode = isDifference && !stable ? Number(settings.electrode) : null;
  const driftLabel = driftElectrode ? ` ${text.driftElectrode(driftElectrode)}` : '';
  const mapTitles = algorithms
    ? { ...text.absoluteTitles, a: algorithmTitle('A', A.algorithm), b: algorithmTitle('B', B.algorithm) }
    : stable ? { ...text.differenceTitles, b: text.stableB }
    : isDifference ? text.differenceTitles : text.absoluteTitles;
  for (const [key, label] of Object.entries(mapTitles)) {
    const title = select(root, 'map-title', key);
    if (title && title.textContent !== label) title.textContent = label;
  }
  const zeroNote = select(root, 'zero-note');
  if (zeroNote) zeroNote.hidden = !isDifference;
  const aDescription = isDifference ? ` ${text.zeroSummary}` : '';

  drawMap(select(root, 'plot', 'truth'), mesh, truth, truthRange, palettes.conductivity, drive, colors,
    `${mapTitles.truth}. ${driveLabel}`);
  drawMap(select(root, 'plot', 'a'), mesh, A.reconstruction, reconRange, reconPalette, drive, colors,
    `${mapTitles.a}. ${driveLabel}${aDescription}`);
  drawMap(select(root, 'plot', 'b'), mesh, B.reconstruction, reconRange, reconPalette, drive, colors,
    `${mapTitles.b}. ${driveLabel}${driftLabel}`, driftElectrode);
  drawMap(select(root, 'plot', 'delta'), mesh, delta, deltaRange, palettes.signed, drive, colors,
    `${text.delta}. ${driveLabel}${driftLabel}`, driftElectrode);

  const currentA = select(root, 'plot', 'current-a');
  const currentB = select(root, 'plot', 'current-b');
  if ((currentA || currentB) && A.currentDensityApm2?.[i] && B.currentDensityApm2?.[i]) {
    const currentRange = absoluteRange([A.currentDensityApm2[i], B.currentDensityApm2[i]]);
    drawMap(currentA, mesh, A.currentDensityApm2[i], currentRange, palettes.conductivity, drive, colors,
      `${text.current('A')}. ${driveLabel}`);
    drawMap(currentB, mesh, B.currentDensityApm2[i], currentRange, palettes.conductivity, drive, colors,
      `${text.current('B')}. ${driveLabel}${driftLabel}`, driftElectrode);
    updateScale(select(root, 'current-scale'), text.currentScale, currentRange, palettes.conductivity, format, 'A/m²');
  }

  const standardScale = select(root, 'scale');
  const truthScale = select(root, 'truth-scale');
  updateScale(standardScale, isDifference ? text.changeScale : text.absScale,
    reconRange, reconPalette, format);
  if (truthScale) {
    truthScale.hidden = !isDifference;
    if (isDifference) updateScale(truthScale, text.truthScale, truthRange, palettes.conductivity, format);
  } else if (standardScale && isDifference) {
    const note = document.createElement('span');
    note.className = 'eit-live-scale-label';
    note.textContent = `${text.truthScale} ${format(truthRange[0])}–${format(truthRange[1])} S/m`;
    standardScale.append(note);
  }
  updateScale(select(root, 'delta-scale'), text.deltaScale, deltaRange, palettes.signed, format);
  drawVoltage(select(root, 'plot', 'voltage'), result, i, fits, colors, text, axisFormat);
  drawHeatmap(select(root, 'plot', 'heatmap'), result, i, fits, colors, text, axisFormat);
  voltageKey(select(root, 'voltage-key'), fits, text);
  updateMetrics(select(root, 'metrics'), result, text, format);
  const summary = select(root, 'summary');
  const summaryText = driveLabel + driftLabel;
  if (summary && summary.textContent !== summaryText) summary.textContent = summaryText;
}

export function watchComparison(root, redraw, selectDrive) {
  let scheduled = 0;
  const schedule = () => {
    if (scheduled) return;
    scheduled = window.requestAnimationFrame(() => {
      scheduled = 0;
      redraw();
    });
  };
  // Observe canvas dimensions rather than parent height. The latter can change when its legend updates.
  const observer = new ResizeObserver(schedule);
  root.querySelectorAll('[data-eit-live-plot]').forEach(canvas => observer.observe(canvas));
  const theme = new MutationObserver(schedule);
  theme.observe(root.ownerDocument.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  preference.addEventListener('change', schedule);
  const heatmap = select(root, 'plot', 'heatmap');
  const handleHeatmap = (event) => {
    const box = heatBoxes.get(heatmap);
    if (!box || typeof selectDrive !== 'function') return;
    const dims = heatmap.getBoundingClientRect();
    const x = event.clientX - dims.left;
    const y = event.clientY - dims.top;
    if (x < box.left || x >= box.left + box.w || y < box.top || y >= box.top + box.h) return;
    selectDrive(Math.floor((y - box.top) * box.rows / box.h));
  };
  heatmap?.addEventListener('pointerup', handleHeatmap);
  if (heatmap && selectDrive) heatmap.classList.add('eit-live-canvas--clickable');
  return () => {
    observer.disconnect();
    theme.disconnect();
    preference.removeEventListener('change', schedule);
    heatmap?.removeEventListener('pointerup', handleHeatmap);
    if (scheduled) window.cancelAnimationFrame(scheduled);
  };
}
