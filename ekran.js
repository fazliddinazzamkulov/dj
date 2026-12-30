/* Весь экран и новогодняя заставка: общая часть меню и игр.
   Заставка сама появляется через минуту без нажатий, двойное нажатие её убирает.
   Страница может задать window.saverBusy = () => true, пока заставку показывать нельзя. */
{
const WAIT = 60, TEXT = ['Жаңа жыл', 'құтты болсын!'], YEAR = '2027';
const MORE = 'Тағы бір рет басыңыз!'; // видно только после первого нажатия
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- весь экран ---------- */
// Игры открываются внутри меню, поэтому на весь экран разворачиваем самую верхнюю страницу: так режим не пропадает при переходах.
let top = document; try { if (parent.document) top = parent.document } catch {}
const isFull = () => !!top.fullscreenElement;
const full = on => { try { (on ? !isFull() && top.documentElement.requestFullscreen({ navigationUI: 'hide' }) : isFull() && top.exitFullscreen())?.catch?.(() => {}) } catch {} };
window.ekran = { full, isFull };
const bf = document.getElementById('bFull');
if (bf) {
  if (!top.fullscreenEnabled) bf.hidden = true;
  bf.onclick = () => full(!isFull());
  const paint = () => bf.classList.toggle('is-full', isFull());
  top.addEventListener('fullscreenchange', paint); paint();
  addEventListener('pagehide', () => top.removeEventListener('fullscreenchange', paint));
}

/* ---------- заставка ---------- */
if (!document.currentScript.hasAttribute('data-no-saver')) {
  const src = new URL('new-year.webp', document.currentScript.src).href;
  addEventListener('load', () => { new Image().src = src });
  const css = document.createElement('style');
  css.textContent = `
#nye{position:fixed;inset:0;z-index:9999;background:#014b39;color:#fff;overflow:hidden;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:0;animation:nyIn 1s both;transition:transform .8s cubic-bezier(.7,0,.25,1)}
#nye.go{transform:translateY(-103%)}@keyframes nyIn{from{opacity:0}}
#nye>svg,#nye canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#nye>svg.gl{height:9vh;min-height:58px;overflow:visible}
#nye .tx{position:absolute;z-index:1;inset:9% 0 19%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:900 min(6.700vw,13.300vh)/1.06 Montserrat,system-ui,sans-serif;letter-spacing:-.02em}
#nye .yr{font-size:2.150em;line-height:.95;display:flex;gap:.035em;letter-spacing:0}#nye .yr i{font-style:normal}
#nye .hint{position:absolute;bottom:0;visibility:hidden;font:600 max(18px,min(1.900vw,3.700vh))/1.2 Onest,system-ui,sans-serif;letter-spacing:0;background:#ffc531;color:#07301f;border-radius:99px;padding:.75em 1.5em}
#nye.one .hint{visibility:visible}
#nye .w{fill:#07382b;opacity:0}#nye .sm{fill:#dcebf0}
@media(max-aspect-ratio:1/1){#nye .tx{font-size:min(10.500vw,9vh)}}
@media(prefers-reduced-motion:no-preference){
#nye .yr i{animation:nyHop 5s calc(1s + var(--i)*.13s) infinite}@keyframes nyHop{0%,16%,to{transform:none}6%{transform:translateY(-.13em) rotate(-3deg)}11%{transform:scale(1.04,.95)}}
#nye.one .hint{animation:nyPop .35s}@keyframes nyPop{40%{transform:scale(1.14)}}
#nye .w{animation:nyWin 14s var(--d) infinite steps(1)}@keyframes nyWin{0%,to{opacity:0}45%,70%{opacity:1}71%{opacity:0}}
#nye .sm{animation:nySm 5s var(--d) infinite linear;transform-box:fill-box;transform-origin:center;opacity:0}@keyframes nySm{0%{opacity:0;transform:none}12%{opacity:.75}to{opacity:0;transform:translate(26px,-92px) scale(3)}}
#nye .b{animation:nyB 2.200s infinite steps(1)}#nye .b:nth-of-type(even){animation-delay:-1.100s}@keyframes nyB{0%,to{opacity:1}50%{opacity:.38}}
}`;
  document.head.append(css);

  let box = null, last = performance.now(), back = null, lock = null;
  const act = () => { last = performance.now() };
  for (const e of ['pointerdown', 'keydown', 'wheel', 'input', 'touchstart']) addEventListener(e, act, { capture: true, passive: true });
  const busy = () => !!document.querySelector('dialog[open]') || !!window.saverBusy?.();
  setInterval(() => { if (box) return; if (busy()) act(); else if (performance.now() - last >= WAIT * 1000) show() }, 500);

  // Пока висит заставка, компьютер не должен гасить экран.
  const awake = async () => { try { if (box && !document.hidden) lock = await navigator.wakeLock?.request('screen'); if (!box) lock?.release() } catch {} };
  document.addEventListener('visibilitychange', awake);

  function garland(s) {
    const W = innerWidth, k = Math.max(1, innerHeight / 900), n = Math.max(3, Math.round(W / 260 / k)), d = W / n, C = ['#ffc531', '#e8392e', '#c8f050', '#ffb0ce', '#fff']; let p = 'M0 6', b = '';
    for (let i = 0; i < n; i++) { p += `Q${(i + .5) * d} ${66 * k} ${(i + 1) * d} 6`; for (let j = 0; j < 4; j++) { const t = (j + .5) / 4, x = (i + t) * d, y = 6 + 2 * (66 * k - 6) * t * (1 - t); b += `<path d="M${x - 5 * k} ${y - 2}h${10 * k}v${9 * k}h${-10 * k}z" fill="#07301f"/><circle class="b" cx="${x}" cy="${y + 16 * k}" r="${10 * k}" fill="${C[(i * 4 + j) % 5]}"/>` } }
    s.innerHTML = `<path d="${p}" fill="none" stroke="#07301f" stroke-width="${4 * k}"/>` + b;
  }

  /* снег: точки сзади, узорные снежинки спереди */
  let F = [], cx, W, H, px = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const flake = y => { const big = Math.random() < .3, z = Math.max(.7, H / 900); return { x: rnd(0, W), y: y ?? -40, big, r: (big ? rnd(9, 24) : rnd(1.8, 5)) * z, v: (big ? rnd(.7, 1.5) : rnd(.45, 1.1)) * z, a: rnd(0, 6), w: rnd(-.012, .012), s: rnd(0, 6), sw: rnd(.2, .7) * z } };
  function size() {
    if (!box) return; const c = box.querySelector('canvas'), q = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; c.width = W * q; c.height = H * q; cx = c.getContext('2d'); cx.scale(q, q);
    F = Array.from({ length: Math.min(150, W * H / 11000 | 0) }, () => flake(rnd(-40, H))); garland(box.querySelector('.gl')); draw(0);
  }
  const burst = (x, y, n) => { if (calm) return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(3, 15); F.push({ ...flake(), x, y, big: i % 3 > 0, r: i % 3 ? rnd(9, 26) : rnd(3, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: rnd(-.15, .15), one: 1 }) } };
  function draw(k) {
    cx.clearRect(0, 0, W, H); cx.strokeStyle = cx.fillStyle = '#fff'; cx.lineCap = 'round';
    F = F.filter(f => !(f.one && f.y > H + 40));
    for (const f of F) {
      if (f.vx !== undefined) { f.x += f.vx * k; f.y += f.vy * k; f.vx *= .95 ** k; f.vy *= .95 ** k }
      f.y += f.v * k; f.s += .02 * k; f.x += Math.sin(f.s) * f.sw * k; f.a += f.w * k;
      if (!f.one && f.y > H + 40) Object.assign(f, flake());
      if (!f.big) { cx.globalAlpha = .85; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); continue }
      cx.globalAlpha = .95; cx.save(); cx.translate(f.x, f.y); cx.rotate(f.a); cx.lineWidth = Math.max(1.6, f.r * .15); cx.beginPath();
      for (let i = 0; i < 6; i++) { cx.rotate(Math.PI / 3); cx.moveTo(0, 0); cx.lineTo(0, f.r); for (const m of [.45, .75]) { const l = f.r * (.95 - m) * .62; cx.moveTo(-l, f.r * m + l); cx.lineTo(0, f.r * m); cx.lineTo(l, f.r * m + l) } }
      cx.stroke(); cx.restore();
    }
  }
  function loop(t) { if (!box) return; draw(Math.min((t - px) / 16.7, 3)); px = t; requestAnimationFrame(loop) }

  function show() {
    if (box) return; back = document.activeElement;
    box = document.createElement('div'); box.id = 'nye'; box.tabIndex = -1; box.setAttribute('role', 'button'); box.setAttribute('aria-label', `${YEAR}. ${TEXT.join(' ')}`);
    const win = (x, y, d) => `<path class="w" style="--d:${d}s" d="M${x} ${y}h18v24h-18z"/>`, puff = (x, y) => [0, 1, 2].map(i => `<circle class="sm" style="--d:${-i * 1.67}s" cx="${x}" cy="${y}" r="8"/>`).join('');
    box.innerHTML = `<svg viewBox="0 0 1672 941" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${puff(424, 736)}${puff(1192, 760)}<image href="${src}" width="1672" height="941"/></svg><svg class="gl" aria-hidden="true"></svg>
<div class="tx" aria-hidden="true"><div class="yr">${[...YEAR].map((c, i) => `<i style="--i:${i};color:${['#ffc531', '#ff6a5c', '#c8f050', '#ffb0ce'][i % 4]}">${c}</i>`).join('')}</div>${TEXT.map(t => `<div>${t}</div>`).join('')}<div class="hint">${MORE}</div></div><canvas aria-hidden="true"></canvas>`;
    document.body.append(box); size(); box.focus({ preventScroll: true }); awake();
    if (!calm) { px = performance.now(); requestAnimationFrame(loop) }
    let first = 0, un;
    box.onclick = e => {
      if (box.classList.contains('go')) return; const n = performance.now();
      if (n - first < 700) return hide(e); first = n; burst(e.clientX, e.clientY, 16);
      box.classList.remove('one'); box.offsetWidth; box.classList.add('one'); clearTimeout(un);
      un = setTimeout(() => { box?.classList.remove('one') }, 1600);
    };
  }
  function hide(e) {
    if (e?.clientX) burst(e.clientX, e.clientY, 60); full(true); act();
    const b = box; b.classList.add('go'); setTimeout(() => { b.remove(); box = null; act(); awake(); back?.focus?.({ preventScroll: true }) }, calm ? 60 : 820);
  }
  addEventListener('resize', size);
  // Кнопка «Фон»: заставка сразу, не дожидаясь минуты.
  const bs = document.getElementById('bFon'); if (bs) bs.onclick = () => { full(true); show() };
  addEventListener('keydown', e => { if (!box || e.key.startsWith('F') || e.key === 'Escape') return; e.stopImmediatePropagation(); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat && !box.classList.contains('go')) hide() } }, true);
}
}
