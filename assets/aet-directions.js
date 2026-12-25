(() => {
  const panel = document.querySelector('#aet-demo');
  if (!panel) return;
  const get = key => panel.querySelector('#aet-' + key);
  const theta = get('theta');
  const phi = get('phi');
  const response = angle => -Math.cos(angle * Math.PI / 90);
  const x = angle => 30 + 320 * angle / 180;
  const y = energy => 124 - 56 * energy;
  const format = n => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3);

  function updatePoint() {
    const a = Number(theta.value);
    const first = response(a);
    const second = response(a - Number(phi.value));
    const sum = first ** 2 + second ** 2;
    get('angle').value = a + '°';
    theta.setAttribute('aria-valuetext', a + '°');
    get('first').textContent = format(first);
    get('second').textContent = format(second);
    get('sum').textContent = format(sum);
    get('pointer').setAttribute('transform', 'translate(' + x(a) + ' 0)');
    get('point').setAttribute('cx', x(a));
    get('point').setAttribute('cy', y(sum));
  }

  function updateCurve() {
    const b = Number(phi.value);
    get('field').textContent = b + '°';
    const points = [];
    for (let a = 0; a <= 180; a += 0.5) {
      const sum = response(a) ** 2 + response(a - b) ** 2;
      points.push(x(a).toFixed(2) + ',' + y(sum).toFixed(2));
    }
    get('curve').setAttribute('d', 'M' + points.join('L'));
    updatePoint();
  }

  theta.addEventListener('input', updatePoint);
  phi.addEventListener('change', updateCurve);
  updateCurve();
  panel.hidden = false;
})();
