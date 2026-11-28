import { renderComparison, watchComparison } from './plots.js';

const initialDelay = 100;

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
    const drift = fields.experiment.value === 'drift';
    for (const [selector, hide] of [['[data-live-models]', drift], ['[data-live-drift]', !drift]]) {
      for (const label of form.querySelectorAll(selector)) {
        label.hidden = hide;
        label.querySelector('input, select').disabled = hide;
      }
    }
    note.textContent = copy[drift ? 'drift' : fields.mode.value];
    for (const axis of ['x', 'y']) {
      form.querySelector('[data-live-coordinate="' + axis + '"]').value = fields[axis].value;
    }
  }

  function settingsFromForm() {
    return {
      experiment: fields.experiment.value,
      mode: fields.mode.value,
      protocol: fields.protocol.value,
      modelA: fields.modelA.value,
      modelB: fields.modelB.value,
      baseZ: fields.baseZ.valueAsNumber,
      driftZ: fields.driftZ.disabled ? fields.baseZ.valueAsNumber : fields.driftZ.valueAsNumber,
      electrode: Number(fields.electrode.value),
      x: Number(fields.x.value) / 100,
      y: Number(fields.y.value) / 100,
    };
  }

  function redraw() {
    if (displayed) renderComparison(root, displayed.result, displayed.settings, drive.selectedIndex);
  }

  function showResult(result, settings) {
    const previousDrive = drive.value;
    displayed = { result, settings };
    const { drives, readouts } = result.protocol;
    drive.replaceChildren(...drives.map(([source, sink], index) => {
      const pair = 'E' + source + ' → E' + sink;
      return new Option(pair + ' · ' + readouts[index].length + ' ' + copy.channels, source + '-' + sink);
    }));
    if ([...drive.options].some(option => option.value === previousDrive)) drive.value = previousDrive;
    driveLabel.hidden = false;
    results.hidden = false;
    results.setAttribute('aria-busy', 'false');
    exportButton.disabled = false;
    status.dataset.runId = String(generation);
    setStatus('ready', copy.ready + ' · ' + Math.round(result.elapsedMs) + ' ms');
    redraw();
  }

  function pump() {
    if (unavailable || activeRequest || !pending) return;
    activeRequest = pending;
    pending = null;
    solver.postMessage(activeRequest);
  }

  function requestSolve() {
    syncFields();
    if (unavailable) return;
    generation += 1;
    pending = null;
    clearTimeout(requestSolve.timer);
    exportButton.disabled = true;
    if (!form.checkValidity()) {
      results.hidden = true;
      driveLabel.hidden = true;
      results.setAttribute('aria-busy', 'false');
      setStatus('invalid', copy.invalid);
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
    pending = null;
    clearTimeout(requestSolve.timer);
    solver?.terminate();
    results.setAttribute('aria-busy', 'false');
    setStatus('unavailable', copy.unavailable);
  }

  try {
    solver = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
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
  drive.addEventListener('change', redraw);
  root.querySelector('[data-live-reset]').addEventListener('click', () => {
    const experiment = fields.experiment.value;
    form.reset();
    fields.experiment.value = experiment;
    requestSolve();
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
    redraw();
  });
  requestSolve();
}

document.querySelectorAll('[data-live-lab]').forEach(startLab);
