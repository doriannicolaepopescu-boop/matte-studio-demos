/* Scara B. No libraries: native scrolling, one canvas, a few listeners. */
(() => {
const HOME = document.currentScript.src.replace(/js\/site\.js.*$/, ''), EN = document.documentElement.lang === 'en', tr = (ro, en) => EN ? en : ro;
const R = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), tall = matchMedia('(max-aspect-ratio: 1/1)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => clamp((v - a) / (b - a));

/* ---------- menu on small screens ---------- */
{ const m = $('.menu'), close = f => { if (m.open) { m.open = false; f && $('summary', m).focus(); } };
  addEventListener('keydown', e => e.key === 'Escape' && close(true));
  addEventListener('pointerdown', e => m.contains(e.target) || close());
  $$('a', m).forEach(a => a.addEventListener('click', () => close()));
  m.addEventListener('focusout', e => e.relatedTarget && !m.contains(e.relatedTarget) && close()); }

/* ---------- on phones the bar leaves over the footer and comes back as you scroll up. CSS keeps it for an open menu and for keyboard focus; on large screens nothing changes ---------- */
{ const B = document.body.classList, end = $('.foot'); let far = scrollY, near = 0, up = false, r = 0;
  const go = () => { r = 0; const y = Math.min(scrollY, R.scrollHeight - innerHeight), t = end.getBoundingClientRect().top;      // the limit ignores the bounce at the end of the page
    if (up) { near = Math.min(near, y); if (y > near + 8) { up = false; far = y; } } else { far = Math.max(far, y); if (y < far - 24) { up = true; near = y; } }
    B.toggle('bar-off', !up && y > 80 && t < innerHeight * .8); B.toggle('at-foot', t < 90); };
  const ask = () => { if (!r) r = requestAnimationFrame(go); };
  for (const e of ['scroll', 'resize']) addEventListener(e, ask, { passive: true }); go(); }

if (!$('.story')) return;                  // the legal and credits pages need only the menu

/* ---------- a link straight to a section, from another page: WebKit sometimes drops its own scroll and stays at the top ---------- */
if (location.hash.length > 1 && performance.getEntriesByType('navigation')[0]?.type === 'navigate') { let touched = false;
  for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => touched = true, { once: true, passive: true });
  addEventListener('load', () => setTimeout(() => { if (!touched && scrollY < 2) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); }, 150)); }

/* ---------- the button in the menu waits for the big one to leave ---------- */
let heroGone = v => {};
{ const form = $('.ask form'), big = $('.offer .btn'), seen = new Set(); let faded = false;
  const cta = () => document.body.classList.toggle('cta-on', !seen.has(form) && (faded || !seen.has(big)));
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); cta(); }, { threshold: 0 });
  io.observe(big); io.observe(form); heroGone = v => { if (v !== faded) { faded = v; cta(); } }; }

/* ---------- the story: scroll position chooses the frame ---------- */
const N = 96, T = { go: .3, end: 3.9, siteA: 4.35, siteB: 5.05, afterA: 5.6, afterB: 6.3, stop: 6.85 };   // in window heights
const story = $('.story'), stage = $('.stage'), hero = $('.hero'), h1 = $('h1'), foot = $('.hero-foot'), hud = $('.hud'), beam = $('.beam'), shade = $('.shade'), dusk = $('.dusk');
const chs = { open: $('.ch-open'), flat: $('.ch-flat'), w0: $('.ch-0'), w3: $('.ch-3'), w9: $('.ch-9') }, steps = $$('.steps a');
let cv, ctx, H = 1, W = 1, top = 0, cur = 0, target = 0, raf = 0, drawn = -1, kind = '', imgs = [], hot = new Set(), started = false, on = false;
const url = i => `${HOME}img/seq/${kind}-${String(i).padStart(2, '0')}.webp`;

