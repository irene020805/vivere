/* VIVERE — log in & create an account (prototype: stored in this browser only) */
(function () {
  const V = window.VIVERE;
  const box = document.getElementById('auth');
  // only follow "next" links that point at our own pages
  const nextRaw = V.param('next') || '';
  const next = /^[a-z0-9_-]+\.html(\?[^#<>"']*)?$/i.test(nextRaw) ? nextRaw : '';
  const go = u => { location.href = next || V.homeFor(u); };

  const me = V.user();
  if (me) {
    box.innerHTML = `<h1>Hello again, ${V.esc(me.name.split(' ')[0])}</h1>
      <p>You’re signed in as ${V.esc(me.email)}.</p>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap"><a class="btn btn--primary" href="${V.homeFor(me)}">Go to my dashboard <svg class="ico"><use href="#i-arrow"/></svg></a>
      <button class="btn btn--outline" id="out"><svg class="ico"><use href="#i-logout"/></svg> Log out</button></div>`;
    document.getElementById('out').addEventListener('click', () => { V.logout(); location.reload(); });
    return;
  }

  let mode = V.param('mode') === 'register' ? 'register' : 'login';
  const role = V.param('role') === 'host' ? 'host' : 'guest';
  const DEMO = [['u1', 'Guest', 'Maria · browse, book and review'], ['u2', 'Host', 'Eleni · manage listings and requests'], ['u3', 'Admin', 'VIVERE team · users, listings, activity']];

  box.innerHTML = `
    <h1 id="auth-title" tabindex="-1"></h1><p id="auth-sub"></p>
    <div class="seg" role="tablist" aria-label="Log in or register">
      <button role="tab" id="t-login" aria-controls="p-login">Log in</button>
      <button role="tab" id="t-register" aria-controls="p-register">Create account</button>
    </div>

    <div role="tabpanel" id="p-login" aria-labelledby="t-login"><form id="f-login" novalidate>
      <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
      <label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
      <p class="form-error" id="login-err" role="alert"></p>
      <button class="btn btn--primary btn--block" type="submit">Log in <svg class="ico"><use href="#i-arrow"/></svg></button>
    </form></div>

    <div role="tabpanel" id="p-register" aria-labelledby="t-register"><form id="f-register" novalidate>
      <fieldset class="role-pick"><legend>I want to…</legend>
        <label><input type="radio" name="role" value="guest" ${role === 'guest' ? 'checked' : ''}><strong>Book experiences</strong>Guest account</label>
        <label><input type="radio" name="role" value="host" ${role === 'host' ? 'checked' : ''}><strong>Host experiences</strong>Host account</label>
      </fieldset>
      <label class="field"><span>Full name</span><input name="name" autocomplete="name" required></label>
      <label class="field" id="biz" ${role === 'host' ? '' : 'hidden'}><span>Business or studio name <small>(optional)</small></span><input name="business" autocomplete="organization"></label>
      <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required value="${V.esc(V.param('email') || '')}"></label>
      <label class="field"><span>Password</span><input name="password" type="password" autocomplete="new-password" minlength="8" required aria-describedby="pw-hint"><small id="pw-hint">At least 8 characters.</small></label>
      <label class="check-line"><input type="checkbox" name="agree" required><span>I agree to the <a class="link-btn" href="legal.html#terms" target="_blank">terms</a> and <a class="link-btn" href="legal.html#privacy" target="_blank">privacy notice</a>.</span></label>
      <p class="form-error" id="reg-err" role="alert"></p>
      <button class="btn btn--primary btn--block" type="submit">Create account <svg class="ico"><use href="#i-arrow"/></svg></button>
    </form></div>

    <div class="divider">or try a demo account</div>
    <div class="demo-btns">${DEMO.map(([id, t, d]) => `<button type="button" data-demo="${id}"><span class="avatar avatar--sm" aria-hidden="true">${t[0]}</span>
      <span><strong>${t}</strong><small>${d}</small></span><svg class="ico"><use href="#i-arrow"/></svg></button>`).join('')}</div>
    <p class="muted" style="font-size:.82rem;margin-top:1.2rem">This is a prototype. Accounts and bookings are saved only in this browser.</p>`;

  const fL = document.getElementById('f-login'), fR = document.getElementById('f-register');
  function setMode(m, focus) {
    mode = m;
    document.getElementById('t-login').setAttribute('aria-selected', m === 'login');
    document.getElementById('t-register').setAttribute('aria-selected', m === 'register');
    fL.parentElement.hidden = m !== 'login'; fR.parentElement.hidden = m !== 'register';
    document.getElementById('t-login').tabIndex = m === 'login' ? 0 : -1;
    document.getElementById('t-register').tabIndex = m === 'register' ? 0 : -1;
    document.getElementById('auth-title').textContent = m === 'login' ? 'Welcome back' : 'Join VIVERE';
    document.getElementById('auth-sub').textContent = m === 'login' ? 'Log in to see your trips and saved experiences.' : 'Create an account to book, save and review, or to list your own experiences.';
    document.title = (m === 'login' ? 'Log in' : 'Create an account') + ' — VIVERE';
    if (focus) (m === 'login' ? fL.email : fR.name).focus();
  }
  document.getElementById('t-login').addEventListener('click', () => setMode('login', true));
  document.getElementById('t-register').addEventListener('click', () => setMode('register', true));
  document.querySelector('.seg').addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { const m = mode === 'login' ? 'register' : 'login'; setMode(m); document.getElementById('t-' + m).focus(); }
  });
  fR.querySelectorAll('[name=role]').forEach(r => r.addEventListener('change', () => { document.getElementById('biz').hidden = fR.role.value !== 'host'; }));
  setMode(mode);

  fL.addEventListener('submit', async ev => {
    ev.preventDefault();
    const err = document.getElementById('login-err');
    if (!fL.email.value.trim() || !fL.password.value) { err.textContent = 'Please enter your email and password.'; (fL.email.value ? fL.password : fL.email).focus(); return; }
    const r = await V.login(fL.email.value, fL.password.value);
    if (r.error) { err.textContent = r.error; fL.password.focus(); return; }
    go(r.user);
  });

  fR.addEventListener('submit', async ev => {
    ev.preventDefault();
    const err = document.getElementById('reg-err');
    const name = fR.name.value.trim(), email = fR.email.value.trim(), pw = fR.password.value;
    const problem = name.length < 2 ? [fR.name, 'Please tell us your name.']
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? [fR.email, 'Please enter a valid email address.']
      : pw.length < 8 ? [fR.password, 'Your password needs at least 8 characters.']
      : !fR.agree.checked ? [fR.agree, 'Please agree to the terms to continue.'] : null;
    if (problem) { err.textContent = problem[1]; problem[0].focus(); return; }
    const r = await V.register({ name, email, password: pw, role: fR.role.value, business: fR.business.value });
    if (r.error) { err.textContent = r.error; fR.email.focus(); return; }
    go(r.user);
  });

  box.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => {
    V.signInAs(b.dataset.demo); go(V.user());
  }));
})();
