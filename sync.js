'use strict';
/* Optional account: Google sign-in and the same entries on every device (Firebase Auth + Firestore).
   The planner always works from this browser first. This file sends changes up and brings others' changes down.

   Cloud: users/{uid}/kv/{key} = { k, v: JSON text (or z: gzip bytes), t: when written, s: server time, d: device, x: deleted }
          users/{uid}/photos/{id} = { b: jpeg bytes, s }
   Browser (store "kv"): sync|uid, sync|dev, sync|last, sync|before, sync|p|<key> = waiting to go up, sync|u|<photo> = already up */
window.plannerSync = core => {
  const { mem, meta, h, U, T, TF, toast, req, arr, blank } = core, config = window.PLANNER_FIREBASE, S = JSON.stringify;
  const LOCAL = /^set\|(backup|born|quiet)$/, MAX = 1e6;
  let F, auth, db, user = null, state = '', ready = false, timer, running = false, again = false, act = 0, touch = 0, asking = false;
  const store = (mode = 'readonly') => core.idb().transaction('kv', mode).objectStore('kv');
  const col = c => F.collection(db, 'users', user.uid, c), ref = k => F.doc(col('kv'), encodeURIComponent(k)), pic = id => F.doc(col('photos'), id);
  const later = (a, b) => !b || a.seconds > b.s || (a.seconds === b.s && a.nanoseconds > b.n);
  const say = s => { state = s; core.saved(); core.account(); };

  /* ---- merging two versions of one entry. "a" wins where only one can stay ---- */
  const words = new Set((window.PLANNER_TEXT || []).map(r => r[0]));
  const single = (k, v) => v.length < 3 || /^(ph_|#)|^\d{4}-\d\d(-\d\d)?$|^\d\d:\d\d|^-?[\d.,]+$/.test(v) || words.has(v) || /^day-[^|]+\|(mood|period)$/.test(k);
  function merge(k, a, b) {
    if (S(a) === S(b) || blank(b)) return a; if (blank(a)) return b; if (k.startsWith('set|')) return a;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.concat(b).every(x => x && x.id)) {
        const bare = x => S({ ...x, id: 0 }), had = new Set(a.map(bare)), ids = new Map(b.map(x => [x.id, x]));
        return [...a.map(x => ({ ...ids.get(x.id), ...x })), ...b.filter(x => !a.some(y => y.id === x.id) && !had.has(bare(x)))];
      }
      const had = new Set(a.map(S)); return [...a, ...b.filter(x => !had.has(S(x)))];
    }
    if (typeof a === 'object' && typeof b === 'object') return Array.isArray(a) !== Array.isArray(b) ? a : { ...b, ...a };
    if (typeof a !== 'string' || typeof b !== 'string' || single(k, a) || single(k, b)) return a;
    if (a.includes(b)) return a; if (b.includes(a)) return b;
    return a + (/\n/.test(a + b) || a.length + b.length > 90 ? '\n' : ' / ') + b;
  }

  /* ---- packing ---- */
  const pipe = async (data, s) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(s)).arrayBuffer());
  async function pack(k, v) {
    const o = { k, t: Date.now(), d: meta.get('sync|dev'), s: F.serverTimestamp() }; if (blank(v)) return { ...o, x: true };
    const j = S(v); if (j.length < 2e4) return { ...o, v: j };
    const z = await pipe(j, new CompressionStream('gzip')); return z.length > MAX ? null : { ...o, z: F.Bytes.fromUint8Array(z) };
  }
  const unpack = async o => o.x ? undefined : JSON.parse(o.z ? new TextDecoder().decode(await pipe(o.z.toUint8Array(), new DecompressionStream('gzip'))) : o.v);

  /* ---- waiting changes ---- */
  async function waiting() {
    core.flush(); const s = store(), r = IDBKeyRange.bound('sync|p|', 'sync|p|\uffff'), [ks, vs] = await Promise.all([req(s.getAllKeys(r)), req(s.getAll(r))]);
    return new Map(ks.map((k, i) => [k.slice(7), vs[i]]).filter(([k]) => !LOCAL.test(k)));
  }
  // someone is typing or drawing right now: do not swap the page under them
  const busy = () => { const e = document.activeElement; return Date.now() - touch < 1500 || (/INPUT|TEXTAREA/.test(e?.tagName) && !/checkbox|radio|color|file|button/.test(e.type) && Date.now() - act < 6e4) || (document.querySelector('dialog[open]') && !asking); };

  async function pull(first) {
    const last = first ? null : meta.get('sync|last'), found = [], from = last && new F.Timestamp(last.calm ? last.s : last.s - 10, last.n); let cur = null;
    for (;;) {
      const q = F.query(col('kv'), ...(from ? [F.where('s', '>', from)] : []), F.orderBy('s'), ...(cur ? [F.startAfter(cur)] : []), F.limit(300)), docs = (await F.getDocs(q)).docs;
      for (const d of docs) { const o = d.data(); if (typeof o.k !== 'string' || /^sync\|/.test(o.k) || LOCAL.test(o.k)) continue; if (first || (o.d !== meta.get('sync|dev') && later(o.s, last))) found.push([o, await unpack(o)]); }
      cur = docs[docs.length - 1] || cur; if (docs.length < 300) break;
    }
    if (busy()) { if (found.length || first) { plan(15e3); return false; } return true; }
    const wait = await waiting(), change = new Map(), put = {}, drop = [], top = cur && cur.data().s; if (busy() && (found.length || first)) { plan(15e3); return false; }
    // nothing below waits, so no keystroke can slip in between reading and writing
    const held = k => wait.has(k) || core.dirty.has(k);
    if (first) {
      const cloud = new Map(found.map(([o, v]) => [o.k, v])), mine = [...mem].filter(([k]) => !LOCAL.test(k));
      if (mine.some(([k]) => !k.startsWith('set|')) && [...cloud.values()].some(v => v !== undefined)) put['sync|before'] = { saved: new Date().toISOString(), entries: Object.fromEntries(mem) };
      for (const [k, v] of cloud) { const m = merge(k, v, mem.get(k)); if (blank(m)) continue; if (S(m) !== S(mem.get(k))) change.set(k, m); }
      for (const [k, v] of mine) if (S(change.has(k) ? change.get(k) : v) !== S(cloud.get(k))) put['sync|p|' + k] = Date.now();
      put['sync|uid'] = user.uid; put['sync|dev'] = core.uid();
    } else for (const [o, v] of found) {
      const k = o.k, l = mem.get(k);
      if (!held(k)) { if (S(v) !== S(l)) change.set(k, v); continue; }
      const newer = (wait.get(k) || Date.now()) >= o.t, m = blank(v) || blank(l) ? (newer ? l : v) : newer ? merge(k, l, v) : merge(k, v, l);
      if (S(m) !== S(l)) change.set(k, m); if (S(m) === S(v)) drop.push('sync|p|' + k);
    }
    const moved = top && later(top, last);
    if (moved || first) put['sync|last'] = { s: top?.seconds || 0, n: top?.nanoseconds || 0, at: Date.now() }; else if (last && !last.calm && Date.now() - last.at > 3e4) put['sync|last'] = { ...last, calm: 1 };
    await core.apply(change, put, drop); return true;
  }

  async function photosUp() {
    const s = store(), done = new Set((await req(s.getAllKeys(IDBKeyRange.bound('sync|u|', 'sync|u|\uffff')))).map(k => k.slice(7))), used = core.used(false);
    for (const id of used) {
      if (done.has(id)) continue; let b = await core.localPhoto(id); if (!b) continue;
      for (const [side, q] of [[1400, .7], [1100, .7], [800, .6]]) { if (b.size <= MAX) break; b = await core.shrink(b, side, q); }
      await F.setDoc(pic(id), { b: F.Bytes.fromUint8Array(new Uint8Array(await b.arrayBuffer())), s: F.serverTimestamp() }); await req(store('readwrite').put(1, 'sync|u|' + id));
    }
    const keep = core.used(true); // pictures nobody points to for a week leave the cloud too
    for (const id of done) if (!keep.has(id) && Date.now() - parseInt(id.slice(3, -4), 36) > 6048e5) { await F.deleteDoc(pic(id)); await req(store('readwrite').delete('sync|u|' + id)); }
  }

  async function push() {
    const wait = [...await waiting()]; let unseen = false, big = false; if (!wait.length) return { unseen, big };
    await photosUp();
    for (let i = 0; i < wait.length; i += 20) {
      const part = wait.slice(i, i + 20), last = meta.get('sync|last'), docs = await Promise.all(part.map(([k]) => pack(k, mem.get(k)))); let sent;
      // big drawings go one at a time, a single request has a size limit
      const heavy = docs.reduce((n, d) => n + (d?.z ? d.z.toUint8Array().length : d?.v?.length || 0), 0) > 4e6;
      for (const idx of heavy ? part.map((_, n) => [n]) : [part.map((_, n) => n)]) {
        await F.runTransaction(db, async tx => {
          sent = []; const now = await Promise.all(idx.map(n => tx.get(ref(part[n][0]))));
          idx.forEach((n, j) => { const [k, stamp] = part[n], o = now[j].exists() && now[j].data(); if (!docs[n]) { big = true; return; } if (o && o.d !== meta.get('sync|dev') && later(o.s, last)) { unseen = true; return; } tx.set(ref(k), docs[n]); sent.push([k, stamp]); });
        });
        const s = store('readwrite'); for (const [k, stamp] of sent) s.get('sync|p|' + k).onsuccess = e => { if (e.target.result === stamp) s.delete('sync|p|' + k); };
        await new Promise((ok, no) => { s.transaction.oncomplete = ok; s.transaction.onabort = no; });
      }
    }
    return { unseen, big };
  }

  /* ---- one round: down, then up ---- */
  const plan = ms => { clearTimeout(timer); timer = setTimeout(run, ms); };
  async function round() {
    if (!user || asking || !core.idb()) return; const id = meta.get('sync|uid'); if (id && id !== user.uid) return other();
    if (!state || state === 'off') say('busy');
    if (!await pull(!id)) { if (id) { const r = await push(); say(r.unseen ? 'busy' : r.big ? 'big' : 'ok'); } return; }
    for (let i = 0; i < 4; i++) { const r = await push(); if (!r.unseen) { say(r.big ? 'big' : 'ok'); return; } if (!await pull()) return; }
    plan(2e4);
  }
  async function run() {
    clearTimeout(timer); if (!user) return; if (running) { again = true; return; } running = true;
    try {
      if (navigator.locks) await navigator.locks.request(core.name + '-sync', { ifAvailable: true }, l => l ? round() : plan(5e3)); else await round();
    } catch (e) {
      const c = String(e?.code || ''); if (!/unavailable|network|deadline|failed-precondition|aborted/.test(c)) console.warn('sync', e);
      say(/resource-exhausted/.test(c) ? 'full' : /permission-denied|unauthenticated|not-found/.test(c) ? 'no' : 'off'); plan(6e4);
    }
    running = false; if (again) { again = false; plan(500); }
  }

  /* ---- questions ---- */
  function ask(title, text, buttons) {
    const d = document.querySelector('#search'); asking = true;
    return new Promise(done => {
      let pick = null; d.replaceChildren(h('p', { style: 'margin:0 0 6px;font-weight:600' }, title), h('p', { class: 'quiet', style: 'margin-bottom:16px' }, text),
        h('div', { class: 'askb' }, buttons.map(([v, t, main]) => h('button', { class: 'pill' + (main ? ' main' : ''), onclick() { pick = v; d.close(); } }, t))));
      d.addEventListener('close', () => { asking = false; done(pick); }, { once: true }); if (!d.open) d.showModal();
    });
  }
  async function other() {
    const v = await ask('This device has entries of another account', TF('You signed in as {x}. What should happen to the entries that are here now?', { x: user.email || '' }), [['swap', 'Show only the entries of this account', 1], ['join', 'Add them to this account'], ['no', 'Cancel']]);
    if (v !== 'swap' && v !== 'join') return leave();
    if (v === 'swap') await core.backup(); await core.forget(v === 'swap'); state = ''; run();
  }
  const leave = async () => { await F.signOut(auth); };
  async function out() {
    const n = (await waiting()).size, v = await ask('Sign out', n ? 'Some changes have not reached your account yet. If you remove the entries now, these changes are lost.' : 'Your entries stay in your account. Keep them on this device too?', [['keep', 'Keep on this device', 1], ['wipe', 'Remove from this device'], ['no', 'Cancel']]);
    if (v !== 'keep' && v !== 'wipe') return; await leave(); if (v === 'wipe') await core.forget(true); state = ''; core.account();
  }
  async function erase() {
    if (await ask('Delete entries from the cloud?', 'They stay on this device. Other devices stop getting them.', [['yes', 'Delete'], ['no', 'Cancel', 1]]) !== 'yes') return;
    try {
      for (const c of ['kv', 'photos']) for (;;) { const s = await F.getDocs(F.query(col(c), F.limit(c === 'kv' ? 200 : 10))); if (!s.docs.length) break; const b = F.writeBatch(db); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); }
      await leave(); await core.forget(false); toast('Deleted from the cloud');
    } catch (e) { toast('No connection. Try again later.'); }
  }
  async function enter() {
    if (!ready) { toast('No connection. Try again later.'); return load(); }
    try { await signIn(); } catch (e) {
      const c = String(e?.code || ''); if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return; console.warn('sign-in', e);
      toast(/popup-blocked/.test(c) ? 'The browser blocked the Google window. Allow pop-ups for this site and try again.' : /unauthorized-domain/.test(c) ? 'This address is not allowed yet. Add it in Firebase: Authentication, Settings, Authorized domains.' : /network/.test(c) ? 'No connection. Try again later.' : 'Google sign-in did not work. Try again.');
    }
  }
  const signIn = () => { const p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return F.signInWithPopup(auth, p); };

  /* ---- start ---- */
  function load() {
    if (window.FB || load.on) return; load.on = true; const s = document.createElement('script'); s.src = 'firebase.js'; s.onload = open; s.onerror = () => { s.remove(); load.on = false; if (meta.get('sync|uid')) say('off'); }; document.head.append(s);
  }
  function open() {
    F = window.FB; const app = F.initializeApp(config); auth = F.initializeAuth(app, { persistence: F.indexedDBLocalPersistence, popupRedirectResolver: F.browserPopupRedirectResolver }); db = F.getFirestore(app); ready = true;
    F.onAuthStateChanged(auth, u => { user = u; state = ''; core.saved(); core.account(); if (u) run(); });
  }
  // an earlier version could show Google Calendar events: clear what it kept
  if (meta.has('sync|cal')) core.note('sync|cal', undefined); try { sessionStorage.removeItem(core.name + '-cal'); } catch (e) {}
  addEventListener('online', () => { load(); plan(300); }); addEventListener('focus', () => plan(300));
  document.addEventListener('visibilitychange', () => { if (document.hidden) run(); else plan(300); });
  for (const n of ['keydown', 'input']) document.addEventListener(n, () => act = Date.now(), true);
  for (const n of ['pointerdown', 'pointermove']) document.addEventListener(n, e => { if (e.buttons && e.target.closest?.('.ink')) touch = Date.now(); }, { capture: true, passive: true });
  setInterval(() => { if (!document.hidden) { load(); run(); } }, 12e4); load();

  return {
    nudge: () => { if (user) { if (state === 'ok') { state = 'busy'; core.saved(); } plan(3e3); } }, enter, get user() { return user; }, get on() { return !!meta.get('sync|uid'); },
    // the line at the top of every page: [text, needs attention]
    line: () => !user ? (meta.get('sync|uid') ? ready ? ['Saved here. Sign in to sync'] : ['Saved on this device'] : ['Saved on this device']) : { ok: ['Saved in your account'], busy: ['Syncing…'], off: ['Saved here. Will sync when online'], full: ['Saved here. The daily free limit is used up, sync continues tomorrow', 1], no: ['Saved here. The account did not accept the changes', 1], big: ['Saved here. One drawing is too large to sync', 1] }[state] || ['Syncing…'],
    async photo(id) { if (!user) return null; try { const d = await F.getDoc(pic(id)); return d.exists() ? new Blob([d.data().b.toUint8Array()], { type: 'image/jpeg' }) : null; } catch (e) { return null; } },
    section: () => [h('h3', { id: 'account' }, 'Account'), user ? h('p', { class: 'quiet', style: 'margin-bottom:12px' }, U(user.email || user.displayName || ''), h('br'), 'Your entries are the same on every device where you sign in with this account.') : h('p', { class: 'quiet', style: 'margin-bottom:12px' }, 'Sign in to see the same entries on all your devices. You can also use the planner without an account.'),
      user ? h('div', { class: 'askb' }, h('button', { class: 'pill', onclick: () => run() }, 'Sync now'), h('button', { class: 'pill', onclick: out }, 'Sign out'), h('button', { class: 'pill', onclick: erase }, 'Delete entries from the cloud')) : h('button', { class: 'pill main', onclick: enter }, 'Continue with Google'),
      meta.get('sync|before') && h('button', { class: 'lnk', style: 'min-height:44px', onclick: () => core.backup(meta.get('sync|before')) }, 'Download the entries from before signing in')]
  };
};
