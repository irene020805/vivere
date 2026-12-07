/* VIVERE — host dashboard: requests, listings, a simple overview */
(function () {
  const V = window.VIVERE;
  const root = document.getElementById('root');
  const me = V.dash.gate(root, ['host', 'admin'], 'hosts');
  if (!me) return;
  const db = V.db();

  // Admins can look at any host's dashboard
  let hostName = me.host, ownerId = me.id;
  if (me.role === 'admin') {
    const hosts = db.users.filter(u => u.role === 'host');
    const pick = document.getElementById('host-pick');
    pick.innerHTML = hosts.map(u => `<option value="${u.id}">${V.esc(u.name)}</option>`).join('');
    document.getElementById('host-pick-wrap').hidden = false;
    const set = id => { const u = db.users.find(x => x.id === id); hostName = u.host; ownerId = u.id; };
    set(hosts.find(u => u.id === 'u2') ? 'u2' : hosts[0].id); pick.value = ownerId;
    pick.addEventListener('change', () => { set(pick.value); render(); });
  }
  V.dash.who(me, document.getElementById('who'));
  V.dash.logout(document.getElementById('logout'));

  const myListings = () => V.allListings().filter(e => e.host === hostName || e.ownerId === ownerId);
  const myBookings = () => { const ids = new Set(myListings().map(e => e.id)); return db.bookings.filter(b => ids.has(b.expId)); };
  const today = V.today();

  const actions = b => {
    if (b.status === 'requested') return `<button class="btn btn--primary btn--sm" data-act="confirmed" data-ref="${b.ref}">Accept</button>
      <button class="btn btn--outline btn--sm" data-act="declined" data-ref="${b.ref}">Decline</button>`;
    if (b.status === 'confirmed' && b.date <= today) return `<button class="btn btn--outline btn--sm" data-act="completed" data-ref="${b.ref}">Mark completed</button>`;
    return '';
  };
  const row = b => {
    const e = V.findExp(b.expId);
    return `<tr><td>${V.dash.expCell(e)}</td><td><strong style="font-weight:500">${V.esc(b.name)}</strong><br><small>${V.esc(b.email)}</small>${b.note ? `<br><small title="${V.esc(b.note)}">“${V.esc(b.note.slice(0, 40))}${b.note.length > 40 ? '…' : ''}”</small>` : ''}</td>
      <td>${V.fmtShort(b.date)}<br><small>${b.time}</small></td><td>${b.guests}</td><td>€${b.total}</td><td>${V.dash.status(b.status)}</td>
      <td><div class="t-actions">${actions(b)}</div></td></tr>`;
  };

  function render() {
    const L = myListings(), B = myBookings();
    const host = db.users.find(u => u.id === ownerId) || me;
    document.getElementById('hello').textContent = `Kalíméra, ${(host.name || '').split(' ')[0]}`;
    const req = B.filter(b => b.status === 'requested');
    const upcoming = B.filter(b => b.status === 'confirmed' && b.date >= today);
    document.getElementById('hello-sub').textContent = req.length ? `You have ${req.length} booking ${req.length === 1 ? 'request' : 'requests'} waiting for an answer.` : 'All caught up. Nothing waiting for you.';
    const earned = B.filter(b => ['confirmed', 'completed'].includes(b.status)).reduce((s, b) => s + b.total, 0);
    const live = L.filter(e => e.status === 'live');
    const avg = live.filter(e => e.reviews).reduce((s, e, _, a) => s + e.rating / a.length, 0);
    document.getElementById('stats').innerHTML = [
      ['i-ticket', 'Requests', req.length, 'waiting for you'], ['i-cal', 'Upcoming', upcoming.length, 'confirmed bookings'],
      ['i-chart', 'Booked value', '€' + earned, 'confirmed & completed'], ['i-star', 'Average rating', avg ? avg.toFixed(2) : '–', `${live.length} live ${live.length === 1 ? 'listing' : 'listings'}`],
    ].map(([i, l, v, s]) => `<div class="card stat"><small><svg class="ico"><use href="#${i}"/></svg>${l}</small><strong>${v}</strong><span>${s}</span></div>`).join('');
    document.getElementById('attention').innerHTML = req.length ? `<div class="table-wrap"><table class="table" style="min-width:0"><tbody>${req.map(b => {
      const e = V.findExp(b.expId);
      return `<tr><td><strong style="font-weight:500">${V.esc(b.name)}</strong><br><small>${e ? V.esc(e.title) : ''} · ${V.fmtShort(b.date)} · ${b.guests} ${b.guests === 1 ? 'guest' : 'guests'}</small></td><td><div class="t-actions">${actions(b)}</div></td></tr>`;
    }).join('')}</tbody></table></div>` : '<div class="empty" style="padding:1.4rem"><span class="script">all caught up</span>New requests will appear here.</div>';
    V.dash.bars(document.getElementById('bars'), B.filter(b => b.status !== 'cancelled' && b.status !== 'declined'));
    const badge = document.getElementById('n-req'); badge.hidden = !req.length; badge.textContent = req.length;

    const f = document.getElementById('b-filter').value;
    const list = B.filter(b => f === 'all' || b.status === f).sort((a, b) => (a.status === 'requested' ? -1 : 0) - (b.status === 'requested' ? -1 : 0) || b.date.localeCompare(a.date));
    document.getElementById('b-rows').innerHTML = list.length ? list.map(row).join('') : `<tr><td colspan="7" class="empty">No bookings here yet.</td></tr>`;

    document.getElementById('l-rows').innerHTML = L.length ? L.map(e => `<tr>
      <td>${V.dash.expCell(e)}<small>${V.esc(e.town)} · ${V.esc(V.catLabel(e.cat))}</small></td><td>€${e.price}</td>
      <td>${e.reviews ? `★ ${e.rating.toFixed(1)} <small>(${e.reviews})</small>` : '<small>New</small>'}</td>
      <td><small>${e.days.map(d => V.DAY[d]).join(' ')}</small></td><td>${V.dash.status(e.status)}</td>
      <td><div class="t-actions">
        <button class="btn btn--outline btn--sm" data-edit="${e.id}"><svg class="ico"><use href="#i-edit"/></svg> Edit</button>
        ${e.status === 'live' ? `<button class="btn btn--outline btn--sm" data-pause="${e.id}"><svg class="ico"><use href="#i-pause"/></svg> Pause</button>` : ''}
        ${e.status === 'paused' ? `<button class="btn btn--primary btn--sm" data-resume="${e.id}">Resume</button>` : ''}
        ${e.status === 'pending' ? '<small>Awaiting review</small>' : ''}
      </div></td></tr>`).join('') : `<tr><td colspan="6" class="empty"><span class="script">no listings yet</span>Create your first experience to start receiving requests.</td></tr>`;
  }
  document.getElementById('b-filter').addEventListener('change', render);

  root.addEventListener('click', ev => {
    const a = ev.target.closest('[data-act]');
    if (a) {
      const b = db.bookings.find(x => x.ref === a.dataset.ref);
      V.setBooking(b.ref, { status: a.dataset.act });
      const words = { confirmed: 'accepted', declined: 'declined', completed: 'marked as completed' };
      V.log(`Booking ${b.ref} ${words[a.dataset.act]} by ${hostName}`);
      V.toast(`Booking ${b.ref} ${words[a.dataset.act]}`); render();
    }
    const p = ev.target.closest('[data-pause]'), r = ev.target.closest('[data-resume]');
    if (p || r) {
      const id = +(p || r).dataset[p ? 'pause' : 'resume'];
      setField(id, { status: p ? 'paused' : 'live' });
      V.toast(p ? 'Listing paused. Guests won’t see it until you resume.' : 'Listing is live again'); render();
    }
    const ed = ev.target.closest('[data-edit]');
    if (ed) openForm(V.findExp(ed.dataset.edit));
    if (ev.target.closest('[data-open-new]') || ev.target.closest('#new-listing')) openForm(null);
  });

  // write changes to either the host's own listing or an override of a catalogue listing
  function setField(id, patch) {
    const own = db.listings.find(l => l.id === id);
    if (own) Object.assign(own, patch); else db.overrides[id] = { ...(db.overrides[id] || {}), ...patch };
    V.save();
  }

  /* ---------- listing form ---------- */
  const dlg = document.getElementById('listing-dlg'), form = document.getElementById('listing-form');
  document.getElementById('lf-cat').innerHTML = V.CATEGORIES.map(c => `<option value="${c.id}">${c.label}</option>`).join('');
  document.getElementById('lf-where').innerHTML = V.REGIONS.map(r => `<option>${r}</option>`).join('');
  document.getElementById('lf-days').innerHTML += V.DAY.map((d, i) => `<label><input type="checkbox" name="days" value="${i}"><span>${d}</span></label>`).join('');
  const PHOTO_CHOICES = [...new Map(V.BASE.concat(V.EXPERIENCES).filter(e => e.img).map(e => [e.img, `${e.town}: ${e.alt}`])).entries()];
  document.getElementById('lf-img').innerHTML = PHOTO_CHOICES.map(([u, l]) => `<option value="${u}">${V.esc(l.slice(0, 70))}</option>`).join('');
  let editing = null;
  function openForm(e) {
    editing = e; form.reset(); document.getElementById('lf-err').textContent = '';
    document.getElementById('ld-title').textContent = e ? 'Edit listing' : 'New listing';
    document.getElementById('lf-save').textContent = e ? 'Save changes' : 'Submit for review';
    document.getElementById('lf-note').hidden = !!e;
    const v = e || { cat: 'workshop', where: 'Paphos', price: 30, hours: 2, group: 8, days: [6], img: PHOTO_CHOICES[0][0] };
    ['title', 'cat', 'where', 'town', 'price', 'hours', 'group', 'blurb', 'about'].forEach(k => { if (v[k] !== undefined) form[k].value = v[k]; });
    if (v.img && [...form.img.options].some(o => o.value === v.img)) form.img.value = v.img;
    form.querySelectorAll('[name=days]').forEach(c => { c.checked = v.days.includes(+c.value); });
    dlg.showModal(); form.title.focus();
  }
  form.addEventListener('submit', ev => {
    if (ev.submitter && ev.submitter.value === 'cancel') return;
    const days = [...form.querySelectorAll('[name=days]:checked')].map(c => +c.value);
    const val = { title: form.title.value.trim(), cat: form.cat.value, where: form.where.value, town: form.town.value.trim(),
      price: +form.price.value, hours: +form.hours.value, group: +form.group.value, days, blurb: form.blurb.value.trim(), about: form.about.value.trim(), img: form.img.value };
    const problem = val.title.length < 5 ? [form.title, 'Please add a title (at least 5 characters).']
      : !val.town ? [form.town, 'Which village or town is it in?']
      : !(val.price >= 5) ? [form.price, 'Please set a price of at least €5.']
      : !(val.hours >= .5) ? [form.hours, 'How long does it last?']
      : !(val.group >= 1) ? [form.group, 'How many people can join?']
      : !days.length ? [form.querySelector('[name=days]'), 'Choose at least one day.']
      : val.blurb.length < 10 ? [form.blurb, 'Add a short description (at least 10 characters).'] : null;
    if (problem) { ev.preventDefault(); document.getElementById('lf-err').textContent = problem[1]; problem[0].focus(); return; }
    const cat = V.CATEGORIES.find(c => c.id === val.cat);
    if (editing) {
      setField(editing.id, val); V.log(`${hostName} updated “${val.title}”`); V.toast('Changes saved');
    } else {
      const id = Math.max(900, ...V.allListings().map(e => e.id)) + 1;
      db.listings.push({ ...val, id, status: 'pending', label: cat.label.split(' ')[0], rating: 0, reviews: 0, host: hostName, ownerId,
        keywords: `${val.title} ${val.town} ${cat.label}`.toLowerCase(), alt: val.title });
      V.save(); V.log(`${hostName} submitted a new listing “${val.title}” for review`);
      V.toast('Submitted! The VIVERE team will review it shortly.');
    }
    render();
  });

  render();
  V.dash.tabs(document.querySelector('.dash__nav'));
})();
