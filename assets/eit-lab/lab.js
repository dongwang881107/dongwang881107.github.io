(() => {
  const root = document.querySelector('[data-eit-lab]');
  if (!root) return;

  const isEnglish = document.documentElement.lang === 'en';
  const text = isEnglish ? {
    cases: { matched: 'Matched contact', lower: 'Lower contact', higher: 'Higher contact' },
    loading: 'Loading experiment data…',
    loadError: 'The experiment could not load. Refresh the page to try again.',
    voltageChange: 'Voltage change vs. matched case',
    assumed: 'Assumed contact',
    imageError: 'Conductivity relative error',
    residual: 'Voltage fit residual',
    colorScale: 'Shared conductivity scale',
    reference: 'Dashed: matched contact',
    voltage: 'Voltage differences, mV',
    measurement: 'Measurement pair',
    truth: 'True conductivity map',
    reconstruction: 'Reconstructed conductivity map',
    drive: 'Current driven from electrode {0} to {1}',
    voltageRange: 'Selected voltage differences from {0} to {1} mV'
  } : {
    cases: { matched: '接触阻抗匹配', lower: '接触阻抗偏低', higher: '接触阻抗偏高' },
    loading: '正在加载实验数据…',
    loadError: '实验载入失败，请刷新页面重试。',
    voltageChange: '电压相对匹配组的变化',
    assumed: '求解器假定接触阻抗',
    imageError: '电导率相对误差',
    residual: '电压拟合残差',
    colorScale: '统一电导率色标',
    reference: '虚线为接触阻抗匹配时的电压',
    voltage: '电压差（mV）',
    measurement: '测量电极对',
    truth: '真实电导率图',
    reconstruction: '重建电导率图',
    drive: '电流由电极 {0} 注入、由电极 {1} 流出',
    voltageRange: '所选电压差范围为 {0} 至 {1} mV'
  };

  const format = new Intl.NumberFormat(isEnglish ? 'en' : 'zh-CN', { maximumSignificantDigits: 4 });
  const palette = [
    [19, 39, 74], [32, 100, 144], [55, 155, 155], [157, 202, 161], [250, 215, 116]
  ];
  const css = (rgb) => 'rgb(' + rgb.join(',') + ')';
  const contact = (value) => format.format(value) + ' Ω·m²';
  const withValues = (template, a, b) => template.replace('{0}', a).replace('{1}', b);
  const controls = root.querySelector('[data-eit-cases]');
  const status = root.querySelector('[data-eit-status]');
  const panels = root.querySelector('[data-eit-panels]');
  const legend = root.querySelector('[data-eit-scale]');
  const metrics = root.querySelector('[data-eit-metrics]');
  const plots = ['truth', 'voltage', 'reconstruction'].map((id) => root.querySelector('[data-eit-plot="' + id + '"]'));
  const colorProbe = document.createElement('span');
  colorProbe.hidden = true;
  root.append(colorProbe);

  function conductivityColor(value, [min, max]) {
    const position = Math.max(0, Math.min(palette.length - 1, (value - min) / (max - min) * (palette.length - 1)));
    const from = palette[Math.floor(position)];
    const to = palette[Math.ceil(position)];
    const fraction = position % 1;
    return css(from.map((channel, index) => Math.round(channel + (to[index] - channel) * fraction)));
  }

  function setupCanvas(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return null;
    const ratio = Math.min(devicePixelRatio || 1, 3);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    context.scale(canvas.width / width, canvas.height / height);
    function color(name, fallback) {
      colorProbe.style.color = 'var(' + name + ', ' + fallback + ')';
      return getComputedStyle(colorProbe).color;
    }
    context.fillStyle = color('--eit-plot-paper', '#f8fafc');
    context.fillRect(0, 0, width, height);
    const colors = {
      ink: color('--ink', '#1d2934'),
      muted: color('--muted', '#526273'),
      grid: color('--eit-plot-grid', '#dbe4ec'),
      accent: color('--accent', '#275d87')
    };
    context.lineJoin = 'round';
    context.font = '11px system-ui, sans-serif';
    return { context, width, height, colors };
  }

  function drawMap(canvas, mesh, values, range, drive) {
    const plot = setupCanvas(canvas);
    if (!plot) return;
    const { context, width, height, colors } = plot;
    const radius = Math.max(...mesh.points.map(([x, y]) => Math.hypot(x, y)));
    const screenRadius = Math.min(width, height) * (width < 175 ? .34 : .39);
    const map = ([x, y]) => [width / 2 + x / radius * screenRadius, height / 2 - y / radius * screenRadius];
    const points = mesh.points.map(map);

    mesh.triangles.forEach((triangle, index) => {
      context.beginPath();
      context.moveTo(...points[triangle[0]]);
      context.lineTo(...points[triangle[1]]);
      context.lineTo(...points[triangle[2]]);
      context.closePath();
      context.fillStyle = conductivityColor(values[index], range);
      context.strokeStyle = context.fillStyle;
      context.lineWidth = .7;
      context.stroke();
      context.fill();
    });

    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = (width < 175 ? '9' : '11') + 'px system-ui, sans-serif';
    mesh.electrodes.forEach(({ center, number }) => {
      const [x, y] = map(center);
      const [labelX, labelY] = map(center.map((value) => value * (1 + 13 / screenRadius)));
      const carriesCurrent = drive.includes(number);
      context.beginPath();
      context.arc(x, y, carriesCurrent ? 3.2 : 2.1, 0, Math.PI * 2);
      context.fillStyle = carriesCurrent ? '#ffd277' : '#f7faff';
      context.strokeStyle = '#18273d';
      context.lineWidth = 1;
      context.fill();
      context.stroke();
      context.fillStyle = colors.ink;
      context.fillText(String(number), labelX, labelY);
    });
  }

  function voltageRange(series) {
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || Math.abs(max) || 1;
    const threshold = span / 5;
    const order = 10 ** Math.floor(Math.log10(threshold));
    const step = ([1, 2, 5, 10].find((factor) => factor * order >= threshold) || 10) * order;
    return [Math.floor(min / step) * step, Math.ceil(max / step) * step + (max === min ? step : 0), step];
  }

  function drawVoltage(canvas, measurement, values, range, showReference) {
    const plot = setupCanvas(canvas);
    if (!plot) return;
    const { context, width, height, colors } = plot;
    const [min, max, step] = range;
    const left = 49;
    const right = width - 21;
    const top = 34;
    const bottom = height - 43;
    const x = (index) => left + index / Math.max(1, values.length - 1) * (right - left);
    const y = (value) => bottom - (value - min) / (max - min) * (bottom - top);

    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.fillStyle = colors.ink;
    context.fillText(text.voltage, left, 15);
    context.textAlign = 'right';
    context.strokeStyle = colors.grid;
    for (let i = 0; i <= Math.round((max - min) / step); i += 1) {
      const tick = Number((min + i * step).toPrecision(12));
      context.beginPath();
      context.moveTo(left, y(tick));
      context.lineTo(right, y(tick));
      context.stroke();
      context.fillStyle = colors.muted;
      context.fillText(format.format(tick), left - 6, y(tick));
    }

    function line(samples, color, dashed) {
      context.strokeStyle = color;
      context.lineWidth = dashed ? 1.6 : 2.35;
      context.setLineDash(dashed ? [4, 4] : []);
      context.beginPath();
      samples.forEach((value, index) => {
        if (index === 0) context.moveTo(x(index), y(value));
        else context.lineTo(x(index), y(value));
      });
      context.stroke();
      context.setLineDash([]);
      if (!dashed) {
        context.fillStyle = color;
        samples.forEach((value, index) => {
          context.beginPath();
          context.arc(x(index), y(value), 2.35, 0, Math.PI * 2);
          context.fill();
        });
      }
    }

    if (showReference) line(measurement.referenceMv, colors.muted, true);
    line(values, colors.accent, false);
    const maxLabels = width < 330 ? 4 : 6;
    const every = Math.max(1, Math.ceil((values.length - 1) / (maxLabels - 1)));
    context.textAlign = 'center';
    context.fillStyle = colors.muted;
    const labelIndices = new Set([0, values.length - 1]);
    for (let index = every; index < values.length - 1; index += every) {
      if (values.length - 1 - index >= every / 2) labelIndices.add(index);
    }
    labelIndices.forEach((index) => context.fillText(measurement.pairs[index].join('–'), x(index), bottom + 14));
    context.fillText(text.measurement, (left + right) / 2, height - 12);
  }

  function updateMetrics(sample, assumption) {
    const entries = [
      [text.assumed, contact(assumption)],
      [text.voltageChange, format.format(sample.voltageChangePercent) + '%'],
      [text.imageError, format.format(sample.relativeErrorPercent) + '%'],
      [text.residual, format.format(sample.modelResidualPercent) + '%']
    ];
    metrics.replaceChildren(...entries.map(([label, value]) => {
      const group = document.createElement('div');
      group.className = 'eit-metric';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      group.append(dt, dd);
      return group;
    }));
  }

  function updateLegend(range, showReference) {
    if (!legend) return;
    const colorBar = document.createElement('span');
    colorBar.className = 'eit-scale-bar';
    colorBar.style.background = 'linear-gradient(90deg, ' + palette.map(css).join(',') + ')';
    colorBar.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = text.colorScale;
    const min = document.createElement('span');
    min.textContent = format.format(range[0]);
    const max = document.createElement('span');
    max.textContent = format.format(range[1]) + ' S/m';
    legend.replaceChildren(label, min, colorBar, max);
    if (showReference) {
      const key = document.createElement('span');
      key.className = 'eit-scale-legend';
      const marker = document.createElement('span');
      marker.className = 'eit-legend-line';
      marker.setAttribute('aria-hidden', 'true');
      key.append(marker, text.reference);
      legend.append(key);
    }
  }

  function initialize(data) {
    const { mesh, phantom, measurement, cases, assumedContactOhmM2 } = data;
    const allConductivities = phantom.concat(...cases.map((sample) => sample.reconstruction));
    const minConductivity = Math.min(...allConductivities);
    const maxConductivity = Math.max(...allConductivities);
    const reported = data.parameters?.conductivityDisplayRangeSm;
    const conductivityRange = reported && reported[0] <= minConductivity && reported[1] >= maxConductivity
      ? reported
      : [minConductivity, maxConductivity > minConductivity ? maxConductivity : minConductivity + 1];
    const allVoltages = measurement.referenceMv.concat(...cases.map((sample) => sample.voltageMv));
    const volts = voltageRange(allVoltages);
    const ordered = ['lower', 'matched', 'higher'].map((id) => cases.find((sample) => sample.id === id)).filter(Boolean);
    let selected = cases.find((sample) => sample.id === 'matched') || cases[0];

    function redraw() {
      drawMap(plots[0], mesh, phantom, conductivityRange, measurement.drive);
      drawVoltage(plots[1], measurement, selected.voltageMv, volts, selected.id !== 'matched');
      drawMap(plots[2], mesh, selected.reconstruction, conductivityRange, measurement.drive);
    }

    function update() {
      const sample = selected;
      const showReference = sample.id !== 'matched';
      const drive = withValues(text.drive, ...measurement.drive);
      status.textContent = text.cases[sample.id] + ' · ' + drive + (isEnglish ? '.' : '。');
      plots[0].setAttribute('aria-label', text.truth + ' · ' + drive);
      plots[1].setAttribute('aria-label', withValues(text.voltageRange,
        format.format(Math.min(...sample.voltageMv)), format.format(Math.max(...sample.voltageMv))));
      plots[2].setAttribute('aria-label', text.reconstruction + ' · ' + text.cases[sample.id] + ' · ' +
        text.imageError + ' ' + format.format(sample.relativeErrorPercent) + '%');
      updateLegend(conductivityRange, showReference);
      updateMetrics(sample, assumedContactOhmM2);
      redraw();
    }

    controls.replaceChildren(...ordered.map((sample) => {
      const label = document.createElement('label');
      label.className = 'eit-case';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'eit-contact';
      input.value = sample.id;
      input.checked = sample === selected;
      input.addEventListener('change', () => {
        if (!input.checked) return;
        selected = sample;
        update();
      });
      label.append(input, text.cases[sample.id] + ' · ' + contact(sample.contactOhmM2));
      return label;
    }));

    panels.hidden = false;
    controls.closest('fieldset').hidden = false;
    update();

    const observer = new ResizeObserver(redraw);
    plots.forEach((canvas) => observer.observe(canvas));
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  }

  status.textContent = text.loading;
  fetch(root.dataset.source).then((response) => {
    if (!response.ok) throw new Error('Unexpected HTTP status ' + response.status);
    return response.json();
  }).then(initialize).catch(() => {
    panels.hidden = true;
    controls.closest('fieldset').hidden = true;
    status.textContent = text.loadError;
  });
})();
