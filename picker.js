// फोनको कालो native <select> सूचीको सट्टा साइटकै डिजाइनको सूची
(function () {
    'use strict';
    var css = document.createElement('style');
    css.textContent =
        '.pk-back{position:fixed;inset:0;z-index:2147483000;background:rgba(36,20,16,.4);display:flex;align-items:flex-end;justify-content:center}' +
        '.pk{width:100%;max-width:460px;max-height:70vh;display:flex;flex-direction:column;background:#fffaf7;color:#241a16;border-radius:24px 24px 0 0;box-shadow:0 -10px 40px -12px #5c2f26;font-family:Eczar,"Noto Serif Devanagari",serif;padding-bottom:env(safe-area-inset-bottom,0px)}' +
        '.pk h4{margin:0;padding:14px 18px 10px;font-size:1.05rem;color:#8b0000;border-bottom:1px solid #f0ddd3}' +
        '.pk-custom{display:flex;gap:8px;padding:10px 10px 2px}.pk-custom input{flex:1;min-width:0;min-height:46px;padding:0 14px;border:1px solid #e3c9b8;border-radius:14px;font:inherit;background:#fff;color:#241a16}' +
        '.pk .pk-custom button{min-height:46px;padding:0 18px;border:0;border-radius:14px;background:#8b0000;color:#fff;font:inherit}' +
        '.pk-list{overflow:auto;padding:8px 10px 14px;display:grid;gap:6px}.pk-list.pk-grid{grid-template-columns:repeat(5,1fr)}' +
        '.pk .pk-list button{width:100%;margin:0;min-height:46px;padding:8px 14px;border:1px solid #efe3dd;border-radius:14px;background:#fff;color:#241a16;font:inherit;font-size:1rem;text-align:left;cursor:pointer}' +
        '.pk .pk-grid button{text-align:center;padding:8px 0}' +
        '.pk .pk-list button.on{background:#8b0000;border-color:#8b0000;color:#fff;font-weight:700}' +
        '.pk .pk-list button:disabled{opacity:.4}';
    document.head.appendChild(css);

    function open(sel) {
        var back = document.createElement('div'), box = document.createElement('div'), list = document.createElement('div');
        var title = document.createElement('h4'), opts = Array.prototype.slice.call(sel.options);
        back.className = 'pk-back'; box.className = 'pk'; box.lang = 'hi'; box.setAttribute('role', 'dialog');
        var label = sel.labels && sel.labels[0];
        title.textContent = sel.getAttribute('aria-label') || (label && !label.contains(sel) && label.textContent.trim()) || 'छान्नुहोस्';
        var numeric = opts.length > 8 && opts.every(function (o) { return !o.value || !isNaN(o.value); });
        list.className = 'pk-list' + (numeric ? ' pk-grid' : '');
        function close() { back.remove(); document.removeEventListener('keydown', key, true); }
        function key(e) { if (e.key === 'Escape') close(); }
        opts.forEach(function (o, i) {
            if (o.hidden || o.hasAttribute('data-ph') || (!o.value && o.textContent === title.textContent)) return;
            var b = document.createElement('button'); b.type = 'button'; b.textContent = o.textContent; b.disabled = o.disabled;
            if (sel.dataset.current ? o.value === sel.dataset.current : i === sel.selectedIndex) b.className = 'on';
            b.addEventListener('click', function () {
                close();
                if (sel.selectedIndex === i && !sel.dataset.custom) return;
                sel.selectedIndex = i;
                sel.dispatchEvent(new Event('input', { bubbles: true }));
                sel.dispatchEvent(new Event('change', { bubbles: true }));
            });
            list.appendChild(b);
        });
        var extra = null;
        if (sel.dataset.custom) {
            extra = document.createElement('div'); extra.className = 'pk-custom';
            var input = document.createElement('input'), ok = document.createElement('button');
            input.type = 'text'; input.inputMode = 'numeric'; input.placeholder = 'आफैँ टाइप गर्नुहोस् (०–२००)';
            input.setAttribute('aria-label', title.textContent + ' टाइप गर्ने'); input.value = sel.dataset.current || '';
            ok.type = 'button'; ok.textContent = 'लगाउने';
            var apply = function () {
                var v = input.value.trim().replace(/[०-९]/g, function (d) { return '०१२३४५६७८९'.indexOf(d); });
                if (!/^\d+(\.\d+)?$/.test(v) || +v > 200) { input.value = ''; input.placeholder = '० देखि २०० सम्मको अंक'; return; }
                close();
                sel.dispatchEvent(new CustomEvent('pick-custom', { detail: String(+v) }));
            };
            ok.addEventListener('click', apply);
            input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
            extra.append(input, ok);
        }
        // सूचीमा थिच्दा सम्पादकको select गरिएको पाठ नहटोस्
        box.addEventListener('mousedown', function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
        back.addEventListener('click', function (e) { if (e.target === back) close(); });
        document.addEventListener('keydown', key, true);
        box.append(title); if (extra) box.append(extra); box.append(list); back.appendChild(box); document.body.appendChild(back);
        var on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'center' });
    }

    function target(e) {
        var s = e.target.closest && e.target.closest('select');
        return s && !s.multiple && !s.disabled && !(s.size > 1) ? s : null;
    }
    document.addEventListener('mousedown', function (e) { if (target(e)) e.preventDefault(); }, true);
    document.addEventListener('click', function (e) { var s = target(e); if (s) { e.preventDefault(); open(s); } }, true);
    document.addEventListener('keydown', function (e) {
        var s = target(e);
        if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(s); }
    }, true);
})();
