// भागवतको किताबमुनि चुनिएको श्लोकको अन्वय र व्याख्या (BH.cur.verses बाट) + श्लोकको पाउ एउटै लाइनमा अटाउने
(function () {
    'use strict';
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;

    var css = document.createElement('style');
    css.textContent =
        '.bh-panel{max-width:620px;margin:14px auto 0;box-sizing:border-box;color:#241a16;text-align:left;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;line-height:1.9}' +
        // बक्स लेअर: हरेक भाग आफ्नै कार्डमा, दुवै छेउ छुने पूरा चौडाइ
        '.bh-card{box-sizing:border-box;width:100%;background:#fff;border:1px solid #ecd4c9;border-radius:16px;padding:14px 16px;margin:0 0 12px;box-shadow:0 2px 10px -4px rgba(92,47,38,.28)}' +
        '.bh-card h3{margin:0 0 6px;color:#5c2f26;font-size:1.15rem;line-height:1.5}' +
        '.bh-head{padding:10px 12px}' +
        '.bh-head-row{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
        '.bh-head-title{flex:1;text-align:center;color:#5c2f26;font-weight:700;font-size:1.1rem;line-height:1.4}.bh-head-title small{display:block;color:#7a5a52;font-weight:500;font-size:.8rem}' +
        '.bh-head-links{display:flex;justify-content:space-between;gap:8px;margin-top:8px;border-top:1px solid #f0ddd3;padding-top:8px}' +
        '.bh-link{border:0;background:none;color:#935447;font:inherit;font-size:.9rem;padding:2px 4px;cursor:pointer}.bh-link:disabled{opacity:.35;cursor:default}' +
        '.bh-range{display:inline-block;margin:0 0 10px;padding:1px 10px;border-radius:12px;background:#f0ddd3;color:#5c2f26;font-size:.8rem}' +
        '.bh-anvaya{color:#935447;line-height:1.9;text-align:justify;text-justify:inter-word}' +
        '.bh-text{text-align:justify;text-justify:inter-word}.bh-text p{margin:0 0 .8em;text-align:inherit}.bh-text img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}' +
        '.bh-empty{color:#7a5a52;font-size:.92rem;text-align:center;margin:0}' +
        // व्याख्या: साइडबाट सर्ने (swipe / तीर / नाम)
        '.bh-cmt-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}' +
        '.bh-nav{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:1px solid #d9b8ab;background:#fdf8f5;color:#5c2f26;font:inherit;font-size:1.5rem;line-height:1;padding:0;cursor:pointer}' +
        '.bh-nav:disabled{opacity:.35;cursor:default}.bh-count{color:#7a5a52;font-size:.9rem;text-align:center}' +
        '.bh-chips{display:flex;gap:8px;overflow-x:auto;margin:0 0 10px;padding-bottom:4px;scrollbar-width:none}.bh-chips::-webkit-scrollbar{display:none}' +
        '.bh-chip{flex:0 0 auto;max-width:15em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #d9b8ab;background:#fff;color:#5c2f26;border-radius:999px;padding:3px 12px;font:inherit;font-size:.85rem;line-height:1.7;cursor:pointer}' +
        '.bh-chip.on{background:#5c2f26;border-color:#5c2f26;color:#fff}' +
        '.bh-cm{position:relative}.bh-title-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding-bottom:12px;border-bottom:1px solid #f0ddd3}.bh-title-row h3{flex:1;min-width:0;margin:0}' +
        '.bh-more{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;border:1px solid #e3c9bd;background:linear-gradient(#fffaf7,#f7e8e0);color:#5c2f26;border-radius:999px;padding:5px 8px 5px 11px;font:inherit;font-size:.78rem;line-height:1;cursor:pointer;box-shadow:0 2px 6px -2px rgba(92,47,38,.35);transition:background .2s,transform .15s}.bh-more:active{transform:scale(.95)}.bh-more svg{width:18px;height:18px;display:block;transition:transform .25s}.bh-more[aria-expanded=true]{background:#5c2f26;border-color:#5c2f26;color:#fff}.bh-more[aria-expanded=true] svg{transform:rotate(180deg)}.bh-more b{font-weight:700;background:#935447;color:#fff;border-radius:999px;min-width:18px;height:18px;line-height:18px;text-align:center;font-size:.72rem}' +
        '.bh-menu{position:absolute;z-index:5;right:12px;top:58px;max-width:calc(100% - 24px);max-height:60vh;overflow:auto;background:#fff;border:1px solid #d9b8ab;border-radius:12px;box-shadow:0 8px 24px -6px rgba(92,47,38,.4);padding:4px}' +
        '.bh-menu-it{display:block;width:100%;text-align:left;border:0;background:none;color:#5c2f26;font:inherit;font-size:.9rem;line-height:1.5;padding:7px 12px;border-radius:8px;cursor:pointer}.bh-menu-it:hover,.bh-menu-it.on{background:#f0ddd3}' +
        '.bh-track{display:flex;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;transition:height .25s ease}.bh-track::-webkit-scrollbar{display:none}' +
        '.bh-slide{flex:0 0 100%;min-width:0;box-sizing:border-box;scroll-snap-align:start}';
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function dev(n) { return String(n).replace(/[0-9]/g, function (d) { return '०१२३४५६७८९'.charAt(d); }); }

    var panel = el('div', 'bh-panel'); panel.lang = 'hi'; panel.hidden = true;
    var section = document.getElementById('bookEmbedSection');
    if (section) section.appendChild(panel);

    // कोष्ठकभित्रको खाली ठाउँ हटाउने — "(" लाइनको अन्त्यमा वा ")" सुरुमा एक्लो नपर्न
    function tidy(t) { return String(t).replace(/([(\[{])\s+/g, '$1').replace(/\s+([)\]}])/g, '$1'); }
    function tidyNodes(root) {
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) n.nodeValue = tidy(n.nodeValue);
    }
    // admin एडिटरले बनाएको पाठ: खाली लाइनले अनुच्छेद छुट्याउँछ, एउटा नयाँ लाइन = <br>; <b>, रङ आदि जस्ताको तस्तै
    function richHtml(t) {
        return String(t).split(/\n\s*\n/).map(function (b) {
            b = b.trim(); if (!b) return '';
            b = b.replace(/\n/g, '<br>');
            return /^<p[\s>]/i.test(b) ? b : '<p>' + b + '</p>';
        }).join('');
    }
    // अन्वय: सादा पाठ (पुरानो HTML भए ट्याग हटाएर)
    function plain(txt) { var d = document.createElement('div'); d.innerHTML = String(txt); return tidy((d.textContent || '').replace(/\s+/g, ' ').trim()); }

    function card(heading, cls) { var c = el('div', 'bh-card' + (cls ? ' ' + cls : '')); if (heading) c.appendChild(el('h3', '', heading)); return c; }

    // कार्डको सुरु टाँसिएको किताबको ठीक मुनि ल्याउने (किताब टाँसिएको छ र कार्डको सुरु माथि छुटेको छ भने मात्र)
    function scrollUnderBook(target) {
        var st = document.getElementById('bookStick'), off = st ? st.getBoundingClientRect().bottom : 0;
        if (target.getBoundingClientRect().top < off) { target.style.scrollMarginTop = Math.round(off + 8) + 'px'; target.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    }

    // व्याख्याको कार्ड: श्रीधरी मूल व्याख्या सुरुमा; शीर्षकको छेउको बटनले अरू व्याख्यामा जान मिल्ने (swipe पनि चल्छ)
    function commentCard(cms) {
        var c = card('', 'bh-cm'), slides = [], menuBtns = [];
        var track = el('div', 'bh-track');
        var idx = 0, timer = 0, menu = null;
        cms.forEach(function (m) {
            var s = el('div', 'bh-slide'), row = el('div', 'bh-title-row');
            row.appendChild(el('h3', '', m.name || 'व्याख्या'));
            if (cms.length > 1) {
                var mb = el('button', 'bh-more'); mb.type = 'button';
                mb.innerHTML = '<span>अरू</span><b>' + dev(cms.length - 1) + '</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
                mb.setAttribute('aria-haspopup', 'listbox'); mb.setAttribute('aria-expanded', 'false');
                mb.setAttribute('aria-label', 'अरू व्याख्या छान्नुहोस्');
                mb.addEventListener('click', function (e) { e.stopPropagation(); toggleMenu(mb); });
                row.appendChild(mb); menuBtns.push(mb);
            }
            s.appendChild(row);
            if (m.to > m.from) s.appendChild(el('div', 'bh-range', 'श्लोक ' + dev(m.from) + '–' + dev(m.to) + ' को साझा व्याख्या'));
            var b = el('div', 'bh-text'); b.innerHTML = richHtml(m.text); tidyNodes(b); s.appendChild(b);
            track.appendChild(s); slides.push(s);
        });
        c.appendChild(track);
        if (cms.length === 1) return c;

        function closeMenu() {
            if (menu) { menu.remove(); menu = null; }
            menuBtns.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
            document.removeEventListener('click', closeMenu);
        }
        function toggleMenu(btn) {
            if (menu) { closeMenu(); return; }
            menu = el('div', 'bh-menu'); menu.setAttribute('role', 'listbox');
            cms.forEach(function (m, i) {
                var it = el('button', 'bh-menu-it' + (i === idx ? ' on' : ''), (i === idx ? '✓ ' : '') + (m.name || 'व्याख्या'));
                it.type = 'button'; it.setAttribute('role', 'option');
                it.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); go(i); });
                menu.appendChild(it);
            });
            c.appendChild(menu); btn.setAttribute('aria-expanded', 'true');
            setTimeout(function () { document.addEventListener('click', closeMenu); }, 0);
        }
        function fitHeight(instant) {
            if (!slides[idx]) return;
            if (instant) track.style.transition = 'none';
            track.style.height = slides[idx].offsetHeight + 'px';
            if (instant) { void track.offsetHeight; track.style.transition = ''; }
        }
        function setActive(i, user) {
            idx = i; fitHeight(user);
            if (user) scrollUnderBook(c);
        }
        function go(i) {
            i = Math.max(0, Math.min(cms.length - 1, i));
            track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
            setActive(i, true);
        }
        track.addEventListener('scroll', function () {
            clearTimeout(timer);
            timer = setTimeout(function () {
                var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
                if (i !== idx && i >= 0 && i < cms.length) setActive(i, true);
            }, 90);
        });
        if (window.ResizeObserver) {
            var ro = new ResizeObserver(function () { track.scrollLeft = idx * track.clientWidth; fitHeight(); });
            ro.observe(track); slides.forEach(function (s) { ro.observe(s); });
        }
        setActive(0);
        return c;
    }

    // हालको श्लोकको अन्वय र व्याख्या देखाउने
    function render(userChange) {
        var BH = window.BH;
        panel.innerHTML = '';
        if (!BH || !BH.cur) { panel.hidden = true; return; }
        var vs = BH.cur.verses, v = BH.verse(BH.sel), idx = vs.indexOf(v);

        var head = card('', 'bh-head');
        var row = el('div', 'bh-head-row');
        var pv = el('button', 'bh-nav', '‹'), nx = el('button', 'bh-nav', '›'), title = el('div', 'bh-head-title');
        pv.type = nx.type = 'button'; pv.setAttribute('aria-label', 'अघिल्लो श्लोक'); nx.setAttribute('aria-label', 'अर्को श्लोक');
        title.appendChild(document.createTextNode(v ? 'श्लोक ' + dev(v.n) : 'श्लोक'));
        title.appendChild(el('small', '', BH.heading(BH.cur)));
        pv.disabled = idx <= 0; nx.disabled = idx < 0 || idx >= vs.length - 1;
        pv.addEventListener('click', function () { BH.goVerse(vs[idx - 1].n); });
        nx.addEventListener('click', function () { BH.goVerse(vs[idx + 1].n); });
        row.append(pv, title, nx);
        var links = el('div', 'bh-head-links');
        var pc = el('button', 'bh-link', '‹ अघिल्लो अध्याय'), nc = el('button', 'bh-link', 'अर्को अध्याय ›');
        pc.type = nc.type = 'button';
        var nbP = BH.neighbour(-1), nbN = BH.neighbour(1);
        pc.disabled = !nbP; nc.disabled = !nbN;
        pc.addEventListener('click', function () { BH.go(nbP[0], nbP[1], 0); });
        nc.addEventListener('click', function () { BH.go(nbN[0], nbN[1], 0); });
        links.append(pc, nc);
        head.append(row, links);
        panel.appendChild(head);

        var cms = BH.notes(BH.cur, v);
        // श्रीधरस्वामीको व्याख्या सधैं पहिलो
        var main = cms.filter(function (c) { return /श्रीधर/.test(c.name || ''); });
        cms = main.concat(cms.filter(function (c) { return main.indexOf(c) < 0; }));
        if (v && v.anvaya) { var a = card('अन्वयः'); a.appendChild(el('div', 'bh-anvaya', plain(v.anvaya))); panel.appendChild(a); }
        if (cms.length) panel.appendChild(commentCard(cms));
        if (v && !v.anvaya && !cms.length) { var e = card(); e.appendChild(el('p', 'bh-empty', 'यो श्लोकको अन्वय र व्याख्या अहिलेसम्म थपिएको छैन।')); panel.appendChild(e); }
        panel.hidden = false;
        if (userChange) scrollUnderBook(head);
    }

    document.addEventListener('bh:ready', function () { render(false); });
    document.addEventListener('bh:verse', function () { render(true); });
    if (window.BH && window.BH.cur) render(false);

    // श्लोकको हरेक पाउ एउटै लाइनमा अटाउने — नियम bhagavat-reader.js (BH.fitIn) मा, पाना नाप्दा पनि त्यही
    function fitVerse() { var f = document.getElementById('flipBookContainer'); if (f && window.BH && BH.fitIn) BH.fitIn(f); }
    var flip = document.getElementById('flipBookContainer');
    if (flip) new MutationObserver(fitVerse).observe(flip, { childList: true, subtree: true });
    if (document.fonts) {
        document.fonts.ready.then(fitVerse);
        document.fonts.addEventListener('loadingdone', fitVerse);
    }
    fitVerse();
})();
