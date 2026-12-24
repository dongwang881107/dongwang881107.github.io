(() => {
  const lesson = document.querySelector('[data-lesson]');
  if (!lesson) return;
  function keepSection() {
    // Old links point to sections that can now be collapsed.
    const panel = document.getElementById(location.hash.slice(1));
    if (panel?.matches('.project-resources > details')) panel.open = true;
    const link = document.querySelector('[data-set-language]');
    if (link) link.hash = location.hash;
  }
  window.addEventListener('hashchange', keepSection);
  keepSection();
  const get = selector => lesson.querySelector(selector);
  const lambdaSlider = get('[name="logLambda"]');
  const noiseSlider = get('[name="noise"]');
  const truth = [1, .75, .6, .45, .32, .24, .12, .08];
  const pattern = [.1, -.5, .6, -.8, .9, -.4, .8, -1];
  const sigma = truth.map((_, i) => 2 ** -i);
  const percent = (actual, target) => {
    const norm = Math.hypot(...actual.map((v, i) => v - target[i]));
    return (100 * norm / Math.hypot(...target)).toFixed(2) + '%';
  };

  function render() {
    const lambda = 10 ** Number(lambdaSlider.value);
    const amplitude = Number(noiseSlider.value);
    const noise = pattern.map(v => amplitude * v);
    const y = truth.map((v, i) => sigma[i] * v + noise[i]);
    const estimate = y.map((v, i) => sigma[i] * v / (sigma[i] ** 2 + lambda ** 2));
    get('[data-lambda]').value = lambda.toFixed(4);
    lambdaSlider.setAttribute('aria-valuetext', lambda.toFixed(4));
    get('[data-noise]').value = amplitude.toFixed(3);
    get('[data-residual]').textContent = percent(estimate.map((v, i) => sigma[i] * v), y);
    get('[data-error]').textContent = percent(estimate, truth);
    const size = Math.ceil(Math.max(1, ...estimate.map(Math.abs)));
    const scale = 88 / size;
    const lines = [-size, 0, size].map(tick => {
      const y = 106 - scale * tick;
      return `<path d="M34 ${y}h518" stroke="currentColor" opacity="${tick ? .18 : .65}"/>
        <text x="27" y="${y+5}" text-anchor="end">${tick}</text>`;
    });
    const bars = truth.map((x, i) => {
      const mid = 63 + i * 65;
      const bar = (v, left, color) => `<rect x="${left}" y="${106 - scale*Math.max(0,v)}"
        width="16" height="${Math.abs(v)*scale}" fill="${color}"/>`;
      return bar(x, mid-18, 'var(--accent)') + bar(estimate[i], mid+2, 'var(--contrast-bar)')
        + `<text x="${mid}" y="221" text-anchor="middle">${i+1}</text>`;
    });
    get('svg').innerHTML = lines.join('') + bars.join('');
    get('tbody').innerHTML = truth.map((x, i) => `<tr><th scope="row">${i+1}</th>` +
      [sigma[i], x, noise[i], y[i], estimate[i]].map(v => `<td>${v.toFixed(4)}</td>`).join('') + '</tr>').join('');
  }
  lesson.addEventListener('input', render);
  get('button').addEventListener('click', () => {
    lambdaSlider.value = lambdaSlider.defaultValue;
    noiseSlider.value = noiseSlider.defaultValue;
    render();
  });
  render();
  lesson.hidden = false;
})();