function start() {                       // frames load after the first sign of interest, coarse steps first
  if (started || !on) return; started = true; const mine = kind, order = [], seen = new Set();
  for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!seen.has(i)) { seen.add(i); order.push(i); }
  if (!seen.has(N - 1)) order.unshift(N - 1); order.splice(6, 0, N - 1);
  let k = 0; const next = () => { if (mine !== kind) return; const i = order[k++]; if (i === undefined) return; if (imgs[i]) return next();
    const im = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = true; imgs[i] = im; if (Math.abs(i - cur) < 17) { drawn = -1; tick(); } next(); }; im.onerror = next; im.src = url(i); };
  for (let j = 0; j < 6; j++) next();
}
function near(i) { for (let d = 0; d < N; d++) { if (imgs[i - d]?.ok) return i - d; if (imgs[i + d]?.ok) return i + d; } return -1; }
function warm(i) {                        // decode the next few frames ahead of time, so that drawing one costs nothing
  const dir = target >= cur ? 1 : -1;     // plain images only: createImageBitmap crashed Chrome 159 after a pause and a jump to the top
  for (let d = -2; d <= 8; d++) { const j = i + d * dir, im = imgs[j]; if (im?.ok && !hot.has(j)) { hot.add(j); im.decode().catch(() => {}); } }
  for (const j of hot) if (Math.abs(j - i) > 12) hot.delete(j);
}
function paint(f) {
  const i = near(Math.round(f)); if (i < 0) return; warm(i); if (i === drawn) return; const im = imgs[i];
  if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
  ctx.drawImage(im, 0, 0, cv.width, cv.height); drawn = i;
}
const show = (el, on, v, y) => { el.style.visibility = on ? 'visible' : 'hidden'; const c = el.lastElementChild; c.style.opacity = v; c.style.visibility = v > .01 ? 'inherit' : 'hidden'; c.style.transform = `translateY(${y}px)`; };
const bell = (v, a, b, e = .22) => Math.min(part(v, a, a + (b - a) * e), 1 - part(v, b - (b - a) * e, b));
function render() {
  const s = clamp((scrollY - top) / H, 0, T.stop + 1), f = cur / (N - 1), play = cur > .02 && drawn >= 0;
  // headline slides up from behind the roof, the offer fades
  h1.style.transform = s < 1.6 ? `translateY(${-s * H * 1.15}px)` : ''; const o = 1 - part(s, .04, .3); foot.style.opacity = dusk.style.opacity = o; foot.style.visibility = o > .01 ? 'visible' : 'hidden'; heroGone(o < .1);
  cv.style.visibility = play && s < T.siteB + .1 ? 'visible' : 'hidden';
  for (const k of ['open', 'flat']) { const v = bell(f, +chs[k].dataset.from, +chs[k].dataset.to); show(chs[k], v > 0, v, (1 - v) * 26); }
  // the three states of the room: a line of light crosses and leaves the next state behind it
  const p3 = part(s, T.siteA, T.siteB), p9 = part(s, T.afterA, T.afterB), v0 = s >= T.end - .05 ? part(f, .985, 1) : 0;
  const say = (k, live, i, o) => show(chs[k], live, Math.min(i, 1 - o), i < 1 ? (1 - i) * 22 : -o * 22), pic = (k, p) => chs[k].firstElementChild.style.clipPath = p < 1 ? `inset(0 ${(1 - p) * 100}% 0 0)` : '';
  say('w0', v0 > 0, v0, part(p3, .1, .4)); say('w3', p3 > 0, part(p3, .5, .85), part(p9, .1, .4)); say('w9', p9 > 0, part(p9, .5, .85), 0); pic('w3', p3); pic('w9', p9);
  chs.w0.firstElementChild.style.opacity = v0; shade.style.opacity = Math.max(part(s, .5, 1), 0);
  if (p3 >= 1) chs.w0.style.visibility = 'hidden'; if (p9 >= 1) chs.w3.style.visibility = 'hidden';
  const p = p9 > 0 ? p9 : p3; beam.style.visibility = p > 0 && p < 1 ? 'visible' : 'hidden'; beam.style.transform = `translateX(${p * W - 1.5}px)`; beam.style.setProperty('--bc', p9 > 0 ? '#ffc045' : '#ff2a1a');
  hud.classList.toggle('on', s > .55);
  const st = [part(s, 0, T.end), part(s, T.end, T.siteB), part(s, T.siteB, T.afterB), part(s, T.afterB, T.stop)];
  steps.forEach((a, i) => { a.style.setProperty('--p', st[i]); const c = st[i] > 0 && !(st[i + 1] > 0); c ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); });
}
function tick() { if (!raf) raf = requestAnimationFrame(frame); }
let last = 0;
function frame(t) {
  raf = 0; const dt = Math.min(64, t - last || 16); last = t; const d = target - cur; cur = Math.abs(d) < .05 ? target : cur + d * (1 - Math.exp(-dt / 70));   // the picture eases, the page does not
  paint(cur); render(); if (cur !== target) tick();
}
function scrolled() { const s = (scrollY - top) / H; target = part(s, T.go, T.end) * (N - 1); if (s < T.stop + 2) tick(); if (scrollY > 4) start(); }
function measure() {
  const probe = stage.getBoundingClientRect(); H = probe.height; W = probe.width; top = story.getBoundingClientRect().top + scrollY;
  story.style.height = `${(T.stop + 1) * H}px`; const at = (id, v) => $(id).style.top = `${v * H}px`; at('#sapt-0', T.end + .15); at('#sapt-3', T.siteB + .15); at('#sapt-9', T.afterB + .2);
  const k = tall.matches ? 'p' : 'l'; if (k !== kind) { kind = k; imgs = []; hot.clear(); drawn = -1; if (started) { started = false; start(); } }
  scrolled();
}
function mode() {
  on = !calm.matches; R.classList.toggle('play', on);
  if (on) { if (!cv) { cv = document.createElement('canvas'); cv.className = 'reelcv'; cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d', { alpha: false }); hero.append(cv); }
    let w = 0; const re = () => { if (innerWidth !== w || Math.abs(stage.offsetHeight - H) > 2) { w = innerWidth; measure(); } }; mode.re = re; re(); }
  else { story.style.height = ''; $$('.ch, .ch figcaption, .ch picture, .shade, .dusk, h1, .hero-foot, .mark').forEach(e => e.removeAttribute('style')); heroGone(false); }
}
mode(); calm.addEventListener('change', mode);
addEventListener('scroll', () => on && scrolled(), { passive: true }); addEventListener('resize', () => on && mode.re());
['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(e => addEventListener(e, start, { passive: true, once: true }));
// stills of the room are fetched early enough to be there when the light line comes
new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); addEventListener('scroll', () => $$('.ch-room img').forEach(i => i.loading = 'eager'), { once: true, passive: true }); })).observe(stage);

