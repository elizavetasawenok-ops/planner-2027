'use strict';
{
/* Planner for one year. To make next year's edition, change YEAR and the database name. */
const YEAR = 2027, DB = 'planner-2027';
/* ---------- language: English text is the key, lang.js holds the rest. What people write is never translated ---------- */
const LANGS = { en: ['English', 'en-GB'], ru: ['Русский', 'ru'], uk: ['Українська', 'uk'], es: ['Español', 'es'], de: ['Deutsch', 'de'], fr: ['Français', 'fr'], pt: ['Português', 'pt-BR'] };
let lang = 'en', LOC = 'en-GB', dict = new Map(), MON, M3, DAYS, D3, D1;
const T = s => dict.get(s) ?? s;
const TF = (s, v) => T(s).replace(/\{(\w+)\}/g, (_, k) => v[k]);
const U = s => document.createTextNode(String(s ?? '')); // the person's own words
function setLang(l) {
  lang = LANGS[l] ? l : 'en'; LOC = LANGS[lang][1]; const i = Object.keys(LANGS).indexOf(lang), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  dict = new Map(i ? (window.PLANNER_TEXT || []).map(r => [r[0], r[i]]) : []);
  const f = (o, d) => cap(new Intl.DateTimeFormat(LOC, o).format(d).replace(/\.$/, '')), days = [...Array(7)].map((_, d) => new Date(2027, 7, d + 1, 12)), months = [...Array(12)].map((_, m) => new Date(2027, m, 5, 12));
  MON = months.map(d => f({ month: 'long' }, d)); M3 = lang === 'en' ? MON.map(m => m.slice(0, 3)) : months.map(d => f({ month: 'short' }, d)).map(m => lang === 'fr' ? m : m.slice(0, 3));
  DAYS = days.map(d => f({ weekday: 'long' }, d)); D3 = days.map(d => f({ weekday: 'short' }, d)); D1 = /ru|uk|de/.test(lang) ? D3 : days.map(d => f({ weekday: 'narrow' }, d));
  document.documentElement.lang = lang;
}
setLang('en');
const guess = () => (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS[l]) || 'en';
const $ = s => document.querySelector(s);
const arr = v => Array.isArray(v) ? v : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const phone = () => matchMedia('(max-width:640px)').matches;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- tiny DOM helper: text is always inserted as text ---------- */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') e[k] = v;
    else if (k === 'svg') e.insertAdjacentHTML('afterbegin', v); // only fixed strings from this file
    else e.setAttribute(k, v === true ? '' : /^(aria-label|title|placeholder|data-l|alt)$/.test(k) ? T(v) : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false).map(k => typeof k === 'string' ? T(k) : k));
  return e;
}
const P = {
  home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z', year:'M4 5h16v15H4zM4 9h16M9 9v11M15 9v11M4 14.5h16', month:'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', week:'M4 5h16v15H4zM9.3 5v15M14.6 5v15',
  day:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  life:'M12 20s-8-4.8-8-10.4A4.4 4.4 0 0112 7a4.4 4.4 0 018 2.6C20 15.2 12 20 12 20z', fit:'M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12', prod:'M4 20V13h4v7M10 20V9h4v11M16 20V4h4v16',
  notes:'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', star:'M6 3h12v18l-6-5-6 5z', tune:'M12 3a9 9 0 000 18c1.6 0 2-1 1.6-2-.6-1.4.2-2.6 1.8-2.6H18c2 0 3-1.6 3-4C21 7 17 3 12 3zM7.5 12h.01M9.5 8h.01M14.5 7.5h.01',
  globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z', user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-4 3.500-6 8-6s8 2 8 6', find:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.5 4.5', menu:'M4 7h16M4 12h16M4 17h16', x:'M6 6l12 12M18 6L6 18', l:'M15 5l-7 7 7 7', r:'M9 5l7 7-7 7', plus:'M12 5v14M5 12h14',
  cam:'M4 8h4l1.500-3h5L16 8h4v11H4zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7z',
  pen:'M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500', marker:'M9 14l8.500-10L21 7l-10 8.500zM9 14l2 1.500-2.500 3H5zM3 21h9', erase:'M9 19L3.500 13.500 13 4l7.500 7.500L13 19zM8 9l7.500 7.500M9 19h11', undo:'M9 5L4 10l5 5M4 10h10a5.500 5.500 0 010 11h-3', redo:'M15 5l5 5-5 5M20 10H10a5.500 5.500 0 000 11h3',
  pick:'M5 3l14 8-6 1.500L10 19z', hand:'M8 13V6a1.500 1.500 0 013 0v5V4.500a1.500 1.500 0 013 0V11 6a1.500 1.500 0 013 0v8c0 4-2 7-6 7-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 012.500-1.500z', bin:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- storage: IndexedDB in this browser ---------- */
const mem = new Map(), blobs = new Map(), urls = new Map(), dirty = new Set();
let idb = null, timer, bus, sync = null;
const meta = new Map(); // notes of sync.js, never part of the entries
const get = (k, d) => mem.has(k) ? mem.get(k) : d;
const blank = v => v == null || v === '' || v === 0 || v === false || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
function set(k, v) {
  blank(v) ? mem.delete(k) : mem.set(k, v);
  dirty.add(k); status('Saving…'); clearTimeout(timer); timer = setTimeout(flush, 200);
}
const status = (t, bad) => { const s = $('#save'); s.textContent = T(t); s.dataset.s = T(/…$/.test(t) ? t : 'Saved'); s.classList.toggle('full', !!bad || /[.:]/.test(t)); s.style.color = bad ? 'var(--accent)' : ''; };
const saved = () => idb ? status(...(sync ? sync.line() : ['Saved on this device'])) : status('Not saved: this browser blocks storage. Download a copy before you leave.', true);
function flush() {
  clearTimeout(timer);
  if (!dirty.size) return;
  if (!idb) { dirty.clear(); return saved(); }
  const keys = [...dirty]; dirty.clear();
  try {
    const t = idb.transaction('kv', 'readwrite'), s = t.objectStore('kv');
    for (const k of keys) mem.has(k) ? s.put(mem.get(k), k) : s.delete(k);
    if (meta.has('sync|uid')) for (const k of keys) s.put(Date.now() + Math.random(), 'sync|p|' + k); // waiting to go up
    t.oncomplete = () => { sync?.nudge(); if (!dirty.size) saved(); bus?.postMessage(keys.map(k => [k, mem.get(k)])); };
    t.onerror = t.onabort = () => { keys.forEach(k => dirty.add(k)); status('Could not save. Storage may be full: download a copy.', true); };
  } catch (e) { keys.forEach(k => dirty.add(k)); status('Could not save. Download a copy, then reload.', true); }
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else if (iso(new Date()) !== shownDay && !typing()) render(); });
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function openStore() {
  try {
    const o = indexedDB.open(DB, 1);
    o.onupgradeneeded = () => { o.result.createObjectStore('kv'); o.result.createObjectStore('photos'); };
    const d = await Promise.race([req(o), new Promise((_, no) => setTimeout(() => no(Error('slow')), 6000))]);
    const s = d.transaction('kv').objectStore('kv');
    const [ks, vs] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
    ks.forEach((k, i) => { if (!/^sync\|/.test(k)) mem.set(k, vs[i]); else if (!/^sync\|[pu]\|/.test(k)) meta.set(k, vs[i]); });
    d.onversionchange = () => d.close();
    idb = d;
  } catch (e) { idb = null; }
  try {
    bus = new BroadcastChannel(DB);
    bus.onmessage = e => { for (const [k, v] of arr(e.data)) { const m = /^sync\|/.test(k) ? meta : mem; blank(v) ? m.delete(k) : m.set(k, v); } theme(); if (!typing()) render(); };
  } catch (e) {}
}
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || !$('#panel').hidden;

/* photos are shrunk in the browser and kept as separate records */
async function addPhoto(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { toast('This picture format did not open. Try a JPG or PNG.'); return null; }
  const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .84)), id = 'ph_' + uid();
  if (!await putPhoto(id, b)) return null;
  return id;
}
async function putPhoto(id, b) {
  if (!idb) { blobs.set(id, b); return true; }
  try { await req(idb.transaction('photos', 'readwrite').objectStore('photos').put(b, id)); return true; }
  catch (e) { toast('The photo was not saved. Storage may be full.'); return false; }
}
const localPhoto = async id => blobs.get(id) || (idb && await req(idb.transaction('photos').objectStore('photos').get(id))) || null;
async function getPhoto(id) {
  let b = await localPhoto(id); if (b || !sync) return b;
  b = await sync.photo(id); if (b && await putPhoto(id, b) && idb) await req(idb.transaction('kv', 'readwrite').objectStore('kv').put(1, 'sync|u|' + id));
  return b;
}
const usedPhotos = all => new Set(JSON.stringify([...mem.values(), all && meta.get('sync|before')]).match(/ph_[a-z0-9]+/g) || []);
async function photoUrl(id) {
  if (urls.has(id)) return urls.get(id);
  const b = await getPhoto(id);
  if (!b) return null;
  const u = URL.createObjectURL(b); urls.set(id, u); return u;
}
async function tidyPhotos() { // remove pictures nothing points to any more, once they are a day old
  if (!idb) return;
  const used = usedPhotos(true);
  const s = idb.transaction('photos', 'readwrite').objectStore('photos');
  for (const k of await req(s.getAllKeys())) if (!used.has(k) && Date.now() - parseInt(String(k).slice(3, -4), 36) > 864e5) s.delete(k);
}

/* ---------- toast with undo ---------- */
let tt;
function toast(msg, undo) {
  const t = $('#toast'); clearTimeout(tt);
  t.replaceChildren(h('span', {}, msg), undo ? h('button', { onclick() { t.hidden = true; undo(); } }, 'Undo') : '');
  t.hidden = false; tt = setTimeout(() => t.hidden = true, undo ? 9000 : 5000);
}

