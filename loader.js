/* Skyline loader. Add to the <head> of every page, after loader.css, with no defer or async. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('sl-seen') === '1'; } catch (e) {}
  const quick = seen || reduce; // full boarding screen once per visit, a quick curtain after that

  const PLANE = 'M16,0 L4,-2 L-4,-15 L-8,-15 L-4,-2 L-10,-2 L-13,-6 L-16,-6 L-14,0 L-16,6 L-13,6 L-10,2 L-4,2 L-8,15 L-4,15 L4,2 Z';
  const ROUTE = 'M8,104 C70,104 120,24 312,16';

  function make(q) {
    const el = document.createElement('div');
    el.id = 'sky-loader';
    if (q) el.classList.add('sl-quick');
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', 'Loading Skyline International Airport');
    el.innerHTML = `<div class="sl-in">
      <div class="sl-brand"><svg viewBox="-18 -18 36 36" aria-hidden="true"><path fill="#fff" d="${PLANE}"/></svg><span>Skyline International Airport</span></div>
      <svg class="sl-arc" viewBox="0 0 320 120" aria-hidden="true">
        <path d="${ROUTE}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-dasharray="3 10" stroke-linecap="round"/>
        <path class="sl-route" d="${ROUTE}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <g class="sl-plane"><path transform="scale(1.1)" fill="#fff" d="${PLANE}"/></g>
      </svg>
      <div class="sl-foot"><b class="sl-pct"><span class="sl-n">0</span><i>%</i></b><span class="sl-st">Checking in</span></div>
    </div>`;
    root.appendChild(el);

    const route = el.querySelector('.sl-route'), len = route.getTotalLength();
    const plane = el.querySelector('.sl-plane'), n = el.querySelector('.sl-n'), st = el.querySelector('.sl-st');
    route.style.strokeDasharray = len;
    function render(v) {
      const at = len * v / 100;
      const a = route.getPointAtLength(Math.max(0, at - 1)), b = route.getPointAtLength(at);
      plane.setAttribute('transform', `translate(${b.x},${b.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`);
      route.style.strokeDashoffset = len - at;
      n.textContent = Math.round(v);
      const s = v < 25 ? 'Checking in' : v < 55 ? 'Going through security' : v < 85 ? 'Boarding' : 'Taking off';
      if (st.textContent !== s) st.textContent = s;
    }
    render(0);
    return { el, render };
  }

  // ---- arriving: progress follows the real page load, with a minimum time so it never flashes ----
  const L = make(quick);
  const MIN = quick ? 450 : 1800, MAX = 7000, k = quick ? 0.25 : 0.1;
  const t0 = performance.now();
  let loaded = document.readyState === 'complete', v = 0, done = false;
  addEventListener('load', () => { loaded = true; });

  function finish() {
    if (done) return;
    done = true;
    try { sessionStorage.setItem('sl-seen', '1'); } catch (e) {}
    L.el.classList.add('sl-out');
    // pages can start their own entrance animations from this
    setTimeout(() => { window.skylineReady = true; dispatchEvent(new Event('skyline:ready')); }, reduce ? 0 : 200);
    setTimeout(() => L.el.remove(), reduce ? 400 : 1200);
  }

  function tick(now) {
    if (done) return;
    const t = now - t0;
    const target = (loaded || t > MAX) && t >= MIN ? 100 : Math.min(88, Math.max(0, t / MIN) * 88);
    v += (target - v) * k;
    if (target === 100 && v > 99.4) { L.render(100); finish(); return; }
    L.render(v);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(() => { L.render(100); finish(); }, MAX + 2000); // safety net if animation frames are paused

  // ---- leaving: curtain rises from the bottom, the next page's loader lifts it away ----
  let leaving = false;
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const raw = a.getAttribute('href');
    if (!raw || raw.startsWith('#') || raw.startsWith('javascript:')) return;
    const u = new URL(a.href, location.href);
    if (u.protocol !== location.protocol || u.host !== location.host) return;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return;
    if (reduce) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    document.querySelectorAll('#sky-loader').forEach(x => x.remove());
    const c = make(true);
    c.el.classList.add('sl-leave');
    c.el.offsetWidth; // commit the start position before animating
    c.el.classList.add('sl-go');
    setTimeout(() => { location.href = u.href; }, 640);
  });

  // coming back with the browser's back button: don't leave the curtain up
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    leaving = false;
    document.querySelectorAll('#sky-loader').forEach(x => x.remove());
  });
})();