/* ---------- the menu shows the section you are in ---------- */
// rooms and wall: what we do; weeks and comparison: how we work; questions: questions; the opening, the form and the footer belong to no button of the bar.
// on a phone the closed button names the section: its labels lie on top of each other, so the longest one sets a width that never changes
{ const parts = [['.rooms', '#camere'], ['.wall', '#camere'], ['.weeks', '#saptamani'], ['.cmp', '#saptamani'], ['.faq', '#intrebari'], ['.ask', '#oferta'], ['.foot', '']].map(([q, h]) => [$(q), h]);
  const bar = $('.links'), links = $$('a', bar), sel = document.createElement('span'), all = $$('.links a, .menu nav a');
  sel.className = 'sel'; sel.setAttribute('aria-hidden', 'true'); links.forEach(a => { const s = document.createElement('span'); s.textContent = a.textContent; sel.append(s); }); bar.append(sel);
  const btn = $('.menu summary'), names = $$('.now > span', btn), order = ['', '#camere', '#saptamani', '#intrebari', '#oferta'];
  const name = h => { const i = order.indexOf(h), a = $(`.menu nav a[href="${h || '-'}"]`); names.forEach((n, k) => n.classList.toggle('on', k === i)); btn.classList.toggle('at', i > 0);
    a ? btn.setAttribute('aria-label', tr('Meniu, secțiunea ', 'Menu, section ') + a.textContent) : btn.removeAttribute('aria-label'); };
  let now = '', held = null, timer = 0, r = 0, y = 0, waits = 0;
  const topic = line => { let h = ''; for (const [e, t] of parts) if (e.getBoundingClientRect().top <= line) h = t; return h; };
  const place = a => { const w = bar.offsetWidth; if (!w) return; sel.style.setProperty('--l', `${a.offsetLeft / w * 100}%`); sel.style.setProperty('--r', `${(w - a.offsetLeft - a.offsetWidth) / w * 100}%`); };
  const still = f => { sel.classList.add('still'); f(); sel.offsetWidth; sel.classList.remove('still'); };
  const mark = h => { if (h === now) return; now = h; name(h); all.forEach(a => a.getAttribute('href') === h ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    const a = links.find(a => a.getAttribute('href') === h); if (a) +getComputedStyle(sel).opacity > .05 ? place(a) : still(() => place(a)); sel.classList.toggle('on', !!a); };
  const follow = () => { r = 0; if (held === null) mark(topic(innerHeight * .42)); };
  const free = () => { held = null; clearTimeout(timer); follow(); };
  const settle = ms => { clearTimeout(timer); y = scrollY; timer = setTimeout(() => scrollY !== y ? settle(120) : topic(innerHeight * .42) === held || waits++ > 1 ? free() : settle(400), ms); };   // the scroll started by a click is over when the page rests at its section, or rests for long
  const hold = (h, w = 0) => { held = h; waits = w; mark(h); settle(500); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; const t = $(a.getAttribute('href')); t && hold(topic(t.getBoundingClientRect().top + 1)); });
  for (const e of ['wheel', 'touchmove']) addEventListener(e, () => held !== null && free(), { passive: true });
  addEventListener('keydown', e => held !== null && /^(Arrow|Page|Home|End| )/.test(e.key) && free());
  addEventListener('popstate', () => held === null && hold(now, 9));
  addEventListener('scroll', () => { if (held !== null) settle(160); else if (!r) r = requestAnimationFrame(follow); }, { passive: true });
  const again = () => { const a = links.find(a => a.getAttribute('href') === now); a && still(() => place(a)); follow(); };
  addEventListener('resize', again); addEventListener('pageshow', follow); document.fonts?.ready.then(again); follow(); }

