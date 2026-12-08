/* VIVERE — shared bits for the dashboards (My trips, Host, Admin) */
(function () {
  const V = window.VIVERE;
  V.dash = {};

  /* Login gate: shows a friendly panel instead of the dashboard when needed */
  V.dash.gate = (root, roles, what) => {
    const me = V.user();
    if (me && roles.includes(me.role)) return me;
    const here = location.pathname.split('/').pop();
    root.innerHTML = `<div class="card gate">
      <span class="script" style="font-size:1.5rem;color:var(--accent)">${me ? 'not quite' : 'welcome'}</span>
      <h1>${me ? `This page is for ${what}` : 'Please log in first'}</h1>
      <p>${me ? `You’re signed in as ${V.esc(me.name)} (${me.role}). Switch to a ${what.replace(/s$/, '')} account to see this page.` : `Log in to see ${what === 'guests' ? 'your trips' : 'this dashboard'}. You can also try one of the demo accounts.`}</p>
      <a class="btn btn--primary" href="login.html?next=${here}">${me ? 'Switch account' : 'Log in'} <svg class="ico"><use href="#i-arrow"/></svg></a>
      ${me ? `<a class="btn btn--outline" href="${V.homeFor(me)}">Back to my dashboard</a>` : ''}</div>`;
    return null;
  };

  /* Side navigation acting as tabs */
  V.dash.tabs = (nav, onShow) => {
    const btns = [...nav.querySelectorAll('[data-tab]')];
    const show = (id, focus) => {
      btns.forEach(b => b.dataset.tab === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      document.querySelectorAll('[data-panel]').forEach(p => (p.hidden = p.dataset.panel !== id));
      history.replaceState(null, '', '#' + id);
      onShow && onShow(id);
      if (focus) { const h = document.querySelector(`[data-panel="${id}"] h1, [data-panel="${id}"] h2`); h && h.focus(); }
    };
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.tab, true)));
    nav.addEventListener('keydown', ev => {
      const i = btns.indexOf(document.activeElement); if (i < 0) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') { ev.preventDefault(); btns[(i + 1) % btns.length].focus(); }
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') { ev.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); }
    });
    const first = location.hash.slice(1);
    show(btns.some(b => b.dataset.tab === first) ? first : btns[0].dataset.tab);
    return show;
  };

  V.dash.status = s => `<span class="status status--${s}">${s}</span>`;
  V.dash.expCell = e => e ? `<a class="t-exp" href="experience.html?id=${e.id}"><img src="${e.img || V.CAT_IMG[e.cat] || ''}" alt=""><strong>${V.esc(e.title)}</strong></a>` : '<span class="muted">Removed listing</span>';
  V.dash.who = (me, el) => {
    el.innerHTML = `<span class="avatar avatar--sm" aria-hidden="true">${V.initial(me.name)}</span>
      <span><strong>${V.esc(me.name)}</strong><small>${me.role === 'host' ? V.esc(me.business || 'Host') : me.role === 'admin' ? 'Administrator' : 'Guest'}</small></span>`;
  };
  V.dash.logout = btn => btn.addEventListener('click', () => { V.logout(); location.href = 'index.html'; });

  /* Bookings per month for the last six months (simple bar chart) */
  V.dash.bars = (el, bookings) => {
    const months = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push([d.getFullYear(), d.getMonth()]); }
    const counts = months.map(([y, m]) => bookings.filter(b => { const d = new Date(b.date + 'T12:00:00'); return d.getFullYear() === y && d.getMonth() === m; }).length);
    const max = Math.max(1, ...counts);
    el.innerHTML = months.map(([, m], i) => `<div><b>${counts[i]}</b><i style="height:${(counts[i] / max) * 100}%"></i>${V.MON[m]}</div>`).join('');
    el.setAttribute('aria-label', 'Bookings per month: ' + months.map(([, m], i) => `${V.MON[m]} ${counts[i]}`).join(', '));
  };
})();
