/* VIVERE — My trips (any signed-in user can book) */
(function () {
  const V = window.VIVERE;
  const root = document.getElementById('root');
  const me = V.dash.gate(root, ['guest', 'host', 'admin'], 'guests');
  if (!me) return;

  V.dash.who(me, document.getElementById('who'));
  V.dash.logout(document.getElementById('logout'));
  document.getElementById('hello').textContent = `Hello, ${me.name.split(' ')[0]}`;
  const today = V.today();

  const trip = (b, past) => {
    const e = V.findExp(b.expId);
    const reviewed = V.db().reviews.some(r => r.ref === b.ref);
    const canCancel = !past && ['requested', 'confirmed'].includes(b.status);
    return `<article class="card trip">
      <img src="${e ? e.img || V.CAT_IMG[e.cat] : ''}" alt="">
      <div>${V.dash.status(b.status)}
        <h3>${e ? `<a href="experience.html?id=${e.id}">${V.esc(e.title)}</a>` : 'Experience no longer listed'}</h3>
        <p><span><svg class="ico"><use href="#i-cal"/></svg>${V.fmtLong(b.date)} · ${b.time}</span>
          <span><svg class="ico"><use href="#i-users"/></svg>${b.guests} ${b.guests === 1 ? 'guest' : 'guests'}</span>
          <span><svg class="ico"><use href="#i-ticket"/></svg>${b.ref}</span><span>€${b.total}</span></p>
        ${b.status === 'requested' ? `<p style="margin-top:.4rem">Waiting for ${e ? V.esc(e.host) : 'the host'} to confirm.</p>` : ''}
        ${b.status === 'declined' ? `<p style="margin-top:.4rem">Sorry, the host couldn’t take this date. Try another day?</p>` : ''}
      </div>
      <div class="trip__actions">
        ${canCancel ? `<button class="btn btn--outline btn--sm btn--danger" data-cancel="${b.ref}">Cancel</button>` : ''}
        ${past && b.status === 'completed' && e ? (reviewed ? '<span class="pill"><svg class="ico"><use href="#i-check"/></svg>Reviewed</span>'
          : `<button class="btn btn--primary btn--sm" data-review="${b.ref}">Leave a review</button>`) : ''}
        ${e && (past || b.status === 'declined' || b.status === 'cancelled') ? `<a class="btn btn--outline btn--sm" href="experience.html?id=${e.id}">Book again</a>` : ''}
      </div></article>`;
  };
  const empty = (msg, cta) => `<div class="card empty"><span class="script">${msg}</span>${cta}</div>`;

  function render() {
    const mine = V.bookingsFor(me.email);
    const up = mine.filter(b => b.date >= today && b.status !== 'completed').sort((a, b) => a.date.localeCompare(b.date));
    const past = mine.filter(b => b.date < today || b.status === 'completed').sort((a, b) => b.date.localeCompare(a.date));
    document.getElementById('list-up').innerHTML = up.length ? up.map(b => trip(b, false)).join('')
      : empty('nothing planned yet', '<p>Your next memory is a few clicks away.</p><a class="btn btn--primary" href="explore.html">Explore experiences</a>');
    document.getElementById('list-past').innerHTML = past.length ? past.map(b => trip(b, true)).join('')
      : empty('no past trips yet', '<p>Once you’ve been on an experience it will appear here.</p>');
    const n = up.filter(b => b.status !== 'cancelled').length, badge = document.getElementById('n-up');
    badge.hidden = !n; badge.textContent = n;
    const saved = V.EXPERIENCES.filter(e => V.saved.has(e.id));
    const sv = document.getElementById('list-saved');
    sv.innerHTML = saved.length ? saved.map(e => V.cardHTML(e)).join('')
      : empty('your list is empty', '<p>Tap the heart on any experience to keep it here.</p><a class="btn btn--primary" href="explore.html">Start exploring</a>');
    sv.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
  }
  render();
  document.addEventListener('vivere:saved', render);

  root.addEventListener('click', ev => {
    const c = ev.target.closest('[data-cancel]');
    if (c) {
      const b = V.db().bookings.find(x => x.ref === c.dataset.cancel);
      if (!confirm(`Cancel booking ${b.ref} on ${V.fmtLong(b.date)}? This is free up to 24 hours before.`)) return;
      V.setBooking(b.ref, { status: 'cancelled' }); V.log(`${me.name} cancelled booking ${b.ref}`);
      render(); V.toast('Booking cancelled');
    }
    const r = ev.target.closest('[data-review]');
    if (r) openReview(r.dataset.review);
  });

  /* ---------- reviews ---------- */
  const dlg = document.getElementById('review-dlg'), form = document.getElementById('review-form');
  let current;
  function openReview(ref) {
    current = V.db().bookings.find(x => x.ref === ref);
    document.getElementById('rv-exp').textContent = V.findExp(current.expId).title;
    form.reset(); document.getElementById('rv-err').textContent = '';
    dlg.showModal();
  }
  form.addEventListener('submit', ev => {
    if (ev.submitter && ev.submitter.value === 'cancel') return;
    const text = form.text.value.trim();
    if (text.length < 10) { ev.preventDefault(); document.getElementById('rv-err').textContent = 'Please write at least a sentence (10 characters).'; form.text.focus(); return; }
    V.addReview({ ref: current.ref, expId: current.expId, name: me.name.split(' ')[0], rating: +form.rating.value, text, date: V.today() });
    V.log(`${me.name} reviewed “${V.findExp(current.expId).title}” (${form.rating.value}★)`);
    render(); V.toast('Thank you for your review ♡');
  });

  /* ---------- profile ---------- */
  const pf = document.getElementById('profile');
  pf.name.value = me.name; pf.email.value = me.email;
  pf.addEventListener('submit', ev => {
    ev.preventDefault();
    if (pf.name.value.trim().length < 2) { pf.name.setAttribute('aria-invalid', 'true'); pf.name.focus(); return; }
    me.name = pf.name.value.trim(); V.save(); V.dash.who(me, document.getElementById('who')); V.toast('Profile saved');
  });
  document.getElementById('reset').addEventListener('click', () => {
    if (confirm('Reset all prototype data on this device? Your test bookings and accounts will be removed.')) V.resetDemo();
  });

  V.dash.tabs(document.querySelector('.dash__nav'));
})();
