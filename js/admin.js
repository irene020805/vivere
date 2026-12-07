/* VIVERE — admin dashboard: listings, users, bookings, messages, activity */
(function () {
  const V = window.VIVERE;
  const root = document.getElementById('root');
  const me = V.dash.gate(root, ['admin'], 'admins');
  if (!me) return;
  const db = V.db();
  V.dash.who(me, document.getElementById('who'));
  V.dash.logout(document.getElementById('logout'));
  const $ = id => document.getElementById(id);

  function setListing(id, patch) {
    const own = db.listings.find(l => l.id === id);
    if (own) Object.assign(own, patch); else db.overrides[id] = { ...(db.overrides[id] || {}), ...patch };
    V.save();
  }
  const actItem = a => `<li><time datetime="${a.t}">${V.fmtShort(a.t)}</time><span>${V.esc(a.text)}</span></li>`;

  function render() {
    const L = V.allListings(), B = db.bookings, U = db.users;
    const pending = L.filter(e => e.status === 'pending');
    const pendingHosts = U.filter(u => u.status === 'pending');
    const newMsgs = db.messages.filter(m => !m.handled);
    const month = V.today().slice(0, 7);
    const value = B.filter(b => ['confirmed', 'completed'].includes(b.status)).reduce((s, b) => s + b.total, 0);
    $('stats').innerHTML = [
      ['i-users', 'Users', U.length, `${U.filter(u => u.role === 'host').length} hosts`],
      ['i-home', 'Live listings', L.filter(e => e.status === 'live').length, `${pending.length} waiting for review`],
      ['i-ticket', 'Bookings this month', B.filter(b => b.date.startsWith(month)).length, `${B.filter(b => b.status === 'requested').length} open requests`],
      ['i-chart', 'Booked value', '€' + value.toLocaleString('en'), 'confirmed & completed'],
    ].map(([i, l, v, s]) => `<div class="card stat"><small><svg class="ico"><use href="#${i}"/></svg>${l}</small><strong>${v}</strong><span>${s}</span></div>`).join('');

    $('pending').innerHTML = (pending.length || pendingHosts.length) ? `<div class="table-wrap"><table class="table table--stack" style="min-width:0"><tbody>
      ${pending.map(e => `<tr><td>${V.dash.expCell(e)}<small>by ${V.esc(e.host)}</small></td><td><div class="t-actions">
        <button class="btn btn--primary btn--sm" data-approve="${e.id}">Approve</button><button class="btn btn--outline btn--sm" data-hide="${e.id}">Reject</button></div></td></tr>`).join('')}
      ${pendingHosts.map(u => `<tr><td><strong style="font-weight:500">${V.esc(u.name)}</strong><br><small>New host · ${V.esc(u.business || u.email)}</small></td><td><div class="t-actions">
        <button class="btn btn--primary btn--sm" data-activate="${u.id}">Approve host</button></div></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty" style="padding:1.4rem"><span class="script">inbox zero</span>Nothing waiting for review.</div>';
    V.dash.bars($('bars'), B.filter(b => !['cancelled', 'declined'].includes(b.status)));
    const cats = V.CATEGORIES.map(c => [c, L.filter(e => e.cat === c.id && e.status === 'live').length]);
    const max = Math.max(...cats.map(x => x[1]));
    $('cat-bars').innerHTML = cats.map(([c, n]) => `<div><b>${n}</b><i style="height:${(n / max) * 100}%"></i><span class="bars__lbl" title="${V.esc(c.label)}">${c.label.split(' ')[0]}</span></div>`).join('');
    $('cat-bars').setAttribute('aria-label', 'Live listings by category: ' + cats.map(([c, n]) => `${c.label} ${n}`).join(', '));
    $('act-short').innerHTML = db.activity.slice(0, 6).map(actItem).join('');
    $('act-all').innerHTML = db.activity.map(actItem).join('') || '<li>No activity yet.</li>';

    [['n-pend', pending.length], ['n-users', pendingHosts.length], ['n-msg', newMsgs.length]].forEach(([id, n]) => { $(id).hidden = !n; $(id).textContent = n; });

    // listings
    const q = $('l-q').value.trim().toLowerCase(), lf = $('l-filter').value;
    const rows = L.filter(e => (lf === 'all' || e.status === lf) && (!q || `${e.title} ${e.host} ${e.town}`.toLowerCase().includes(q)))
      .sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0) || a.id - b.id);
    $('l-rows').innerHTML = rows.map(e => `<tr><td>${V.dash.expCell(e)}</td><td>${V.esc(e.host)}</td><td>${e.where}</td><td>€${e.price}</td>
      <td>${V.dash.status(e.status)}</td>
      <td><label class="switch"><input type="checkbox" data-feature="${e.id}" ${e.featured ? 'checked' : ''} ${e.status !== 'live' ? 'disabled' : ''} aria-label="Feature ${V.esc(e.title)} on the homepage"><span class="switch__track"></span></label></td>
      <td><div class="t-actions">
        ${e.status === 'pending' ? `<button class="btn btn--primary btn--sm" data-approve="${e.id}">Approve</button>` : ''}
        ${e.status === 'hidden' ? `<button class="btn btn--outline btn--sm" data-approve="${e.id}">Restore</button>` : `<button class="btn btn--outline btn--sm btn--danger" data-hide="${e.id}">${e.status === 'pending' ? 'Reject' : 'Hide'}</button>`}
      </div></td></tr>`).join('') || `<tr><td colspan="7" class="empty">No listings match.</td></tr>`;

    // users
    const uf = $('u-filter').value;
    $('u-rows').innerHTML = U.filter(u => uf === 'all' || u.role === uf).map(u => `<tr>
      <td><div class="t-exp" style="min-width:0"><span class="avatar avatar--sm" aria-hidden="true">${V.initial(u.name)}</span><span><strong>${V.esc(u.name)}</strong><br><small>${V.esc(u.email)}</small></span></div></td>
      <td style="text-transform:capitalize">${u.role}${u.business ? `<br><small>${V.esc(u.business)}</small>` : ''}</td><td>${V.fmtShort(u.joined)} <small>${u.joined.slice(0, 4)}</small></td>
      <td>${V.bookingsFor(u.email).length}</td><td>${V.dash.status(u.status)}</td>
      <td><div class="t-actions">${u.id === me.id ? '<small>You</small>'
        : u.status === 'pending' ? `<button class="btn btn--primary btn--sm" data-activate="${u.id}">Approve</button>`
        : u.status === 'suspended' ? `<button class="btn btn--outline btn--sm" data-activate="${u.id}">Reactivate</button>`
        : `<button class="btn btn--outline btn--sm btn--danger" data-suspend="${u.id}">Suspend</button>`}</div></td></tr>`).join('');

    // bookings
    const bf = $('bk-filter').value;
    $('bk-rows').innerHTML = B.filter(b => bf === 'all' || b.status === bf).sort((a, b) => b.created.localeCompare(a.created)).map(b => `<tr>
      <td><strong style="font-weight:500">${b.ref}</strong><br><small>${V.fmtShort(b.created)}</small></td><td>${V.dash.expCell(V.findExp(b.expId))}</td>
      <td>${V.esc(b.name)}<br><small>${V.esc(b.email)}</small></td><td>${V.fmtShort(b.date)}<br><small>${b.time} · ${b.guests} ppl</small></td>
      <td>€${b.total}</td><td>${V.dash.status(b.status)}</td>
      <td><div class="t-actions">${['requested', 'confirmed'].includes(b.status) ? `<button class="btn btn--outline btn--sm btn--danger" data-cancel="${b.ref}">Cancel</button>` : ''}</div></td></tr>`).join('')
      || `<tr><td colspan="7" class="empty">No bookings here.</td></tr>`;

    // messages
    $('msgs').innerHTML = db.messages.length ? db.messages.map(m => `<article class="card panel" style="margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><div><strong>${V.esc(m.name)}</strong> <small class="muted">${V.esc(m.email)} · ${V.fmtShort(m.date)}</small><br><span class="pill" style="margin-top:.4rem">${V.esc(m.topic)}</span></div>
      ${m.handled ? V.dash.status('completed') : `<button class="btn btn--outline btn--sm" data-handled="${m.id}"><svg class="ico"><use href="#i-check"/></svg> Mark as handled</button>`}</div>
      <p style="margin-top:.8rem;white-space:pre-wrap">${V.esc(m.message)}</p></article>`).join('')
      : '<div class="card empty"><span class="script">no messages yet</span>Messages sent from the About page appear here.</div>';
  }
  ['l-q', 'l-filter', 'u-filter', 'bk-filter'].forEach(id => $(id).addEventListener('input', render));

  root.addEventListener('click', ev => {
    const t = ev.target.closest('button[data-approve], button[data-hide], button[data-activate], button[data-suspend], button[data-cancel], button[data-handled]');
    if (!t) return;
    const d = t.dataset;
    if (d.approve) { const e = V.findExp(d.approve); setListing(e.id, { status: 'live' }); V.log(`Listing “${e.title}” approved`); V.toast('Listing is live'); }
    if (d.hide) { const e = V.findExp(d.hide); setListing(e.id, { status: 'hidden', featured: false }); V.log(`Listing “${e.title}” hidden`); V.toast('Listing hidden from guests'); }
    if (d.activate) { const u = db.users.find(x => x.id === d.activate); u.status = 'active'; V.save(); V.log(`${u.name}’s account activated`); V.toast(`${u.name} is active`); }
    if (d.suspend) {
      const u = db.users.find(x => x.id === d.suspend);
      if (!confirm(`Suspend ${u.name}? They won’t be able to log in until reactivated.`)) return;
      u.status = 'suspended'; V.save(); V.log(`${u.name}’s account suspended`); V.toast(`${u.name} suspended`);
    }
    if (d.cancel) { if (!confirm(`Cancel booking ${d.cancel}?`)) return; V.setBooking(d.cancel, { status: 'cancelled' }); V.log(`Booking ${d.cancel} cancelled by admin`); V.toast('Booking cancelled'); }
    if (d.handled) { const m = db.messages.find(x => x.id === +d.handled); m.handled = true; V.save(); }
    render();
  });
  root.addEventListener('change', ev => {
    const f = ev.target.closest('[data-feature]'); if (!f) return;
    const e = V.findExp(f.dataset.feature);
    setListing(e.id, { featured: f.checked }); V.log(`“${e.title}” ${f.checked ? 'featured on' : 'removed from'} the homepage`);
    V.toast(f.checked ? 'Featured on the homepage' : 'No longer featured');
  });
  $('reset').addEventListener('click', () => { if (confirm('Reset all prototype data on this device?')) V.resetDemo(); });

  render();
  V.dash.tabs(document.querySelector('.dash__nav'));
})();
