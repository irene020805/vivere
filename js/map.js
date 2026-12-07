/* VIVERE — a small hand-drawn map of Cyprus with pins.
   No map service needed: the island outline is a simplified line drawn from
   real coordinates, so pins land in roughly the right place. */
(function () {
  const V = window.VIVERE;

  // Simplified coastline, clockwise from Cape Arnaoutis [lon, lat]
  const COAST = [
    [32.27, 35.09], [32.33, 35.06], [32.40, 35.04], [32.44, 35.04], [32.50, 35.10], [32.56, 35.16], [32.64, 35.19],
    [32.74, 35.17], [32.83, 35.14], [32.92, 35.17], [32.94, 35.26], [32.99, 35.36], [33.03, 35.40], [33.13, 35.35],
    [33.25, 35.34], [33.32, 35.34], [33.45, 35.33], [33.60, 35.36], [33.75, 35.40], [33.92, 35.42], [34.08, 35.48],
    [34.25, 35.55], [34.42, 35.63], [34.59, 35.70], [34.52, 35.64], [34.36, 35.58], [34.18, 35.47], [34.00, 35.35],
    [33.93, 35.24], [33.95, 35.12], [33.99, 35.05], [34.08, 34.96], [33.99, 34.97], [33.88, 34.97], [33.74, 34.98],
    [33.65, 34.93], [33.62, 34.82], [33.50, 34.76], [33.36, 34.72], [33.22, 34.70], [33.10, 34.68], [33.04, 34.66],
    [33.03, 34.57], [32.94, 34.58], [32.88, 34.65], [32.78, 34.65], [32.68, 34.65], [32.62, 34.66], [32.52, 34.70],
    [32.41, 34.74], [32.36, 34.80], [32.33, 34.87], [32.31, 34.92], [32.30, 35.00], [32.27, 35.09],
  ];
  const BOX = { lon0: 32.18, lon1: 34.68, lat0: 34.50, lat1: 35.76 };
  const K = 300, KY = K * 1.22;                       // 1.22 ≈ 1 / cos(35°) keeps the shape honest
  const W = Math.round((BOX.lon1 - BOX.lon0) * K), H = Math.round((BOX.lat1 - BOX.lat0) * KY);
  const xy = ([lat, lon]) => [(lon - BOX.lon0) * K, (BOX.lat1 - lat) * KY];

  // gentle curve through the points so the outline looks hand-drawn
  function smooth(pts) {
    const p = pts.map(([lon, lat]) => xy([lat, lon]));
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  const LAND = smooth(COAST);

  // a few little mountain marks for Troodos
  const MTNS = [[34.94, 32.86], [34.98, 32.98], [34.90, 32.72], [34.96, 33.12]].map(ll => {
    const [x, y] = xy(ll); return `M${x - 16} ${y + 8}l16-18 16 18M${x + 4} ${y + 8}l10-11 10 11`;
  }).join('');

  const LABELS = [['Paphos', 34.70, 32.30], ['Limassol', 34.60, 33.00], ['Larnaca', 34.85, 33.55], ['Nicosia', 35.25, 33.30], ['Troodos', 35.04, 32.80], ['Ayia Napa', 35.02, 33.92]];

  /* points: [{ id, ll:[lat,lon], label, href? }]
     opts: { single: true } for one gently pulsing pin; onPick(id) to react to clicks */
  V.cyprusMap = (el, points, opts = {}) => {
    const pins = points.map(p => {
      const [x, y] = xy(p.ll);
      const flip = x > W - 150;
      const attrs = opts.single ? `aria-hidden="true"` : `tabindex="0" role="button" aria-label="${V.esc(p.label)}"`;
      return `<g class="pin${p.kind ? ' pin--' + p.kind : ''}" ${attrs} data-id="${p.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${opts.single ? ' scale(2)' : ''}">
        <circle class="halo" r="14"/><circle class="dot" r="6.5"/>
        <text x="${flip ? -14 : 14}" y="-10" text-anchor="${flip ? 'end' : 'start'}">${V.esc(p.label)}</text></g>`;
    }).join('');
    const labels = opts.single ? '' : LABELS.map(([t, lat, lon]) => { const [x, y] = xy([lat, lon]); return `<text class="lbl" x="${x}" y="${y}" text-anchor="middle">${t.toUpperCase()}</text>`; }).join('');
    el.innerHTML = `<svg class="cy-map${opts.single ? ' cy-map--single' : ''}" viewBox="-10 -10 ${W + 20} ${H + 20}" role="${opts.single ? 'img' : 'group'}" aria-label="${V.esc(opts.label || 'Map of Cyprus')}">
      <path class="land" d="${LAND}"/><path class="mtn" d="${MTNS}"/>${labels}${pins}</svg>`;
    if (opts.onPick) {
      const pick = g => { el.querySelectorAll('.pin').forEach(x => x.classList.toggle('is-active', x === g)); opts.onPick(g.dataset.id); };
      el.querySelectorAll('.pin').forEach(g => {
        g.addEventListener('click', () => pick(g));
        g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(g); } });
      });
    }
    return el;
  };
  V.setActivePin = (el, id) => el.querySelectorAll('.pin').forEach(g => g.classList.toggle('is-active', g.dataset.id === String(id)));
})();
