/* VIVERE — Stories list, Hidden gems map and the single story page */
(function () {
  const V = window.VIVERE;
  const page = document.body.dataset.page;
  const T = V.STORY_TYPES;

  const card = V.storyCard;

  /* =============== stories.html =============== */
  if (page === 'stories') {
    const grid = document.getElementById('story-grid');
    const feat = V.storyById('vouni-plateia');
    document.getElementById('feature').innerHTML = `
      <div class="story-feature__img reveal reveal--img">${V.pic(feat.img, feat.alt)}</div>
      <div class="reveal">
        <span class="script">this month’s story</span>
        <h2 class="display display--md">${V.esc(feat.title)}</h2>
        <p class="lead">${V.esc(feat.teaser)} ${V.esc(feat.body[0])}</p>
        <a class="btn btn--primary" href="story.html?id=${feat.id}">Read the story <svg class="ico"><use href="#i-arrow"/></svg></a>
      </div>`;
    let type = V.param('type') || 'all';
    const tabs = document.querySelectorAll('[data-type]');
    const draw = () => {
      tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.type === type));
      const list = V.STORIES.filter(s => (type === 'all' || s.type === type) && s.id !== (type === 'all' ? feat.id : ''));
      grid.innerHTML = list.map(card).join('');
      document.getElementById('story-count').textContent = `${list.length} ${list.length === 1 ? 'story' : 'stories'}`;
      if (T[type]) document.documentElement.dataset.theme = T[type].theme; else document.documentElement.dataset.theme = 'cream';
      V.observeReveals(grid);
    };
    tabs.forEach(t => t.addEventListener('click', () => {
      type = t.dataset.type; draw();
      history.replaceState(null, '', type === 'all' ? 'stories.html' : `stories.html?type=${type}`);
    }));
    draw();
    V.observeReveals(document.getElementById('feature'));
  }

  /* =============== gems.html =============== */
  if (page === 'gems') {
    const gems = V.STORIES.filter(s => s.type === 'gem');
    const mapEl = document.getElementById('gem-map');
    const peek = document.getElementById('gem-peek');
    const grid = document.getElementById('gem-grid');
    let kind = 'all';
    const show = id => {
      const s = V.storyById(id); if (!s) return;
      peek.innerHTML = `${V.pic(s.img, s.alt)}
        <span class="pill">${V.GEM_KINDS[s.kind]} · ${s.where}</span>
        <h2>${V.esc(s.title)}</h2><p>${V.esc(s.teaser)}</p>
        <a class="btn btn--primary" href="story.html?id=${s.id}">Read about it <svg class="ico"><use href="#i-arrow"/></svg></a>`;
      V.setActivePin(mapEl, id);
    };
    const draw = () => {
      const list = gems.filter(s => kind === 'all' || s.kind === kind);
      V.cyprusMap(mapEl, list.map(s => ({ id: s.id, ll: s.ll, label: s.title })), { onPick: show, label: 'Map of hidden gems in Cyprus. Choose a pin to see details.' });
      grid.innerHTML = list.map(card).join('');
      V.observeReveals(grid);
      if (list.length) show(list[0].id);
      document.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
    };
    document.getElementById('kinds').innerHTML = `<button class="tab" data-kind="all">All gems</button>` +
      Object.entries(V.GEM_KINDS).map(([k, l]) => `<button class="tab" data-kind="${k}">${l}</button>`).join('');
    document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; draw(); }));
    draw();
  }

  /* =============== story.html =============== */
  if (page === 'story') {
    const s = V.storyById(V.param('id'));
    const root = document.getElementById('story');
    if (!s) {
      root.innerHTML = `<div class="gate" style="padding-top:9rem"><h1>Story not found</h1><p>Try the full list of stories instead.</p>
        <a class="btn btn--primary" href="stories.html">All stories <svg class="ico"><use href="#i-arrow"/></svg></a></div>`;
      return;
    }
    const back = s.type === 'gem' ? ['gems.html', 'Hidden gems'] : ['stories.html', 'Stories'];
    document.querySelectorAll('.nav__links a, .mobile-menu a').forEach(a =>
      a.getAttribute('href') === back[0] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = `${s.title} — VIVERE`;
    document.querySelector('meta[name="description"]').content = s.teaser;
    document.documentElement.dataset.theme = T[s.type].theme;
    const related = (s.related || []).map(id => V.EXPERIENCES.find(e => e.id === id)).filter(Boolean);
    const more = V.STORIES.filter(x => x.id !== s.id && x.type === s.type).slice(0, 3);
    const mid = Math.ceil(s.body.length / 2);

    root.innerHTML = `
      <header class="article-hero">
        ${V.pic(s.img, s.alt)}
        <div class="container">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="${back[0]}">${back[1]}</a><span aria-hidden="true">/</span>
            <a href="${s.type === 'gem' ? 'gems.html' : `stories.html?type=${s.type}`}">${s.type === 'gem' ? V.GEM_KINDS[s.kind] : T[s.type].label}</a></nav>
          <span class="script">${V.esc(s.place)}</span>
          <h1 class="display display--light">${V.esc(s.title)}</h1>
          <p>${V.esc(s.teaser)}</p>
        </div>
        <svg class="wave wave--bottom" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70C170 20 330 10 520 48s360 60 560 22 280-46 360-30V120H0z"/></svg>
      </header>
      <div class="container article-wrap">
        <article class="article">
          ${s.body.slice(0, mid).map(p => `<p>${V.esc(p)}</p>`).join('')}
          <p class="pull">${V.esc(s.teaser)}</p>
          ${s.body.slice(mid).map(p => `<p>${V.esc(p)}</p>`).join('')}
          ${s.season ? `<p class="note" style="margin-top:1.6rem"><svg class="ico"><use href="#i-season"/></svg><span>${V.esc(s.season)}</span></p>` : ''}
          <h2>Good to know</h2>
          <ul class="tips">${s.tips.map(t => `<li><svg class="ico"><use href="#i-leafmark"/></svg><span>${V.esc(t)}</span></li>`).join('')}
            <li><svg class="ico"><use href="#i-info"/></svg><span>Opening times and details change, so check before you set off.</span></li></ul>
          <section class="sources" aria-labelledby="h-src">
            <h2 id="h-src">Sources</h2>
            <ul>${s.sources.map(x => `<li><a href="${x.url}" target="_blank" rel="noopener">${V.esc(x.label)}</a></li>`).join('')}</ul>
          </section>
        </article>
        <aside class="article-aside">
          <div class="card aside-card"><h3>Where</h3><div id="story-map"></div><p style="margin-top:.6rem">${V.esc(s.place)}, ${s.where} district</p></div>
          ${related.length ? `<div class="card aside-card"><h3>Experience it</h3>${related.map(e => `
            <a class="mini-exp" href="experience.html?id=${e.id}"><img src="${e.img}" alt="" loading="lazy">
              <span><strong>${V.esc(e.title)}</strong><small>from €${e.price} · ${V.durationText(e.hours)}</small></span></a>`).join('')}</div>` : ''}
        </aside>
      </div>
      ${more.length ? `<section class="container section" style="padding-top:1rem">
        <div class="section-head"><div><p class="eyebrow">Keep reading</p><h2 class="display display--md">More ${s.type === 'gem' ? 'hidden gems' : T[s.type].label.toLowerCase()}</h2></div>
          <a class="btn btn--outline" href="${back[0]}">See all <svg class="ico"><use href="#i-arrow"/></svg></a></div>
        <div class="story-grid" id="more-stories">${more.map(card).join('')}</div></section>` : ''}`;
    V.cyprusMap(document.getElementById('story-map'), [{ id: s.id, ll: s.ll, label: s.place.split(',')[0] }], { single: true, label: `Map showing ${s.place}` });
    V.observeReveals(root);
  }
})();
