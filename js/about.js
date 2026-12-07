/* VIVERE — About page: live numbers and the contact form */
(function () {
  const V = window.VIVERE;
  const counts = { experiences: V.EXPERIENCES.length, stories: V.STORIES.length };
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = counts[el.dataset.count];
    if (V.reduced) { el.textContent = target; return; }
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = now => { const p = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    io.observe(el);
  });

  const f = document.getElementById('contact-form');
  const me = V.user();
  if (me) { f.name.value = me.name; f.email.value = me.email; }
  f.addEventListener('submit', ev => {
    ev.preventDefault();
    const errs = {};
    if (f.name.value.trim().length < 2) errs.name = 'Please tell us your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) errs.email = 'Please enter a valid email so we can reply.';
    if (f.message.value.trim().length < 5) errs.message = 'Please write a short message.';
    const ids = { name: 'c-name', email: 'c-email', message: 'c-msg' };
    Object.keys(ids).forEach(k => { f[k].setAttribute('aria-invalid', !!errs[k]); document.getElementById(ids[k]).textContent = errs[k] || ''; });
    const first = Object.keys(errs)[0];
    if (first) { f[first].focus(); return; }
    V.db().messages.unshift({ id: Date.now(), name: f.name.value.trim(), email: f.email.value.trim(), topic: f.topic.value,
      message: f.message.value.trim(), date: V.today(), handled: false });
    V.save(); V.log(`New message from ${f.name.value.trim()}: ${f.topic.value}`);
    f.message.value = '';
    document.getElementById('contact-ok').hidden = false;
  });
})();
