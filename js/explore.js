/* VIVERE — Explore page: search, filters, sort, URL sync */
(function () {
  const V = window.VIVERE;
  const $ = s => document.querySelector(s);
  const PAGE = 9, PRICE_MAX = 70;
  const CAT = Object.fromEntries(V.CATEGORIES.map(c => [c.id, c]));

  const state = {
    q: '', cat: 'all', where: [], when: 'any', date: '',
    max: PRICE_MAX, dur: [], rating: 0, saved: false, sort: 'rec', limit: PAGE,
  };

  /* ---------- Build dynamic controls ---------- */
  $('#cat-chips').insertAdjacentHTML('beforeend', V.CATEGORIES.map(c =>
    `<li><button type="button" class="cat-chip" data-cat="${c.id}" aria-pressed="false"><svg class="ico-lg"><use href="#${c.icon}"/></svg>${c.label}</button></li>`).join(''));
  $('#f-where').innerHTML = V.REGIONS.map(r =>
    `<label class="check"><input type="checkbox" name="where" value="${r}"><span>${r}</span><small>${V.EXPERIENCES.filter(e => e.where === r).length}</small></label>`).join('');

  /* ---------- Dates ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const addDays = n => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };
  $('#f-date').min = $('#f-date-top').min = iso(today);

  function wantedDays() {
    switch (state.when) {
      case 'today': return [today.getDay()];
      case 'tomorrow': return [addDays(1).getDay()];
      case 'weekend': return [6, 0];
      case 'date': return state.date ? [new Date(state.date + 'T12:00').getDay()] : null;
      default: return null;
    }
  }
  function whenLabel() {
    if (state.when === 'today') return 'Today';
    if (state.when === 'tomorrow') return 'Tomorrow';
    if (state.when === 'weekend') return 'This weekend';
    if (state.when === 'date' && state.date) return V.fmtDate(new Date(state.date + 'T12:00'));
    return '';
  }

  /* ---------- Filtering ---------- */
  const durOf = h => (h < 2 ? 'short' : h <= 4 ? 'half' : 'long');
  const DUR_LABEL = { short: 'Under 2 hrs', half: '2–4 hrs', long: '4 hrs +' };

  function matches(e) {
    if (state.cat !== 'all' && e.cat !== state.cat) return false;
    if (state.where.length && !state.where.includes(e.where)) return false;
    if (state.max < PRICE_MAX && e.price > state.max) return false;
    if (state.dur.length && !state.dur.includes(durOf(e.hours))) return false;
    if (state.rating && e.rating < state.rating) return false;
    if (state.saved && !V.saved.has(e.id)) return false;
    const days = wantedDays();
    if (days && !days.some(d => e.days.includes(d))) return false;
    if (state.q && !V.matchesQuery(`${e.title} ${e.where} ${e.town} ${e.keywords} ${e.label} ${e.blurb}`, V.searchTerms(state.q))) return false;
    return true;
  }

  /* Places and stories that match the search words (waterfalls, forests, picnic sites, hidden gems…) */
  function placeMatches() {
    if (!state.q) return [];
    const terms = V.searchTerms(state.q);
    if (!terms.length) return [];
    const inWhere = w => !state.where.length || state.where.includes(w);
    const places = (V.PLACES || []).filter(p => inWhere(p.where) &&
      V.matchesQuery(`${p.name} ${p.near || ''} ${p.where} ${p.district} ${p.note || ''} ${(p.facts || []).join(' ')} ${V.PLACE_KINDS[p.kind].label} ${V.PLACE_KINDS[p.kind].one}`, terms))
      .map(p => ({ story: p.story, href: `nature.html?place=${p.id}`, img: p.img, alt: p.alt, kind: V.PLACE_KINDS[p.kind].one, title: p.name, sub: `${p.near ? p.near + ', ' : ''}${p.where}`, rank: p.img ? 0 : 1 }));
    const stories = V.STORIES.filter(s => inWhere(s.where) &&
      V.matchesQuery(`${s.title} ${s.place} ${s.where} ${s.teaser} ${s.body.join(' ')} ${s.type === 'gem' ? V.GEM_KINDS[s.kind] : ''}`, terms))
      .map(s => ({ id: s.id, href: `story.html?id=${s.id}`, img: s.img, alt: s.alt, kind: s.type === 'gem' ? 'Hidden gem' : V.STORY_TYPES[s.type].short, title: s.title, sub: s.place, rank: s.img ? 0 : 1 }));
    // a story about a place beats the bare place entry
    const seen = new Set(stories.map(s => s.id));
    return [...stories, ...places.filter(p => !p.story || !seen.has(p.story))].sort((a, b) => a.rank - b.rank);
  }
  function renderPlaces() {
    const box = $('#place-results'); if (!box) return;
    const hits = placeMatches();
    box.hidden = !hits.length;
    if (!hits.length) { box.innerHTML = ''; return; }
    const LIMIT = 8;
    box.innerHTML = `<div class="place-hits__head"><h3>Places &amp; stories <span>${hits.length}</span></h3>
        <a class="link-btn" href="nature.html">Nature map <svg class="ico"><use href="#i-arrow"/></svg></a></div>
      <ul class="place-hits">${hits.slice(0, LIMIT).map(h => `<li><a href="${h.href}">
        <span class="place-hits__img">${V.pic(h.img, '', 'loading="lazy"')}</span>
        <span><small>${V.esc(h.kind)}</small><strong>${V.esc(h.title)}</strong><em>${V.esc(h.sub)}</em></span></a></li>`).join('')}</ul>
      ${hits.length > LIMIT ? `<p class="place-hits__more">and ${hits.length - LIMIT} more on the <a href="nature.html">nature map</a> and in <a href="stories.html">stories</a>.</p>` : ''}`;
  }
  const SORTS = {
    rec: (a, b) => (b.featured | 0) - (a.featured | 0) || b.rating * Math.log(b.reviews) - a.rating * Math.log(a.reviews),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    short: (a, b) => a.hours - b.hours,
  };

  /* ---------- Render ---------- */
  const grid = $('#results');
  function activeFilters() {
    const out = [];
    if (state.q) out.push({ key: 'q', label: `“${state.q}”` });
    state.where.forEach(w => out.push({ key: 'where', val: w, label: w }));
    if (whenLabel()) out.push({ key: 'when', label: whenLabel() });
    if (state.max < PRICE_MAX) out.push({ key: 'max', label: `Up to €${state.max}` });
    state.dur.forEach(d => out.push({ key: 'dur', val: d, label: DUR_LABEL[d] }));
    if (state.rating) out.push({ key: 'rating', label: `${state.rating}+ ★` });
    if (state.saved) out.push({ key: 'saved', label: 'Saved' });
    return out;
  }

  function render({ keepScroll } = {}) {
    const list = V.EXPERIENCES.filter(matches).sort(SORTS[state.sort]);
    const shown = list.slice(0, state.limit);
    const catLabel = state.cat === 'all' ? 'experiences' : `${CAT[state.cat].label.toLowerCase()} experiences`;
    const where = state.where.length === 1 ? ` in ${state.where[0]}` : ' across Cyprus';

    $('#results-title').innerHTML = list.length
      ? `<span>${list.length}</span> ${list.length === 1 ? catLabel.replace(/s$/, '') : catLabel}${where}`
      : 'No experiences found';

    renderPlaces();
    if (!list.length) {
      const hasPlaces = !$('#place-results').hidden;
      grid.innerHTML = `<div class="exp-empty">
        <span class="script">${hasPlaces ? 'No bookable experiences for that' : 'Nothing here just yet…'}</span>
        <p>${hasPlaces ? 'But there are places to visit on your own above. You can also try different words or clear a filter.' : 'Try different words, another date or a wider price range, or clear a filter.'}</p>
        <button type="button" class="btn btn--outline" data-reset>Clear all filters</button></div>`;
    } else {
      const cards = shown.map(e => V.cardHTML(e, { detailed: true }));
      if (cards.length >= 6 && !state.q && !state.saved) cards.splice(5, 0, inspireTile());
      grid.innerHTML = cards.join('');
    }
    V.observeReveals(grid);

    const more = $('#load-more');
    more.hidden = shown.length >= list.length;
    $('#shown-count').textContent = list.length ? `Showing ${shown.length} of ${list.length}` : '';

    // active chips
    const act = activeFilters();
    $('#active-chips').innerHTML = act.map((f, i) =>
      `<li><button type="button" data-remove="${i}" aria-label="Remove filter ${V.esc(f.label)}">${V.esc(f.label)}<svg class="ico"><use href="#i-close"/></svg></button></li>`).join('')
      + (act.length > 1 ? `<li><button type="button" class="link-btn" data-reset>Clear all</button></li>` : '');
    $('#active-chips')._filters = act;
    const n = act.filter(f => f.key !== 'q').length;
    $('#filter-count').hidden = !n; $('#filter-count').textContent = n;
    $('#apply').textContent = list.length ? `Show ${list.length} result${list.length === 1 ? '' : 's'}` : 'No results';

    // category chips + page colour
    document.querySelectorAll('.cat-chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
    document.documentElement.dataset.theme = state.cat === 'all' ? 'cream' : CAT[state.cat].theme;

    syncURL();
  }

  function inspireTile() {
    return `<aside class="inspire reveal">
      <svg class="inspire__flower" aria-hidden="true"><use href="#i-flower"/></svg>
      <p class="script">Not sure yet?</p>
      <h3>Let the island choose for you.</h3>
      <p>We'll pick a well-loved experience you haven't seen.</p>
      <button type="button" class="btn btn--primary btn--sm" id="surprise">Surprise me <svg class="ico"><use href="#i-arrow"/></svg></button>
    </aside>`;
  }

  /* ---------- Sync controls <-> state ---------- */
  function paintControls() {
    $('#f-q').value = state.q;
    document.querySelectorAll('#f-where input').forEach(i => (i.checked = state.where.includes(i.value)));
    document.querySelectorAll('.qd').forEach(b => b.setAttribute('aria-pressed', b.dataset.when === state.when));
    $('#f-date').value = $('#f-date-top').value = state.when === 'date' ? state.date : '';
    $('#f-price').value = state.max; priceOut();
    document.querySelectorAll('input[name=dur]').forEach(i => (i.checked = state.dur.includes(i.value)));
    document.querySelectorAll('input[name=rating]').forEach(i => (i.checked = +i.value === state.rating));
    $('#f-saved').checked = state.saved;
    $('#f-sort').value = state.sort;
  }
  function priceOut() {
    const v = +$('#f-price').value;
    $('#price-out').textContent = v >= PRICE_MAX ? 'Any price' : `Up to €${v}`;
    $('#f-price').style.setProperty('--fill', `${((v - 15) / (PRICE_MAX - 15)) * 100}%`);
  }
  const update = (patch) => { Object.assign(state, patch, { limit: PAGE }); render(); };

  /* ---------- URL ---------- */
  function syncURL() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.where.length) p.set('where', state.where.join(','));
    if (state.when !== 'any') p.set('when', state.when === 'date' ? state.date : state.when);
    if (state.max < PRICE_MAX) p.set('max', state.max);
    if (state.dur.length) p.set('dur', state.dur.join(','));
    if (state.rating) p.set('rating', state.rating);
    if (state.saved) p.set('saved', '1');
    if (state.sort !== 'rec') p.set('sort', state.sort);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  function readURL() {
    const p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    state.cat = CAT[p.get('cat')] ? p.get('cat') : 'all';
    state.where = (p.get('where') || '').split(',').filter(w => V.REGIONS.includes(w));
    const w = p.get('when') || 'any';
    if (/^\d{4}-\d{2}-\d{2}$/.test(w)) { state.when = 'date'; state.date = w; }
    else state.when = ['today', 'tomorrow', 'weekend'].includes(w) ? w : 'any';
    state.max = Math.min(PRICE_MAX, +p.get('max') || PRICE_MAX);
    state.dur = (p.get('dur') || '').split(',').filter(d => DUR_LABEL[d]);
    state.rating = +p.get('rating') || 0;
    state.saved = p.get('saved') === '1';
    state.sort = SORTS[p.get('sort')] ? p.get('sort') : 'rec';
  }

  /* ---------- Events ---------- */
  $('#ex-search').addEventListener('submit', e => {
    e.preventDefault();
    const d = $('#f-date-top').value;
    update({ q: $('#f-q').value.trim(), ...(d ? { when: 'date', date: d } : {}) });
    paintControls();
    $('.ex-cats').scrollIntoView({ behavior: V.reduced ? 'auto' : 'smooth' });
  });
  let qTimer;
  $('#f-q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => update({ q: $('#f-q').value.trim() }), 250); });
  $('#f-date-top').addEventListener('change', e => { update(e.target.value ? { when: 'date', date: e.target.value } : { when: 'any' }); paintControls(); });

  $('#cat-chips').addEventListener('click', e => {
    const b = e.target.closest('.cat-chip'); if (!b) return;
    update({ cat: b.dataset.cat });
  });
  $('#f-where').addEventListener('change', () =>
    update({ where: [...document.querySelectorAll('#f-where input:checked')].map(i => i.value) }));
  document.querySelectorAll('.qd').forEach(b => b.addEventListener('click', () => { update({ when: b.dataset.when }); paintControls(); }));
  $('#f-date').addEventListener('change', e => { update(e.target.value ? { when: 'date', date: e.target.value } : { when: 'any' }); paintControls(); });
  $('#f-price').addEventListener('input', priceOut);
  $('#f-price').addEventListener('change', e => update({ max: +e.target.value }));
  document.querySelectorAll('input[name=dur]').forEach(i => i.addEventListener('change', () =>
    update({ dur: [...document.querySelectorAll('input[name=dur]:checked')].map(x => x.value) })));
  document.querySelectorAll('input[name=rating]').forEach(i => i.addEventListener('change', () => update({ rating: +i.value })));
  $('#f-saved').addEventListener('change', e => update({ saved: e.target.checked }));
  $('#f-sort').addEventListener('change', e => update({ sort: e.target.value }));
  $('#load-more').addEventListener('click', () => {
    const first = state.limit;
    state.limit += 6; render();
    // move focus to the first newly shown card for keyboard users
    const cards = grid.querySelectorAll('.exp');
    cards[first]?.querySelector('a')?.focus({ preventScroll: true });
  });
  document.addEventListener('vivere:saved', () => { if (state.saved) render(); });

  function resetAll() {
    Object.assign(state, { q: '', where: [], when: 'any', date: '', max: PRICE_MAX, dur: [], rating: 0, saved: false, limit: PAGE });
    paintControls(); render();
  }
  $('#reset').addEventListener('click', resetAll);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-reset]')) return resetAll();
    const rm = e.target.closest('[data-remove]');
    if (rm) {
      const f = $('#active-chips')._filters[+rm.dataset.remove];
      if (f.key === 'where') state.where = state.where.filter(w => w !== f.val);
      else if (f.key === 'dur') state.dur = state.dur.filter(d => d !== f.val);
      else if (f.key === 'when') { state.when = 'any'; state.date = ''; }
      else if (f.key === 'max') state.max = PRICE_MAX;
      else if (f.key === 'q') state.q = '';
      else state[f.key] = f.key === 'saved' ? false : 0;
      paintControls(); render();
      $('#results-title').focus?.();
      return;
    }
    if (e.target.closest('#surprise')) {
      const pool = V.EXPERIENCES.filter(x => !V.saved.has(x.id) && x.rating >= 4.8);
      const pick = pool[Math.floor(Math.random() * pool.length)] || V.EXPERIENCES[0];
      Object.assign(state, { q: '', cat: pick.cat, where: [pick.where], when: 'any', limit: PAGE });
      paintControls(); render();
      requestAnimationFrame(() => {
        const card = grid.querySelector(`.exp[data-id="${pick.id}"]`);
        if (card) {
          card.classList.add('is-in', 'is-picked');
          card.scrollIntoView({ behavior: V.reduced ? 'auto' : 'smooth', block: 'center' });
          card.querySelector('a').focus({ preventScroll: true });
        }
      });
    }
  });

  /* ---------- Mobile filter drawer ---------- */
  const drawer = $('#filters'), opener = $('.filters-open');
  function setDrawer(open) {
    document.body.classList.toggle('filters-open', open);
    opener.setAttribute('aria-expanded', open);
    if (open) { drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.querySelector('.filters__close').focus(); }
    else { drawer.removeAttribute('role'); drawer.removeAttribute('aria-modal'); opener.focus(); }
  }
  opener.addEventListener('click', () => setDrawer(true));
  drawer.querySelector('.filters__close').addEventListener('click', () => setDrawer(false));
  $('#apply').addEventListener('click', () => setDrawer(false));
  $('.filters__scrim').addEventListener('click', () => setDrawer(false));
  addEventListener('keydown', e => {
    if (!document.body.classList.contains('filters-open')) return;
    if (e.key === 'Escape') return setDrawer(false);
    if (e.key !== 'Tab') return;
    // keep keyboard focus inside the open drawer
    const f = [...drawer.querySelectorAll('button, input, select, a[href]')].filter(el => !el.disabled && el.offsetParent);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!drawer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Go ---------- */
  readURL();
  paintControls();
  render();
  const activeChip = document.querySelector('.cat-chip[aria-pressed="true"]');
  if (activeChip) activeChip.parentElement.parentElement.scrollLeft = activeChip.offsetLeft - 16;
})();
