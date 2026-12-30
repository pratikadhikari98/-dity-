/* किताब नियन्त्रण: शास्त्री पोर्टलको जस्तै कुनामा टाँसिने गोलो ☰ बटन र लहरै खुल्ने सूची */
(function () {
  var nav = document.getElementById('bookNav'); if (!nav) return;
  var SLIDER = false;   // पाना slider अहिले लुकाइएको; पछि true गर्दा फर्किन्छ
  var css = document.createElement('style');
  css.textContent = [
    // पट्टीबाट पाना सार्ने slider मात्र; बाँकी बटन लहरे सूचीमा
    'body #bookNav#bookNav:not(.bnf-open){display:none!important}',
    'body #bookNav#bookNav{position:fixed!important;z-index:60;max-width:340px!important;margin:0!important;transform:none!important}',
    'body #bookNav#bookNav .bn-row>:not(.bn-zip){display:none!important}body #bookNav#bookNav .bn-row::before,body #bookNav#bookNav .bn-row::after{display:none}',
    'body #bookNav#bookNav .bn-row{background:#faf1ec!important;padding-left:14px;padding-right:14px}',
    'body #bookNav#bookNav .bn-zip-pull svg{transform:rotate(-90deg)}',

    '.nav-fab{position:fixed;z-index:61;--fm:14px;-webkit-tap-highlight-color:transparent}',
    '.nav-fab[data-corner$="r"]{right:var(--fm)}.nav-fab[data-corner$="l"]{left:var(--fm)}',
    '.nav-fab[data-corner^="b"]{bottom:calc(var(--fm) + env(safe-area-inset-bottom,0px))}.nav-fab[data-corner^="t"]{top:64px}',
    '.nav-fab.snapping{transition:left .3s cubic-bezier(.34,1.4,.64,1),top .3s cubic-bezier(.34,1.4,.64,1)}',
    '.nav-fab-btn{width:54px;height:54px;border-radius:50%;border:1px solid rgba(147,84,71,.45);padding:0;margin:0;position:relative;display:flex;align-items:center;justify-content:center;cursor:grab;color:#935447;touch-action:none;user-select:none;-webkit-user-select:none;background:linear-gradient(135deg,#f3edeb,#fffdfc 70%);box-shadow:0 8px 20px -6px rgba(92,47,38,.35),inset 0 0 0 4px #fff;transition:transform .25s}',
    '.nav-fab.dragging .nav-fab-btn{transform:scale(1.12);cursor:grabbing}',
    '.nav-fab svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
    '.nav-fab-i{position:absolute;display:flex;transition:transform .3s,opacity .2s}.nav-fab-i-close{opacity:0;transform:rotate(-90deg) scale(.6)}',
    '.nav-fab.open .nav-fab-i-menu{opacity:0;transform:rotate(90deg) scale(.6)}.nav-fab.open .nav-fab-i-close{opacity:1;transform:none}',
    '.nav-fab-menu{position:absolute;display:flex;flex-direction:column;gap:10px}.nav-fab-menu[hidden]{display:none}',
    '.nav-fab[data-corner^="b"] .nav-fab-menu{bottom:calc(100% + 12px)}.nav-fab[data-corner^="t"] .nav-fab-menu{top:calc(100% + 12px)}',
    '.nav-fab[data-corner$="r"] .nav-fab-menu{right:0;align-items:flex-end}.nav-fab[data-corner$="l"] .nav-fab-menu{left:0;align-items:flex-start}',
    '.nav-fab-item{display:flex;align-items:center;gap:10px;padding:7px;border:1px solid #ead9d2;border-radius:16px;cursor:pointer;color:#3d251f;font:inherit;font-size:.86rem;font-weight:700;white-space:nowrap;background:linear-gradient(135deg,#faf1ec,#fff);box-shadow:3px 3px 8px -1px rgba(92,47,38,.18),8px 8px 16px -5px rgba(92,47,38,.18);}',
    '.nav-fab-ico{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;color:#935447;background:#faf1ec;box-shadow:inset 2px 2px 4px rgba(92,47,38,.14),inset -2px -2px 4px #fff}',
    '.nav-fab-item.on .nav-fab-ico svg{fill:currentColor}',
    'body #bookNav#bookNav{padding:0!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}body #bookNav#bookNav::before,body #bookNav#bookNav::after{display:none!important}',
    'body #bookNav#bookNav .bn-row{min-height:0!important;padding:0 6px!important;margin:0!important;height:36px;background:#faf1ec!important;border:1px solid rgba(151,85,72,.45)!important;border-radius:12px!important;box-shadow:0 4px 12px -4px rgba(92,47,38,.3)!important}body #bookNav#bookNav .bn-zip{height:34px}',
    'body #bookNav#bookNav .bn-zip-track{border-radius:8px;border:1px solid rgba(151,85,72,.45);background-color:#fffdfc}body #bookNav#bookNav .bn-zip-fill{border-radius:7px 0 0 7px}',
    'body #bookNav#bookNav .bn-zip-pull{width:36px;height:30px;margin-top:-15px;border-radius:10px;border:1px solid transparent;border-color:rgba(151,85,72,.14) rgba(151,85,72,.45) rgba(151,85,72,.55) rgba(151,85,72,.14);background:linear-gradient(135deg,#f3edeb,#fffdfc 70%);box-shadow:inset 3px 3px 6px rgba(92,47,38,.11),inset -2px -2px 3px #fff,0 0 0 1px #fff,0 4px 10px -4px rgba(92,47,38,.35)}',
    '.nav-fab .nav-fab-item,.nav-fab .nav-fab-btn{color:#935447;border:1px solid transparent;border-color:rgba(151,85,72,.14) rgba(151,85,72,.45) rgba(151,85,72,.55) rgba(151,85,72,.14);background:linear-gradient(135deg,#f3edeb,#fffdfc 70%);box-shadow:inset 3px 3px 6px rgba(92,47,38,.11),inset -2px -2px 3px #fff,0 0 0 1px #fff,0 4px 10px -4px rgba(92,47,38,.35)}',
    '@keyframes navFabIn{from{opacity:0;transform:translateY(14px) scale(.85)}}',
    '@media(prefers-reduced-motion:reduce){.nav-fab-item,.nav-fab-i,.nav-fab-btn{animation:none;transition:none}}'
  ].join('');
  document.head.appendChild(css);

  var box = document.createElement('div'); box.className = 'nav-fab';
  box.innerHTML = '<div class="nav-fab-menu" hidden></div><button type="button" class="nav-fab-btn" aria-label="किताब मेनु" aria-expanded="false">'
    + '<span class="nav-fab-i nav-fab-i-menu"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg></span>'
    + '<span class="nav-fab-i nav-fab-i-close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span></button>';
  nav.parentNode.insertBefore(box, nav);   // किताब पाना लुक्दा बटन पनि लुक्छ
  var menu = box.firstChild, btn = box.lastChild;

  [['bnPrev', 'अघिल्लो पाना'], ['bnNext', 'अर्को पाना'], ['bnNavi', 'स्कन्ध · अध्याय · श्लोक'], ['bnMark', 'बुकमार्क']].forEach(function (x) {
    var src = document.getElementById(x[0]); if (!src) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nav-fab-item'; b.dataset.for = x[0];
    b.innerHTML = '<span class="nav-fab-ico">' + src.querySelector('svg').outerHTML + '</span>';
    b.setAttribute('aria-label', x[1]); b.title = x[1];
    b.addEventListener('click', function () {
      src.click();
      if (x[0] === 'bnNavi') show(false); else sync();   // पाना पल्टाउँदा सूची खुलै रहन्छ
    });
    menu.appendChild(b);
  });
  function place() {   // ठाडो (९०° घुमाइएको) slider आइकनहरूको छेउमा
    var m = menu.getBoundingClientRect(), right = corner[1] === 'r', L = Math.max(220, Math.round(m.height));
    var set = function (p, v) { nav.style.setProperty(p, v, 'important'); };
    set('width', L + 'px'); set('right', 'auto'); set('bottom', 'auto');
    var H = nav.offsetHeight, cx = right ? m.left - 8 - H / 2 : m.right + 8 + H / 2;
    var cy = corner[0] === 'b' ? m.bottom - L / 2 : m.top + L / 2;
    set('left', (cx - L / 2) + 'px'); set('top', (cy - H / 2) + 'px'); set('transform', 'rotate(90deg)');
  }
  function sync() {
    var m = menu.querySelector('[data-for="bnMark"]');
    if (m) m.classList.toggle('on', document.getElementById('bnMark').classList.contains('is-on'));
  }
  function show(on) {
    menu.hidden = !on; box.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); nav.classList.toggle('bnf-open', on && SLIDER); nav.classList.remove('bn-hide');
    if (on) { sync(); if (SLIDER) { place(); window.dispatchEvent(new Event('resize')); } }
  }

  var KEY = 'bnFabCorner', corner = 'br', start = null, moved = false;
  try { var k = localStorage.getItem(KEY); if (/^[tb][lr]$/.test(k)) corner = k; } catch (e) {}
  box.dataset.corner = corner;
  btn.addEventListener('pointerdown', function (e) {
    var r = box.getBoundingClientRect(); start = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; moved = false;
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener('pointermove', function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
    moved = true; show(false); box.classList.add('dragging'); box.classList.remove('snapping');
    box.style.right = box.style.bottom = 'auto';
    box.style.left = Math.max(4, Math.min(innerWidth - 58, start.l + dx)) + 'px';
    box.style.top = Math.max(4, Math.min(innerHeight - 58, start.t + dy)) + 'px';
  });
  function end() {
    if (!start) return; start = null;
    if (!moved) return;
    box.classList.remove('dragging');
    var r = box.getBoundingClientRect();
    corner = (r.top + 27 < innerHeight / 2 ? 't' : 'b') + (r.left + 27 < innerWidth / 2 ? 'l' : 'r');
    var w = document.documentElement.clientWidth;
    box.classList.add('snapping');
    box.style.left = (corner[1] === 'l' ? 14 : w - 68) + 'px';
    box.style.top = (corner[0] === 't' ? 64 : innerHeight - 68) + 'px';
    setTimeout(function () { box.classList.remove('snapping'); box.removeAttribute('style'); box.dataset.corner = corner; }, 320);
    try { localStorage.setItem(KEY, corner); } catch (e) {}
  }
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('click', function () { if (!moved) show(menu.hidden); moved = false; });
  // पोर्टलमा जस्तै: बाहिर स्क्रोल गर्दा बन्द
  ['wheel', 'touchmove'].forEach(function (t) { document.addEventListener(t, function (e) { if (!menu.hidden && !box.contains(e.target) && !nav.contains(e.target)) show(false); }, { passive: true }); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target) && !e.target.closest('#bookNav')) show(false); });
})();