/* ---------- dates ---------- */
const D = (y, m, d) => new Date(y, m, d, 12);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
const from = s => { const [y, m, d] = s.split('-').map(Number); return D(y, m - 1, d); };
const add = (d, n) => D(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sow = () => get('set|sow', 'mon') === 'sun' ? 0 : 1;
const startOf = d => add(d, -((d.getDay() - sow() + 7) % 7));
const wkStart = n => add(startOf(D(YEAR, 0, 1)), (n - 1) * 7);
const wkOf = d => Math.round((startOf(d) - wkStart(1)) / 6048e5) + 1;
const WEEKS = () => wkOf(D(YEAR, 11, 31));
const FIRST = D(YEAR - 1, 11, 26), LAST = D(YEAR + 1, 0, 3);
const clampDay = d => d < FIRST ? D(YEAR, 0, 1) : d > LAST ? D(YEAR, 11, 31) : d;
const today = () => clampDay(new Date());
const order = () => [...Array(7)].map((_, i) => (i + sow()) % 7);
const mdays = m => new Date(YEAR, m + 1, 0).getDate();
const short = d => lang === 'en' ? `${d.getDate()} ${M3[d.getMonth()]}` : new Intl.DateTimeFormat(LOC, { day: 'numeric', month: 'short' }).format(d);
const longDate = d => new Intl.DateTimeFormat(LOC, { day: 'numeric', month: 'long' }).format(d), fullDate = d => new Intl.DateTimeFormat(LOC, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
const WN = n => T('W') + n;
const dk = d => 'day-' + iso(d) + '|';
const isToday = d => iso(d) === iso(new Date());
const thisMonth = () => { const t = today(); return t.getFullYear() < YEAR ? 1 : t.getFullYear() > YEAR ? 12 : t.getMonth() + 1; };
const thisWeek = () => Math.min(WEEKS(), Math.max(1, wkOf(today())));
let shownDay = iso(new Date());

/* ---------- colours: three free choices, everything else is worked out ---------- */
const PRE = { Red:['#9c1e1e','#dc4241','#ffffff'], Purple:['#7a3cc4','#d75cf5','#ffffff'], Blue:['#afcfeb','#57a6c4','#ffffff'], Olive:['#5c4538','#90865e','#ffffff'], Yellow:['#fff0aa','#fdb744','#ffffff'], Blush:['#e9b3bd','#d98a9c','#fffafa'], Forest:['#1f4d3f','#6fa283','#fffefb'], Night:['#3a2b52','#b58ae0','#1c1823'] };
const isHex = c => /^#[0-9a-f]{6}$/i.test(c);
const rgb = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, 0)).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = c => { const [r, g, b] = rgb(c).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const on = c => con(c, '#1d1214') >= 5 ? (con(c, '#ffffff') > con(c, '#1d1214') ? '#ffffff' : '#1d1214') : con(c, '#ffffff') >= con(c, '#000000') ? '#ffffff' : '#000000';
function readable(c, bg, min = 4.6) { const to = on(bg); let r = c; for (let i = 0; con(r, bg) < min && i <= 20; i++) r = mix(c, to, i / 20); return r; }
function hsl(c) { let [r, g, b] = rgb(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2, H = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [H * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
function unhsl(H, s, l) { const f = n => { const k = (n + H / 30 + 12) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return hex([f(0), f(8), f(4)]); }
const colours = () => { const t = arr(get('set|theme')); return t.length === 3 && t.every(isHex) ? t : PRE.Red; };
function tabCols() {
  const [H, s, l] = hsl(colours()[1]);
  return [...Array(13)].map((_, i) => unhsl(H + Math.max(0, i - 6) * 3, s, i < 6 ? l + (Math.min(.88, l + .24) - l) * (1 - i / 6) : l));
}
function theme() {
  const [cover, tab, paper] = colours(), dark = on(paper), soft8 = mix(dark, paper, .08), ink = con(soft8, paper) > 7 ? soft8 : dark, S = document.documentElement.style;
  // tints keep their distance from the text colour, whatever was picked
  const tint = n => { let c = mix(paper, tab, n); for (let i = 0; con(ink, c) < Math.min(6, con(ink, paper)) && i < 10; i++) c = mix(c, on(ink), .12); return c; };
  const wash2 = tint(.2), v = {
    cover, oncover: on(cover), cover2: mix(cover, on(cover) === '#ffffff' ? '#000000' : '#ffffff', .2), paper, ink, accent: readable(tab, paper),
    soft: readable(mix(ink, paper, .4), paper), line: mix(paper, ink, .3), hair: mix(paper, ink, .15),
    wash: tint(.08), wash2, fill: mix(paper, tab, .6), desk: mix(mix(paper, cover, .22), '#000000', .04), sheet: mix(paper, on(paper), .06), scheme: lum(paper) < .2 ? 'dark' : 'light'
  };
  v.onaccent = on(v.accent);
  for (const k in v) S.setProperty('--' + k, v[k]);
  type();
  tabCols().forEach((c, i) => { for (const n of ['#tabs', '#mark']) { const a = $(n).children[i]; if (a) { a.style.setProperty('--b', c); a.style.setProperty('--c', on(c)); a.style.zIndex = 13 - i; } } });
}

/* ---------- fonts and text size ---------- */
// all are free for commercial use (SIL Open Font License) and have Cyrillic with the Ukrainian letters. [family, request, fallback, size next to Inter for writing, size next to Great Vibes for titles]
const FONT = Object.fromEntries([['Inter', ':wght@400;500;600', 'sans-serif', 1, .64], ['Nunito', ':wght@400;500;600', 'sans-serif', 1.03, .68], ['Montserrat', ':wght@400;500;600', 'sans-serif', .95, .6], ['Rubik', ':wght@400;500;600', 'sans-serif', 1, .64], ['Comfortaa', ':wght@400;500;600', 'sans-serif', .96, .62], ['Lora', ':wght@400;500;600', 'serif', 1.02, .68],
  ['Great Vibes', '', 'cursive', 1.2, 1], ['Caveat', ':wght@400;500;600', 'cursive', 1.28, 1], ['Bad Script', '', 'cursive', 1, .74], ['Marck Script', '', 'cursive', 1.18, .92], ['Shantell Sans', ':wght@400;500;600', 'cursive', .98, .64], ['Pangolin', '', 'cursive', 1.04, .7], ['Pacifico', '', 'cursive', 1, .66], ['Lobster', '', 'cursive', 1, .76], ['Playfair Display', ':wght@400;500;600', 'serif', 1, .7], ['Cormorant Garamond', ':wght@400;500;600', 'serif', 1.15, .84]].map(f => [f[0], f]));
// [setting, title, fonts to choose from]; the first one is the usual look, '' means the same font as the app
const FSET = [['set|fw', 'What I write', ['', 'Caveat', 'Bad Script', 'Marck Script', 'Shantell Sans', 'Pangolin', 'Inter', 'Nunito', 'Lora', 'Comfortaa']], ['set|fa', 'Blocks, menu and buttons', ['Inter', 'Nunito', 'Montserrat', 'Rubik', 'Comfortaa', 'Lora', 'Pangolin']], ['set|fh', 'Page titles', ['Great Vibes', 'Marck Script', 'Caveat', 'Bad Script', 'Pacifico', 'Lobster', 'Playfair Display', 'Cormorant Garamond', 'Comfortaa', '']]];
const fontOf = i => { const [k, , l] = FSET[i], v = get(k, l[0]) || l[0]; return v === 'app' ? '' : l.includes(v) ? v : l[0]; }, fam = f => `"${f}",${FONT[f][2]}`;
const asked = new Set(['Inter', 'Great Vibes']); // these two come with the page
function loadFont(f) { if (!f || asked.has(f)) return; asked.add(f); document.head.append(h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + FONT[f][1] + '&display=swap' })); }
// the text size belongs to the device: a phone and a tablet need different ones
const SIZE = 'planner-2027-size', okSize = v => v >= 80 && v <= 150 ? +v : 100; let size = 100; try { size = okSize(localStorage.getItem(SIZE)); } catch { }
function type() {
  const S = document.documentElement.style, a = fontOf(1), w = fontOf(0) || a, t = fontOf(2) || a, z = size / 100; [a, w, t].forEach(loadFont);
  const v = { uf: fam(a), wf: fam(w), wk: w === a ? 1 : FONT[w][3], hf: fam(t), hk: FONT[t][4], tz: z, lh: Math.round(28 * z) + 'px', lw: Math.round(36 * z) + 'px' };
  for (const k in v) S.setProperty('--' + k, v[k]);
  refit();
}
// an iPhone or iPad zooms into any field with small text; this stops it there and leaves pinching alone
if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) document.querySelector('meta[name=viewport]').content += ',maximum-scale=1';
function setSize(v) { size = okSize(v); try { localStorage.setItem(SIZE, size); } catch { } type(); }

/* ---------- small controls ---------- */
const A = (route, props, ...kids) => h('a', { href: '#' + route, ...props }, ...kids);
const pill = (route, t, isOn) => A(route, { class: 'pill' + (isOn ? ' on' : ''), 'aria-current': isOn ? 'page' : null }, t);
const box = (w, title, ...kids) => h('section', { class: 'b ' + w }, title && h('h2', {}, title), ...kids);
const xbtn = (label, fn) => h('button', { class: 'x', 'aria-label': label, title: label, svg: ico('x'), onclick: fn });
const area = (k, label, cls = '', rows = 5) => h('textarea', { class: 'lined ' + cls, style: '--r:' + rows, 'aria-label': label, value: String(get(k, '')), oninput() { set(k, this.value); } });
const text = (w, title, k, rows, cls) => box(w, title, area(k, title, cls, rows));
const line = (k, label, ph) => h('textarea', { rows: 1, 'aria-label': label, placeholder: ph, value: String(get(k, '')), oninput() { set(k, this.value); } });
const input = (k, label, type = 'text', more = {}) => h('input', { type, 'aria-label': label, value: String(get(k, '')), oninput() { set(k, this.value); }, ...more });

/* checklist: always ends with an empty line; Enter goes to the next one */
function list(k, o = {}) {
  const el = h('div', { class: 'rows' }); let rows = [];
  const live = r => r.t || r.n, save = () => { set(k, rows.filter(live).map(r => ({ ...r }))); o.change?.(); };
  const top = () => { while (rows.length < (o.min || 4) || live(rows[rows.length - 1])) mk({ id: uid(), t: '' }); };
  function mk(r, at) {
    const t = h('textarea', { rows: 1, 'aria-label': o.label || 'To do', placeholder: !rows.length && o.ph || null, value: r.t || '',
      oninput() { r.t = this.value.replace(/\n/g, ' '); if (this.value !== r.t) this.value = r.t; save(); top(); },
      onkeydown(e) {
        const li = this.parentElement;
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (r.t && li.nextSibling && rows[rows.indexOf(r) + 1]?.t) mk({ id: uid(), t: '' }, rows.indexOf(r) + 1); li.nextSibling?.querySelector('textarea').focus(); }
        if (e.key === 'Backspace' && !this.value && li.previousSibling) { e.preventDefault(); const p = li.previousSibling.querySelector('textarea'); drop(r, li); p.focus(); }
      } });
    const li = h('div', { class: 'li' + (r.d ? ' done' : '') },
      o.num && h('input', { class: 'n', type: 'number', min: 1, max: o.num, 'aria-label': 'Day', placeholder: 'Day', value: r.n || '', oninput() { r.n = Math.min(o.num, +this.value || 0) || ''; save(); top(); } }),
      !o.plain && h('input', { type: 'checkbox', class: 'ck', 'aria-label': 'Done', checked: !!r.d, onchange() { r.d = this.checked ? 1 : 0; li.classList.toggle('done', this.checked); save(); } }),
      t, xbtn('Delete line', () => { if (!live(r)) return; const was = rows.filter(live).map(q => ({ ...q })); drop(r, li); toast('Line deleted', () => { set(k, was); fill(); o.change?.(); }); }));
    if (at == null) { rows.push(r); el.append(li); } else { rows.splice(at, 0, r); el.insertBefore(li, el.children[at]); }
  }
  function drop(r, li) { rows.splice(rows.indexOf(r), 1); li.remove(); save(); top(); }
  function fill() { rows = []; el.replaceChildren(); arr(get(k)).forEach(r => mk({ ...obj(r) })); top(); }
  fill(); el.refill = fill; return el;
}
const todo = (w, title, k, o) => box(w, title, list(k, { label: title, ...o }));

/* table with typed columns; col: [key, label, type, class] */
function table(k, cols, o = {}) {
  const body = h('tbody'); let rows = [];
  const live = r => cols.some(c => r[c[0]]) || r.d, save = () => { set(k, rows.filter(live).map(r => ({ ...r }))); o.change?.(); };
  const top = () => { while (rows.length < (phone() ? 2 : o.min || 5) || live(rows[rows.length - 1])) mk({ id: uid() }); };
  function mk(r) {
    const tr = h('tr', {},
      o.check && h('td', { 'data-l': 'Done' }, h('input', { type: 'checkbox', class: 'ck', 'aria-label': 'Done', checked: !!r.d, onchange() { r.d = this.checked ? 1 : 0; save(); } })),
      cols.map(([c, l, type = 'text', cls]) => h('td', { 'data-l': l, class: cls }, h(type === 'text' ? 'textarea' : 'input', { rows: type === 'text' ? 1 : null, type: type === 'text' ? null : type, inputmode: type === 'number' ? 'decimal' : null, step: type === 'number' ? 'any' : null, 'aria-label': l, value: r[c] ?? '', oninput() { r[c] = this.value; save(); top(); } }))),
      h('td', { class: 't' }, xbtn('Delete row', () => { if (!live(r)) return; const was = rows.filter(live).map(q => ({ ...q })); rows.splice(rows.indexOf(r), 1); tr.remove(); save(); top(); toast('Row deleted', () => { set(k, was); fill(); }); })));
    rows.push(r); body.append(tr); tr.querySelectorAll('input').forEach(faint);
  }
  function fill() { rows = []; body.replaceChildren(); arr(get(k)).forEach(r => mk({ ...obj(r) })); top(); }
  fill();
  const heads = o.names ? cols.map((c, i) => h('th', {}, input(k + 'h' + i, 'Column heading', 'text', { placeholder: T('Heading') + ' ' + (i + 1) }))) : cols.map(c => h('th', { style: c[2] && c[2] !== 'text' ? `width:calc(${o.tight || 132}px*var(--z))` : null }, c[1]));
  return h('div', { class: 'scroll' }, h('table', { class: o.names ? '' : 'stack' }, h('thead', {}, h('tr', {}, o.check && h('th', { style: 'width:44px' }), heads, h('th', { style: 'width:34px' }))), body));
}

/* rows with seven circles: habits, routines, vitamins. Names stay, ticks belong to real dates */
function weekGrid(k, wk, name, extra = [], o = {}) {
  const s = wkStart(wk), ds = [...Array(7)].map((_, i) => add(s, i)), body = h('tbody'); let rows = [];
  const live = r => r.name, save = () => { set(k, rows.filter(live).map(r => ({ ...r }))); };
  const top = () => { while (rows.length < (phone() ? 3 : o.min || 4) || live(rows[rows.length - 1])) mk({ id: uid() }); };
  function mk(r) {
    const f = (c, l) => h('textarea', { rows: 1, 'aria-label': l, value: r[c] || '', placeholder: phone() ? (c === 'name' && !rows.length && o.ph || l) : c === 'name' && !rows.length ? o.ph : null, oninput() { r[c] = this.value; save(); top(); } });
    const tr = h('tr', {}, h('td', {}, f('name', name)), extra.map(([c, l]) => h('td', { class: 'opt' }, f(c, l))),
      ds.map(d => h('td', { class: 'c' }, tick(r.id, d, `${T(name)}, ${DAYS[d.getDay()]}`))),
      h('td', { class: 't' }, xbtn('Delete row', () => { if (!live(r)) return; const was = rows.filter(live).map(q => ({ ...q })); rows.splice(rows.indexOf(r), 1); tr.remove(); save(); top(); toast('Row deleted', () => { set(k, was); fill(); }); })));
    rows.push(r); body.append(tr);
  }
  function fill() { rows = []; body.replaceChildren(); arr(get(k)).forEach(r => mk({ ...obj(r) })); top(); }
  fill();
  return h('div', {}, h('table', { class: 'wk' }, h('thead', {}, h('tr', {}, h('th', {}, name), extra.map(e => h('th', { class: 'opt', style: 'width:20%' }, e[1])), ds.map(d => h('th', { class: 'c' + (isToday(d) ? ' now' : ''), style: 'width:var(--cc,40px)', title: short(d) }, D1[d.getDay()])), h('th', { style: 'width:34px' }))), body));
}
function tick(id, d, label) {
  const k = dk(d) + 'ck';
  return h('input', { type: 'checkbox', class: 'ck', 'aria-label': label, checked: !!obj(get(k))[id], onchange() { const v = { ...obj(get(k)) }; this.checked ? v[id] = 1 : delete v[id]; set(k, v); } });
}

/* ratings */
const face = i => { const c = 15.5 - (i - 1) * .1, q = 19.5 - (i - 1) * .95; return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M8.8 9.2v.9M15.2 9.2v.9M8 ${c}Q12 ${q} 16 ${c}"/></svg>`; };
const G = { star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z"/></svg>', drop:'<svg viewBox="0 0 24 24"><path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 01-13 0C5.500 10 12 3 12 3z"/></svg>', fire:'<svg viewBox="0 0 24 24"><path d="M13 3c.5 3.500 5.800 5.500 5.800 11A6.800 6.800 0 0112 21a6.800 6.800 0 01-6.800-7c0-2.500 1.500-4 2.300-5.500.8 1 1.200 1.700 1.500 2.700C11 9.500 13.200 7 13 3z"/><path class="in1" d="M12 14.500c1.500 1.200 2 2.200 2 3.200a2 2 0 01-4 0c0-1 .8-2 2-3.200z"/></svg>', dot:'<svg viewBox="0 0 24 24"><path d="M0 12h7M17 12h7"/><circle class="dot" cx="12" cy="12" r="5"/></svg>' };
function rate(k, label, icon = 'star', n = 5, o = {}) {
  const bs = [...Array(n)].map((_, i) => h('button', { 'aria-label': TF('{x}: {i} of {n}', { x: T(o.hide || label), i: i + 1, n }), svg: icon === 'face' ? face(i + 1) : G[icon], onclick() { set(k, +get(k, 0) === i + 1 ? 0 : i + 1); paint(); } }));
  const paint = () => bs.forEach((b, i) => { const v = +get(k, 0), y = icon === 'star' || icon === 'drop' || icon === 'fire' ? i < v : i + 1 === v; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
  paint(); return h('div', { class: 'rate' }, label && h('span', {}, label), h('div', {}, bs));
}
const GL = '<svg viewBox="0 0 24 30"><path class="wtr" stroke="none" d="M5 10h14l-1.500 16h-11z"/><path d="M3 3h18l-2.500 24h-13zM4 10c3-2 5 2 8 0s5-1 8 0"/></svg>';
function glasses(d, n = 10) {
  const k = dk(d) + 'water', cap = h('span', { class: 'quiet' }), bs = [...Array(n)].map((_, i) => h('button', { 'aria-label': TF('Glasses of water: {n}', { n: i + 1 }), svg: GL, onclick() { set(k, +get(k, 0) === i + 1 ? i : i + 1); paint(); } }));
  const paint = () => { const v = +get(k, 0); bs.forEach((b, i) => { b.classList.toggle('on', i < v); b.setAttribute('aria-pressed', i < v); }); cap.textContent = v ? TF('{v} of {n} glasses', { v, n }) : T('Tap a glass when you drink one'); };
  paint(); return h('div', {}, h('div', { class: 'glass' }, bs), cap);
}
function chips(k, label, opts) {
  const el = h('div', { class: 'chips', role: 'group', 'aria-label': label }), paint = () => el.replaceChildren(...opts.map(t => h('button', { class: 'pill' + (get(k) === t ? ' on' : ''), 'aria-pressed': get(k) === t, onclick() { set(k, get(k) === t ? '' : t); paint(); } }, t)));
  paint(); return el;
}
const field = (b, [k, label, type = 'text', opt]) => type === 'choice' ? h('div', { class: 'f', style: 'padding-block:8px' }, chips(b + k, label, opt)) : type === 'star' ? h('div', { class: 'f' }, rate(b + k, label)) :
  h('label', { class: 'f' }, h('span', {}, label), type === 'text' ? line(b + k, label) : input(b + k, label, type, type === 'number' ? { step: 'any', inputmode: 'decimal' } : {}));
const fields = (w, b, fs, title) => box(w, title, h('div', { class: 'fs' }, fs.map(f => field(b, f))));

/* photos */
function photo(k, label, ratio = '3/4') {
  const el = h('div', { class: 'ph', style: 'aspect-ratio:' + ratio });
  async function paint() {
    const id = get(k), u = id && await photoUrl(id);
    el.replaceChildren(u ? h('img', { src: u, alt: label }) : h('span', {}, '+ ' + T(label)), h('input', { type: 'file', accept: 'image/*', 'aria-label': T(u ? 'Replace' : 'Add') + ': ' + T(label), async onchange() { const p = this.files[0] && await addPhoto(this.files[0]); if (p) { set(k, p); paint(); } } }),
      u ? xbtn('Remove photo', () => { set(k, ''); paint(); toast('Photo removed', () => { set(k, id); paint(); }); }) : '');
  }
  paint(); return el;
}
/* a set of photo cards with a few fields each */
function gallery(k, fs, o = {}) {
  const el = h('div', { class: o.board ? 'board' : 'cards', style: '--cw:' + (o.cw || 200) + 'px' });
  const items = () => arr(get(k)).map(obj), save = v => set(k, v), up = (id, c, v) => save(items().map(i => i.id === id ? { ...i, [c]: v } : i));
  async function pics(files) { for (const f of files) { const p = await addPhoto(f); if (p) save([...items(), { id: uid(), ph: p }]); } paint(); }
  function paint() {
    el.replaceChildren(...items().map(it => {
      const pic = h('div', { class: 'ph', style: o.board ? null : 'aspect-ratio:' + (o.ratio || '3/4') });
      const put = async () => { const u = it.ph && await photoUrl(it.ph); pic.replaceChildren(u ? h('img', { src: u, alt: it.t || o.label || 'Photo' }) : h('span', { style: 'padding:20px' }, '+ ' + T('Photo')), h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose a photo', async onchange() { const p = this.files[0] && await addPhoto(this.files[0]); if (p) { it.ph = p; up(it.id, 'ph', p); put(); } } }), xbtn('Delete card', () => { const was = items(); save(was.filter(i => i.id !== it.id)); paint(); toast('Card deleted', () => { save(was); paint(); }); })); };
      if (it.ph || !o.board) put(); else pic.style.display = 'none';
      return h('div', { class: 'card' }, pic, fs.map(([c, l, type = 'text']) => type === 'star' ? h('div', { class: 'f' }, stars(it.r || 0, v => up(it.id, 'r', v))) : h('label', { class: 'f' }, !o.board && h('span', {}, l), h(type === 'text' ? 'textarea' : 'input', { type: type === 'text' ? null : type, rows: type === 'text' ? 1 : null, step: 'any', 'aria-label': l, placeholder: o.board ? l : null, value: it[c] || '', oninput() { up(it.id, c, this.value); } }))),
        o.board && !it.ph && xbtn('Delete card', () => { const was = items(); save(was.filter(i => i.id !== it.id)); paint(); toast('Card deleted', () => { save(was); paint(); }); }));
    }), o.board || o.many ? h('label', { class: 'card new ph', style: 'cursor:pointer' }, '+ ' + T('Add photos'), h('input', { type: 'file', accept: 'image/*', multiple: true, 'aria-label': 'Add photos', onchange() { pics([...this.files]); } })) : '',
      !o.many || o.board ? h('button', { class: 'card new', onclick() { save([...items(), { id: uid() }]); paint(); } }, o.board ? '+ ' + T('Add words') : '+ ' + T(o.add || 'Add')) : '');
  }
  paint(); return el;
}
function stars(v, fn) { const bs = [1, 2, 3, 4, 5].map(i => h('button', { 'aria-label': TF('{x}: {i} of {n}', { x: T('Rating'), i, n: 5 }), svg: G.star, onclick() { v = v === i ? 0 : i; fn(v); p(); } })), p = () => bs.forEach((b, i) => b.classList.toggle('on', i < v)); p(); return h('div', { class: 'rate' }, h('div', {}, bs)); }

/* drawing for finger, pencil or mouse. A stroke is {c: colour, w: width, p: [x, y, ...], a: 1 for marker} */
let pen = { tool: 'pen', c: 'ink', w: 3 };
function ink(k, cls = '') {
  const cv = h('canvas', { 'aria-label': 'Drawing area' }), hold = h('div', { class: 'ink ' + cls }, cv), x = cv.getContext('2d');
  let S = arr(get(k)), cur = null, sel = -1, from0 = null, before = null; const past = [], next = [];
  const css = c => c === 'ink' ? 'var(--ink)' : c === 'accent' ? 'var(--accent)' : c, real = c => isHex(c) ? c : getComputedStyle(document.documentElement).getPropertyValue('--' + c).trim();
  const path = s => { const z = cv.width / 1000, p = s.p; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(p[0] * z, p[1] * z); if (p.length < 4) x.lineTo(p[0] * z + .1, p[1] * z); for (let i = 2; i < p.length - 2; i += 2) x.quadraticCurveTo(p[i] * z, p[i + 1] * z, (p[i] + p[i + 2]) / 2 * z, (p[i + 1] + p[i + 3]) / 2 * z); if (p.length > 3) x.lineTo(p[p.length - 2] * z, p[p.length - 1] * z); };
  const stroke = (s, halo) => { const z = cv.width / 1000; path(s); if (halo) { x.globalAlpha = .3; x.strokeStyle = real('accent'); x.lineWidth = (s.w + 14) * z; x.stroke(); } x.globalAlpha = s.a ? .38 : 1; x.strokeStyle = real(s.c); x.lineWidth = s.w * z; x.stroke(); x.globalAlpha = 1; };
  const draw = () => { const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = Math.round(r.width * q); cv.height = Math.round(r.height * q); S.forEach((s, i) => stroke(s, i === sel)); if (cur?.p) stroke(cur); };
  const commit = (v, old = S) => { past.push(old); if (past.length > 100) past.shift(); next.length = 0; S = v; set(k, S); draw(); paint(); };
  const hop = (a, b) => { if (!a.length) return; b.push(S); S = a.pop(); sel = -1; set(k, S); draw(); paint(); };
  const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.width * 1000)]; };
  const near = (s, [a, b], d) => { const p = s.p, m = d + s.w / 2; for (let i = 0; i < p.length; i += 2) { const X = p[i], Y = p[i + 1], dx = (p[i + 2] ?? X) - X, dy = (p[i + 3] ?? Y) - Y, t = Math.max(0, Math.min(1, ((a - X) * dx + (b - Y) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(X + t * dx - a, Y + t * dy - b) < m) return true; } return false; };
  const wipe = pt => { const v = S.filter(s => !near(s, pt, 10)); if (v.length < S.length) { S = v; draw(); } };
  hold.onpointerdown = e => {
    if (pen.tool === 'hand' || e.button || cur) return; e.preventDefault(); document.activeElement?.blur?.(); hold.setPointerCapture(e.pointerId); const p = at(e); before = S;
    if (pen.tool === 'erase') { cur = { rub: 1 }; sel = -1; wipe(p); }
    else if (pen.tool === 'pick') { sel = S.findLastIndex(s => near(s, p, 16)); from0 = p; cur = sel < 0 ? null : { move: S[sel] }; draw(); paint(); }
    else { sel = -1; cur = { c: pen.c, w: pen.tool === 'marker' ? pen.w * 5 : pen.w, p }; if (pen.tool === 'marker') cur.a = 1; draw(); }
  };
  hold.onpointermove = e => {
    if (!cur) return;
    if (cur.move) { const [a, b] = at(e), dx = a - from0[0], dy = b - from0[1]; S = S.map((s, i) => i === sel ? { ...cur.move, p: cur.move.p.map((v, j) => v + (j % 2 ? dy : dx)) } : s); return draw(); }
    for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(v); if (cur.rub) wipe(p); else if (Math.hypot(p[0] - cur.p.at(-2), p[1] - cur.p.at(-1)) > 2) cur.p.push(...p); }
    if (!cur.rub) draw();
  };
  hold.onpointerup = hold.onpointercancel = () => { const c = cur; cur = null; if (!c) return; if (c.p) commit([...S, c]); else if (S !== before && (c.move ? JSON.stringify(S[sel]) !== JSON.stringify(c.move) : true)) commit(S, before); };
  const tools = h('div', { class: 'tools', role: 'toolbar', 'aria-label': 'Drawing tools' });
  const btn = (i, label, fn, o = {}) => h('button', { class: 'tb' + (o.on ? ' on' : ''), title: label, 'aria-label': label, 'aria-pressed': o.on == null ? null : String(!!o.on), disabled: o.off, svg: ico(i), onclick: fn });
  const tool = (t, label) => btn(t, label, () => { pen.tool = t; if (t !== 'pick') sel = -1; draw(); paint(); }, { on: pen.tool === t });
  const style = v => { Object.assign(pen, v); if (sel >= 0) commit(S.map((s, i) => i === sel ? { ...s, ...(v.c ? { c: v.c } : { w: s.a ? v.w * 5 : v.w }) } : s)); else { if (!/pen|marker/.test(pen.tool)) pen.tool = 'pen'; paint(); } };
  function paint() {
    hold.classList.toggle('hand', pen.tool === 'hand'); hold.classList.toggle('pick', pen.tool === 'pick');
    const free = isHex(pen.c) && !['#3f7fbf', '#4f9a63', '#e0a02e'].includes(pen.c);
    tools.replaceChildren(btn('undo', 'Undo', () => hop(past, next), { off: !past.length }), btn('redo', 'Redo', () => hop(next, past), { off: !next.length }), h('i', { class: 'sep' }),
      tool('pen', 'Pen'), tool('marker', 'Marker'), tool('erase', 'Eraser'), tool('pick', 'Select, move or restyle a line'), tool('hand', 'Scroll without drawing'), h('i', { class: 'sep' }),
      ...[[2, 5], [3, 8], [6, 13], [10, 19]].map(([w, d]) => h('button', { class: 'tb sz' + (pen.w === w ? ' on' : ''), title: 'Line width', 'aria-label': T('Line width') + ' ' + w, 'aria-pressed': String(pen.w === w), onclick: () => style({ w }) }, h('i', { style: `width:${d}px;height:${d}px` }))), h('i', { class: 'sep' }),
      ...['ink', 'accent', '#3f7fbf', '#4f9a63', '#e0a02e'].map(c => h('button', { class: 'pc' + (pen.c === c ? ' on' : ''), style: '--k:' + css(c), 'aria-label': 'Pen colour', onclick: () => style({ c }) })),
      h('input', { type: 'color', class: 'sw', title: 'Any colour', 'aria-label': 'Any pen colour', style: free ? 'box-shadow:0 0 0 2px var(--accent)' : null, value: free ? pen.c : '#c2408a', onchange() { style({ c: this.value }); } }), h('i', { class: 'sep' }),
      btn('bin', sel >= 0 ? 'Delete the selected line' : 'Clear the page', () => { if (sel >= 0) { const i = sel; sel = -1; return commit(S.filter((_, j) => j !== i)); } if (S.length) { commit([]); toast('Drawing cleared', () => hop(past, next)); } }, { off: !S.length }));
  }
  paint(); const watch = new ResizeObserver(draw); watch.observe(cv);
  return h('div', {}, tools, hold);
}
const inkBox = (w, title, k, cls) => box(w, title, ink(k, cls));

/* ---------- mood and period keys ---------- */
const KEYS = { mood: [['a', 'Great', '#f29a5b', '😄'], ['f', 'In love', '#f2a0b5', '🥰'], ['b', 'Good', '#f6cf65', '🙂'], ['g', 'Calm', '#8fcfc0', '😌'], ['c', 'Okay', '#a5cfa0', '😐'], ['h', 'Tired', '#b9b4c7', '😴'], ['d', 'Low', '#86aeda', '😔'], ['i', 'Anxious', '#6fa3b5', '😰'], ['j', 'Angry', '#e0605a', '😡'], ['e', 'Awful', '#9a86bd', '😭']], period: [['a', 'Spotting', '#f3c1c1'], ['b', 'Light', '#e88f92'], ['c', 'Medium', '#d1525b'], ['d', 'Heavy', '#962a3c'], ['e', 'Ovulation', '#8fb4d9']] };
const keys = t => {
  const v = arr(get(t + '-tracker|keys')).map(obj).filter(x => isHex(x.c)), std = KEYS[t].map(([id, n, c, e]) => e ? { id, n: T(n), c, e } : { id, n: T(n), c }); if (!v.length) return std;
  if (t !== 'mood' || v.some(x => 'e' in x)) return v; // lists saved before moods had faces get them now
  return [...v.map(x => ({ ...x, e: std.find(s => s.id === x.id)?.e || '' })), ...std.filter(s => 'fghij'.includes(s.id))];
};
const keyOf = (t, d) => keys(t).find(x => x.id === get(dk(d) + t));
function moodPick(d, after) {
  const el = h('div', { class: 'faces' }), k = dk(d) + 'mood', paint = () => el.replaceChildren(...keys('mood').map(m => { const n = m.n || T('Mood'), on = get(k) === m.id; return h('button', { class: on ? 'on' : null, 'aria-pressed': String(on), 'aria-label': n, title: n, style: '--k:' + m.c, onclick() { set(k, get(k) === m.id ? '' : m.id); paint(); el.children[keys('mood').findIndex(x => x.id === m.id)]?.focus(); after?.(); } }, m.e ? U(m.e) : h('i')); }));
  paint(); return el;
}
function yearTracker(t) {
  const base = t + '-tracker|'; let brush = keys(t)[0].id;
  const grid = h('div', { class: 'yr ' + t }), side = h('div');
  const cells = () => grid.replaceChildren(h('span'), ...[...Array(31)].map((_, i) => h('span', {}, i + 1)), ...M3.flatMap((m, mi) => [h('span', { 'aria-label': m }, m[0], h('i', {}, m.slice(1))), ...[...Array(31)].map((_, i) => {
    if (i >= mdays(mi)) return h('span'); const d = D(YEAR, mi, i + 1), c = keyOf(t, d);
    return h('button', { style: c ? '--k:' + c.c : null, class: isToday(d) ? 'today' : null, title: short(d), 'aria-label': `${short(d)}: ${keys(t).find(x => x.id === get(dk(d) + t))?.n || T('empty')}`, onclick() { const k = dk(d) + t; set(k, get(k) === brush ? '' : brush); const n = keyOf(t, d); n ? this.style.setProperty('--k', n.c) : this.style.removeProperty('--k'); this.textContent = n?.e || ''; } }, c?.e ? U(c.e) : '');
  })]));
  const save = v => { set(base + 'keys', v); cells(); };
  const legend = () => side.replaceChildren(...keys(t).map(m => h('div', { class: 'key' }, h('input', { type: 'radio', class: 'ck brush', name: 'brush', 'aria-label': TF('Paint with {x}', { x: m.n }), checked: m.id === brush, onchange() { brush = m.id; } }),
    h('input', { type: 'color', class: 'sw', value: m.c, 'aria-label': TF('Colour for {x}', { x: m.n }), onchange() { save(keys(t).map(x => x.id === m.id ? { ...x, c: this.value } : x)); } }), t === 'mood' && h('input', { type: 'text', class: 'emo', value: m.e || '', 'aria-label': 'Emoji', oninput() { const e = [...new Intl.Segmenter().segment(this.value.trim())].pop()?.segment || ''; this.value = e; save(keys(t).map(x => x.id === m.id ? { ...x, e } : x)); } }), h('input', { type: 'text', value: m.n, 'aria-label': 'Name of this colour', oninput() { set(base + 'keys', keys(t).map(x => x.id === m.id ? { ...x, n: this.value } : x)); } }),
    keys(t).length > 1 && xbtn('Delete colour', () => { const was = keys(t); save(was.filter(x => x.id !== m.id)); if (brush === m.id) brush = keys(t)[0].id; legend(); toast('Colour deleted', () => { save(was); legend(); }); }))),
    h('button', { class: 'ib lnk', onclick() { const id = uid(); save([...keys(t), t === 'mood' ? { id, n: '', c: colours()[1], e: '✨' } : { id, n: '', c: colours()[1] }]); brush = id; legend(); } }, '+ ' + T('Add a colour')));
  cells(); legend();
  return h('div', { class: 'g' }, box('w12', null, h('div', { class: 'in' }, grid)),
    box('w4', 'Color keys', h('p', { class: 'empty', style: 'padding-bottom:4px' }, 'Choose a colour, then tap days above.'), side),
    box('w4', t === 'mood' ? 'My mood rating for the month' : 'Cycle length', M3.map((m, i) => h('div', { class: 'f', style: 'min-height:42px;padding:0 10px' }, h('span', { style: 'width:calc(42px*var(--z))' }, m), t === 'mood' ? tight(rate(base + 'r' + i, '', 'face', 10, { hide: m })) : input(base + 'len' + i, T('Cycle length') + ', ' + m, 'number', { placeholder: 'days' })))),
    text('w4 full', 'Notes', base + 'notes', 12));
}
const tight = e => { e.querySelectorAll('button').forEach(b => b.style.cssText = 'width:auto;flex:1;height:36px'); e.firstElementChild.style.width = '100%'; e.style.flex = 1; return e; };

/* ---------- month trackers ---------- */
function slideTracker(m, key, labels, sum) {
  const out = h('p', { class: 'quiet' }), days = [...Array(mdays(m - 1))].map((_, i) => D(YEAR, m - 1, i + 1));
  const total = () => { const v = days.map(d => +get(dk(d) + key, 0)).filter(Boolean); out.textContent = v.length ? sum(v.reduce((a, b) => a + b, 0) / v.length, v.length) : T('Tap or drag along a line to fill it in.'); };
  total();
  return [out, box('w12', null, h('div', { class: 'tr scale' }, h('span'), h('div', {}, labels.map(l => h('span', {}, l))), h('span')), days.map(d => {
    const k = dk(d) + key, v = +get(k, 0), b = h('b', {}, v ? sum(v) : '');
    return h('div', { class: 'tr' + (isToday(d) ? ' today' : '') }, A('day-' + iso(d), {}, `${D3[d.getDay()]} ${d.getDate()}`), h('input', { type: 'range', class: 'seg', min: 0, max: 20, value: v, style: '--v:' + v, 'aria-label': short(d), oninput() { const n = +this.value; this.style.setProperty('--v', n); b.textContent = n ? sum(n) : ''; set(k, n); total(); } }), b);
  }))];
}
function sleepTracker(m) {
  const mins = t => { const [a, b] = String(t || '').split(':').map(Number); return isFinite(a) && isFinite(b) ? a * 60 + b : null; };
  const dur = d => { const a = mins(get(dk(d) + 'bed')), b = mins(get(dk(d) + 'wake')); return a == null || b == null ? 0 : (b - a + 1440) % 1440; };
  const days = [...Array(mdays(m - 1))].map((_, i) => D(YEAR, m - 1, i + 1)), out = h('p', { class: 'quiet' });
  const hm = n => `${Math.floor(n / 60)}${T('h')}${n % 60 ? ' ' + Math.round(n % 60) : ''}`;
  const total = () => { const v = days.map(dur).filter(Boolean); out.textContent = v.length ? TF('Average {v}, nights filled in: {n}', { v: hm(Math.round(v.reduce((a, b) => a + b, 0) / v.length)), n: v.length }) : T('Add when you went to bed and when you woke up.'); };
  total();
  return [out, box('w12', null, h('div', { class: 'tr sl scale' }, ...['Day', 'Bedtime', 'Woke up'].map(t => h('span', {}, t)), h('div', {}, h('span', {}, '12 PM'), h('span', {}, 'midnight'), h('span', {}, '12 PM')), h('span', {}, 'Slept'), h('span', {}, 'Quality')), days.map(d => {
    const b = h('b'), bar = h('div', { class: 'bar' }), dots = h('div', { class: 'dots' });
    const paint = () => { const n = dur(d), s = ((mins(get(dk(d) + 'bed')) ?? 0) + 720) % 1440; b.textContent = n ? hm(n) : ''; bar.replaceChildren(n ? h('i', { style: `left:${s / 14.4}%;width:${n / 14.4}%` }) : ''); };
    const q = () => dots.replaceChildren(...[1, 2, 3, 4, 5].map(i => h('button', { class: i <= +get(dk(d) + 'q', 0) ? 'on' : null, 'aria-label': `${short(d)}, ${TF('{x}: {i} of {n}', { x: T('Quality'), i, n: 5 })}`, onclick() { set(dk(d) + 'q', +get(dk(d) + 'q', 0) === i ? 0 : i); q(); } })));
    const inp = (f, l) => { const e = input(dk(d) + f, `${short(d)}, ${T(l)}`, 'time'); e.addEventListener('input', () => { paint(); total(); }); return e; };
    paint(); q();
    return h('div', { class: 'tr sl' + (isToday(d) ? ' today' : '') }, A('day-' + iso(d), {}, `${D3[d.getDay()]} ${d.getDate()}`), inp('bed', 'Bedtime'), inp('wake', 'Woke up'), bar, b, dots);
  }))];
}

/* ---------- pages ---------- */
const FULL = () => Object.fromEntries([...YR, ...LIFE, ...FIT, ...PROD]);
const full1 = pg => { const id = Object.keys(PG).find(k => PG[k] === pg); return FULL()[id] || pg.t.join(' ').trim(); };
const ttl = pg => lang === 'en' ? pg.t : [T(full1(pg)), '']; // the split title of the paper planner only reads well in English
const head = (big, small, ...sub) => h('header', { class: 'head' }, h('h1', {}, big, small && ' ', small && h('small', {}, small)), sub.length ? h('div', { class: 'sub' }, sub) : '');
const step = (prev, next, label) => [prev ? A(prev, { class: 'pill', 'data-dir': -1, 'aria-label': 'Previous', svg: ico('l') }) : '', next ? A(next, { class: 'pill', 'data-dir': 1, 'aria-label': 'Next', svg: ico('r') }) : ''];
const weekSpan = n => { const s = wkStart(n); return `${short(s)} – ${short(add(s, 6))}`; };
const weekBar = (id, n) => [h('span', { class: 'quiet' }, `${WN(n)}, ${weekSpan(n)}`), step(n > 1 && `${id}-${n - 1}`, n < WEEKS() && `${id}-${n + 1}`, 'week')];
const monthPick = (id, m) => [step(m > 1 && `${id}-${m - 1}`, m < 12 && `${id}-${m + 1}`, 'month')];
const important = (m, d) => arr(get('important-dates|m' + m)).filter(r => +r.n === d && r.t).map(r => String(r.t));
const review = (b, first, extra) => h('div', { class: 'g' }, h('div', { class: 'col w6' }, text('', first, b + 'was', 7), h('div', { class: 'g' }, text('w6', 'What went well', b + 'well', 6), text('w6', 'What did not go well', b + 'not', 6)), extra), h('div', { class: 'col w6' }, text('', 'Best moments', b + 'best', 9, 'plain'), text('grow', 'Notes', b + 'notes', 10)));

function mini(m) {
  const f = D(YEAR, m, 1), pad = (f.getDay() - sow() + 7) % 7;
  return h('section', { class: 'mini b w3' }, h('h3', {}, A('month-' + (m + 1), {}, MON[m])), h('div', {}, order().map(d => h('span', {}, D1[d])), [...Array(pad)].map(() => h('i')), [...Array(mdays(m))].map((_, i) => { const d = D(YEAR, m, i + 1), has = important(m + 1, i + 1).length || get(dk(d) + 'plan'); return A('day-' + iso(d), { class: [[0, 6].includes(d.getDay()) && 'we', isToday(d) && 'today', has && 'has'].filter(Boolean).join(' ') || null, 'aria-label': `${i + 1} ${MON[m]}` }, i + 1); })));
}
function monthPage(m) {
  const f = D(YEAR, m - 1, 1), s = startOf(f), small = matchMedia('(max-width:640px)').matches, detail = h('div'), n = Math.ceil((((f.getDay() - sow() + 7) % 7) + mdays(m - 1)) / 7);
  let sel = isToday(today()) && today().getMonth() === m - 1 && today().getFullYear() === YEAR ? iso(today()) : iso(f);
  const cal = h('div', { class: 'cal' });
  const show = () => { if (!small) return; const d = from(sel); cal.querySelectorAll('.cell').forEach(c => c.classList.toggle('sel', c.dataset.d === sel)); detail.replaceChildren(box('w12', A('day-' + sel, {}, TF('{d}. Open the day', { d: `${DAYS[d.getDay()]}, ${short(d)}`.replace(/\.$/, '') })), important(d.getMonth() + 1, d.getDate()).map(t => h('p', { class: 'imp', style: 'margin:8px 12px 0' }, U(t))), h('textarea', { class: 'lined', style: '--r:3', 'aria-label': 'Plan', placeholder: 'Plan for the day', value: get(dk(d) + 'plan', ''), oninput() { set(dk(d) + 'plan', this.value); cal.querySelector(`[data-d="${sel}"] p`).textContent = this.value; } }))); };
  cal.append(h('span', { class: 'wh' }), ...order().map(d => h('span', { class: 'dn' }, small ? D1[d] : D3[d])));
  for (let w = 0; w < n; w++) {
    const wk = wkOf(add(s, w * 7)); cal.append(A('week-' + wk, { class: 'wn' }, WN(wk)));
    for (let i = 0; i < 7; i++) {
      const d = add(s, w * 7 + i), out = d.getMonth() !== m - 1, mc = keyOf('mood', d), imp = d.getFullYear() === YEAR ? important(d.getMonth() + 1, d.getDate()) : [], cls = 'cell' + (out ? ' out' : '') + (isToday(d) ? ' today' : ''), dot = mc && (mc.e ? h('i', { class: 'md em', title: mc.n }, U(mc.e)) : h('i', { class: 'md', style: 'background:' + mc.c }));
      cal.append(small ? h('button', { class: cls, 'data-d': iso(d), 'aria-label': short(d), onclick() { sel = iso(d); show(); } }, h('span', { class: 'top' }, d.getDate(), dot), imp.length ? h('p', { style: 'color:var(--accent)' }, U(imp[0])) : '', h('p', {}, U(get(dk(d) + 'plan', ''))))
        : h('div', { class: cls }, A('day-' + iso(d), { class: 'top', 'aria-label': TF('Open {x}', { x: short(d) }) }, d.getDate(), dot), imp.map(t => h('div', { class: 'imp' }, U(t))), h('textarea', { 'aria-label': TF('Plan for {x}', { x: short(d) }), value: get(dk(d) + 'plan', ''), oninput() { set(dk(d) + 'plan', this.value); } })));
    }
  }
  show();
  return [head(MON[m - 1], String(YEAR), pill('month-' + m, 'Monthly plan', true), pill('month-review-' + m, 'Monthly review'), monthPick('month', m)),
    h('div', { class: 'g' }, h('div', { class: 'w9 col' }, cal, detail), h('div', { class: 'w3 col full', style: 'grid-column:' + (innerWidth < 1181 ? '1/-1' : 'span 3') }, todo('', 'To do', `month-${m}|todo`, { min: 8 }), text('grow', 'Notes', `month-${m}|notes`, 7)))];
}
function weekPage(n) {
  const s = wkStart(n), mid = add(s, 3), mo = mid.getFullYear() < YEAR ? 0 : mid.getFullYear() > YEAR ? 11 : mid.getMonth(), nums = [];
  for (let w = wkOf(D(YEAR, mo, 1)); w <= wkOf(D(YEAR, mo, mdays(mo))); w++) nums.push(w);
  return [head(...(lang === 'en' ? [M3[mo] + ' ' + n, 'week'] : [T('Week') + ' ' + n, MON[mo]]), nums.map(w => pill('week-' + w, WN(w), w === n)), pill('week-review-' + n, 'Weekly review'), step(n > 1 && 'week-' + (n - 1), n < WEEKS() && 'week-' + (n + 1), 'week')),
    h('div', { class: 'g' }, [...Array(7)].map((_, i) => {
      const d = add(s, i), el = box('w3', null, h('h2', { class: isToday(d) ? 'today' : null }, A('day-' + iso(d), {}, `${d.getDate()} ${D3[d.getDay()]}`)), d.getFullYear() === YEAR && important(d.getMonth() + 1, d.getDate()).map(t => h('p', { class: 'imp', style: 'margin:8px 10px 0' }, U(t))), h('div', { class: 'li' }, line(dk(d) + 'plan', TF('Plan for {x}', { x: short(d) }), 'Plan')), list(dk(d) + 'todo', { min: 5 })); return el;
    }), text('w3', 'Mood of the week', `week-${n}|mood`, 6, 'plain'), box('w12', 'Habits', weekGrid('home|habits', n, 'Habit', [], { min: 5, ph: 'For example, read 10 pages' })))];
}
const hour = i => get('set|h12', H12) ? `${(i + 11) % 12 + 1} ${i < 12 ? 'AM' : 'PM'}` : `${i}:00`;
const H12 = /h1[12]/.test(new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle || '');
const gcal = d => `https://calendar.google.com/calendar/u/0/r/day/${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; // the same links as in the paper planner
const clock = t => { const [a, m] = t.split(':').map(Number), mm = String(m).padStart(2, 0); return get('set|h12', H12) ? `${(a + 11) % 12 + 1}${m ? ':' + mm : ''} ${a < 12 ? 'AM' : 'PM'}` : `${a}:${mm}`; };
/* Lines of a day: "s6"..."s23" hold the text, "t6"..."t23" another time for that line, "sx" lines the person added [{id, h, t}] */
function schedule(d, b) {
  const el = h('div', { class: 'sch' + (get('set|h12', H12) ? ' h12' : '') }), isTime = t => /^\d\d:\d\d$/.test(t), pad = i => String(i).padStart(2, 0) + ':00'; let near = '08:30';
  const put = row => { const next = [...el.children].find(x => x !== row && x.dataset.t > row.dataset.t); if (row.parentNode !== el || row.nextSibling !== (next || null)) el.insertBefore(row, next || null); };
  function mk(time, base, text, onTime, onText, del) {
    const row = h('div', { class: 'f' }), at = h('button', { class: 'at', title: 'Change the time' }), t = h('textarea', { rows: 1, value: String(text || ''), oninput() { onText(this.value); }, onfocus() { near = row.dataset.t.slice(0, 3) + '30'; } });
    const show = v => { row.dataset.t = v; at.textContent = clock(v); at.setAttribute('aria-label', T('Change the time') + ': ' + clock(v)); t.setAttribute('aria-label', T('Schedule') + ' ' + clock(v)); };
    at.onclick = () => {
      const i = h('input', { type: 'time', class: 'at', 'aria-label': 'Time', value: row.dataset.t }); let done = false;
      const end = e => { if (done) return; done = true; const v = isTime(i.value) ? i.value : base; i.replaceWith(at); if (v !== row.dataset.t) { onTime(v); show(v); put(row); } if (e.type === 'keydown') t.focus(); };
      i.onblur = end; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); end(e); } if (e.key === 'Escape') { i.value = row.dataset.t; end(e); } };
      at.replaceWith(i); i.focus(); if (matchMedia('(pointer:coarse)').matches) try { i.showPicker(); } catch (e) {}
    };
    row.append(at, t); if (del) row.append(xbtn('Delete line', () => del(row))); show(time); return row;
  }
  const extra = () => arr(get(b + 'sx')).map(obj).filter(x => x.id && isTime(x.h)), edit = (id, v) => set(b + 'sx', extra().map(x => x.id === id ? { ...x, ...v } : x));
  const added = x => mk(x.h, x.h, x.t, v => edit(x.id, { h: v }), v => edit(x.id, { t: v }), row => { const was = extra(); set(b + 'sx', was.filter(y => y.id !== x.id)); row.remove(); toast('Line deleted', () => { set(b + 'sx', was); render(); }); });
  for (let i = 6; i < 24; i++) { const own = get(b + 't' + i); put(mk(isTime(own) ? own : pad(i), pad(i), get(b + 's' + i), v => set(b + 't' + i, v === pad(i) ? '' : v), v => set(b + 's' + i, v))); }
  extra().forEach(x => put(added(x)));
  const more = h('button', { class: 'lnk', style: 'padding:0 16px;min-height:44px', onclick() { const x = { id: uid(), h: near, t: '' }, row = added(x); set(b + 'sx', [...extra(), x]); put(row); row.querySelector('button').click(); } }, '+ ' + T('Add a time'));
  return h('section', { class: 'b w4' }, h('h2', { class: 'withb' }, 'Schedule', h('a', { class: 'ib', target: '_blank', rel: 'noopener', href: gcal(d), title: 'Open this day in Google Calendar', 'aria-label': 'Open this day in Google Calendar', svg: ico('month') })), el, more);
}
function dayPage(s) {
  const d = from(s), b = dk(d), wk = Math.min(WEEKS(), Math.max(1, wkOf(d))), nx = add(d, 1), hb = arr(get('home|habits')).filter(r => r.name);
  const main = list(b + 'todo', { min: 8 }), tom = list(b + 'tomorrow', { min: 3, label: 'For tomorrow' });
  const send = h('button', { class: 'lnk', style: 'padding:0 16px', onclick() { const it = arr(get(b + 'tomorrow')).filter(r => !r.d); if (!it.length) return toast('Nothing to move yet.'); const k = dk(nx) + 'todo', a = arr(get(b + 'tomorrow')), z = arr(get(k)); set(k, [...z, ...it]); set(b + 'tomorrow', a.filter(r => r.d)); tom.refill(); toast(TF('Moved to {x}', { x: short(nx) }), () => { set(k, z); set(b + 'tomorrow', a); tom.refill(); }); } }, TF('Move to {x}', { x: short(nx) }));
  return [head(`${String(d.getDate()).padStart(2, 0)} ${M3[d.getMonth()]}`, DAYS[d.getDay()], pill('week-' + wk, WN(wk)), pill('month-' + (d.getFullYear() < YEAR ? 1 : d.getFullYear() > YEAR ? 12 : d.getMonth() + 1), 'Monthly planner'), h('a', { class: 'pill', target: '_blank', rel: 'noopener', href: gcal(d), svg: ico('month') }, 'Google Calendar'), step(d > FIRST && 'day-' + iso(add(d, -1)), d < LAST && 'day-' + iso(nx), 'day')),
    d.getFullYear() === YEAR && important(d.getMonth() + 1, d.getDate()).map(t => h('p', { class: 'note' }, U(t))),
    h('div', { class: 'g' }, h('div', { class: 'col w4' }, box('', 'Mood of the day', h('div', { class: 'in' }, moodPick(d)), area(b + 'moodnote', 'About your mood', '', 2)), box('grow', 'To do', h('div', { class: 'li' }, line(b + 'plan', 'Main plan', 'Main plan')), main), box('', 'For tomorrow', tom, send)),
      schedule(d, b),
      h('div', { class: 'col w4 full' }, box('', 'Meals and hydration', [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snacks']].map(f => field(b + 'm', f)), h('div', { class: 'in' }, glasses(d))),
        hb.length ? box('', 'Habits', hb.map(r => h('label', { class: 'li' }, tick(r.id, d, r.name), h('span', { class: 'mine', style: 'padding:5px 0' }, U(r.name))))) : '',
        h('div', { class: 'g' }, text('w6 half', 'What went well today', b + 'well', 4), text('w6 half', 'What can I improve', b + 'better', 4)), text('grow', 'Today’s notes', b + 'notes', 9)))];
}

/* pages with one or many copies. e = entry pages get a "New" button and a list */
const SC = ['Content', 'Expectation – reality', 'Characters', 'Plot twist'];
const rev = (fs, kinds, rows) => b => h('div', { class: 'g' }, h('div', { class: 'col w3 half' }, h('div', { class: 'b' }, photo(b + 'ph', 'Cover'))), h('div', { class: 'col w9' }, fields('', b, fs), box('', null, h('div', { class: 'in' }, chips(b + 'kind', 'Type', kinds), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:0 28px;margin-top:12px' }, rate(b + 'r', 'Rating'), rate(b + 'tears', 'Tears', 'drop'), rate(b + 'spice', 'Heat', 'fire'), SC.map((t, i) => rate(b + 'c' + i, t, 'dot')))))), h('div', { class: 'col w5 full' }, text('', 'Thoughts', b + 'free', 5, 'plain'), text('grow', 'Quotes', b + 'quotes', 8)), text('w7', 'Review', b + 'review', 15));

const PG = {
  'book-to-read': { t: ['Book', 'to read'], p: b => tb(b, [['t', 'Book title', 'text', 'big'], ['a', 'Author']], { check: 1, min: 14 }) },
  'my-library': { t: ['My library', ''], p: b => [b === 'my-library|' ? libReviews() : '', library(b + 'items')] },
  'book-review': { t: ['Book', 'review'], e: 'book', k: 't', s: 'a', p: rev([['t', 'Title'], ['a', 'Author'], ['g', 'Genre'], ['p', 'Pages', 'number'], ['s', 'Start', 'date'], ['f', 'Finish', 'date']], ['Book', 'E-book', 'Audiobook']) },
  'manga-review': { t: ['Manga', 'review'], e: 'manga', k: 't', s: 'st', p: rev([['t', 'Title'], ['st', 'Status'], ['g', 'Genre'], ['se', 'Season'], ['s', 'Start', 'date'], ['f', 'Finish', 'date']], ['Manhwa', 'Manga', 'Manhua']) },
  'movie-watchlist': { t: ['Movie', 'watchlist'], p: b => tb(b, [['t', 'Movie title', 'text', 'big'], ['a', 'Genre']], { check: 1, min: 14 }) },
  'movie-review': { t: ['Movie', 'review'], e: 'movie', k: 't', s: 'g', p: rev([['t', 'Title'], ['g', 'Genre'], ['l', 'Language'], ['s', 'Start', 'date'], ['f', 'Finish', 'date']], ['Series', 'Movie']) },
  'travel-planner': { t: ['Travel', 'planner'], e: 'trip', k: 'to', s: 'dates', p: b => h('div', { class: 'g' }, fields('w12', b, [['to', 'Destination'], ['dates', 'Dates'], ['tz', 'Time zone'], ['dep', 'Departure'], ['con', 'Connecting flight'], ['fr', 'From'], ['tt', 'To']]), todo('w4', 'Travel reminders', b + 'rem', { min: 6 }), todo('w4', 'Places to visit', b + 'see', { min: 6 }), todo('w4 full', 'Packing checklist', b + 'pack', { min: 6 }),
    box('w12', 'Day by day', table(b + 'plan', [['d', 'Day', 'date'], ['h', 'Time', 'time'], ['p', 'Place or activity', 'text', 'big'], ['c', 'Price', 'number'], ['n', 'Notes', 'text', 'big']])), fields('w6', b, [['n1', 'Name'], ['a1', 'Address'], ['i1', 'Check-in', 'date'], ['o1', 'Check-out', 'date'], ['n2', 'Name'], ['a2', 'Address'], ['i2', 'Check-in', 'date'], ['o2', 'Check-out', 'date']], 'Accommodation'), money(b), box('w6', 'Important contacts', table(b + 'who', [['n', 'Contact name'], ['p', 'Phone or email']], { min: 4 })), text('w6', 'Notes', b + 'notes', 6)) },
  'travel-memories': { t: ['Travel', 'memories'], e: 'place', k: 'pl', p: b => h('div', { class: 'g' }, fields('w12', b, [['pl', 'Place'], ['d', 'When', 'date']]), h('div', { class: 'w12' }, gallery(b + 'pics', [['t', 'Caption']], { board: 1 })), text('w12', 'Memories', b + 'notes', 7)) },
  'sleep-tracker': { t: ['Sleep', 'tracker'], sc: 'month', p: (b, m) => sleepTracker(m) },
  'mood-tracker': { t: ['Mood', 'tracker'], p: () => yearTracker('mood') },
  'period-tracker': { t: ['Period', 'tracker'], p: () => yearTracker('period') },
  'symptom-tracker': { t: ['Symptom', 'tracker'], p: b => tb(b, [['d', 'Date', 'date'], ['s', 'Symptom', 'text', 'big']], { min: 14, tight: 170 }) },

  'steps-tracker': { t: ['Step', 'tracker'], sc: 'month', p: (b, m) => slideTracker(m, 'steps', ['1k', '5k', '10k', '15k', '20k'], (v, n) => n ? TF('Average {v}k steps, days filled in: {n}', { v: v.toFixed(1), n }) : v + 'k') },
  'fitness-goals': { t: ['Fitness', 'goals'], e: 'goal', k: 'nm', s: 'du', p: b => h('div', { class: 'g' }, fields('w12', b, [['nm', 'Name'], ['s', 'Start date', 'date'], ['f', 'End date', 'date'], ['du', 'Duration'], ['w1', 'Start weight', 'number'], ['w2', 'Goal weight', 'number'], ['w3', 'Final weight', 'number'], ['b1', 'Start BMI', 'number'], ['b2', 'Goal BMI', 'number'], ['b3', 'Final BMI', 'number']]), todo('w3', 'My fitness goals 1', b + 'g1', { min: 7 }), todo('w3', 'My fitness goals 2', b + 'g2', { min: 7 }), box('w3 half', 'Before picture', photo(b + 'p1', 'Before')), box('w3 half', 'After picture', photo(b + 'p2', 'After')),
    box('w12', 'Measurements', table(b + 'm', [['d', 'Date', 'date'], ['w', 'Weight', 'number'], ['b', 'Bust', 'number'], ['t', 'Waist', 'number'], ['h', 'Hips', 'number'], ['i', 'BMI', 'number']])), text('w12', 'Notes', b + 'notes', 6)) },
  'transformation-photos': { t: ['Transformation', 'photos'], p: b => gallery(b + 'items', [['d', 'Date', 'date'], ['w', 'Weight', 'number']], { add: 'Add a photo', cw: 230 }) },
  'running-tracker': { t: ['Running', 'tracker'], p: b => tb(b, [['d', 'Date', 'date'], ['k', 'Distance', 'number'], ['t', 'Duration'], ['r', 'Rest time'], ['h', 'Heart rate', 'number'], ['p', 'Pace']], { min: 12 }) },
  'workout-log': { t: ['Workout', 'log'], p: b => tb(b, [['d', 'Date', 'date'], ['a', 'Activity', 'text', 'big'], ['c', 'Calories', 'number'], ['t', 'Duration'], ['s', 'Sets', 'number'], ['r', 'Reps', 'number'], ['w', 'Weight', 'number'], ['k', 'Distance', 'number']], { min: 12, tight: 100 }) },
  'daily-fitness': { t: ['Daily', 'fitness'], e: 'workout', k: 'd', s: 'focus', p: b => h('div', { class: 'g' }, fields('w12', b, [['d', 'Date', 'date'], ['focus', 'Workout'], ['st', 'Steps', 'number'], ['di', 'Distance', 'number'], ['ca', 'Calories', 'number']]), todo('w6', 'Today’s goals', b + 'g', { min: 5 }), todo('w6', 'Exercise focus', b + 'f', { min: 5 }),
    box('w12', 'Exercises: weight and reps', table(b + 'x', [['n', 'Exercise', 'text', 'big'], ...[1, 2, 3, 4].flatMap(i => [['w' + i, TF('Set {i} wt.', { i }), 'number'], ['r' + i, TF('Set {i} reps', { i }), 'number']])], { tight: 84 })), box('w6', 'Meals and hydration', [['mb', 'Breakfast'], ['ml', 'Lunch'], ['md', 'Dinner'], ['ms', 'Snacks']].map(f => field(b, f)), h('div', { class: 'in' }, rateWater(b + 'wt', 14))), box('w6', 'Progress and intensity', h('div', { class: 'in' }, rate(b + 'int', 'Intensity', 'dot', 5)), area(b + 'pr', 'Progress', '', 5))) },
  'water-tracker': { t: ['Water', 'tracker'], sc: 'month', p: (b, m) => slideTracker(m, 'water', ['1', '5', '10', '15', '20'], (v, n) => n ? TF('Average {v} glasses, days filled in: {n}', { v: v.toFixed(1), n }) : v) },
  'vitamins': { t: ['Vitamins', 'and supplements'], sc: 'week', shared: 1, p: (b, w) => h('div', { class: 'g' }, box('w12', 'Vitamins', weekGrid(b + 'v', w, 'Vitamins', [['ds', 'Dosage'], ['tm', 'Time']], { min: 6 })), box('w12', 'Supplements', weekGrid(b + 's', w, 'Supplements', [['ds', 'Dosage'], ['tm', 'Time']], { min: 6 }))) },
  'fitness-review': { t: ['Fitness', 'review'], sc: 'month', p: b => h('div', { class: 'g' }, ['Achievements', 'Challenges', 'How can I improve it', 'Goals in progress', 'Highlights', 'How do I feel now', 'What went well', 'What did not go well'].map((t, i) => text('w3', t, b + 'q' + i, 7)), text('w12', 'Notes', b + 'notes', 7)) },
  'recipe-card': { t: ['Recipe', 'card'], e: 'recipe', k: 't', s: 'ty', p: b => h('div', { class: 'g' }, h('div', { class: 'col w4' }, h('div', { class: 'b' }, photo(b + 'ph', 'Photo', '4/3'))), h('div', { class: 'col w8' }, fields('grow', b, [['t', 'Recipe'], ['ty', 'Recipe type'], ['sv', 'Serves', 'number'], ['ct', 'Cooking time'], ['ca', 'Calories', 'number'], ['df', 'Difficulty'], ['r', 'Rating', 'star']])), todo('w5 full', 'Ingredients', b + 'ing', { min: 10 }), text('w7', 'Directions', b + 'how', 12)) },

  'priority-matrix': { t: ['Priority', 'matrix'], sc: 'week', p: b => h('div', { class: 'g' }, ['Important and urgent', 'Important, not urgent', 'Not important, but urgent', 'Not important, not urgent'].map((t, i) => todo('w6', t, b + 'q' + i, { min: 7 }))) },
  'long-term-goals': { t: ['Long term', 'goals'], p: b => h('div', { class: 'g' }, ['6 months', '1 year', '2 years', '5 years', '7 years', '10 years'].map((t, i) => box('w6', t, h('div', { class: 'g', style: 'gap:0;flex:1' }, h('div', { class: 'w6', style: 'border-right:1px solid var(--hair)' }, h('p', { class: 'empty', style: 'padding-bottom:0' }, 'Goal'), area(b + 'g' + i, T(t) + ', ' + T('Goal'), '', 5)), h('div', { class: 'w6' }, h('p', { class: 'empty', style: 'padding-bottom:0' }, 'Action'), area(b + 'a' + i, T(t) + ', ' + T('Action'), '', 5)))))) },
  'routine-planner': { t: ['Routine', 'planner'], sc: 'week', shared: 1, p: (b, w) => h('div', { class: 'g' }, ['Morning routine', 'Afternoon routine', 'Evening routine', 'Other routine'].map((t, i) => box('w6 wide', t, weekGrid(b + 'r' + i, w, 'Step', [], { min: 6 }))), text('w12', 'Instruction', b + 'how', 7)) },
  'meeting-notes': { t: ['Meeting', 'notes'], e: 'meeting', k: 's', s: 'd', p: b => h('div', { class: 'g' }, fields('w12', b, [['s', 'Subject'], ['d', 'Date', 'date'], ['t', 'Time', 'time'], ['c', 'Company'], ['p', 'Place']]), text('w8', 'Notes', b + 'notes', 11), text('w4 full', 'Agenda', b + 'ag', 11), box('w12', 'Tasks', table(b + 'k', [['t', 'Task', 'text', 'big'], ['w', 'In charge'], ['d', 'Due on', 'date']], { check: 1 }))) },
  'appointments': { t: ['Appointment', 'tracker'], p: b => tb(b, [['d', 'Day', 'date'], ['h', 'Time', 'time'], ['a', 'Appointment', 'text', 'big'], ['c', 'Price', 'number'], ['p', 'Place', 'text', 'big']], { min: 12 }) },
  'wish-list': { t: ['Wish', 'list'], p: b => h('div', { class: 'g' }, todo('w6', 'Must have', b + 'm', { min: 9 }), todo('w6', 'Nice to have', b + 'n', { min: 9 }), box('w12', 'Where to buy', table(b + 'items', [['t', 'Item', 'text', 'big'], ['w', 'Where to buy'], ['c', 'Price', 'number']])), text('w12', 'Notes', b + 'notes', 5)) },
  'study-session': { t: ['Study', 'session'], e: 'session', k: 'nm', s: 'd', p: b => h('div', { class: 'g' }, fields('w12', b, [['nm', 'Subject'], ['d', 'Date', 'date'], ['t', 'Time', 'time'], ['l', 'Location'], ['y', 'Session type']]), todo('w6', 'Priorities', b + 'p', { min: 5 }), text('w6', 'Sessions reflection', b + 'r', 6), box('w12', 'Topics', table(b + 'k', [['t', 'Topics to study', 'text', 'big'], ['s', 'Start time', 'time'], ['f', 'Finish time', 'time'], ['n', 'Time spent']], { check: 1 }))) },
  'ideas': { t: ['Ideas', 'notes'], p: b => h('div', { class: 'g' }, inkBox('w12', 'Sketch', b + 'ink'), text('w12', 'Notes', b + 'notes', 8)) },
  'project-plan': { t: ['Project', 'plan'], e: 'project', k: 't', s: 'f', p: b => h('div', { class: 'g' }, fields('w12', b, [['t', 'Title name'], ['s', 'Start date', 'date'], ['f', 'End date', 'date'], ['c', 'Completed on', 'date']]), h('div', { class: 'col w6' }, text('', 'Objective', b + 'ob', 4), text('', 'Description', b + 'de', 5), h('div', { class: 'g' }, text('w6', 'Materials', b + 'ma', 6), text('w6', 'Timeline', b + 'ti', 6))), h('div', { class: 'col w6' }, box('grow', 'Action steps', table(b + 'k', [['t', 'Action steps', 'text', 'big'], ['d', 'Deadline', 'date']], { check: 1, min: 10 }))), text('w12', 'Notes', b + 'notes', 6)) },
  'goal-plan': { t: ['Goal', 'plan'], e: 'goal', k: 't', s: 'f', p: b => h('div', { class: 'g' }, fields('w12', b, [['t', 'Title name'], ['du', 'Duration'], ['s', 'Start date', 'date'], ['f', 'End date', 'date']]), [['Why', 'y'], ['Success looks like', 'l'], ['How', 'h'], ['Obstacles and solutions', 'o']].map(([t, k]) => text('w3', t, b + k, 6)), box('w8', 'Action steps', table(b + 'k', [['t', 'Action steps', 'text', 'big'], ['d', 'Deadline', 'date']], { check: 1, min: 8 })), todo('w4 full', 'Milestones', b + 'ms', { min: 8 }), [['Motivation', 'mo'], ['Reward', 'rw'], ['What I learned', 'le']].map(([t, k]) => text('w4', t, b + k, 5))) },

  'yearly-overview': { t: ['Yearly', 'overview'], p: b => h('div', { class: 'g' }, MON.map((m, i) => text('w3', A('month-' + (i + 1), {}, m), b + 'm' + i, 6, 'plain'))) },
  'yearly-review': { t: ['Yearly', 'review'], p: b => review(b, 'This year was', h('div', { class: 'g' }, text('w6', 'The hardest thing', b + 'hard', 5), text('w6', 'How to make next year better', b + 'next', 5))) },
  'yearly-goals': { t: ['Yearly', 'goals'], p: b => h('div', { class: 'g' }, ['Personal', 'Career', 'Relationships', 'Personal growth', 'Health and wellness', 'Finance', 'For next year', 'From last year'].map((t, i) => todo('w3', t, b + 'g' + i, { min: 7 }))) },
  'vision-board': { t: ['Yearly', 'vision board'], p: b => gallery(b + 'items', [['t', 'Write something']], { board: 1 }) },
  'important-dates': { t: ['Important', 'dates'], p: b => [h('p', { class: 'quiet', style: 'margin-bottom:14px' }, 'Add the day and what it is. It will show in the month, week and day.'), h('div', { class: 'g' }, MON.map((m, i) => todo('w3', m, b + 'm' + (i + 1), { min: 5, plain: 1, num: mdays(i) })))] },
  'letter': { t: ['Letter', 'to myself'], p: b => h('div', { class: 'g' }, text('w12', null, b + 'text', 20, 'wide')) },
  ...Object.fromEntries([1, 2, 3, 4].map(n => ['section' + 'abcd'[n - 1], { t: ['Custom section', ''], sec: n, p: b => h('div', { class: 'g' }, h('div', { class: 'col w5 full' }, box('', 'Section name', h('div', { class: 'f' }, line(b + 'name', 'Section name', 'Give this section a name'))), text('', 'Description', b + 'de', 6), text('grow', 'Notes', b + 'notes', 10)), inkBox('w7', 'Free page', b + 'ink')) }]))
};
const tb = (b, cols, o) => h('div', { class: 'g' }, box('w12', null, table(b + 'rows', cols, o)));
function rateWater(k, n) { const bs = [...Array(n)].map((_, i) => h('button', { 'aria-label': TF('Glasses of water: {n}', { n: i + 1 }), svg: GL, onclick() { set(k, +get(k, 0) === i + 1 ? i : i + 1); p(); } })), p = () => bs.forEach((b, i) => b.classList.toggle('on', i < +get(k, 0))); p(); return h('div', { class: 'glass' }, bs); }
function money(b) {
  const sum = h('b'), k = b + 'cost', calc = () => { const n = arr(get(k)).reduce((a, r) => a + (parseFloat(r.c) || 0), 0); sum.textContent = n ? T('Total') + ' ' + n.toLocaleString(LOC, { maximumFractionDigits: 2 }) : ''; };
  calc(); return box('w6', 'Spending', table(k, [['d', 'Date', 'date'], ['t', 'Spent on'], ['c', 'Amount', 'number']], { change: calc }), h('p', { class: 'empty' }, sum));
}
/* a library keeps [{id, rev}]: the book itself lives in its review, so both places always show the same.
   A book that was never opened (or whose review was deleted) keeps its fields in the card: {id, ph, t, a, r} */
const BOOK = ['ph', 't', 'a', 'r'], revKey = (e, f) => `book-review-${e}|${f}`;
const linked = () => [...mem].filter(([k]) => k.endsWith('|items')).flatMap(([k, v]) => arr(v).filter(i => obj(i).rev).map(i => [k, i]));
function library(k) {
  const el = h('div', { class: 'cards', style: '--cw:190px' }), items = () => arr(get(k)).map(obj), has = i => i.rev && arr(get('book-review|list')).includes(i.rev);
  const val = (i, f) => has(i) ? get(revKey(i.rev, f), '') : i[f] || '', cur = id => items().find(i => i.id === id) || {};
  const put = (id, f, v) => { const i = cur(id); has(i) ? set(revKey(i.rev, f), v) : set(k, items().map(x => x.id === id ? { ...x, [f]: v } : x)); };
  function open(id) {
    let i = cur(id); if (!has(i)) { const rev = uid(); set('book-review|list', [rev, ...arr(get('book-review|list'))]); BOOK.forEach(f => i[f] && set(revKey(rev, f), i[f])); set(k, items().map(x => x.id === id ? { id, rev } : x)); i = { id, rev }; }
    turn = 1; location.hash = 'book-review-' + i.rev;
  }
  function del(id) {
    const was = items(), i = cur(id), pre = has(i) && `book-review-${i.rev}`, own = pre ? [...mem].filter(([q]) => q.startsWith(pre + '|') || q.startsWith(pre + '-x')) : [], list = get('book-review|list');
    const keep = own.some(([q]) => !BOOK.includes(q.split('|')[1]) || q.startsWith(pre + '-x')); // never throw away a written review
    set(k, was.filter(x => x.id !== id)); if (pre && !keep) { own.forEach(([q]) => set(q, null)); set('book-review|list', arr(list).filter(e => e !== i.rev)); } render();
    toast(keep ? 'Book removed. Its review is kept in Book review.' : 'Book deleted', () => { set(k, was); if (pre && !keep) { own.forEach(([q, v]) => set(q, v)); set('book-review|list', list); } render(); });
  }
  function paint() {
    el.replaceChildren(...items().map(({ id }) => {
      const i = cur(id), pic = h('div', { class: 'ph', style: 'aspect-ratio:3/4' }), go = h('button', { class: 'cover', onclick: () => open(id) });
      const show = async () => { const i = cur(id), p = val(i, 'ph'), t = val(i, 't'), u = p && await photoUrl(p); go.setAttribute('aria-label', T('Open review') + (t ? ': ' + t : '')); go.replaceChildren(u ? h('img', { src: u, alt: '' }) : h('span', { class: 'ttl' }, U(t || T('New book'))), h('span', { class: 'go' }, 'Open review')); };
      pic.append(go, h('label', { class: 'cam', title: 'Choose a cover', svg: ico('cam') }, h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose a cover', async onchange() { const p = this.files[0] && await addPhoto(this.files[0]); if (p) { put(id, 'ph', p); show(); } } })), xbtn('Delete book', () => del(id))); show();
      const f = (c, l) => h('label', { class: 'f' }, h('span', {}, l), h('textarea', { rows: 1, 'aria-label': l, value: String(val(i, c)), oninput() { put(id, c, this.value); if (c === 't') show(); } }));
      return h('div', { class: 'card book' }, pic, f('t', 'Title'), f('a', 'Author'), h('div', { class: 'f' }, stars(+val(i, 'r') || 0, v => put(id, 'r', v))));
    }), h('button', { class: 'card new', onclick() { set(k, [...items(), { id: uid() }]); paint(); el.querySelectorAll('.book').item(items().length - 1).querySelector('textarea').focus(); } }, '+ ' + T('Add a book')));
  }
  paint(); return el;
}
function libReviews() {
  const mine = new Set(linked().map(([, i]) => i.rev)), ids = arr(get('book-review|list')).filter(e => !mine.has(e)); if (!ids.length) return '';
  return h('div', { style: 'margin-bottom:22px' }, h('p', { class: 'quiet', style: 'margin-bottom:10px' }, 'From your book reviews'), h('div', { class: 'cards', style: '--cw:190px' }, ids.map(id => entryCard('book-review', id))));
}

/* notebook templates */
const lab = (n, f) => h('div', { class: 'g' }, [...Array(n)].map((_, i) => f(i)));
const tbox = (w, b, i, inner) => h('section', { class: 'b ' + w }, h('h2', {}, input(b + 'h' + i, 'Heading', 'text', { placeholder: 'Heading' })), inner);
const TP = {
  'Lined': b => text('', null, b + 'x', 22), 'Medium lined': b => text('', null, b + 'x', 24, 'wide'), 'Dash lined': b => text('', null, b + 'x', 22, 'dash'),
  '2 column table': b => box('', null, table(b + 'x', cl(2), { names: 1, min: 16 })), '3 column table': b => box('', null, table(b + 'x', cl(3), { names: 1, min: 16 })), '4 column table': b => box('', null, table(b + 'x', cl(4), { names: 1, min: 16 })),
  'Left lined': b => h('div', { class: 'g' }, text('w6', null, b + 'x', 22), text('w6', null, b + 'y', 22, 'plain')), 'Right lined': b => h('div', { class: 'g' }, text('w6', null, b + 'y', 22, 'plain'), text('w6', null, b + 'x', 22)),
  'Blank': b => inkBox('', null, b + 'ink', 'blank'), '2 box grid': b => lab(2, i => tbox('w12', b, i, area(b + 'x' + i, 'Text', 'plain', 9))), '4 box grid': b => lab(4, i => tbox('w6', b, i, area(b + 'x' + i, 'Text', 'plain', 9))), '8 box grid': b => lab(8, i => tbox('w3', b, i, area(b + 'x' + i, 'Text', 'plain', 8))),
  'Margin lined': b => h('div', { class: 'g' }, text('w3', null, b + 'y', 22), text('w9', null, b + 'x', 22)), 'Graphed': b => inkBox('', null, b + 'ink', 'graph'), 'Grid': b => inkBox('', null, b + 'ink', 'grid'),
  'Monthly': b => h('div', { class: 'g' }, h('div', { class: 'w12 scroll' }, h('div', { style: 'display:grid;grid-template-columns:repeat(7,minmax(84px,1fr));gap:6px' }, [...Array(42)].map((_, i) => h('div', { class: 'cell' }, h('textarea', { style: 'padding-top:8px', 'aria-label': T('Text') + ' ' + (i + 1), value: get(b + 'c' + i, ''), oninput() { set(b + 'c' + i, this.value); } }))))), text('w6', 'Notes', b + 'n', 9), todo('w6', 'List', b + 'l', { min: 9 })),
  '2 list': b => lab(2, i => tbox('w6', b, i, list(b + 'l' + i, { min: 14 }))), '4 list': b => lab(4, i => tbox('w3', b, i, list(b + 'l' + i, { min: 14 }))), '6 list': b => lab(6, i => tbox('w4', b, i, list(b + 'l' + i, { min: 8 }))),
  '2 column': b => lab(2, i => tbox('w6', b, i, area(b + 'x' + i, 'Text', '', 20))), '3 column': b => lab(3, i => tbox('w4', b, i, area(b + 'x' + i, 'Text', '', 20))), '4 column': b => lab(4, i => tbox('w3', b, i, area(b + 'x' + i, 'Text', '', 20))),
  'Daily lined': b => box('', null, field(b, ['d', 'Date', 'date']), area(b + 'x', 'Text', '', 21)), 'Checklist': b => box('', null, list(b + 'l', { min: 20 }))
};
const cl = n => [...Array(n)].map((_, i) => ['c' + i, T('Heading') + ' ' + (i + 1)]);
function thumb(t) {
  const L = (x1, x2, a = 14, z = 54, s = 5) => { let p = ''; for (let y = a; y <= z; y += s) p += `M${x1} ${y}H${x2}`; return p; }, V = xs => xs.map(x => `M${x} 6V58`).join(''), n = parseInt(t) || 1; let p = '';
  if (/table/.test(t)) p = L(6, 58) + V([...Array(n - 1)].map((_, i) => 6 + 52 * (i + 1) / n)); else if (/column/.test(t)) p = L(6, 58, 18) + V([...Array(n - 1)].map((_, i) => 6 + 52 * (i + 1) / n));
  else if (/box/.test(t)) p = 'M6 32H58' + (n > 2 ? V(n === 4 ? [32] : [19, 32, 45]) : ''); else if (/list$/i.test(t)) { p = L(14, 30) + L(40, 56) + (n > 2 ? 'M6 32H58' : '') + V([33]); for (let y = 14; y < 55; y += 5) p += `M9 ${y - 1}h2M36 ${y - 1}h2`; if (t === 'Checklist') { p = L(16, 56); for (let y = 14; y < 55; y += 5) p += `M10 ${y - 1}h3`; } }
  else if (/graph|grid/i.test(t)) { const s = t === 'Grid' ? 9 : 5; p = L(6, 58, 6 + s, 57, s); for (let x = 6 + s; x < 58; x += s) p += `M${x} 6V58`; } else if (t === 'Monthly') p = L(6, 58, 13, 41, 7) + V([]) + [13, 21, 28, 36, 43, 51].map(x => `M${x} 6V41`).join('') + 'M32 41V58';
  else p = L(t === 'Right lined' ? 32 : t === 'Margin lined' ? 18 : 6, t === 'Left lined' ? 32 : 58, 14, 54, t === 'Medium lined' ? 8 : 5) + (/Left|Right/.test(t) ? V([32]) : t === 'Margin lined' ? V([18]) : ''); if (t === 'Blank') p = '';
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="9"/><path ${t === 'Dash lined' ? 'stroke-dasharray="4 3"' : ''} d="${p}"/></svg>`;
}

/* entries */
const entryName = (id, e) => String(get(`${id}-${e}|${PG[id]?.k || 't'}`, '')) || T(id === 'notes' ? String(get(`notes-${e}|type`, 'Page')) : 'Untitled');
function entryCard(id, e) {
  const pic = h('div', { class: 'ph', style: 'aspect-ratio:3/4' }), b = `${id}-${e}|`, ph = get(b + 'ph'), r = +get(b + 'r', 0), pg = PG[id], s = id === 'notes' ? get(b + 'type') : pg.s && get(b + pg.s);
  if (ph) photoUrl(ph).then(u => u && pic.append(h('img', { src: u, alt: '' })));
  return A(`${id}-${e}`, { class: 'card' }, ph && pic, h('div', { class: 't mine' }, U(entryName(id, e)), s && s !== entryName(id, e) && h('p', {}, id === 'notes' ? String(s) : U(s)), r ? h('p', { 'aria-label': TF('{x}: {i} of {n}', { x: T('Rating'), i: r, n: 5 }), style: 'color:var(--accent)' }, '★'.repeat(Math.min(5, r))) : ''));
}
function make(id, seed) { const e = uid(), k = id + '|list'; set(k, [e, ...arr(get(k))]); for (const f in seed || {}) set(`${id}-${e}|${f}`, seed[f]); location.hash = `${id}-${e}`; }
function drop(id, e) {
  const books = id === 'book-review' ? linked().filter(([, i]) => i.rev === e) : [], libs = books.map(([k]) => [k, get(k)]);
  books.forEach(([k, b]) => set(k, arr(get(k)).map(i => i.id === b.id ? Object.fromEntries([['id', i.id], ...BOOK.map(f => [f, get(revKey(e, f), '')])]) : i))); // the book itself stays on its shelf
  const k = id + '|list', was = get(k), pre = `${id}-${e}`, old = [...mem].filter(([q]) => q.startsWith(pre + '|') || q.startsWith(pre + '-x'));
  set(k, arr(was).filter(x => x !== e)); old.forEach(([q]) => set(q, null)); location.hash = id;
  toast('Deleted', () => { libs.forEach(([q, v]) => set(q, v)); set(k, was); old.forEach(([q, v]) => set(q, v)); render(); });
}
const LIFE = [['book-to-read', 'Book to read'], ['my-library', 'My library'], ['book-review', 'Book review'], ['manga-review', 'Manga review'], ['movie-watchlist', 'Movie watchlist'], ['movie-review', 'Movie review'], ['travel-planner', 'Travel planner'], ['travel-memories', 'Travel memories'], ['sleep-tracker', 'Sleep tracker'], ['mood-tracker', 'Mood tracker'], ['period-tracker', 'Period tracker'], ['symptom-tracker', 'Symptom tracker']];
const FIT = [['steps-tracker', 'Steps tracker'], ['fitness-goals', 'Fitness goals'], ['transformation-photos', 'Transformation photos'], ['running-tracker', 'Running tracker'], ['workout-log', 'Workout log'], ['daily-fitness', 'Daily fitness'], ['water-tracker', 'Water tracker'], ['vitamins', 'Vitamins and supplements'], ['fitness-review', 'Fitness review'], ['recipe-card', 'Recipe card']];
const PROD = [['priority-matrix', 'Priority matrix'], ['long-term-goals', 'Long term goals'], ['routine-planner', 'Routine planner'], ['meeting-notes', 'Meeting notes'], ['appointments', 'Appointment tracker'], ['wish-list', 'Wish list'], ['study-session', 'Study session'], ['ideas', 'Ideas'], ['project-plan', 'Project plan'], ['goal-plan', 'Goal plan']];
const YR = [['yearly-overview', 'Yearly overview'], ['yearly-review', 'Yearly review'], ['yearly-goals', 'Yearly goals'], ['vision-board', 'Yearly vision board'], ['important-dates', 'Important dates'], ['letter', 'Letter to myself']];
const HUB = { lifestyle: ['Lifestyle', LIFE, 'life'], fitness: ['Fitness', FIT, 'fit'], productivity: ['Productivity', PROD, 'prod'] };
const SECT = ['sectiona', 'sectionb', 'sectionc', 'sectiond'], secName = (id, i) => String(get(id + '|name', '')).trim() || TF('Custom section {n}', { n: i + 1 });

/* home */
function homePage() {
  const d = today(), real = new Date(), b = dk(d), hr = real.getHours(), name = String(get('set|name', '')).trim(), t = tabCols();
  const left = Math.round((D(YEAR, 0, 1) - D(real.getFullYear(), real.getMonth(), real.getDate())) / 864e5), doy = Math.round((D(real.getFullYear(), real.getMonth(), real.getDate()) - D(YEAR, 0, 0)) / 864e5);
  const count = left > 0 ? TF(left > 1 ? '{n} days until {y}' : '{n} day until {y}', { n: left, y: YEAR }) : doy <= 365 ? TF('Day {n} of 365, week {w}', { n: doy, w: wkOf(d) }) : TF('{y} is complete', { y: YEAR });
  const up = [], end = add(d, 60);
  for (let i = 0; i <= 60; i++) { const x = add(d, i); if (x.getFullYear() === YEAR) important(x.getMonth() + 1, x.getDate()).forEach(s => up.push([x, s, 'day-' + iso(x)])); const p = get(dk(x) + 'plan'); if (p && i < 8) up.push([x, String(p).split('\n')[0], 'day-' + iso(x)]); }
  arr(get('appointments|rows')).forEach(r => { if (/^\d{4}-\d\d-\d\d$/.test(r.d) && r.a) { const x = from(r.d); if (x >= d && x <= end) up.push([x, (r.h ? r.h + ' ' : '') + r.a, 'appointments']); } });
  up.sort((p, q) => p[0] - q[0]);
  const old = []; for (let x = FIRST; iso(x) < iso(d); x = add(x, 1)) arr(get(dk(x) + 'todo')).forEach(r => { if (!r.d && r.t) old.push([dk(x) + 'todo', r]); });
  const rings = [40, 58, 110, 128, 180, 198].map(y => `<circle cx="193" cy="${y}" r="4" fill="#22191a"/><circle cx="217" cy="${y}" r="4" fill="#22191a"/><rect x="192" y="${y - 3}" width="26" height="5" rx="2.5" fill="#cfb062"/>`).join('');
  const lines = (x, y, n, w) => [...Array(n)].map((_, i) => `<path d="M${x} ${y + i * 11}h${w}" stroke="var(--line)"/>`).join('');
  const art = `<svg viewBox="0 0 430 250" aria-hidden="true">${t.slice(1).map((c, i) => `<rect x="376" y="${24 + i * 18.5}" width="34" height="17" rx="6" fill="${c}"/>`).join('')}<rect x="20" y="8" width="368" height="260" rx="18" fill="var(--cover2)"/><rect x="28" y="16" width="352" height="250" rx="12" fill="var(--sheet)"/><rect x="32" y="16" width="170" height="250" rx="10" fill="var(--paper)"/><rect x="208" y="16" width="168" height="250" rx="10" fill="var(--paper)"/>
<ellipse cx="78" cy="40" rx="40" ry="14" fill="var(--wash2)"/><text x="50" y="49" style="font-family:var(--hf);font-size:calc(27px*var(--hk))" fill="var(--ink)">${M3[d.getMonth()]} ${d.getDate()}</text>
<g fill="none" stroke="var(--line)"><rect x="44" y="64" width="62" height="70" rx="8"/><rect x="112" y="64" width="72" height="190" rx="8"/><rect x="44" y="142" width="62" height="112" rx="8"/><rect x="228" y="34" width="136" height="74" rx="8"/><rect x="228" y="116" width="136" height="138" rx="8"/>${lines(112, 82, 15, 72)}${lines(44, 160, 9, 62)}${lines(228, 136, 11, 136)}</g>
<circle cx="75" cy="98" r="17" fill="var(--fill)"/><path d="M68 101q7 8 14 0M70 93v2M80 93v2" stroke="var(--ink)" fill="none" stroke-width="2" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${240 + i * 20} 82h13l-2 17h-9z" fill="${i < 4 ? 'var(--fill)' : 'none'}" stroke="var(--soft)"/>`).join('')}<path d="M240 50h70M240 62h92" stroke="var(--fill)" stroke-width="4" stroke-linecap="round"/>${rings}
<path d="M301 236l62-122 13 7-62 121-15 9z" fill="${t[5]}"/><path d="M363 114l5-10q8-3 13 7l-5 10z" fill="var(--ink)"/><path d="M301 236l13 6-15 9z" fill="#e9cfa2"/></svg>`;
  const hb = arr(get('home|habits')).filter(r => r.name), g = arr(get('yearly-goals|g0')).concat(...[1, 2, 3, 4, 5].map(i => arr(get('yearly-goals|g' + i)))).filter(r => r.t);
  const td = list(b + 'todo', { min: 6, ph: 'What do you want to do today?' });
  const ago = Date.now() - +get('set|backup', get('set|born', Date.now()));
  return [old.length ? h('div', { class: 'note' }, TF(old.length > 1 ? '{n} unfinished tasks from earlier days' : '{n} unfinished task from earlier days', { n: old.length }), h('button', { class: 'pill', onclick() { const before = new Map(old.map(([k]) => [k, get(k)])), now = arr(get(b + 'todo')); before.forEach((v, k) => set(k, arr(v).filter(r => r.d || !r.t))); set(b + 'todo', [...now, ...old.map(o => o[1])]); render(); toast('Moved to today', () => { before.forEach((v, k) => set(k, v)); set(b + 'todo', now); render(); }); } }, 'Bring them to today')) : '',
    sync && !sync.on && !sync.user && !get('set|quiet') ? h('div', { class: 'note' }, 'See the same entries on all your devices.', h('button', { class: 'pill', onclick: () => sync.enter() }, 'Continue with Google'), h('button', { class: 'ib', 'aria-label': 'Close', svg: ico('x'), onclick() { set('set|quiet', 1); render(); } })) : '',
    !sync?.on && ago > 14 * 864e5 && mem.size > 20 ? h('div', { class: 'note' }, 'Your entries live only in this browser. Keep a fresh copy.', h('button', { class: 'pill', onclick: backup }, 'Download a copy')) : '',
    h('section', { class: 'hero' }, h('div', {}, h('p', {}, `${DAYS[real.getDay()]}, ${longDate(real)}`), h('h1', {}, U(T(hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (name ? ', ' + name : ''))), h('p', { style: 'margin-bottom:18px' }, count), A('day-' + iso(d), { class: 'pill' }, 'Open today’s page')), h('div', { style: 'padding:22px 24px 0 0;align-self:end', svg: art })),
    h('div', { class: 'g' }, h('div', { class: 'col w4' }, box('grow', 'To do today', td)), h('div', { class: 'col w4' }, box('', 'How do you feel?', h('div', { class: 'in' }, moodPick(d))), box('grow', 'Water', h('div', { class: 'in' }, glasses(d)))),
      box('w4 full', 'Coming up', up.length ? up.slice(0, 7).map(([x, s, r]) => A(r, { class: 'up' }, h('span', {}, short(x)), h('div', {}, U(s)))) : h('p', { class: 'empty' }, 'Birthdays, trips and appointments for the next 60 days show here.'), A('important-dates', { class: 'lnk', style: 'padding:4px 16px' }, 'Add an important date')),
      box('w8', 'Habits this week', weekGrid('home|habits', thisWeek(), 'Habit', [], { min: 5, ph: 'For example, read 10 pages' })),
      (m => { m.className = 'mini b w4 full'; return m; })(mini(d.getFullYear() < YEAR ? 0 : d.getFullYear() > YEAR ? 11 : d.getMonth())),
      box('w12', A('yearly-goals', {}, TF('Goals for {y}', { y: YEAR })), g.length ? h('div', { class: 'in chips' }, g.map(r => A('yearly-goals', { class: 'pill mine', style: r.d ? 'text-decoration:line-through;color:var(--soft)' : 'min-height:40px;border-radius:20px;padding-block:6px' }, U(r.t)))) : h('p', { class: 'empty' }, 'Nothing here yet. ', A('yearly-goals', { class: 'lnk' }, 'Write your first goal'))))];
}

/* ---------- added pages: any page can be followed by more. Kept as "route|pages": [{id, t}], each page writes under "route-x<id>|" ---------- */
const split = r => { const m = /^(.+)-x([a-z0-9]+)$/.exec(r); if (!m) return [r, null]; const g = arr(get(m[1] + '|pages')).map(obj).find(p => p.id === m[2]); return g ? [m[1], g] : [r, null]; };
const stack = root => [root, ...arr(get(root + '|pages')).map(p => `${root}-x${obj(p).id}`)];
const typeName = t => t.startsWith('n:') ? T(t.slice(2)) : T(PG[t.slice(2)] ? full1(PG[t.slice(2)]) : 'Page');
const canAdd = r => { const [id, a] = parse(split(r)[0]); return id !== 'home' && !((PG[id]?.e || id === 'notes') && !arr(get(id + '|list')).includes(a)); };
const full = r => { const [id, a] = parse(r); if (a) return r; if (id === 'day') return 'day-' + iso(today()); if (/^month/.test(id) || PG[id]?.sc === 'month') return `${id}-${thisMonth()}`; if (/^week/.test(id) || PG[id]?.sc === 'week') return `${id}-${thisWeek()}`; return r; };
function addPage(root, i, t) {
  const id = uid(), v = [...arr(get(root + '|pages'))]; v.splice(i, 0, { id, t }); set(root + '|pages', v);
  $('#search').close(); turn = 1; location.hash = `${root}-x${id}`; toast(TF('Page added: {x}', { x: typeName(t) }));
}
function extra(root, g, r) {
  const b = r + '|', all = arr(get(root + '|pages')), i = all.findIndex(p => p.id === g.id), kind = String(g.t).slice(0, 2), key = String(g.t).slice(2), pg = kind === 'p:' && PG[key];
  const move = d => () => { const v = [...all]; v.splice(i + d, 0, v.splice(i, 1)[0]); set(root + '|pages', v); render(); };
  const del = () => { const old = [...mem].filter(([k]) => k.startsWith(b)); set(root + '|pages', all.filter(p => p.id !== g.id)); old.forEach(([k]) => set(k, null)); location.hash = stack(root)[i]; toast('Page deleted', () => { set(root + '|pages', all); old.forEach(([k, v]) => set(k, v)); location.hash = r; render(); }); };
  const wk = pg?.sc === 'week', max = wk ? WEEKS() : 12, n = pg?.sc ? inside(get(b + 'n', 0), 1, max, wk ? thisWeek() : thisMonth()) : 0, hop = d => h('button', { class: 'pill', disabled: n + d < 1 || n + d > max, 'aria-label': d < 0 ? 'Previous' : 'Next', svg: ico(d < 0 ? 'l' : 'r'), onclick() { set(b + 'n', n + d); render(); } });
  const sub = [n ? [h('span', { class: 'quiet' }, wk ? `${WN(n)}, ${weekSpan(n)}` : MON[n - 1]), hop(-1), hop(1)] : '', i > 0 && h('button', { class: 'pill', onclick: move(-1) }, 'Move back'), i < all.length - 1 && h('button', { class: 'pill', onclick: move(1) }, 'Move forward'), h('button', { class: 'pill', onclick: del }, 'Delete page')];
  if (pg) return [head(...ttl(pg), ...sub.flat()), pg.p(b, n)];
  return [head(T(key), 'page', ...sub.flat()), h('div', { class: 'col' }, box('', null, field(b, ['t', 'Title'])), (TP[key] || TP.Lined)(b))];
}
const PICK = [['Yearly pages', YR.filter(p => p[0] !== 'important-dates')], ['Lifestyle', LIFE], ['Fitness', FIT], ['Productivity', PROD]];
function picker(root, i) {
  const d = $('#search'), out = h('div', { class: 'add' }), q = h('input', { class: 'q', type: 'search', placeholder: 'Find a page', 'aria-label': 'Find a page', oninput: go });
  function go() {
    const s = q.value.trim().toLowerCase(), ok = t => T(t).toLowerCase().includes(s), papers = Object.keys(TP).filter(ok), grp = PICK.map(([t, v]) => [t, v.filter(p => ok(p[1]))]).filter(p => p[1].length);
    out.replaceChildren(...papers.length ? [h('h3', {}, 'Papers and lists'), h('div', { class: 'cards', style: '--cw:96px' }, papers.map(t => h('button', { class: 'card tmpl', svg: thumb(t), onclick: () => addPage(root, i, 'n:' + t) }, t)))] : [], ...grp.flatMap(([t, v]) => [h('h3', {}, t), h('div', { class: 'cards', style: '--cw:150px' }, v.map(([p, l]) => h('button', { class: 'card', onclick: () => addPage(root, i, 'p:' + p) }, l)))]), papers.length + grp.length ? '' : h('p', { class: 'empty' }, 'No such page.'));
  }
  go(); q.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); d.close(); } };
  d.replaceChildren(h('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px' }, h('h2', { style: 'margin:0;font:400 calc(36px*var(--hk))/1.2 var(--hf)' }, 'Add a page'), h('button', { class: 'ib', 'aria-label': 'Close', svg: ico('x'), onclick: () => d.close() })), q, out); d.showModal(); d.scrollTop = 0;
}
// the same page one day, week or month earlier (d = -1) or later (d = 1); '' at the ends of the year and for pages without dates
function near(root, d) {
  const [id, a] = parse(root); if (id === 'day') { const t = add(from(a), d); return t >= FIRST && t <= LAST ? 'day-' + iso(t) : ''; }
  const sc = /^month/.test(id) ? 'month' : /^week/.test(id) ? 'week' : PG[id]?.sc, n = +a + d; return sc && n >= 1 && n <= (sc === 'week' ? WEEKS() : 12) ? `${id}-${n}` : '';
}
function pager(r) {
  const lf = $('#leaf'); lf.replaceChildren(); if (!canAdd(r)) return '';
  const [root, g] = split(r), all = stack(root), i = all.indexOf(r), go = (n, label, ic) => all[n] ? A(all[n], { class: 'ib', 'data-dir': n - i, 'aria-label': label, svg: ico(ic) }) : h('span', { class: 'ib', style: 'opacity:.3' , svg: ico(ic) });
  if (all.length > 1) lf.append(go(i - 1, 'Previous page', 'l'), h('span', { class: 'pn' }, h('span', { class: 'save-l' }, U(TF('Page {i} of {n}', { i: i + 1, n: all.length }))), h('span', { class: 'gc', 'aria-label': TF('Page {i} of {n}', { i: i + 1, n: all.length }) }, U(`${i + 1} / ${all.length}`))), go(i + 1, 'Next page', 'r'));
  // the arrows by the plus: first the added pages of this day, week or month, then the next one; back in the same order
  const was = near(root, -1), will = near(root, 1), on = (n, to, d) => all[n] || !to ? go(n, d < 0 ? 'Previous page' : 'Next page', d < 0 ? 'l' : 'r') : A(d < 0 ? stack(to).pop() : to, { class: 'ib', 'data-dir': d, 'aria-label': d < 0 ? 'Previous' : 'Next', svg: ico(d < 0 ? 'l' : 'r') });
  return h('footer', { class: 'pager' }, all.length > 1 ? h('div', { class: 'row' }, all.map((p, n) => A(p, { class: 'pill' + (n === i ? ' on' : ''), 'data-dir': n - i || null, 'aria-current': n === i ? 'page' : null }, U(`${n + 1}. ${n ? String(get(p + '|t', '')).slice(0, 28) || typeName(String(split(p)[1].t))   : name(root)}`)))) : '',
    all.length > 1 || was || will ? on(i - 1, was, -1) : '', h('button', { class: 'plus', 'aria-label': 'Add a page after this one', title: 'Add a page after this one', svg: ico('plus'), onclick: () => picker(root, i) }), all.length > 1 || was || will ? on(i + 1, will, 1) : '');
}

/* turning a page: the sheet swings around the rings */
let turn = 0, flying = null;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function copyPage() {
  const v = h('div', { class: 'was' });
  for (const s of ['#top', '#view']) { const a = $(s), c = a.cloneNode(true), f = a.querySelectorAll('input,textarea,canvas'); c.querySelectorAll('input,textarea,canvas').forEach((e, i) => { const o = f[i]; if (o.tagName === 'CANVAS') { e.width = o.width; e.height = o.height; if (o.width) e.getContext('2d').drawImage(o, 0, 0); } else if (o.type === 'checkbox' || o.type === 'radio') { e.removeAttribute('name'); e.checked = o.checked; } else if (o.type !== 'file') e.value = o.value; }); v.append(c); }
  return v;
}
const sheetOf = (page, y) => { page.style.top = -y + 'px'; return h('div', { class: 'sheet', style: 'padding:' + getComputedStyle($('#paper')).padding }, page, h('div', { class: 'sh' }), h('div', { class: 'bk' })); };
function fly(old, y, dir) {
  const paper = $('#paper'), H = Math.min(innerHeight, Math.max(paper.offsetHeight, 300)), box = h('div', { class: 'flip', inert: true, 'aria-hidden': 'true', style: `height:${H}px` });
  const leaf = dir > 0 ? sheetOf(old, y) : sheetOf(copyPage(), 0); if (dir < 0) { const under = sheetOf(old, y); under.style.boxShadow = 'none'; box.append(under); }
  box.append(leaf); paper.append(box); flying = box;
  const o = { duration: innerWidth < 960 ? 620 : 800, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both', direction: dir > 0 ? 'normal' : 'reverse' };
  const [sh, bk] = leaf.querySelectorAll(':scope>.sh,:scope>.bk');
  sh.animate([{ opacity: 0 }, { opacity: .9, offset: .5 }, { opacity: .9 }], o); bk.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1, offset: .505 }, { opacity: 1 }], o);
  const a = leaf.animate([{ transform: 'rotateY(0) skewY(0)', opacity: 1 }, { transform: 'rotateY(-45deg) skewY(-2.5deg)', opacity: 1, offset: .28 }, { transform: 'rotateY(-90deg) skewY(0)', opacity: 1, offset: .5 }, { transform: 'rotateY(-140deg) skewY(1.5deg)', opacity: 1, offset: .8 }, { transform: 'rotateY(-172deg)', opacity: 0 }], o);
  const end = () => { box.remove(); if (flying === box) flying = null; }; a.onfinish = end; setTimeout(end, 1500);
}
document.addEventListener('click', e => { const a = e.target.closest?.('a[data-dir]'); if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) turn = Math.sign(+a.dataset.dir); });
const flipTo = d => { const a = $(`.pager>a[data-dir="${d}"]`) || $(`.head a[data-dir="${d}"]`); a?.click(); };
addEventListener('keydown', e => { if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.ctrlKey && !e.metaKey && !typing() && !$('#search').open) flipTo(e.key === 'ArrowRight' ? 1 : -1); });
let sw = null;
$('#paper').addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length > 1 || e.target.closest('.ink:not(.hand),input,textarea,.scroll,.tools') ? null : [t.clientX, t.clientY, Date.now()]; }, { passive: true });
$('#paper').addEventListener('touchend', e => { if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy) && Date.now() - sw[2] < 700) flipTo(dx < 0 ? 1 : -1); sw = null; }, { passive: true });

/* ---------- router ---------- */
const IDS = ['home', 'year', 'month', 'month-review', 'week', 'week-review', 'day', 'notes', ...Object.keys(HUB), ...Object.keys(PG)].sort((a, b) => b.length - a.length);
function parse(r) { const id = IDS.find(i => r === i || r.startsWith(i + '-')); return id ? [id, r.slice(id.length + 1)] : ['home', '']; }
const inside = (v, lo, hi, d) => { v = Math.round(+v); return v >= lo && v <= hi ? v : d; };
function name(r) {
  const [root, g] = split(r); if (g) return `${name(root)}: ${String(get(r + '|t', '')) || typeName(String(g.t))}`;
  const [id, a] = parse(r), pg = PG[id];
  if (id === 'home') return T('Home'); if (id === 'day') return a ? `${DAYS[from(a).getDay()]}, ${short(from(a))}` : T('Day'); if (id === 'month' || id === 'month-review') return `${MON[a - 1] || T('Month')}${id === 'month' ? '' : ' ' + T('review')}`; if (id === 'week' || id === 'week-review') return `${T('Week')} ${a}${id === 'week' ? '' : ' ' + T('review')}`;
  if (id === 'year') return String(YEAR); if (HUB[id]) return T(HUB[id][0]); if (id === 'notes') return T('Notebook') + (a ? ': ' + entryName(id, a) : ''); if (pg.sec) return secName(id, pg.sec - 1);
  return T(full1(pg)) + (pg.e && a ? ': ' + entryName(id, a) : pg.sc && a ? ', ' + (pg.sc === 'week' ? WN(a) : MON[a - 1]) : '');
}
function build(r) {
  const [root, g] = split(r); if (g) return extra(root, g, r);
  let [id, a] = parse(r); const pg = PG[id];
  if (id === 'home') return homePage();
  if (id === 'year') return [head(String(YEAR), '', YR.map(([p, t]) => pill(p, t))), h('div', { class: 'g' }, MON.map((_, i) => mini(i)), text('w12', 'Notes', 'year|notes', 8))];
  if (id === 'month') return monthPage(inside(a, 1, 12, thisMonth()));
  if (id === 'month-review') { const m = inside(a, 1, 12, thisMonth()), b = `month-review-${m}|`; return [head(MON[m - 1], 'review', pill('month-' + m, 'Monthly plan'), pill(id + '-' + m, 'Monthly review', true), monthPick(id, m)), review(b, 'This month was', box('', 'Monthly rating', h('div', { class: 'in', style: 'padding-block:6px' }, ['Personal', 'Family', 'Marriage', 'Social', 'Health', 'Study', 'Career'].map((t, i) => { const e = rate(b + 'r' + i, t, 'star', 10); e.querySelectorAll('button').forEach(x => x.style.width = '25px'); return e; }))))]; }
  if (id === 'week') return weekPage(inside(a, 1, WEEKS(), thisWeek()));
  if (id === 'week-review') { const n = inside(a, 1, WEEKS(), thisWeek()), b = `week-review-${n}|`; return [head(T('Week') + ' ' + n, 'review', pill('week-' + n, 'Weekly plan'), pill(id + '-' + n, 'Weekly review', true), weekBar(id, n)), review(b, 'This week was', h('div', { class: 'g' }, text('w6', 'Important dates', b + 'dates', 5), text('w6', 'Next week focus', b + 'next', 5)))]; }
  if (id === 'day') return dayPage(/^\d{4}-\d\d-\d\d$/.test(a) && from(a) >= FIRST && from(a) <= LAST ? a : iso(today()));
  if (HUB[id]) return [head(HUB[id][0], ''), h('div', { class: 'cards hub', style: '--cw:220px;margin-bottom:14px' }, HUB[id][1].map(([p, t]) => A(p, { class: 'card' }, t))), h('div', { class: 'g' }, inkBox('w12', 'Free page', id + '|ink'))];
  if (id === 'notes') {
    const all = arr(get('notes|list'));
    if (a && all.includes(a)) { const b = `notes-${a}|`, t = get(b + 'type'); return [head(T(t), 'page', A('notes', { class: 'pill' }, 'All pages'), h('button', { class: 'pill', onclick: () => drop('notes', a) }, 'Delete')), h('div', { class: 'col' }, box('', null, field(b, ['t', 'Title'])), (TP[t] || TP.Lined)(b))]; }
    return [head('Notebook', ''), all.length ? h('div', { class: 'cards', style: '--cw:200px' }, all.map(e => entryCard('notes', e))) : '', h('p', { class: 'quiet', style: 'margin:' + (all.length ? '26px' : '0') + ' 0 12px' }, 'Choose a paper to start a new page'), h('div', { class: 'cards', style: '--cw:118px' }, Object.keys(TP).map(t => h('button', { class: 'card tmpl', svg: thumb(t), onclick: () => make('notes', { type: t }) }, t)))];
  }
  if (pg.e) {
    const all = arr(get(id + '|list'));
    if (a && all.includes(a)) return [head(...ttl(pg), id === 'book-review' && linked().filter(([, i]) => i.rev === a).slice(0, 1).map(([k]) => A(k.split('|')[0], { class: 'pill', 'data-dir': -1 }, 'Back to library')), pill(id, 'All'), h('button', { class: 'pill', onclick: () => make(id) }, lang === 'en' ? 'New ' + pg.e : 'New entry'), h('button', { class: 'pill', onclick: () => drop(id, a) }, 'Delete')), pg.p(`${id}-${a}|`)];
    return [head(...ttl(pg)), h('div', { class: 'cards' }, h('button', { class: 'card new', onclick: () => make(id) }, '+ ' + (lang === 'en' ? 'New ' + pg.e : T('New entry'))), all.map(e => entryCard(id, e)))];
  }
  if (pg.sc) { const wk = pg.sc === 'week', n = wk ? inside(a, 1, WEEKS(), thisWeek()) : inside(a, 1, 12, thisMonth()); return [head(...ttl(pg), wk ? weekBar(id, n) : [h('span', { class: 'quiet' }, MON[n - 1]), monthPick(id, n)]), pg.p(pg.shared ? id + '|' : `${id}-${n}|`, n)].flat(); }
  return [pg.sec ? head(U(secName(id, pg.sec - 1)), '') : head(...ttl(pg), YR.some(y => y[0] === id) ? pill('year', 'Year') : ''), pg.p(id + '|')];
}
let lastR = '';
function render() {
  const r = full(location.hash.slice(1) || 'home'), [id, a] = parse(split(r)[0]), dir = lastR && lastR !== r && !calm.matches && !document.hidden ? turn : 0, y = Math.max(0, -$('#paper').getBoundingClientRect().top), old = dir && copyPage(); turn = 0; flying?.remove(); shownDay = iso(new Date());
  let out; try { out = build(r); } catch (e) { console.error(e); out = [head('Something went wrong', ''), h('p', {}, 'This page did not open. Your entries are safe. Try another page or reload.')]; }
  $('#view').replaceChildren(...[out, pager(r)].flat(9).filter(x => x != null && x !== false && x !== ''));
  document.title = id === 'home' ? T('Planner') + ' ' + YEAR : `${name(r)} – ${T('Planner')} ${YEAR}`;
  nav(id, a); document.body.classList.remove('nav'); if (lastR !== r && lastR) scrollTo(0, 0); lastR = r;
  refit();
  document.querySelectorAll('#view input').forEach(faint);
  if (dir) fly(old, y, dir);
}
// an empty date shows its mm/dd pattern: keep it pale
const faint = t => { if (t.type === 'date' || t.type === 'time') t.classList.toggle('nil', !t.value); };
document.addEventListener('input', e => faint(e.target));
function refit() { if (!CSS.supports('field-sizing', 'content')) document.querySelectorAll('#view textarea').forEach(fit); }
document.fonts?.addEventListener?.('loadingdone', () => refit());
const fit = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
if (!CSS.supports('field-sizing', 'content')) document.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') fit(e.target); });
function nav(id, a) {
  const L = (r, t, i) => A(r, { class: id === r ? 'on' : null, 'aria-current': id === r ? 'page' : null, svg: i && ico(i) }, t), y = YR.some(p => p[0] === id), m = id.startsWith('month') ? inside(a, 1, 12, thisMonth()) : id === 'day' ? (from(/^\d{4}-/.test(a) ? a : iso(today())).getMonth() + 1) : id === 'week' || id === 'week-review' ? (d => d.getFullYear() < YEAR ? 1 : d.getMonth() + 1)(add(wkStart(inside(a, 1, WEEKS(), thisWeek())), 3)) : 0;
  const group = (hub, [t, items, i]) => { const open = id === hub || items.some(p => p[0] === id); return h('details', { open }, h('summary', { svg: ico(i) }, t), hub !== 'yr' && L(hub, 'All pages'), items.map(p => L(p[0], p[1]))); };
  const sy = $('#side').scrollTop;
  $('#side').replaceChildren(A('home', { class: 'brand' }, String(YEAR)), L('home', 'Home', 'home'), L('day', 'Day', 'day'), L('week', 'Week', 'week'), L('month', 'Month', 'month'), L('year', 'Year', 'year'), h('hr'),
    group('yr', ['Yearly pages', YR, 'star']), ...Object.entries(HUB).map(([k, v]) => group(k, v)), L('notes', 'Notebook', 'notes'), h('hr'), ...SECT.map((s, i) => L(s, U(secName(s, i)), 'star')), h('hr'), h('button', { svg: ico('tune'), onclick: panel }, 'Colours and settings'));
  $('#side').scrollTop = sy;
  // as in the paper planner, a tab comes out only on the year page and on a month's own page; "at" is where we are, for the page turn
  const at = id === 'year' || y ? 0 : m || -1, on = id === 'year' || id === 'month' ? at : -1;
  if (!$('#tabs').children.length) { for (const n of ['#tabs', '#mark']) $(n).append(A('year', { tabindex: n === '#mark' ? -1 : null }, 'Year'), ...M3.map((t, i) => A('month-' + (i + 1), { tabindex: n === '#mark' ? -1 : null }, t))); theme(); }
  [...$('#mark').children].forEach((t, i) => t.classList.toggle('on', i === on));
  [...$('#tabs').children].forEach((t, i) => { const was = t.classList.contains('on'); t.classList.toggle('on', i === on); at >= 0 && i !== at ? t.dataset.dir = i - at : delete t.dataset.dir; if (i === on && !was && $('#tabs').scrollWidth > $('#tabs').clientWidth) $('#tabs').scrollLeft = t.offsetLeft - 120; });
  $('#dock').replaceChildren(...[['home', 'Home', 'home'], ['day', 'Day', 'day'], ['week', 'Week', 'week'], ['month', 'Month', 'month']].map(([r, t, i]) => A(r, { class: id === r ? 'on' : null, svg: ico(i) }, t)), h('button', { svg: ico('menu'), onclick: () => document.body.classList.add('nav') }, 'More'));
}

/* ---------- colours and settings ---------- */
let fontRow = ''; // the open list of fonts
function fontPart() {
  const a = fontOf(1), list = FSET.map(([k, title, l], n) => {
    const now = fontOf(n), look = (f, px) => `font-family:${fam(f || a)};font-size:${Math.round(n === 2 ? px * 1.7 * FONT[f || a][4] : px * (n ? 1 : FONT[f || a][3]))}px`;
    return h('details', { class: 'fnt', name: 'fonts', open: fontRow === k, ontoggle() { if (this.open) { fontRow = k; l.forEach(loadFont); } else if (fontRow === k) fontRow = ''; } }, h('summary', {}, h('span', {}, title), h('b', { style: look(now, 16) }, now ? U(now) : 'As in the app')),
      h('div', { role: 'group', 'aria-label': title }, l.map(f => h('button', { class: f === now ? 'on' : null, 'aria-pressed': f === now, onclick() { set(k, f === l[0] ? '' : f || 'app'); type(); const p = $('#panel'), y = p.scrollTop; panel(); p.scrollTop = y; } }, h('span', { style: look(f, 18) }, 'My day'), h('small', {}, f ? U(f) : 'As in the app')))));
  });
  const smp = h('div', { class: 'b smp' }, h('h2', {}, 'Block title'), h('textarea', { class: 'lined', style: '--r:2', readOnly: true, tabindex: -1, 'aria-label': 'Example', value: T('This is how your entries will look.') }));
  const o = h('output', {}, size + '%'), r = h('input', { type: 'range', min: 80, max: 150, step: 5, value: size, 'aria-label': 'Text size', oninput() { setSize(this.value); o.textContent = size + '%'; } });
  return [h('h3', {}, 'Fonts'), list, h('h3', {}, 'Text size'), h('div', { class: 'size' }, h('span', { style: 'font-size:14px' }, 'A'), r, h('span', { style: 'font-size:24px' }, 'A'), o), smp, h('p', { class: 'quiet' }, 'Lines grow together with the text. Each device keeps its own size.')];
}
const langPick = c => h('select', { class: c, 'aria-label': 'Language', onchange() { set('set|lang', this.value); speak(); render(); if (!$('#panel').hidden) panel(); } }, Object.entries(LANGS).map(([k, v]) => h('option', { value: k, selected: k === lang }, U(v[0]))));
function panel() {
  document.body.classList.remove('nav'); const p = $('#panel'); p.hidden = false;
  const c = colours(), put = v => { set('set|theme', v); theme(); panel(); };
  const row = (i, label) => { const sw = h('input', { type: 'color', class: 'sw', id: 'c' + i, value: c[i], oninput() { save(this.value); hx.value = this.value; } }), hx = h('input', { class: 'hex', value: c[i], maxlength: 7, 'aria-label': T(label) + ', ' + T('colour code'), oninput() { const v = this.value.trim().replace(/^#?/, '#'); if (isHex(v)) { sw.value = v; save(v); } } }), save = v => { const n = [...colours()]; n[i] = v; set('set|theme', n); theme(); }; return h('div', { class: 'cp' }, sw, h('label', { for: 'c' + i }, label), hx); };
  const two = (k, opts, d) => h('div', { class: 'two' }, opts.map(([v, t]) => h('button', { class: 'pill' + (get(k, d) === v ? ' on' : ''), 'aria-pressed': get(k, d) === v, onclick() { mem.set(k, v); dirty.add(k); flush(); panel(); render(); } }, t)));
  const n = h('input', { class: 'q', style: 'width:100%;border:1px solid var(--line);border-radius:12px;min-height:44px;padding:0 14px', 'aria-label': 'Your name', placeholder: 'Your name', value: get('set|name', ''), oninput() { set('set|name', this.value); }, onchange: render });
  const last = +get('set|backup', 0), f = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange() { restore(this.files[0]); this.value = ''; } });
  p.replaceChildren(...[h('button', { class: 'ib', style: 'float:right', 'aria-label': 'Close', svg: ico('x'), onclick: shut }), h('h2', {}, 'Colours'),
    h('div', { class: 'pre' }, Object.entries(PRE).map(([t, v]) => h('button', { class: v.join() === c.join() ? 'on' : null, onclick: () => put(v) }, h('i', {}, v.map(x => h('b', { style: 'background:' + x }))), t))),
    h('h3', {}, 'Any colour you like'), row(0, 'Cover'), row(1, 'Tabs and marks'), row(2, 'Paper'),
    fontPart(),
    h('h3', {}, 'Language'), langPick('q'),
    h('h3', {}, 'Week starts on'), two('set|sow', [['mon', 'Monday'], ['sun', 'Sunday']], 'mon'), h('h3', {}, 'Clock'), two('set|h12', [[true, '1 PM'], [false, '13:00']], H12), h('h3', {}, 'Your name'), n,
    sync && sync.section(),
    h('h3', {}, 'Your entries'), h('p', { class: 'quiet', style: 'margin-bottom:12px' }, sync?.user ? 'They are kept on this device and in your account. A downloaded copy is still a good safety net.' : 'They are kept only in this browser on this device. Clearing browser data removes them, so download a copy now and then. Open the copy on another device to move everything there.'),
    h('div', { class: 'two' }, h('button', { class: 'pill main', onclick: backup }, 'Download a copy'), h('button', { class: 'pill', onclick: () => f.click() }, 'Open a copy')), f, h('p', { class: 'quiet', style: 'margin-top:10px' }, last ? T('Last copy') + ': ' + fullDate(new Date(last)) : 'No copy downloaded yet.')].flat(9).filter(Boolean));
}
function shut() { $('#panel').hidden = true; $('#tune').focus(); }

/* ---------- backup ---------- */
let saver; try { window.claude?.use?.('downloads').then(x => saver = x, () => {}); } catch (e) {}
const toData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function dump(old) {
  flush(); const photos = {}, used = old ? new Set(JSON.stringify(old.entries).match(/ph_[a-z0-9]+/g) || []) : usedPhotos();
  for (const id of used) { const b = await getPhoto(id); if (b) photos[id] = await toData(b); }
  return { app: DB, version: 1, saved: old?.saved || new Date().toISOString(), entries: old?.entries || Object.fromEntries(mem), photos };
}
async function backup(old) {
  old = old?.entries ? old : null; const filename = `${DB}-copy-${old ? 'before-' : ''}${iso(new Date())}.json`, blob = new Blob([JSON.stringify(await dump(old))], { type: 'application/json' });
  try {
    if (window.claude?.use) { if (!saver) return toast('Saving a file is not available in this view. Try again in a moment.'); await saver.save({ filename, data: blob }); }
    else { const u = URL.createObjectURL(blob), a = h('a', { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
    if (!old) set('set|backup', Date.now()); toast('Copy downloaded'); if (!$('#panel').hidden) panel();
  } catch (e) { toast(e?.code === 'declined' ? 'The copy was not saved.' : 'The copy could not be saved here. Try in a browser on a computer.'); }
}
async function restore(file) {
  if (!file) return; let j; try { j = JSON.parse(await file.text()); } catch (e) {}
  if (!j || j.app !== DB || !j.entries || typeof j.entries !== 'object') return toast('This file is not a copy of this planner.');
  const n = Object.keys(j.entries).length, d = $('#search');
  d.replaceChildren(h('p', { style: 'margin:0 0 6px;font-weight:600' }, 'Replace what is in this browser?'), h('p', { class: 'quiet', style: 'margin-bottom:16px' }, TF('Copy from {d}: {n} entries, {p} photos. It takes the place of everything written here now.', { d: isNaN(new Date(j.saved)) ? '?' : fullDate(new Date(j.saved)), n, p: Object.keys(obj(j.photos)).length })),
    h('div', { class: 'two' }, h('button', { class: 'pill', onclick: () => d.close() }, 'Cancel'), h('button', { class: 'pill main', async onclick() {
      d.close(); const was = new Map(mem);
      for (const [id, u] of Object.entries(obj(j.photos))) if (/^ph_[a-z0-9]+$/.test(id) && /^data:image\/(jpeg|png|webp);base64,/.test(u)) { const s = atob(u.split(',')[1]); await putPhoto(id, new Blob([Uint8Array.from(s, c => c.charCodeAt(0))], { type: 'image/jpeg' })); }
      const load = m => { const all = new Set([...mem.keys(), ...m.keys()]); all.forEach(k => { m.has(k) ? mem.set(k, m.get(k)) : mem.delete(k); dirty.add(k); }); flush(); theme(); render(); };
      load(new Map(Object.entries(j.entries))); shut(); toast('Your copy is open', () => load(was));
    } }, 'Replace')));
  d.showModal();
}

/* ---------- search ---------- */
function search() {
  const d = $('#search'), out = h('div', { style: 'margin-top:10px' }), q = h('input', { class: 'q', type: 'search', placeholder: 'Search pages and everything you wrote', 'aria-label': 'Search', oninput: go });
  const words = v => typeof v === 'string' ? (/^(ph_|#|\d{4}-\d\d-\d\d$)/.test(v) ? [] : [v]) : Array.isArray(v) ? v.flatMap(words) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => ['id', 'c', 'p'].includes(k) && typeof x !== 'string' ? [] : k === 'id' || k === 'rev' ? [] : words(x)) : [];
  function go() {
    const s = q.value.trim().toLowerCase(); if (!s) return out.replaceChildren();
    const hit = [...YR, ...LIFE, ...FIT, ...PROD, ['notes', 'Notebook'], ...MON.map((m, i) => ['month-' + (i + 1), m])].filter(p => T(p[1]).toLowerCase().includes(s)).slice(0, 6).map(([r, t]) => [r, t, 'Page']);
    for (const [k, v] of mem) { if (hit.length > 40) break; const r = k.split('|')[0]; if (r === 'set' || /\|(ink|type|keys|list|pages|n)$/.test(k)) continue; const w = words(v).find(x => x.toLowerCase().includes(s)); if (w) { const i = Math.max(0, w.toLowerCase().indexOf(s) - 40); hit.push([r, name(r), (i ? '…' : '') + w.slice(i, i + 120)]); } }
    out.replaceChildren(...hit.map(([r, t, w]) => A(r, { class: 'res', onclick: () => d.close() }, h('b', {}, U(T(t))), h('span', {}, U(T(w))))), hit.length ? '' : h('p', { class: 'empty' }, 'Nothing found.'));
  }
  q.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); d.close(); } if (e.key === 'Enter') out.querySelector('a')?.click(); };
  d.replaceChildren(q, out); d.showModal(); q.focus();
}

/* ---------- account: only when config.js holds a Firebase project ---------- */
let shownUser = null;
function account() {
  const b = $('#acct'), u = sync?.user, t = u ? 'Account' : 'Sign in'; b.hidden = !sync; if (!sync) return;
  b.innerHTML = ico('user') + '<span class="save-l"></span>'; b.lastChild.textContent = T(t); b.setAttribute('aria-label', T(t)); b.classList.toggle('in', !!u);
  const now = u?.uid || (sync.on ? 'out' : ''); if (now === shownUser) return; shownUser = now;
  if (!$('#panel').hidden && !/text|search/.test(document.activeElement?.type)) { const y = $('#panel').scrollTop; panel(); $('#panel').scrollTop = y; }
  if (!typing()) render();
}
function startSync() {
  if (!window.PLANNER_FIREBASE || !window.plannerSync || window.claude || !idb) return;
  const write = (each, cast) => new Promise((ok, no) => { const t = idb.transaction('kv', 'readwrite'); each(t.objectStore('kv')); t.oncomplete = () => { bus?.postMessage(cast); ok(); }; t.onabort = t.onerror = () => no(t.error); });
  sync = window.plannerSync({
    name: DB, mem, meta, dirty, h, U, T, TF, toast, req, arr, blank, uid, flush, saved, account, backup, localPhoto, used: usedPhotos, idb: () => idb,
    async shrink(b, side, q) { const m = await createImageBitmap(b), s = Math.min(1, side / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = m.width * s; c.height = m.height * s; c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', q)); },
    // entries that came from another device, written together with the notes about them
    async apply(change, put, drop) {
      const cast = [...change]; for (const [k, v] of change) blank(v) ? mem.delete(k) : mem.set(k, v);
      for (const k in put) if (!/^sync\|p\|/.test(k)) { meta.set(k, put[k]); cast.push([k, put[k]]); }
      if (change.size) { theme(); if (change.has('set|lang')) speak(); render(); if (!$('#panel').hidden) panel(); }
      if (change.size || drop.length || Object.keys(put).length) await write(s => { for (const [k, v] of change) blank(v) ? s.delete(k) : s.put(v, k); for (const k in put) s.put(put[k], k); drop.forEach(k => s.delete(k)); }, cast);
    },
    async note(k, v) { v === undefined ? meta.delete(k) : meta.set(k, v); await write(s => v === undefined ? s.delete(k) : s.put(v, k), [[k, v]]); },
    async forget(all) { // leave the account; with "all" the entries leave this device too
      flush(); const cast = [...meta.keys(), ...(all ? [...mem.keys()].filter(k => k !== 'set|lang') : [])].map(k => [k]); meta.clear(); if (all) cast.forEach(([k]) => mem.delete(k));
      await write(s => { s.delete(IDBKeyRange.bound('sync|', 'sync|\uffff')); if (all) cast.forEach(([k]) => s.delete(k)); }, cast);
      if (all) { await req(idb.transaction('photos', 'readwrite').objectStore('photos').clear()); urls.clear(); blobs.clear(); set('set|born', Date.now()); location.hash = 'home'; }
      theme(); render(); account();
    }
  });
}

/* ---------- start ---------- */
function speak() { // puts the chosen language on the fixed parts of the page
  setLang(get('set|lang') || guess());
  $('#find').innerHTML = ico('find') + '<span class="save-l"></span>'; $('#tune').innerHTML = ico('tune') + '<span class="save-l"></span>'; $('#find span').textContent = T('Search'); $('#tune span').textContent = T('Colours');
  $('#find').setAttribute('aria-label', T('Search')); $('#tune').setAttribute('aria-label', T('Colours and settings'));
  $('#globe').replaceChildren(h('span', { class: 'gl', svg: ico('globe') }, h('span', { class: 'save-l' }, U(LANGS[lang][0])), h('span', { class: 'gc' }, U(lang.toUpperCase()))), langPick());
  account(); $('#tabs').replaceChildren(); $('#mark').replaceChildren(); if (idb) saved();
}
$('#find').onclick = search; $('#acct').onclick = () => { if (!sync.user) return sync.enter(); panel(); $('#account').scrollIntoView(); };
$('#tune').onclick = () => $('#panel').hidden ? panel() : shut();
$('#side').addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('nav'); }); $('#shade').onclick = () => document.body.classList.remove('nav'); $('#search').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#panel').hidden) shut(); document.body.classList.remove('nav'); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!$('#search').open) search(); } });
theme();
openStore().then(() => {
  if (!mem.has('set|born')) set('set|born', Date.now());
  speak(); theme(); addEventListener('hashchange', render); render(); startSync(); saved(); flush(); if (sync) { account(); render(); }
  matchMedia('(max-width:640px)').addEventListener('change', () => { if (!typing()) render(); });
  navigator.storage?.persist?.().catch(() => {}); tidyPhotos().catch(() => {});
});
}
