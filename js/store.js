/* VIVERE — the prototype's "back end".
   Accounts, bookings, reviews and host listings are kept in this browser's
   localStorage so every page works without a server. Nothing is sent anywhere.
   Loads after data.js and before common.js. */
(function () {
  const V = window.VIVERE;
  const KEY = 'vivere-db-v2';
  const SKEY = 'vivere-session';
  V.BASE = V.EXPERIENCES.slice();          // the catalogue before host/admin changes

  const iso = d => d.toISOString().slice(0, 10);
  const dayOffset = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

  function seed() {
    return {
      users: [
        { id: 'u1', name: 'Maria Georgiou', email: 'guest@vivere.test', role: 'guest', joined: '2025-03-02', status: 'active' },
        { id: 'u2', name: 'Eleni Christodoulou', email: 'host@vivere.test', role: 'host', host: 'Eleni', business: 'Eleni’s Lace Room', joined: '2024-11-18', status: 'active' },
        { id: 'u3', name: 'VIVERE Team', email: 'admin@vivere.test', role: 'admin', joined: '2024-06-01', status: 'active' },
        { id: 'u4', name: 'Andreas Ioannou', email: 'andreas@vivere.test', role: 'host', host: 'Andreas', business: 'Paphos Sailing Co.', joined: '2024-09-10', status: 'active' },
        { id: 'u5', name: 'Sofia Constantinou', email: 'sofia@vivere.test', role: 'host', host: 'Sofia', business: 'Troodos Slow Walks', joined: '2025-01-22', status: 'active' },
        { id: 'u6', name: 'James Whitfield', email: 'james@vivere.test', role: 'guest', joined: '2025-07-14', status: 'active' },
        { id: 'u7', name: 'Lina Haddad', email: 'lina@vivere.test', role: 'guest', joined: '2025-10-03', status: 'active' },
        { id: 'u8', name: 'Petros Kyriakou', email: 'petros@vivere.test', role: 'host', host: 'Petros', business: 'Foini Clay Studio', joined: '2025-05-30', status: 'pending' },
      ],
      bookings: [
        { ref: 'VIV-4821', expId: 2, date: dayOffset(4), time: '10:00', guests: 2, name: 'Maria Georgiou', email: 'guest@vivere.test', total: 70, status: 'confirmed', created: dayOffset(-6), note: '' },
        { ref: 'VIV-4907', expId: 2, date: dayOffset(9), time: '10:00', guests: 3, name: 'Lina Haddad', email: 'lina@vivere.test', total: 105, status: 'requested', created: dayOffset(-1), note: 'Two of us are complete beginners!' },
        { ref: 'VIV-4913', expId: 2, date: dayOffset(12), time: '15:00', guests: 1, name: 'James Whitfield', email: 'james@vivere.test', total: 35, status: 'requested', created: dayOffset(0), note: '' },
        { ref: 'VIV-4710', expId: 2, date: dayOffset(-12), time: '10:00', guests: 2, name: 'James Whitfield', email: 'james@vivere.test', total: 70, status: 'completed', created: dayOffset(-30), note: '' },
        { ref: 'VIV-4655', expId: 5, date: dayOffset(-20), time: '08:30', guests: 2, name: 'Maria Georgiou', email: 'guest@vivere.test', total: 50, status: 'completed', created: dayOffset(-35), note: '' },
        { ref: 'VIV-4890', expId: 1, date: dayOffset(6), time: '17:30', guests: 4, name: 'Lina Haddad', email: 'lina@vivere.test', total: 260, status: 'confirmed', created: dayOffset(-3), note: '' },
      ],
      reviews: [],
      listings: [
        { id: 900, status: 'pending', title: 'Make a pithari-style pot in Foini', where: 'Troodos', town: 'Foini', cat: 'workshop', label: 'Workshop',
          price: 38, rating: 0, reviews: 0, hours: 2.5, days: [2, 4, 6], group: 6, host: 'Petros', ownerId: 'u8',
          blurb: 'Coil a small jar the way Foini potters shaped their giant storage pithoi.', keywords: 'pottery clay jar foini workshop',
          img: '', alt: 'Clay pots drying in a village workshop' },
      ],
      overrides: {},   // id -> { status: 'paused' | 'hidden', featured: bool }
      activity: [
        { t: dayOffset(0), text: 'New booking request VIV-4913 for “Lace-making with a village artisan”' },
        { t: dayOffset(-1), text: 'Petros Kyriakou submitted a new listing for review' },
        { t: dayOffset(-3), text: 'Booking VIV-4890 confirmed by Andreas' },
      ],
      messages: [],
    };
  }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  save();

  V.db = () => db;
  V.save = save;
  V.resetDemo = () => { localStorage.removeItem(KEY); localStorage.removeItem(SKEY); location.reload(); };
  V.log = text => { db.activity.unshift({ t: iso(new Date()), text }); db.activity = db.activity.slice(0, 60); save(); };

  /* ---------- Catalogue: base experiences + host listings, minus paused/hidden ---------- */
  V.applyCatalogue = () => {
    const ov = db.overrides;
    const fallbackImg = V.CAT_IMG || {};
    const extra = db.listings.filter(l => l.status === 'live')
      .map(l => ({ ...l, img: l.img || fallbackImg[l.cat] || V.BASE[0].img }));
    V.EXPERIENCES = [...V.BASE, ...extra]
      .map(e => ov[e.id] ? { ...e, ...ov[e.id] } : e)
      .filter(e => !e.status || e.status === 'live');
  };
  V.allListings = () => {
    const ov = db.overrides;
    return [...V.BASE.map(e => ({ ...e, status: 'live', ...(ov[e.id] || {}) })),
            ...db.listings.map(l => ({ ...l, ...(ov[l.id] || {}) }))];
  };
  V.findExp = id => V.allListings().find(e => e.id === +id);
  V.applyCatalogue();

  /* ---------- Accounts ---------- */
  async function hash(s) {
    if (!crypto.subtle) return 'plain:' + s.length;            // non-secure origins: prototype only
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vivere:' + s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  V.user = () => {
    const id = localStorage.getItem(SKEY);
    return id ? db.users.find(u => u.id === id) || null : null;
  };
  V.signInAs = id => { localStorage.setItem(SKEY, id); };
  V.logout = () => { localStorage.removeItem(SKEY); };
  V.login = async (email, password) => {
    const u = db.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || !u.pw || u.pw !== await hash(password)) return { error: 'That email and password don’t match an account on this device.' };
    if (u.status === 'suspended') return { error: 'This account has been paused. Please contact us.' };
    V.signInAs(u.id); return { user: u };
  };
  V.register = async ({ name, email, password, role, business }) => {
    if (db.users.some(x => x.email.toLowerCase() === email.trim().toLowerCase()))
      return { error: 'There’s already an account with that email. Try logging in instead.' };
    const u = { id: 'u' + Date.now().toString(36), name: name.trim(), email: email.trim(), role,
      joined: iso(new Date()), status: 'active', pw: await hash(password) };
    if (role === 'host') { u.host = name.trim().split(' ')[0]; u.business = (business || '').trim(); }
    db.users.push(u); save(); V.signInAs(u.id);
    V.log(`${u.name} joined as a ${role}`);
    return { user: u };
  };
  V.homeFor = u => !u ? 'login.html' : u.role === 'admin' ? 'admin.html' : u.role === 'host' ? 'provider.html' : 'account.html';

  /* ---------- Bookings & reviews ---------- */
  V.newRef = () => 'VIV-' + Math.floor(5000 + Math.random() * 4999);
  V.addBooking = b => { db.bookings.unshift(b); save(); };
  V.bookingsFor = email => db.bookings.filter(b => b.email.toLowerCase() === email.toLowerCase());
  V.setBooking = (ref, patch) => {
    const b = db.bookings.find(x => x.ref === ref); if (!b) return;
    Object.assign(b, patch); save();
  };
  // past confirmed bookings count as completed
  db.bookings.forEach(b => { if (b.status === 'confirmed' && b.date < iso(new Date())) b.status = 'completed'; });
  save();
  V.addReview = r => { db.reviews.unshift(r); save(); };
  V.today = () => iso(new Date());
  V.iso = iso;
})();