/* ---------- rooms: list and plan show the same room ---------- */
{ const C = { living: [44.7, 40.9, 26.1, 11.3], dormitor: [44.7, 11.3, 26.1, 60.2], hol: [30.5, 12.7, 56.5, 31.7], baie: [28.1, 69, 56.5, 12.7], bucatarie: [7.4, 39.6, 70.5, 32], camera: [7.4, 13.3, 70.5, 61.2], debara: [7.4, 68.5, 72.8, 13.4] };
  const box = $('.plan-img'), lit = $('.lit', box), list = $$('.room-list details'), set = r => lit.style.setProperty('--c', C[r].map(v => v + '%').join(' '));
  const pick = r => { const d = list.find(d => d.dataset.room === (r === 'debara' ? 'hol' : r)); list.forEach(x => x.open = x === d); set(r); };
  list.forEach(d => d.addEventListener('toggle', () => d.open && set(d.dataset.room)));
  for (const [r, c] of Object.entries(C)) { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.style.cssText = `top:${c[0]}%;right:${c[1]}%;bottom:${c[2]}%;left:${c[3]}%`; b.addEventListener('click', () => pick(r)); box.append(b);
    b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(r)); }
  box.addEventListener('pointerleave', () => { const d = list.find(d => d.open); d && set(d.dataset.room); }); set('living'); }

/* ---------- wall: layers part as the section passes, a name isolates its layer ---------- */
{ const w = $('[data-wall]'), im = $$('img', w), bs = $$('.layers button'); let vis = false, r = 0, held = -1;
  const go = () => { r = 0; if (calm.matches) return; const b = w.getBoundingClientRect(), p = part(innerHeight * .95 - b.top, 0, innerHeight * .75), e = 1 - (1 - p) ** 3; im.forEach((x, i) => x.style.transform = `translate(${i * (1.6 + 22.8 * e)}%,${i * (.4 + 5.66 * e)}%)`); };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; vis && go(); }, { rootMargin: '10%' }).observe(w); addEventListener('scroll', () => { if (vis && !r) r = requestAnimationFrame(go); }, { passive: true });
  const pick = i => { w.classList.toggle('pick', i >= 0); im.forEach((x, k) => x.classList.toggle('on', k === i)); };
  bs.forEach((b, i) => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { held = held === i ? -1 : i; bs.forEach((x, k) => x.setAttribute('aria-pressed', k === held)); pick(held); });
    b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick(i)); b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && pick(held)); }); }

