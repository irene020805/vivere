/* VIVERE — booking request flow: details → review → done.
   Kept deliberately short: no payment is taken, the host confirms first. */
(function () {
  const V = window.VIVERE;
  const root = document.getElementById('booking');
  const e = V.findExp(V.param('id'));
  if (!e || (e.status && e.status !== 'live')) {
    root.innerHTML = `<div class="card gate" style="grid-column:1/-1"><h1>This experience isn’t available</h1>
      <p>It may have been paused by its host.</p><a class="btn btn--primary" href="explore.html">Find something else <svg class="ico"><use href="#i-arrow"/></svg></a></div>`;
    return;
  }
  const D = V.CAT_DETAILS[e.cat] || V.CAT_DETAILS.food;
  const cat = V.CATEGORIES.find(c => c.id === e.cat) || {};
  document.documentElement.dataset.theme = cat.theme || 'cream';
  document.getElementById('bk-crumbs').innerHTML += `<span aria-hidden="true">/</span><a href="experience.html?id=${e.id}">${V.esc(e.title)}</a>`;

  // Validate what came from the details page; fall back to the next good date
  const today = V.today();
  let date = V.param('date');
  const okDate = d => d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d > today && e.days.includes(new Date(d + 'T12:00:00').getDay());
  const fixedDate = !okDate(date);
  if (fixedDate) { for (let i = 1; i < 60; i++) { const d = new Date(); d.setDate(d.getDate() + i); if (e.days.includes(d.getDay())) { date = V.iso(d); break; } } }
  const time = D.times.includes(V.param('time')) ? V.param('time') : D.times[0];
  const guests = Math.min(e.group, Math.max(1, parseInt(V.param('guests'), 10) || 1));
  const total = e.price * guests;
  const me = V.user();
  const data = { name: me ? me.name : '', email: me ? me.email : '', phone: '', note: '' };

  const summary = () => `
    <aside class="card summary" aria-label="Booking summary">
      <img src="${e.img || V.CAT_IMG[e.cat]}" alt="">
      <h3>${V.esc(e.title)}</h3><p>${V.esc(e.town)}, ${e.where} · hosted by ${V.esc(e.host)}</p>
      <dl><dt>Date</dt><dd>${V.fmtLong(date)}</dd><dt>Time</dt><dd>${time}</dd>
        <dt>Guests</dt><dd>${guests}</dd><dt>Duration</dt><dd>${V.durationText(e.hours)}</dd>
        <dt>€${e.price} × ${guests}</dt><dd>€${total}</dd><dt>Booking fee</dt><dd>€0</dd></dl>
      <div class="total"><span>Total</span><span>€${total}</span></div>
      <a class="link-btn" style="display:inline-block;margin-top:.8rem;font-size:.9rem" href="experience.html?id=${e.id}#book">Change date or guests</a>
      <ul class="policy">
        <li><svg class="ico"><use href="#i-shield"/></svg>Free cancellation up to 24 hours before.</li>
        <li><svg class="ico"><use href="#i-info"/></svg>Nothing is charged now. You pay the host on the day.</li>
      </ul>
    </aside>`;

  const steps = n => `<ol class="steps" aria-label="Booking steps">
    ${['Your details', 'Review', 'Done'].map((s, i) => `<li class="${i < n ? 'is-done' : ''}" ${i === n ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;

  function stepDetails() {
    root.innerHTML = `<div>${steps(0)}
      <form class="card bk-panel" id="f-details" novalidate>
        <h2 tabindex="-1">Who’s coming?</h2>
        ${fixedDate ? `<p class="note" style="margin-bottom:1.2rem"><svg class="ico"><use href="#i-info"/></svg>We picked the next available date, ${V.fmtLong(date)}. You can change it on the experience page.</p>` : ''}
        ${!me ? `<p class="note" style="margin-bottom:1.2rem"><svg class="ico"><use href="#i-user"/></svg><span>Have an account? <a class="link-btn" href="login.html?next=${encodeURIComponent(location.pathname.split('/').pop() + location.search)}">Log in</a> to fill this in for you. Or just continue as a guest.</span></p>` : ''}
        <div class="form-grid">
          <label class="field"><span>Full name</span><input name="name" autocomplete="name" required value="${V.esc(data.name)}" aria-describedby="e-name"><span class="err" id="e-name"></span></label>
          <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required value="${V.esc(data.email)}" aria-describedby="e-email"><span class="err" id="e-email"></span></label>
          <label class="field full"><span>Phone <small>(optional, for the host on the day)</small></span><input name="phone" type="tel" autocomplete="tel" value="${V.esc(data.phone)}"></label>
          <label class="field full"><span>A note for ${V.esc(e.host)} <small>(optional)</small></span>
            <textarea name="note" placeholder="Allergies, accessibility needs, celebrating something?">${V.esc(data.note)}</textarea></label>
        </div>
        <div class="bk-actions"><a href="experience.html?id=${e.id}" class="btn btn--outline">Back</a>
          <button class="btn btn--primary" type="submit">Continue <svg class="ico"><use href="#i-arrow"/></svg></button></div>
      </form></div>${summary()}`;
    const f = document.getElementById('f-details');
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const fields = { name: f.name.value.trim(), email: f.email.value.trim() };
      const errs = {};
      if (fields.name.length < 2) errs.name = 'Please tell us your name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errs.email = 'Please enter a valid email so we can send your confirmation.';
      ['name', 'email'].forEach(k => {
        f[k].setAttribute('aria-invalid', !!errs[k]);
        document.getElementById('e-' + k).textContent = errs[k] || '';
      });
      const first = Object.keys(errs)[0];
      if (first) { f[first].focus(); return; }
      Object.assign(data, fields, { phone: f.phone.value.trim(), note: f.note.value.trim() });
      stepReview();
    });
    focusHeading();
  }

  function stepReview() {
    root.innerHTML = `<div>${steps(1)}
      <form class="card bk-panel" id="f-review" novalidate>
        <h2 tabindex="-1">Check everything looks right</h2>
        <div class="review-box"><small>Experience</small><strong>${V.esc(e.title)}</strong><span class="muted">${V.fmtLong(date)} at ${time} · ${guests} ${guests === 1 ? 'guest' : 'guests'}</span></div>
        <div class="review-box"><small>Contact</small><strong>${V.esc(data.name)}</strong><span class="muted">${V.esc(data.email)}${data.phone ? ' · ' + V.esc(data.phone) : ''}</span></div>
        ${data.note ? `<div class="review-box"><small>Your note</small><span>${V.esc(data.note)}</span></div>` : ''}
        <div class="review-box"><small>What happens next</small>
          <span>${V.esc(e.host)} gets your request and confirms within 24 hours. You’ll then receive the meeting point. Nothing is charged now.</span></div>
        <label class="check-line" style="margin-top:1.4rem"><input type="checkbox" name="agree" required aria-describedby="e-agree">
          <span>I agree to the <a class="link-btn" href="legal.html#terms" target="_blank">booking terms</a> and the free-cancellation policy.</span></label>
        <p class="form-error" id="e-agree" role="alert"></p>
        <div class="bk-actions"><button type="button" class="btn btn--outline" id="back">Back</button>
          <button class="btn btn--primary" type="submit">Send booking request <svg class="ico"><use href="#i-arrow"/></svg></button></div>
      </form></div>${summary()}`;
    document.getElementById('back').addEventListener('click', stepDetails);
    const f = document.getElementById('f-review');
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      if (!f.agree.checked) { document.getElementById('e-agree').textContent = 'Please tick the box to agree to the booking terms.'; f.agree.focus(); return; }
      const b = { ref: V.newRef(), expId: e.id, date, time, guests, name: data.name, email: data.email, phone: data.phone,
        note: data.note, total, status: 'requested', created: V.today() };
      V.addBooking(b);
      V.log(`New booking request ${b.ref} for “${e.title}”`);
      stepDone(b);
    });
    focusHeading();
  }

  function stepDone(b) {
    const signedIn = !!V.user();
    root.innerHTML = `<div style="grid-column:1/-1">${steps(2)}
      <div class="card done">
        <span class="script">see you soon ♡</span>
        <h2 tabindex="-1">Your request is on its way</h2>
        <div class="ref" aria-label="Booking reference ${b.ref}">${b.ref}</div>
        <p>We’ve sent your request to ${V.esc(e.host)} for <strong>${V.esc(e.title)}</strong> on ${V.fmtLong(b.date)} at ${b.time}.
          You’ll hear back within 24 hours. In this prototype nothing is emailed: you can follow the request under My trips.</p>
        <div class="done__btns">
          <button class="btn btn--outline" id="ics"><svg class="ico"><use href="#i-download"/></svg> Add to calendar</button>
          ${signedIn ? `<a class="btn btn--primary" href="account.html">View my trips <svg class="ico"><use href="#i-arrow"/></svg></a>`
            : `<a class="btn btn--primary" href="login.html?mode=register&amp;email=${encodeURIComponent(b.email)}&amp;next=account.html">Create an account to track it <svg class="ico"><use href="#i-arrow"/></svg></a>`}
          <a class="btn btn--outline" href="explore.html">Keep exploring</a>
        </div>
      </div></div>`;
    document.getElementById('ics').addEventListener('click', () => downloadICS(b));
    focusHeading();
  }

  function downloadICS(b) {
    const start = new Date(`${b.date}T${b.time}:00`);
    const end = new Date(start.getTime() + e.hours * 3600e3);
    const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VIVERE//Prototype//EN', 'BEGIN:VEVENT',
      `UID:${b.ref}@vivere.example`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
      `SUMMARY:${e.title} (VIVERE, awaiting confirmation)`, `LOCATION:${e.town}\\, ${e.where}\\, Cyprus`,
      `DESCRIPTION:Booking ${b.ref} for ${b.guests}. Hosted by ${e.host}.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `vivere-${b.ref}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // move focus to each new step's heading (but not on first load)
  let firstStep = true;
  function focusHeading() {
    if (firstStep) { firstStep = false; return; }
    const h = root.querySelector('h2[tabindex]');
    if (h) { h.focus(); h.scrollIntoView({ block: 'center', behavior: V.reduced ? 'auto' : 'smooth' }); }
  }
  stepDetails();
})();
