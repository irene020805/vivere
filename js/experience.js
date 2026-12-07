/* VIVERE — experience details page (experience.html?id=…) */
(function () {
  const V = window.VIVERE;
  const root = document.getElementById('xp');
  const e = V.findExp(V.param('id'));
  const me = V.user();
  const canPreview = me && (me.role === 'admin' || (me.role === 'host' && e && (e.ownerId === me.id || e.host === me.host)));

  if (!e || (e.status && e.status !== 'live' && !canPreview)) {
    document.title = 'Experience not found — VIVERE';
    root.innerHTML = `<div class="gate"><span class="script" style="font-size:1.6rem;color:var(--accent)">hmm, nothing here</span>
      <h1>We couldn’t find that experience</h1><p>It may have been paused by its host, or the link is incomplete.</p>
      <a class="btn btn--primary" href="explore.html">Explore experiences <svg class="ico"><use href="#i-arrow"/></svg></a></div>`;
    return;
  }

  const cat = V.CATEGORIES.find(c => c.id === e.cat) || {};
  const D = V.CAT_DETAILS[e.cat] || V.CAT_DETAILS.food;
  const host = V.hostInfo(e);
  const story = e.story && V.storyById(e.story);
  const reviews = V.reviewsFor(e);
  const img = e.img || V.CAT_IMG[e.cat];
  document.title = `${e.title} — VIVERE`;
  document.documentElement.dataset.theme = cat.theme || 'cream';

  /* ---------- gallery: the listing photo plus two from the same corner of Cyprus ---------- */
  const extra = [];
  if (story && story.img !== img) extra.push({ src: story.img, alt: story.alt, cap: story.place });
  V.EXPERIENCES.filter(x => x.id !== e.id && x.where === e.where && x.img && x.img !== img)
    .forEach(x => { if (extra.length < 2 && !extra.some(g => g.src === x.img)) extra.push({ src: x.img, alt: x.alt, cap: x.town }); });
  while (extra.length < 2) extra.push({ src: V.CAT_IMG[e.cat] || img, alt: '', cap: '' });

  /* ---------- a simple outline of the day ---------- */
  const PLAN = {
    workshop: [['Welcome & coffee', `Meet ${e.host} and see the workspace in ${e.town}.`], ['Learn the basics', 'A short demonstration of the tools, materials and the story behind the craft.'], ['Make your own', 'Plenty of time at the bench with help whenever you need it.'], ['Finish & take home', 'Wrap up your piece and leave with a few tips to keep practising.']],
    food: [['Meet & greet', `Gather in ${e.town} and get to know the group.`], ['Taste & learn', 'Local ingredients, how they are made and why they matter here.'], ['Sit down together', 'Share the table, the food and the conversation.'], ['A sweet ending', 'Coffee or a small digestif before you go.']],
    sea: [['Safety briefing', `Meet at ${e.town} and get set up with all the equipment.`], ['On the water', 'Head out along the coast at an easy pace.'], ['Swim stop', 'Time to swim, float or snorkel in clear water.'], ['Back to shore', 'Fresh fruit, water and a last look at the view.']],
    adventure: [['Meet your guide', `A quick briefing at ${e.town}.`], ['On the trail', 'Steady pace with stops for photos, plants and stories.'], ['The highlight', 'Time to take it in, rest and refuel.'], ['Return', 'Back the way we came or on a loop, depending on conditions.']],
    nature: [['Arrive slowly', `Meet at ${e.town} and leave the rush behind.`], ['Walk & notice', 'Plants, birds, smells and sounds, with your guide pointing out the details.'], ['Pause', 'A quiet moment with tea or a snack.'], ['Wander back', 'An easy return with time for questions.']],
    wellness: [['Settle in', 'Find your spot and a few minutes of quiet.'], ['Practice', 'A guided session, suitable for every level.'], ['Rest', 'Slow breathing and stillness.'], ['Refresh', 'Tea or fresh juice to finish.']],
    culture: [['Meet your guide', `Start at ${e.town} with the background story.`], ['Explore', 'Walk through the site with plenty of time to look closely.'], ['Coffee stop', 'A break in a village café.'], ['Last stories', 'The details most visitors miss.']],
    hobby: [['Welcome', `Meet ${e.host} and the group at ${e.town}.`], ['Quick lesson', 'The basics explained simply.'], ['Try it yourself', 'Lots of hands-on time with friendly guidance.'], ['Share', 'Compare notes over tea or coffee.']],
  }[e.cat] || [];

  const days = e.days.map(d => V.DAY[d]).join(', ');
  const rating = e.reviews ? `<span class="rating"><svg class="ico"><use href="#i-star"/></svg>${e.rating.toFixed(1)} <span class="muted">(${e.reviews} reviews)</span></span>` : '<span class="pill">New</span>';
  const saved = V.saved.has(e.id);

  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="explore.html">Explore</a><span aria-hidden="true">/</span>
      <a href="explore.html?cat=${e.cat}">${V.esc(cat.label || e.label)}</a><span aria-hidden="true">/</span><a href="explore.html?where=${encodeURIComponent(e.where)}">${e.where}</a></nav>
    ${e.status && e.status !== 'live' ? `<p class="note" style="margin-bottom:1.2rem"><svg class="ico"><use href="#i-info"/></svg> Preview only: this listing is <strong>${e.status}</strong> and not visible to guests yet.</p>` : ''}
    <div class="xp-head">
      <div>
        <h1 class="display">${V.esc(e.title)}</h1>
        <div class="xp-meta">${rating}<span><svg class="ico"><use href="#i-pin"/></svg>${V.esc(e.town)}, ${e.where}</span>
          <span><svg class="ico"><use href="#i-clock"/></svg>${V.durationText(e.hours)}</span><span><svg class="ico"><use href="#i-users"/></svg>Up to ${e.group}</span></div>
      </div>
      <div class="xp-actions">
        <button class="round-btn" id="share" aria-label="Share this experience"><svg class="ico"><use href="#i-share"/></svg></button>
        <button class="round-btn" id="save" aria-pressed="${saved}" aria-label="Save to your list"><svg class="ico"><use href="#i-heart"/></svg></button>
      </div>
    </div>

    <div class="xp-gallery">
      <figure><img src="${img}" alt="${V.esc(e.alt || '')}"></figure>
      ${extra.slice(0, 2).map(g => `<figure><img src="${g.src}" alt="${V.esc(g.alt)}" loading="lazy">${g.cap ? `<figcaption class="script">${V.esc(g.cap)}</figcaption>` : ''}</figure>`).join('')}
    </div>

    <div class="xp-layout">
      <div class="xp-main">
        <section aria-labelledby="h-about">
          <h2 id="h-about" class="sr-only">About this experience</h2>
          <p class="xp-lead">${V.esc(e.blurb)}</p>
          <p>${V.esc(e.about || '')}</p>
          ${e.season ? `<p class="note xp-season"><svg class="ico"><use href="#i-season"/></svg><span><strong>Seasonal:</strong> runs ${V.esc(e.season)}.</span></p>` : ''}
        </section>

        <section aria-labelledby="h-facts">
          <h2 id="h-facts">Good to know</h2>
          <ul class="xp-facts">
            <li><svg class="ico"><use href="#i-clock"/></svg><span><strong>${V.durationText(e.hours)}</strong><small>Start ${D.times.join(' or ')}</small></span></li>
            <li><svg class="ico"><use href="#i-cal"/></svg><span><strong>Runs</strong><small>${days}</small></span></li>
            <li><svg class="ico"><use href="#i-users"/></svg><span><strong>Small group</strong><small>Up to ${e.group} people</small></span></li>
            <li><svg class="ico"><use href="#i-access"/></svg><span><strong>${D.level}</strong><small>Ages 8 and up</small></span></li>
            <li><svg class="ico"><use href="#i-globe"/></svg><span><strong>Languages</strong><small>${host.langs.join(', ')}</small></span></li>
            <li><svg class="ico"><use href="#i-shield"/></svg><span><strong>Free cancellation</strong><small>Up to 24 hours before</small></span></li>
          </ul>
        </section>

        <section aria-labelledby="h-plan">
          <h2 id="h-plan">What you’ll do</h2>
          <ol class="plan">${PLAN.map(([t, d]) => `<li><strong>${t}</strong><span>${V.esc(d)}</span></li>`).join('')}</ol>
        </section>

        <section aria-labelledby="h-incl">
          <h2 id="h-incl" class="sr-only">What’s included</h2>
          <div class="two-lists">
            <div><h3>Included</h3><ul>${D.incl.map(x => `<li><svg class="ico"><use href="#i-check"/></svg>${x}</li>`).join('')}</ul></div>
            <div><h3>Bring along</h3><ul>${D.bring.map(x => `<li><svg class="ico"><use href="#i-leafmark"/></svg>${x}</li>`).join('')}</ul></div>
          </div>
        </section>

        ${story ? `<section aria-labelledby="h-story">
          <h2 id="h-story">The story behind it</h2>
          <a class="card story-link" href="story.html?id=${story.id}">
            ${V.pic(story.img, '', 'loading="lazy"')}
            <span><span class="script">${V.STORY_TYPES[story.type].short}</span><strong>${V.esc(story.title)}</strong><small>${V.esc(story.teaser)}</small></span>
          </a></section>` : ''}

        <section aria-labelledby="h-host">
          <h2 id="h-host">Your host</h2>
          <div class="card host-card">
            <span class="avatar" aria-hidden="true">${V.initial(e.host)}</span>
            <div><h3>${V.esc(e.host)}</h3><small>Hosting on VIVERE since ${host.since} · Usually replies ${host.response}</small></div>
            <p>${V.esc(host.bio)}</p>
            <ul><li class="pill"><svg class="ico"><use href="#i-shield"/></svg>Identity checked</li><li class="pill"><svg class="ico"><use href="#i-globe"/></svg>${host.langs.join(' · ')}</li></ul>
          </div>
        </section>

        <section aria-labelledby="h-where">
          <h2 id="h-where">Where you’ll be</h2>
          <div class="where-box">
            <div id="xp-map"></div>
            <div><strong>${V.esc(e.town)}</strong><p>${e.where} district. The exact meeting point is shared in your confirmation email once your host accepts the booking.</p></div>
          </div>
        </section>

        <section aria-labelledby="h-rev">
          <div class="reviews-head"><h2 id="h-rev" style="margin:0">Reviews</h2>
            ${e.reviews ? `<span class="big">${e.rating.toFixed(1)}</span>${V.starsHTML(e.rating)}<span class="muted">${e.reviews} reviews</span>` : '<span class="muted">No reviews yet</span>'}</div>
          <div class="review-list">${reviews.map(r => `
            <article class="review">
              <div class="review__who"><span class="avatar avatar--sm" aria-hidden="true">${V.initial(r.name)}</span>
                <span><strong>${V.esc(r.name)}</strong><small>${V.esc(r.from)} · ${V.fmtShort(r.date)}</small></span></div>
              ${V.starsHTML(r.rating)}<p>${V.esc(r.text)}</p>
            </article>`).join('')}</div>
          <p class="muted" style="font-size:.84rem;margin-top:1.2rem">Sample reviews for this prototype, plus any written by guests on this device.</p>
        </section>
      </div>

      <aside class="card book-card" id="book" aria-labelledby="h-book">
        <h2 id="h-book" class="sr-only">Book this experience</h2>
        <div class="book-card__price"><strong>€${e.price}</strong><span>per person</span></div>
        <fieldset><legend>Choose a date</legend><div class="date-strip" id="dates"></div>
          <button type="button" class="link-btn more-dates" id="more-dates">Show more dates</button></fieldset>
        <fieldset><legend>Start time</legend><div class="time-row" id="times">${D.times.map((t, i) =>
          `<button type="button" class="qd" aria-pressed="${i === 0}" data-time="${t}">${t}</button>`).join('')}</div></fieldset>
        <div class="guests-row"><span><strong>Guests</strong><small>Up to ${e.group}</small></span>
          <span class="stepper"><button type="button" id="g-minus" aria-label="One fewer guest"><svg class="ico"><use href="#i-minus"/></svg></button>
          <output id="g-out" aria-live="polite">2</output>
          <button type="button" id="g-plus" aria-label="One more guest"><svg class="ico"><use href="#i-plus"/></svg></button></span></div>
        <div class="book-card__total"><span id="t-label"></span><strong id="t-sum"></strong></div>
        <a class="btn btn--primary btn--block" id="go-book" href="#">Request to book <svg class="ico"><use href="#i-arrow"/></svg></a>
        <p class="book-card__small">You won’t pay anything yet. ${V.esc(e.host)} confirms within 24 hours.</p>
      </aside>
    </div>
    <div class="book-bar"><span><strong>€${e.price}</strong> <span class="muted">/ person</span></span><a href="#book" class="btn btn--primary btn--sm">Check dates</a></div>`;

  /* ---------- map ---------- */
  const ll = V.TOWN_LL[e.town] || V.TOWN_LL[e.where] || [34.95, 33.0];
  V.cyprusMap(document.getElementById('xp-map'), [{ id: e.id, ll, label: e.town }], { single: true, label: `Map showing ${e.town}` });

  /* ---------- save & share ---------- */
  const saveBtn = document.getElementById('save');
  saveBtn.addEventListener('click', () => {
    const on = V.toggleSaved(e.id); saveBtn.setAttribute('aria-pressed', on);
    V.toast(on ? 'Saved to your list ♡' : 'Removed from your list');
  });
  document.getElementById('share').addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: e.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); V.toast('Link copied'); }
    } catch { /* cancelled */ }
  });

  /* ---------- booking card ---------- */
  const avail = [];
  for (let i = 1; avail.length < 16 && i < 60; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    if (e.days.includes(d.getDay())) avail.push(V.iso(d));
  }
  let date = avail[0], time = D.times[0], guests = Math.min(2, e.group), showAll = false;
  const datesEl = document.getElementById('dates');
  const drawDates = () => {
    datesEl.innerHTML = avail.slice(0, showAll ? 16 : 8).map(iso => {
      const d = new Date(iso + 'T12:00:00');
      return `<button type="button" class="date-btn" data-date="${iso}" aria-pressed="${iso === date}" aria-label="${V.fmtLong(iso)}">
        ${V.DAY[d.getDay()]}<strong>${d.getDate()}</strong>${V.MON[d.getMonth()]}</button>`;
    }).join('');
  };
  drawDates();
  datesEl.addEventListener('click', ev => {
    const b = ev.target.closest('.date-btn'); if (!b) return;
    date = b.dataset.date; datesEl.querySelectorAll('.date-btn').forEach(x => x.setAttribute('aria-pressed', x === b)); update();
  });
  const more = document.getElementById('more-dates');
  more.addEventListener('click', () => { showAll = !showAll; more.textContent = showAll ? 'Show fewer dates' : 'Show more dates'; drawDates(); });
  document.getElementById('times').addEventListener('click', ev => {
    const b = ev.target.closest('[data-time]'); if (!b) return;
    time = b.dataset.time; document.querySelectorAll('#times [data-time]').forEach(x => x.setAttribute('aria-pressed', x === b)); update();
  });
  const out = document.getElementById('g-out');
  document.getElementById('g-minus').addEventListener('click', () => { guests = Math.max(1, guests - 1); update(); });
  document.getElementById('g-plus').addEventListener('click', () => { guests = Math.min(e.group, guests + 1); update(); });
  function update() {
    out.textContent = guests;
    document.getElementById('g-minus').disabled = guests <= 1;
    document.getElementById('g-plus').disabled = guests >= e.group;
    document.getElementById('t-label').textContent = `€${e.price} × ${guests} ${guests === 1 ? 'guest' : 'guests'}`;
    document.getElementById('t-sum').textContent = `€${e.price * guests}`;
    document.getElementById('go-book').href = `booking.html?id=${e.id}&date=${date}&time=${time}&guests=${guests}`;
  }
  update();

  /* ---------- more nearby ---------- */
  const near = V.EXPERIENCES.filter(x => x.id !== e.id && (x.where === e.where || x.cat === e.cat))
    .sort((a, b) => (b.where === e.where) - (a.where === e.where) || b.rating - a.rating).slice(0, 3);
  if (near.length) {
    document.getElementById('more').hidden = false;
    document.getElementById('more-title').innerHTML = `More around <em>${V.esc(e.where)}</em>`;
    document.getElementById('more-link').href = `explore.html?where=${encodeURIComponent(e.where)}`;
    const g = document.getElementById('more-grid');
    g.innerHTML = near.map(x => V.cardHTML(x)).join('');
    V.observeReveals(g);
  }
})();
