/* VIVERE — shared behaviour for every page */
document.documentElement.classList.add('js');

(function () {
  const V = window.VIVERE;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  V.reduced = reduced;

  /* ---------- Helpers ---------- */
  const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  V.fmtDate = d => `${DAY[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
  V.durationText = h => (h < 1 ? `${h * 60} min` : `${h % 1 ? h : h.toFixed(0)} hr${h === 1 ? '' : 's'}`);
  V.nextAvailable = (e, from = new Date()) => {
    for (let i = 0; i < 14; i++) {
      const d = new Date(from); d.setDate(d.getDate() + i);
      if (e.days.includes(d.getDay())) return i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : V.fmtDate(d);
    }
    return null;
  };
  V.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Saved (hearts) ---------- */
  V.saved = new Set(JSON.parse(localStorage.getItem('vivere-saved') || '[]'));
  V.toggleSaved = id => {
    V.saved.has(id) ? V.saved.delete(id) : V.saved.add(id);
    localStorage.setItem('vivere-saved', JSON.stringify([...V.saved]));
    return V.saved.has(id);
  };
  document.addEventListener('click', e => {
    const btn = e.target.closest('.exp__save');
    if (!btn) return;
    e.preventDefault();
    const on = V.toggleSaved(+btn.closest('.exp').dataset.id);
    btn.setAttribute('aria-pressed', on);
    document.dispatchEvent(new CustomEvent('vivere:saved'));
  });

  /* ---------- Experience card ---------- */
  V.cardHTML = (e, opts = {}) => {
    const next = V.nextAvailable(e);
    return `
    <article class="exp${opts.detailed ? ' exp--detailed' : ''} reveal" data-id="${e.id}">
      <div class="exp__media">
        <img src="${e.img}" alt="${V.esc(e.alt)}" loading="lazy">
        <span class="exp__tag">${e.label}</span>
        <button class="exp__save" aria-pressed="${V.saved.has(e.id)}" aria-label="Save ${V.esc(e.title)}">
          <svg class="ico"><use href="#i-heart"/></svg>
        </button>
        ${opts.detailed && next ? `<span class="exp__next"><svg class="ico"><use href="#i-cal"/></svg>${next}</span>` : ''}
      </div>
      <div class="exp__body">
        <p class="exp__where"><svg class="ico"><use href="#i-pin"/></svg>${opts.detailed ? `${e.town} · ${e.where}` : e.where}</p>
        <h3 class="exp__title"><a href="experience.html?id=${e.id}">${V.esc(e.title)}</a></h3>
        ${opts.detailed ? `<p class="exp__blurb">${V.esc(e.blurb)}</p>` : ''}
        <div class="exp__meta">
          <span class="rating"><svg class="ico"><use href="#i-star"/></svg>${e.rating.toFixed(1)} <span class="muted">(${e.reviews})</span></span>
          <span><svg class="ico"><use href="#i-clock"/></svg>${V.durationText(e.hours)}</span>
          <span class="exp__price">from <strong>€${e.price}</strong></span>
        </div>
      </div>
    </article>`;
  };

  /* ---------- Small helpers used across pages ---------- */
  V.param = k => new URLSearchParams(location.search).get(k);
  V.fmtLong = iso => { const d = new Date(iso + 'T12:00:00'); return `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
  V.fmtShort = iso => { const d = new Date(iso + 'T12:00:00'); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  V.DAY = DAY; V.MON = MON;
  V.starsHTML = r => `<span class="stars" role="img" aria-label="${r} out of 5 stars">${[1, 2, 3, 4, 5].map(i =>
    `<svg class="ico" aria-hidden="true"><use href="#${i <= Math.round(r) ? 'i-star' : 'i-star-o'}"/></svg>`).join('')}</span>`;
  V.initial = name => (name || '?').trim().charAt(0).toUpperCase();
  V.catLabel = id => (V.CATEGORIES.find(c => c.id === id) || {}).label || id;
  let toastT;
  V.toast = msg => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 3200);
  };

  /* ---------- Nav ---------- */
  const nav = document.getElementById('nav');
  const solid = nav.classList.contains('nav--solid') || document.body.hasAttribute('data-solid-nav');

  // highlight the current page
  const page = location.pathname.split('/').pop() || 'index.html';
  const section = { 'experience.html': 'explore.html', 'booking.html': 'explore.html', 'story.html': document.body.dataset.section || 'stories.html' }[page] || page;
  document.querySelectorAll('.nav__links a, .mobile-menu a').forEach(a => {
    if (a.getAttribute('href') === section) a.setAttribute('aria-current', 'page');
  });

  // signed-in state
  const me = V.user && V.user();
  if (me) {
    const label = me.role === 'admin' ? 'Admin' : me.role === 'host' ? 'Host dashboard' : 'My trips';
    document.querySelectorAll('[data-account]').forEach(a => {
      a.href = V.homeFor(me);
      a.innerHTML = `<svg class="ico"><use href="#i-user"/></svg> ${label}`;
    });
    if (me.role !== 'guest') document.querySelectorAll('[data-host-link]').forEach(a => { a.textContent = me.role === 'admin' ? 'Host view' : 'My listings'; a.href = 'provider.html'; });
  }
  const onScroll = () => nav.classList.toggle('is-scrolled', solid || scrollY > 40 || !menu.hidden);
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  addEventListener('scroll', onScroll, { passive: true });
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    menu.hidden = !open;
    onScroll();
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) toggle.click(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { toggle.click(); toggle.focus(); } });
  onScroll();

  /* ---------- Scroll colour journey (pages that opt in) ---------- */
  if (document.body.dataset.scrollTheme !== undefined) {
    const themed = [...document.querySelectorAll('[data-theme]:not(html)')];
    let ticking = false;
    const update = () => {
      ticking = false;
      const mid = innerHeight * 0.5;
      let theme = 'cream';
      for (const s of themed) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) theme = s.dataset.theme;
      }
      if (root.dataset.theme !== theme) root.dataset.theme = theme;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- Scroll reveals ----------
     Things drift up and fade in as they enter the screen. Items that arrive
     together (a row of cards, a list) appear one after another. Uses the Web
     Animations API so it never fights with hover transforms. */

  // Reveal children one by one instead of the whole block at once
  const STAGGER = ['.cats__intro', '.cat-rail', '.section-head', '.places__grid', '.journey__intro',
    '.chapter__text', '.why__list', '.footer__row', '.host-strip', '.life__text', '#cat-chips'];
  STAGGER.forEach(sel => document.querySelectorAll(sel).forEach(box => {
    box.classList.remove('reveal');
    [...box.children].forEach(ch => ch.classList.add('reveal'));
  }));
  // Photos get a slower, softer entrance (slight zoom settling into place)
  document.querySelectorAll('.chapter__media').forEach(m => {
    m.classList.remove('reveal');
    m.querySelectorAll('.frame').forEach(f => f.classList.add('reveal', 'reveal--img'));
  });
  document.querySelectorAll('.why').forEach(w => w.classList.remove('reveal'));
  ['.footer__motto', '.why__note', '.why__title'].forEach(sel =>
    document.querySelectorAll(sel).forEach(el => el.classList.add('reveal')));

  const EASE = 'cubic-bezier(.22,.61,.36,1)';
  function play(el, delay) {
    el.classList.add('is-in');
    if (reduced) return;
    const img = el.classList.contains('reveal--img');
    el.animate(
      [{ opacity: 0, translate: img ? '0 48px' : '0 32px' }, { opacity: 1, translate: '0 0' }],
      { duration: img ? 1300 : 1000, delay, easing: EASE, fill: 'backwards' });
    if (img) {
      const pic = el.querySelector('img');
      if (pic) pic.animate([{ scale: 1.14 }, { scale: 1 }], { duration: 2000, delay, easing: EASE, fill: 'backwards' });
    }
  }
  V.revealObs = new IntersectionObserver(entries => {
    const arriving = entries.filter(en => en.isIntersecting).map(en => en.target);
    // order top-to-bottom, left-to-right so groups cascade naturally
    arriving.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return Math.abs(ra.top - rb.top) > 20 ? ra.top - rb.top : ra.left - rb.left;
    });
    arriving.forEach((el, k) => { V.revealObs.unobserve(el); play(el, Math.min(k, 6) * 90); });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  V.observeReveals = (scope = document) => scope.querySelectorAll('.reveal:not(.is-in)').forEach(el => V.revealObs.observe(el));
  V.observeReveals();
  // anything the visitor jumped past (fast scroll, End key, anchor link) simply appears
  let passTick = false;
  addEventListener('scroll', () => {
    if (passTick) return; passTick = true;
    requestAnimationFrame(() => {
      passTick = false;
      document.querySelectorAll('.reveal:not(.is-in)').forEach(el => {
        if (el.getBoundingClientRect().bottom < 0) { V.revealObs.unobserve(el); el.classList.add('is-in'); }
      });
    });
  }, { passive: true });

  /* ---------- Newsletter (demo) ---------- */
  const nl = document.getElementById('newsletter');
  if (nl) nl.addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('nl-msg').textContent = 'Thank you! Your first letter from Cyprus is on its way. ♡';
    nl.reset();
  });

  /* ---------- Sample reviews + host details for the experience pages ---------- */
  const NAMES = ['Sophie', 'Andreas', 'Hannah', 'Lukas', 'Chloe', 'Marios', 'Ella', 'Daniel', 'Yara', 'Tom', 'Niki', 'Olga', 'Sam', 'Ioanna', 'Ben', 'Rita'];
  const FROM = ['London', 'Limassol', 'Berlin', 'Nicosia', 'Athens', 'Dublin', 'Beirut', 'Stockholm', 'Paphos', 'Manchester', 'Vienna', 'Larnaca'];
  const LINES = {
    any: ['The kind of morning you remember for years. Warm, unhurried and full of stories.', 'Felt like being welcomed by a friend rather than a tour. Small group, lots of time to ask questions.',
      'Beautifully organised from start to finish. We left with full hearts and a few new recipes.', 'Exactly what we hoped Cyprus would feel like. Already planning to come back.',
      'Our host knew every corner and every name. A real highlight of the trip.', 'Gentle pace, generous host, gorgeous setting. Highly recommend.'],
    workshop: ['I have never made anything with my hands before, and I left proud of my little piece.', 'Patient teaching and a lovely studio. Coffee and a sweet halfway made it perfect.'],
    food: ['We ate far too much and regret nothing. Every dish came with a story.', 'Simple, honest food in a beautiful place. The coffee alone was worth the drive.'],
    sea: ['Water so clear you could see every fish. The crew made everyone feel safe.', 'Golden light, calm sea and a swim stop I will dream about.'],
    adventure: ['Challenging in the best way. The guide was brilliant and made sure we never felt rushed.', 'Wild, beautiful and nothing like the beaches. Wear good shoes!'],
    nature: ['Slowed me right down. I noticed so much more than I would have alone.', 'Fresh air, wild herbs and a guide who loves this place.'],
    wellness: ['Exactly the reset I needed. Calm, kind and unforgettable views.'],
    culture: ['History that comes alive. Our guide made the old stones speak.', 'I had no idea these places existed. Deeply moving.'],
    hobby: ['A new hobby and a new favourite place in one afternoon.', 'Relaxed, friendly and surprisingly addictive!'],
  };
  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  V.reviewsFor = e => {
    const r = rnd(e.id * 7 + 3), pool = [...(LINES[e.cat] || []), ...LINES.any];
    const mine = V.db ? V.db().reviews.filter(x => x.expId === e.id) : [];
    const shuffle = arr => arr.map(x => [r(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    const names = shuffle([...NAMES]), texts = shuffle([...new Set(pool)]);   // no repeated names or lines
    const sample = Array.from({ length: 4 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - Math.floor(8 + r() * 140) - i * 9);
      return { name: names[i % names.length], from: FROM[Math.floor(r() * FROM.length)],
        rating: r() > .22 ? 5 : 4, text: texts[i % texts.length], date: d.toISOString().slice(0, 10) };
    });
    return [...mine.map(x => ({ ...x, from: 'VIVERE guest' })), ...sample];
  };
  V.hostInfo = e => {
    const r = rnd(e.id * 13 + 1);
    const since = 2015 + Math.floor(r() * 9);
    const langs = ['English', 'Greek', ...(r() > .6 ? ['Russian'] : r() > .5 ? ['German'] : [])];
    const BIO = {
      workshop: `${e.host} learned this craft as a child in ${e.town} and has been teaching it to small groups since ${since}.`,
      food: `${e.host} grew up around the family table in ${e.town} and loves sharing its flavours with visitors.`,
      sea: `${e.host} has spent a lifetime on this coast and holds full safety and first-aid certificates.`,
      adventure: `${e.host} is a qualified guide who knows every trail, shortcut and swimming spot around ${e.town}.`,
      nature: `${e.host} is a local naturalist who has walked these paths since childhood.`,
      wellness: `${e.host} is a certified teacher who moved to the mountains for the quiet and never left.`,
      culture: `${e.host} studied history and archaeology and has been guiding across Cyprus since ${since}.`,
      hobby: `${e.host} turned a lifelong hobby into a way of sharing the island’s quieter side.`,
    };
    return { since, langs, bio: BIO[e.cat] || BIO.food, response: r() > .5 ? 'within an hour' : 'within a few hours' };
  };

  /* ---------- Forgiving search ----------
     Every word in the query has to match the start of a word in the text.
     A word also matches its singular form and true synonyms (pafos = paphos,
     falls = waterfall). Broad words like "wildlife" widen to their examples,
     but not the other way round. */
  const SYN = [
    ['waterfall', 'falls', 'cascade'], ['forest', 'woods', 'woodland'], ['picnic', 'bbq', 'barbecue'],
    ['hike', 'hiking', 'trek', 'trekking', 'trail'], ['walk', 'walking', 'stroll'],
    ['paphos', 'pafos'], ['limassol', 'lemesos'], ['larnaca', 'larnaka'], ['nicosia', 'lefkosia'], ['ayia napa', 'agia napa'],
    ['coffee', 'cafe', 'kafeneio', 'kafenio'], ['swim', 'swimming'], ['snorkel', 'snorkelling', 'snorkeling'],
    ['family', 'kids', 'children', 'child'], ['wine', 'winery', 'vineyard'], ['church', 'chapel'], ['camping', 'campsite'],
    ['pottery', 'ceramic', 'clay'],
  ];
  const WIDEN = {
    wildlife: ['wildlife', 'mouflon', 'flamingo', 'turtle', 'bird', 'deer'], animal: ['mouflon', 'flamingo', 'turtle', 'bird', 'donkey'],
    nature: ['nature', 'forest', 'waterfall', 'gorge', 'park', 'trail'], mountain: ['mountain', 'troodos'], outdoor: ['nature', 'forest', 'hike', 'trail', 'beach'],
    food: ['food', 'meze', 'kitchen', 'cook', 'halloumi', 'taste'], history: ['history', 'ancient', 'medieval', 'byzantine', 'museum', 'castle'],
  };
  const STOP = new Set(['a', 'an', 'the', 'in', 'on', 'at', 'to', 'of', 'and', 'or', 'with', 'for', 'near', 'by', 'cyprus', 'some', 'things', 'thing', 'do', 'place', 'places', 'spot', 'spots', 'site', 'sites', 'go']);
  V.norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const singular = w => w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + 'y' : w.length > 4 && /(ches|shes|sses)$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w;
  V.searchTerms = q => {
    const words = V.norm(q).split(/[^\p{L}\p{N}]+/u).filter(w => w && !STOP.has(w));
    return words.map(w => {
      // a word that is itself a known synonym (e.g. "woods") isn't cut down further ("wood" would find "wooden")
      const base = SYN.some(g => g.includes(w)) ? w : singular(w), alts = new Set([w, base]);
      SYN.forEach(g => { if (g.some(x => x === w || x === base)) g.forEach(x => alts.add(V.norm(x))); });
      (WIDEN[w] || WIDEN[base] || []).forEach(x => alts.add(x));
      return [...alts];
    });
  };
  // match at the start of a word, so "wood" finds "woods" but "art" doesn't find "start"
  V.matchesQuery = (text, terms) => {
    const hay = ' ' + V.norm(text).replace(/[^\p{L}\p{N}]+/gu, ' ');
    return terms.every(alts => alts.some(a => hay.includes(' ' + a)));
  };

  /* A photo, or a soft "photo coming soon" panel when we have no free image yet */
  V.pic = (src, alt, attrs = '') => src
    ? `<img src="${src}" alt="${V.esc(alt || '')}" ${attrs}>`
    : `<span class="no-photo" role="img" aria-label="No photo yet"><svg class="ico" aria-hidden="true"><use href="#i-leafmark"/></svg><span class="script">photo coming soon</span></span>`;

  /* Story card, shared by the homepage and the stories pages */
  V.storyCard = s => `
    <article class="story-card reveal">
      <div class="story-card__img">${V.pic(s.img, s.alt, 'loading="lazy"')}
        <span class="story-card__type"><span class="pill">${s.type === 'gem' ? V.GEM_KINDS[s.kind] : V.STORY_TYPES[s.type].short}</span></span></div>
      <span class="script">${V.esc(s.place)}</span>
      <h3><a href="story.html?id=${s.id}">${V.esc(s.title)}</a></h3>
      <p>${V.esc(s.teaser)}</p>
    </article>`;

  /* Make sure every page shows the right state if the visitor uses Back */
  addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
})();
