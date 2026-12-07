/* VIVERE — homepage */
(function () {
  const V = window.VIVERE;
  const grid = document.getElementById('exp-grid');
  let cat = 'all';

  function render() {
    const list = V.EXPERIENCES.filter(e => cat === 'all' ? e.featured : e.cat === cat).slice(0, 6);
    grid.innerHTML = list.map(e => V.cardHTML(e)).join('');
    V.observeReveals(grid);
    const more = document.getElementById('see-all');
    more.href = 'explore.html' + (cat === 'all' ? '' : `?cat=${cat}`);
  }

  /* Featured tabs filter in place */
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
    cat = t.dataset.filter;
    document.querySelectorAll('.tab').forEach(x => {
      const on = x === t;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-pressed', on);
    });
    render();
  }));

  /* Hero search -> Explore page */
  const form = document.getElementById('hero-search');
  const go = () => {
    const p = new URLSearchParams();
    if (form.q.value.trim()) p.set('q', form.q.value.trim());
    if (form.where.value) p.set('where', form.where.value);
    location.href = 'explore.html' + (p.toString() ? '?' + p : '');
  };
  form.addEventListener('submit', e => { e.preventDefault(); go(); });
  document.querySelectorAll('.hero__chips button').forEach(b =>
    b.addEventListener('click', () => { form.q.value = b.dataset.q; go(); }));

  /* Category rail arrows */
  const rail = document.getElementById('cat-rail');
  document.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () => {
    const step = rail.querySelector('li').offsetWidth + 22;
    rail.scrollBy({ left: b.dataset.rail === 'next' ? step : -step, behavior: V.reduced ? 'auto' : 'smooth' });
  }));

  /* White line: draw it only once the page has finished loading (photos, fonts)
     and had a moment to settle, so the animation runs smoothly. Safety net:
     start anyway after 6s if something on the page is very slow. */
  const line = document.querySelector('.hero__line');
  if (line && !V.reduced) {
    let started = false;
    const draw = () => {
      if (started) return; started = true;
      // two frames so the browser has painted, then a short breath
      requestAnimationFrame(() => requestAnimationFrame(() =>
        setTimeout(() => line.classList.add('is-drawing'), 450)));
    };
    if (document.readyState === 'complete') draw();
    else addEventListener('load', draw, { once: true });
    setTimeout(draw, 6000);
  }

  /* Hero melts away as you scroll: text drifts up and fades, the photo moves slower */
  const hero = document.querySelector('.hero');
  if (!V.reduced && hero) {
    const content = hero.querySelector('.hero__content');
    const note = hero.querySelector('.hero__note');
    const slow = hero.querySelectorAll('.hero__bg, .hero__water');
    let ticking = false;
    const update = () => {
      ticking = false;
      const h = hero.offsetHeight, y = Math.min(scrollY, h);
      const p = y / h;
      content.style.translate = `0 ${y * -0.12}px`;
      content.style.opacity = Math.max(0, 1 - p * 1.05);
      note.style.translate = `0 ${y * -0.1}px`;
      note.style.opacity = Math.max(0, 1 - p * 1.2);
      slow.forEach(el => (el.style.translate = `0 ${y * 0.28}px`));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Stories teaser: one café, one tradition, one hidden gem */
  const hs = document.getElementById('home-stories');
  if (hs && V.STORIES) {
    const pick = ['tria-fanaria', 'fyti-weaving', 'avakas'].map(V.storyById).filter(Boolean);
    hs.innerHTML = pick.map(V.storyCard).join('');
    V.observeReveals(hs);
  }

  render();
})();
