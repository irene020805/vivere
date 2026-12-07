/* VIVERE — Nature map: waterfalls, forests & national forest parks, forest picnic sites */
(function () {
  const V = window.VIVERE;
  const K = V.PLACE_KINDS;
  const $ = id => document.getElementById(id);
  const mapEl = $('n-map'), peek = $('n-peek'), list = $('n-list');
  const AREAS = ['Paphos', 'Troodos', 'Limassol', 'Nicosia', 'Larnaca', 'Ayia Napa'];

  let kind = K[V.param('kind')] ? V.param('kind') : 'all';
  let where = AREAS.includes(V.param('where')) ? V.param('where') : 'all';
  let current = null;

  $('n-kinds').innerHTML = `<button class="tab" data-kind="all">Everything</button>` +
    Object.entries(K).map(([k, v]) => `<button class="tab" data-kind="${k}"><svg class="ico"><use href="#${v.icon}"/></svg> ${v.label}</button>`).join('');
  $('n-where').innerHTML += AREAS.map(a => `<option value="${a}">${a}</option>`).join('');
  $('n-where').value = where;

  const visible = () => V.PLACES.filter(p => (kind === 'all' || p.kind === kind) && (where === 'all' || p.where === where));

  function peekHTML(p) {
    const story = p.story && V.storyById(p.story);
    const exps = (p.exp || []).map(id => V.EXPERIENCES.find(e => e.id === id)).filter(Boolean).slice(0, 2);
    return `${V.pic(p.img, p.alt)}
      <span class="pill pill--${p.kind}">${K[p.kind].one} · ${p.where}</span>
      <h2>${V.esc(p.name)}</h2>
      <p class="place-peek__near"><svg class="ico"><use href="#i-pin"/></svg>${p.near ? `Near ${V.esc(p.near)}, ` : ''}${V.esc(p.district)} district</p>
      <p>${V.esc(p.note || (p.kind === 'picnic' ? 'A Department of Forests picnic site with tables, barbecues and shade.' : ''))}</p>
      ${p.facts && p.facts.length ? `<ul class="place-facts">${p.facts.map(f => `<li>${V.esc(f)}</li>`).join('')}</ul>` : ''}
      ${p.nofire ? '<p class="place-warn"><svg class="ico"><use href="#i-info"/></svg>No fires allowed here, not even in barbecues.</p>' : ''}
      <div class="place-peek__actions">
        ${story ? `<a class="btn btn--primary btn--sm" href="story.html?id=${story.id}">Read the story <svg class="ico"><use href="#i-arrow"/></svg></a>` : ''}
        <a class="btn btn--outline btn--sm" href="${V.osmLink(p)}" target="_blank" rel="noopener">Open in map<span class="sr-only"> (opens OpenStreetMap in a new tab)</span></a>
      </div>
      ${exps.length ? `<div class="place-peek__exps"><small>Go with a local</small>${exps.map(e => `<a class="mini-exp" href="experience.html?id=${e.id}"><img src="${e.img}" alt="" loading="lazy"><span><strong>${V.esc(e.title)}</strong><small>from €${e.price} · ${e.hours} hrs</small></span></a>`).join('')}</div>` : ''}
      <p class="place-peek__src">Source${p.src.length > 1 ? 's' : ''}: ${p.src.map(s => `<a href="${s.url}">${V.esc(s.label)}</a>`).join(', ')}</p>`;
  }

  function show(id, { scroll } = {}) {
    const p = V.placeById(id); if (!p) return;
    current = id;
    peek.innerHTML = peekHTML(p);
    V.setActivePin(mapEl, id);
    list.querySelectorAll('[data-place]').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === id));
    if (scroll) peek.scrollIntoView({ behavior: V.reduced ? 'auto' : 'smooth', block: 'center' });
  }

  function card(p) {
    return `<li><button type="button" class="place-card" data-place="${p.id}" aria-pressed="false">
      <span class="place-card__img">${p.img ? V.pic(p.img, '', 'loading="lazy"') : `<span class="no-photo no-photo--${p.kind}" aria-hidden="true"><svg class="ico"><use href="#${K[p.kind].icon}"/></svg></span>`}</span>
      <span class="place-card__txt"><small class="k-${p.kind}">${K[p.kind].one}</small><strong>${V.esc(p.name)}</strong>
        <em>${p.near ? V.esc(p.near) + ', ' : ''}${V.esc(p.where)}</em></span></button></li>`;
  }

  function draw() {
    const items = visible();
    document.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
    V.cyprusMap(mapEl, items.map(p => ({ id: p.id, ll: p.ll, label: p.name, kind: p.kind })),
      { onPick: id => show(id), label: 'Map of waterfalls, forests and picnic sites in Cyprus. Choose a pin to see details.' });

    const groups = Object.keys(K).filter(k => kind === 'all' || k === kind)
      .map(k => [k, items.filter(p => p.kind === k)]).filter(([, g]) => g.length);
    list.innerHTML = groups.map(([k, g]) => `<section class="place-group" aria-labelledby="g-${k}">
        <h3 id="g-${k}"><svg class="ico"><use href="#${K[k].icon}"/></svg>${K[k].label} <span>${g.length}</span></h3>
        <ul class="place-list">${g.map(card).join('')}</ul></section>`).join('')
      || '<div class="empty"><span class="script">nothing here</span>Try another area.</div>';

    const n = items.length;
    const counts = Object.keys(K).map(k => [k, items.filter(p => p.kind === k).length]).filter(([, c]) => c)
      .map(([k, c]) => `${c} ${c === 1 ? K[k].one.toLowerCase() : K[k].label.toLowerCase()}`);
    $('n-count').textContent = n ? `${counts.join(' · ')}${where === 'all' ? ' across Cyprus' : ' around ' + where}` : 'Nothing to show for this area yet.';
    $('n-list-eyebrow').textContent = where === 'all' ? 'Everything on the map' : `Around ${where}`;

    const keep = items.find(p => p.id === current);
    if (items.length) show(keep ? current : (items.find(p => p.img) || items[0]).id);
    else peek.innerHTML = '';

    const qs = new URLSearchParams();
    if (kind !== 'all') qs.set('kind', kind);
    if (where !== 'all') qs.set('where', where);
    history.replaceState(null, '', 'nature.html' + (qs.toString() ? '?' + qs : ''));
  }

  document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; draw(); }));
  $('n-where').addEventListener('change', ev => { where = ev.target.value; draw(); });
  list.addEventListener('click', ev => { const b = ev.target.closest('[data-place]'); if (b) show(b.dataset.place, { scroll: true }); });

  // deep link from search results: nature.html?place=kremiotis
  const start = V.placeById(V.param('place'));
  if (start) { kind = 'all'; where = 'all'; current = start.id; }
  draw();
  if (start) { show(start.id); setTimeout(() => peek.scrollIntoView({ block: 'center' }), 300); }
})();
