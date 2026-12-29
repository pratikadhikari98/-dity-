/* किताब पट्टी: जता पनि सार्न मिल्ने गोलो बटन; थिच्दा पट्टी खुल्ने */
(function () {
  var nav = document.getElementById('bookNav'); if (!nav) return;
  var css = document.createElement('style');
  css.textContent = '#bnFab{position:fixed;z-index:61;width:54px;height:54px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;cursor:grab;color:#935447;border:1px solid rgba(147,84,71,.5);background:linear-gradient(135deg,#f3edeb,#fffdfc 70%);box-shadow:0 6px 18px rgba(92,47,38,.28),inset 0 0 0 4px #fff}'
    + '#bnFab svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#bnFab.open{background:#935447;color:#fff}'
    + 'body #bookNav#bookNav{position:fixed!important;z-index:60;left:8px!important;right:8px!important;width:auto!important;max-width:480px!important;margin:0 auto!important;transform:none!important}'
    + 'body #bookNav#bookNav:not(.bnf-open){display:none!important}'
    + 'body #bookNav#bookNav .bn-row{background:#faf1ec!important}';
  document.head.appendChild(css);
  var fab = document.createElement('button');
  fab.type = 'button'; fab.id = 'bnFab'; fab.setAttribute('aria-label', 'किताब नियन्त्रण'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/></svg>';
  nav.parentNode.insertBefore(fab, nav);   // किताब पाना लुक्दा बटन पनि लुक्छ

  var KEY = 'bnFabPos', pos = null, start = null, moved = false;
  try { pos = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  function vw() { return document.documentElement.clientWidth; }
  function place() {
    var p = pos || { x: 1, y: .86 };      // अनुपातमा: स्क्रिन बदलिए पनि भित्रै रहन्छ
    fab.style.left = (8 + p.x * (vw() - 70)) + 'px';
    fab.style.top = (8 + p.y * (innerHeight - 70)) + 'px';
    if (!nav.classList.contains('bnf-open')) return;
    var r = fab.getBoundingClientRect(), up = r.top > innerHeight / 2;
    nav.style.setProperty('top', up ? 'auto' : (r.bottom + 8) + 'px', 'important');
    nav.style.setProperty('bottom', up ? (innerHeight - r.top + 8) + 'px' : 'auto', 'important');
  }
  function show(on) {
    nav.classList.toggle('bnf-open', on); nav.classList.remove('bn-hide');
    fab.classList.toggle('open', on); fab.setAttribute('aria-expanded', String(on)); place();
    if (on) window.dispatchEvent(new Event('resize'));   // zip स्लाइडरले चौडाइ नाप्न
  }
  fab.addEventListener('pointerdown', function (e) {
    var r = fab.getBoundingClientRect(); start = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; moved = false;
    fab.setPointerCapture(e.pointerId);
  });
  fab.addEventListener('pointermove', function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
    moved = true;
    var c = function (v) { return Math.max(0, Math.min(1, v)); };
    pos = { x: c((start.l + dx - 8) / (vw() - 70)), y: c((start.t + dy - 8) / (innerHeight - 70)) }; place();
  });
  fab.addEventListener('pointerup', function () {
    start = null;
    if (moved) { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {} }
  });
  fab.addEventListener('pointercancel', function () { start = null; });
  fab.addEventListener('click', function () { if (!moved) show(!nav.classList.contains('bnf-open')); moved = false; });
  document.addEventListener('pointerdown', function (e) {
    if (nav.classList.contains('bnf-open') && e.target !== fab && !fab.contains(e.target) && !nav.contains(e.target)) show(false);
  });
  window.addEventListener('resize', function () { place(); });
})();
