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

    // व्याख्याको कार्ड: एउटा भए सिधै, धेरै भए साइडबाट सर्न मिल्ने (swipe, ‹ ›, नामका गोलिया)
    function commentCard(cms) {
        var c = card(), slides = [];
        var track = el('div', 'bh-track');
        cms.forEach(function (m) {
            var s = el('div', 'bh-slide'); s.appendChild(el('h3', '', m.name || 'व्याख्या'));
            var b = el('div', 'bh-text'); b.innerHTML = richHtml(m.text); tidyNodes(b); s.appendChild(b);
            track.appendChild(s); slides.push(s);
        });
        if (cms.length === 1) { c.appendChild(slides[0]); return c; }

        var idx = 0, chips = [], timer = 0;
        var top = el('div', 'bh-cmt-top'), prev = el('button', 'bh-nav', '‹'), next = el('button', 'bh-nav', '›'), count = el('div', 'bh-count');
        prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'अघिल्लो व्याख्या'); next.setAttribute('aria-label', 'अर्को व्याख्या');
        top.append(prev, count, next);
        var chipsBox = el('div', 'bh-chips');
        cms.forEach(function (m, i) {
            var ch = el('button', 'bh-chip', m.name || 'व्याख्या'); ch.type = 'button'; ch.title = m.name || '';
            ch.addEventListener('click', function () { go(i); });
            chips.push(ch); chipsBox.appendChild(ch);
        });
        function fitHeight(instant) {
            if (!slides[idx]) return;
            if (instant) track.style.transition = 'none';          // व्याख्या बदल्दा उचाइ झट्ट मिलाउने, ताकि स्क्रोल ठीक ठाउँमा पुगोस्
            track.style.height = slides[idx].offsetHeight + 'px';
            if (instant) { void track.offsetHeight; track.style.transition = ''; }
        }
        function setActive(i, user) {
            idx = i;
            chips.forEach(function (ch, k) { ch.classList.toggle('on', k === i); });
            count.textContent = 'व्याख्या ' + dev(i + 1) + ' / ' + dev(cms.length);
            prev.disabled = i === 0; next.disabled = i === cms.length - 1;
            chipsBox.scrollTo({ left: Math.max(0, chips[i].offsetLeft - 8), behavior: 'smooth' });
            fitHeight(user);
            if (user) scrollUnderBook(c);      // व्याख्या बदलिएपछि कार्डको सुरु किताबको ठीक मुनि
        }
        function go(i) {
            i = Math.max(0, Math.min(cms.length - 1, i));
            track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
            setActive(i, true);
        }
        prev.addEventListener('click', function () { go(idx - 1); });
        next.addEventListener('click', function () { go(idx + 1); });
        track.addEventListener('scroll', function () {        // औंलाले सारेपछि रोकिएको पाना पत्ता लगाउने
            clearTimeout(timer);
            timer = setTimeout(function () {
                var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
                if (i !== idx && i >= 0 && i < cms.length) setActive(i, true);
            }, 90);
        });
        if (window.ResizeObserver) {                           // चौडाइ/सामग्री बदलिँदा उचाइ र स्थिति मिलाउने
            var ro = new ResizeObserver(function () { track.scrollLeft = idx * track.clientWidth; fitHeight(); });
            ro.observe(track); slides.forEach(function (s) { ro.observe(s); });
        }
        c.append(top, chipsBox, track);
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

        var cms = ((v && v.commentaries) || []).filter(function (c) { return c && c.text; });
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

    // श्लोकको हरेक पाउ एउटै लाइनमा अटाउने: चौडाइ नाप्दै अक्षर सानो गर्ने।
    // धेरै लामो पाउ (२ पाउका श्लोक) मा अति सानो नहोस् भनेर ८०% भन्दा तल नझार्ने, नअटे लाइन मोडिन्छ।
    function fitVerse() {
        document.querySelectorAll('#flipBookContainer .book-page-text p').forEach(function (p) {
            if (p.textContent.indexOf('॥') < 0 || !p.querySelector('br')) return;
            p.parentElement.style.paddingLeft = p.parentElement.style.paddingRight = '7px';
            p.style.padding = '10px 3px';
            p.style.whiteSpace = 'nowrap';
            p.style.fontSize = '';
            var base = parseFloat(getComputedStyle(p).fontSize), size = base, min = Math.max(9, base * 0.8);
            while (p.scrollWidth > p.clientWidth && size > min) { size -= 0.25; p.style.fontSize = size + 'px'; }
            if (p.scrollWidth > p.clientWidth) { p.style.whiteSpace = 'normal'; p.style.fontSize = (base * 0.92) + 'px'; }
        });
    }
    var flip = document.getElementById('flipBookContainer');
    if (flip) new MutationObserver(fitVerse).observe(flip, { childList: true, subtree: true });
    if (document.fonts) {
        document.fonts.ready.then(fitVerse);
        document.fonts.addEventListener('loadingdone', fitVerse);
    }
    fitVerse();
})();