/* ---------- weeks: picture and number change with the step being read ---------- */
{ const reel = $('.reel'), li = $$('.weeks-list li'), box = $('.weeks-pic'); let r = 0, now = -1;
  reel.innerHTML = Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join('');
  const pics = li.map(x => { const c = $('img', x).cloneNode(); c.alt = ''; box.append(c); return c; });
  const go = () => { r = 0; let n = 0; li.forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight * .52) n = i; }); if (n === now) return; now = n;
    pics.forEach((p, i) => p.classList.toggle('on', i <= n)); reel.style.transform = `translateY(-${li[n].dataset.w * 10}%)`; };
  go(); addEventListener('scroll', () => { if (!r) r = requestAnimationFrame(go); }, { passive: true }); }

/* ---------- comparison ---------- */
$$('[data-cmp]').forEach(c => { const i = $('input', c), set = () => { c.style.setProperty('--x', i.value); i.setAttribute('aria-valuetext', tr(`${i.value}% înainte, ${100 - i.value}% după`, `${i.value}% before, ${100 - i.value}% after`)); }; i.addEventListener('input', set); set(); });

/* ---------- form: checks, answers, sends nothing ---------- */
{ const f = $('[data-form]'), m = $('#email'), er = $('#email-err'), done = $('[data-done]');
  const bad = () => { const t = !m.value.trim() ? tr('Scrie o adresă, de exemplu nume@example.com.', 'Write an address, for example name@example.com.') : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim()) ? tr('Adresa nu e completă. Verifică partea de după @.', 'The address is not complete. Check the part after the @.') : ''; er.textContent = t; t ? m.setAttribute('aria-invalid', 'true') : m.removeAttribute('aria-invalid'); return t; };
  m.addEventListener('input', () => er.textContent && bad());
  /* the field in use is always whole on screen, below the bar: label, field and error. Only the scroll position changes. A click moves the page only after the button is released */
  let down = false, late = 0, free = false; const V = window.visualViewport, head = $('.top');
  const whole = (how, again) => { const e = document.activeElement, w = f.contains(e) && e.closest('.f,fieldset,.btn'); if (!w) return;
    const b = w.getBoundingClientRect(), z = V && V.scale < 1.01, o = z ? V.offsetTop : 0, a = Math.max(o, head.offsetTop + head.offsetHeight), h = o + (z ? V.height : innerHeight) - a;
    if (b.top >= a + 8 && b.bottom <= a + h - 8 || again && (free || b.bottom < a || b.top > a + h)) return;   // whoever scrolled away stays away
    const d = b.top < a + 8 || b.height > h - 32 ? b.top - a - 16 : b.bottom - a - h + 16; scrollBy({ top: d, behavior: how }); };
  const show = how => { clearTimeout(late); requestAnimationFrame(() => whole(how)); late = setTimeout(() => whole(how, true), 450); };
  f.addEventListener('pointerdown', e => { down = e.pointerType === 'mouse'; if (down && e.target.matches('select')) { e.target.focus({ preventScroll: true }); whole('instant'); down = false; } });
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if (down) { down = false; show('auto'); } });
  for (const e of ['wheel', 'touchmove']) addEventListener(e, () => free = true, { passive: true });
  f.addEventListener('click', () => free = false);
  f.addEventListener('focusin', () => { free = false; down || show('instant'); }); V?.addEventListener('resize', () => free || show('instant'));
  const send = () => { done.textContent = ''; if (bad()) { m.focus(); return show('instant'); } f.reset(); done.textContent = tr('Gata, aici s-ar fi trimis cererea. Site-ul e demonstrativ, așa că nu am trimis și nu am păstrat nimic.', 'Done, this is where your request would be sent. This is a demo site, so nothing was sent and nothing was kept.'); done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'nearest' }); };
  $('[data-send]').addEventListener('click', send); f.addEventListener('submit', e => { e.preventDefault(); send(); }); f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); send(); } }); }
})();
