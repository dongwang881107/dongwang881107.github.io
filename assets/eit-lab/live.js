import { renderComparison, watchComparison } from './plots.js?v=algorithms-1';

const initialDelay = 100;

// Use the form's units (cm for x/y) and constraints. Range inputs otherwise
// silently clamp or round bad URLs, which would reproduce a different setting.
function restoreSettings(form, params) {
  let invalid = false;
  for (const field of form.querySelectorAll('select[name], input[name]')) {
    const values = params.getAll(field.name);
    if (!values.length) continue;
    const candidate = field.cloneNode(true);
    if (candidate.type === 'range') candidate.type = 'number';
    candidate.value = values[0];
    if (values.length === 1 && candidate.value && candidate.validity.valid) {
      field.value = candidate.value;
    } else {
      invalid = true;
    }
  }
  return invalid;
}

function startLab(root) {
  const copy = JSON.parse(root.querySelector('[data-live-text]').textContent);
  const form = root.querySelector('[data-live-form]');
  const fields = form.elements;
  const results = root.querySelector('[data-live-results]');
  const status = root.querySelector('[data-live-status]');
  const note = root.querySelector('[data-live-note]');
  const drive = root.querySelector('[data-live-drive]');
  const driveLabel = root.querySelector('[data-live-drive-label]');
  const exportButton = root.querySelector('[data-live-export]');
  const shareButton = root.querySelector('[data-live-share]');
  const shareStatus = root.querySelector('[data-live-share-status]');
  const manualUrl = root.querySelector('[data-live-share-url]');
  const invalidLink = root.querySelector('[data-live-invalid-link]');
  const languageLink = document.querySelector('[data-set-language]');
  const params = new URLSearchParams(location.search);
  invalidLink.hidden = !restoreSettings(form, params);
  let solver;
  let pending;
  let activeRequest;
  let generation = 0;
  let displayed;
  let unavailable = false;

  const setStatus = (state, message) => {
    status.dataset.state = state;
    status.textContent = message;
  };

  function syncFields() {
    const experiment = fields.experiment.value;
    form.querySelector('[data-algorithm-row]').hidden = experiment !== 'algorithms';
    for (const type of ['models', 'drift', 'algorithms']) {
      for (const label of form.querySelectorAll('[data-live-' + type + ']')) {
        const { iterations, lambda } = label.dataset;
        const hide = type !== experiment ||
          (iterations !== undefined && fields['method' + iterations].value !== 'landweber') ||
          (lambda !== undefined && fields['method' + lambda].value === 'landweber');
        label.hidden = hide;
        label.querySelector('input, select').disabled = hide;
      }
    }
    root.querySelector('[data-drift-study]').hidden = experiment !== 'drift';
    root.querySelector('[data-noise-example]').hidden = experiment !== 'algorithms';
    note.textContent = copy[experiment === 'models' ? fields.mode.value : experiment];
    for (const axis of ['x', 'y']) {
      form.querySelector('[data-live-coordinate="' + axis + '"]').value = fields[axis].value;
    }
  }

  function settingsFromForm() {
    const shared = {
      experiment: fields.experiment.value,
      protocol: fields.protocol.value,
      mesh: Number(fields.mesh.value),
      currentA: Number(fields.currentMA.value) / 1000,
      baseZ: fields.baseZ.valueAsNumber,
      x: Number(fields.x.value) / 100,
      y: Number(fields.y.value) / 100,
    };
    if (shared.experiment === 'algorithms') {
      const algorithm = { noisePercent: fields.noisePercent.valueAsNumber, seed: fields.seed.valueAsNumber };
      for (const side of ['A', 'B']) {
        const method = fields['method' + side].value;
        const parameter = (method === 'landweber' ? 'iterations' : 'lambda') + side;
        algorithm['method' + side] = method;
        algorithm[parameter] = fields[parameter].valueAsNumber;
      }
      return { ...shared, ...algorithm };
    }
    return {
      ...shared,
      mode: fields.mode.value,
      modelA: fields.modelA.value,
      modelB: fields.modelB.value,
      driftZ: fields.driftZ.disabled ? fields.baseZ.valueAsNumber : fields.driftZ.valueAsNumber,
      electrode: Number(fields.electrode.value),
    };
  }

  function redraw() {
    if (displayed) renderComparison(root, displayed.result, displayed.settings, drive.selectedIndex);
  }

  function experimentUrl(base = location.href) {
    const url = new URL(base);
    // FormData omits controls disabled by syncFields for the other experiment.
    url.search = new URLSearchParams(new FormData(form)).toString();
    url.searchParams.set('drive', drive.value);
    url.hash = form.id;
    return url.href;
  }

  function clearShare() {
    shareStatus.textContent = '';
    manualUrl.hidden = true;
    manualUrl.value = '';
  }

  function updateDrive() {
    clearShare();
    if (languageLink && !shareButton.disabled) languageLink.href = experimentUrl(languageLink.href);
    redraw();
  }

  function showResult(result, settings) {
    const first = !displayed;
    const previousDrive = first ? params.get('drive') : drive.value;
    displayed = { result, settings };
    const { drives, readouts } = result.protocol;
    drive.replaceChildren(...drives.map(([source, sink], index) => {
      const pair = 'E' + source + ' → E' + sink;
      return new Option(pair + ' · ' + readouts[index].length + ' ' + copy.channels, source + '-' + sink);
    }));
    if ([...drive.options].some(option => option.value === previousDrive) &&
        (!first || params.getAll('drive').length === 1)) {
      drive.value = previousDrive;
    } else if (first && params.has('drive')) {
      invalidLink.hidden = false;
    }
    driveLabel.hidden = false;
    results.hidden = false;
    results.setAttribute('aria-busy', 'false');
    exportButton.disabled = false;
    shareButton.disabled = false;
    status.dataset.runId = String(generation);
    setStatus('ready', copy.ready + ' · ' + Math.round(result.elapsedMs) + ' ms');
    if (first && !params.size) redraw();
    else updateDrive();
  }

  function pump() {
    if (unavailable || activeRequest || !pending) return;
    activeRequest = pending;
    pending = null;
    solver.postMessage(activeRequest);
  }

  function requestSolve() {
    syncFields();
    clearShare();
    shareButton.disabled = true;
    if (generation) invalidLink.hidden = true;
    if (unavailable) return;
    generation += 1;
    pending = null;
    clearTimeout(requestSolve.timer);
    exportButton.disabled = true;
    if (!form.checkValidity()) {
      results.hidden = true;
      driveLabel.hidden = true;
      results.setAttribute('aria-busy', 'false');
      const algorithmError = fields.experiment.value === 'algorithms' && fields.baseZ.validity.valid;
      setStatus('invalid', algorithmError ? copy.invalidAlgorithm : copy.invalid);
      return;
    }
    setStatus('busy', displayed ? copy.update : copy.start);
    results.setAttribute('aria-busy', 'true');
    const id = generation;
    const settings = settingsFromForm();
    requestSolve.timer = setTimeout(() => {
      pending = { id, settings };
      pump();
    }, initialDelay);
  }

  function stop() {
    unavailable = true;
    shareButton.disabled = true;
    pending = null;
    clearTimeout(requestSolve.timer);
    solver?.terminate();
    results.setAttribute('aria-busy', 'false');
    setStatus('unavailable', copy.unavailable);
  }

  try {
    solver = new Worker(new URL('./worker.js?v=algorithms-1', import.meta.url), { type: 'module' });
  } catch {
    stop();
    return;
  }

  solver.addEventListener('error', stop);
  solver.addEventListener('message', ({ data }) => {
    const request = activeRequest;
    activeRequest = null;
    if (request && data.id === generation && data.id === request.id) {
      if (data.failed) {
        results.hidden = true;
        driveLabel.hidden = true;
        results.setAttribute('aria-busy', 'false');
        setStatus('error', copy.error);
      } else {
        showResult(data.result, request.settings);
      }
    }
    pump();
  });

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', requestSolve);
  drive.addEventListener('change', updateDrive);
  root.querySelector('[data-live-reset]').addEventListener('click', () => {
    const experiment = fields.experiment.value;
    form.reset();
    fields.experiment.value = experiment;
    requestSolve();
  });

  shareButton.addEventListener('click', async () => {
    const url = experimentUrl();
    clearShare();
    try {
      await navigator.clipboard.writeText(url);
      if (!shareButton.disabled && url === experimentUrl()) shareStatus.textContent = copy.copied;
    } catch {
      if (shareButton.disabled || url !== experimentUrl()) return;
      shareStatus.textContent = copy.manualCopy;
      manualUrl.value = url;
      manualUrl.hidden = false;
      manualUrl.focus();
      manualUrl.select();
    }
  });

  exportButton.addEventListener('click', () => {
    if (!displayed) return;
    const file = new Blob([JSON.stringify({ version: 1, ...displayed })], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'eit-comparison.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  watchComparison(root, redraw, index => {
    drive.selectedIndex = index;
    updateDrive();
  });
  requestSolve();
}

document.querySelectorAll('[data-live-lab]').forEach(startLab);
