/* NUTREMIS — one record, four logins. The visibility rules are the product's own (private / team / patient). */
(function () {
  'use strict';
  var root = document.getElementById('nutremis');
  if (!root) return;
  var q = function (s) { return root.querySelector(s); };
  var range = q('.nu-range'), kg = q('.nu-kg'), note = q('.nu-note'), save = q('.nu-save');
  var title = q('.nu-title'), chart = q('.nu-chart'), read = q('.nu-read'), none = q('.nu-none'), rows = q('.nu-rows');
  var asBtns = root.querySelectorAll('[data-as]');
  var past = [['ago', 76.2], ['sep', 75.1], ['oct', 73.6], ['nov', 72.5]];
  var as = 'ana', saved = false, done = false, looked = {};

  function comma(n) { return n.toFixed(1).replace('.', ','); }
  function vis() { return q('input[name=nu-vis]:checked').value; }
  function finish() {
    if (done) return;
    done = true;
    root.dispatchEvent(new CustomEvent('toy:done', { bubbles: true, detail: { toy: 'nutremis' } }));
  }
  function draw() {
    var pts = past.concat([['hoy', +range.value]]);
    var X = function (i) { return 34 + i * 108; };
    var Y = function (v) { return 24 + (79 - v) / 14 * 126; };
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
    var goal = Y(68).toFixed(1), last = pts.length - 1;
    chart.innerHTML =
      '<line x1="10" x2="510" y1="' + goal + '" y2="' + goal + '" stroke="#0B8276" stroke-width="1.5" stroke-dasharray="5 6"/>' +
      '<text x="10" y="' + (+goal + 18) + '">objetivo 68 kg</text>' +
      '<path d="' + line + '" fill="none" stroke="#0F2D4A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      pts.map(function (p, i) {
        var end = i === last;
        return '<circle cx="' + X(i) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (end ? 7 : 4.5) + '" fill="' + (end ? (saved ? '#2EC4B6' : '#fff') : '#0F2D4A') + '" stroke="' + (end ? '#0B8276' : '#0F2D4A') + '" stroke-width="' + (end ? 3 : 0) + '"/>' +
          (end ? '<text class="last" text-anchor="middle" x="' + X(i) + '" y="' + (Y(p[1]) - 16).toFixed(1) + '">' + comma(p[1]) + '</text>' : '') +
          '<text text-anchor="middle" x="' + X(i) + '" y="186">' + p[0] + '</text>';
      }).join('');
    chart.setAttribute('aria-label', 'Peso de agosto a hoy: ' + pts.map(function (p) { return p[0] + ' ' + comma(p[1]) + ' kg'; }).join(', ') + '. Objetivo 68 kg.');
  }
  function render() {
    var v = vis(), out = as === 'otra';
    var can = as === 'ana' || (as === 'carlos' && v !== 'private') || (as === 'sofia' && v === 'patient');
    kg.textContent = comma(+range.value) + ' kg';
    range.setAttribute('aria-valuetext', kg.textContent);
    title.hidden = read.hidden = out;
    chart.style.display = out ? 'none' : '';
    none.hidden = !out;
    title.textContent = as === 'sofia' ? 'Hola, Sofía. Tu evolución' : 'Sofía M. · Evolución';
    draw();
    var text = note.value.trim();
    read.className = 'nu-read' + (can && text ? '' : ' no');
    read.textContent = !text ? 'Sin nota en esta consulta.' : can ? text
      : as === 'carlos' ? 'Las mediciones sí. La nota de Ana es solo de Ana.' : 'Tu nutricionista todavía no compartió notas de esta consulta.';
    rows.textContent = out ? 'patients: 0 rows · measurements: 0 rows · notes: 0 rows'
      : 'measurements: 5 rows · notes: ' + (can && text ? '1 row' : '0 rows');
    asBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-as') === as ? 'true' : 'false'); });
  }
  function dirty() { saved = false; save.textContent = 'Guardar consulta'; render(); }
  range.addEventListener('input', dirty);
  note.addEventListener('input', dirty);
  root.querySelectorAll('input[name=nu-vis]').forEach(function (r) { r.addEventListener('change', dirty); });
  q('.nu-visit').addEventListener('submit', function (e) {
    e.preventDefault();
    saved = true;
    save.textContent = 'Guardada';
    render();
    finish();
  });
  asBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      as = b.getAttribute('data-as');
      looked[as] = 1;
      render();
      if (Object.keys(looked).length > 1) finish();
    });
  });
  render();
})();
