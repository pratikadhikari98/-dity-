// भागवतको किताबमुनि अन्वय र व्याख्या देखाउने (data/bhagavat.json बाट) + श्लोकको पाउ एउटै लाइनमा अटाउने
(function () {
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;

    var css = document.createElement('style');
    css.textContent =
        '.bh-panel{max-width:620px;margin:14px auto 0;box-sizing:border-box;color:#241a16;text-align:left;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;line-height:1.9}' +
        // बक्स लेअर: अन्वय र व्याख्या हरेक आफ्नै कार्डमा, दुवै छेउ छुने पूरा चौडाइ
        '.bh-card{box-sizing:border-box;width:100%;background:#fff;border:1px solid #ecd4c9;border-radius:16px;padding:14px 16px;margin:0 0 12px;box-shadow:0 2px 10px -4px rgba(92,47,38,.28)}' +
        '.bh-card h3{margin:0 0 6px;color:#5c2f26;font-size:1.15rem;line-height:1.5}' +
        '.bh-verse{margin:18px 2px 8px;color:#5c2f26;font-size:1.25rem;font-weight:700;line-height:1.5}' +
        '.bh-anvaya{color:#935447;line-height:1.9;text-align:justify;text-justify:inter-word}' +
        '.bh-text{text-align:justify;text-justify:inter-word}.bh-text p{margin:0 0 .8em;text-align:inherit}.bh-text img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}' +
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

    // किताबमुनि अन्वय र व्याख्या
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

    function card(heading) { var c = el('div', 'bh-card'); if (heading) c.appendChild(el('h3', '', heading)); return c; }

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
        // व्याख्या बदलिएपछि कार्डको सुरु टाँसिएको किताबको ठीक मुनि ल्याउने (लामो पाठमा बीचैमा नपुगियोस्)
        function toCardTop() {
            var st = document.getElementById('bookStick'), off = st ? st.getBoundingClientRect().bottom : 0;
            if (c.getBoundingClientRect().top < off) { c.style.scrollMarginTop = Math.round(off + 8) + 'px'; c.scrollIntoView({ block: 'start', behavior: 'instant' }); }
        }
        function setActive(i, user) {
            idx = i;
            chips.forEach(function (ch, k) { ch.classList.toggle('on', k === i); });
            count.textContent = 'व्याख्या ' + dev(i + 1) + ' / ' + dev(cms.length);
            prev.disabled = i === 0; next.disabled = i === cms.length - 1;
            chipsBox.scrollTo({ left: Math.max(0, chips[i].offsetLeft - 8), behavior: 'smooth' });
            fitHeight(user);
            if (user) toCardTop();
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

    fetch('data/bhagavat.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (book) {
        var PH = 'व्याख्या चाँडै थपिनेछ।';
        var verses = Array.isArray(book.verses) ? book.verses : [];
        // पुरानो ढाँचा: एउटै श्लोकको padaccheda/commentary
        if (!verses.length && (book.padaccheda || book.commentary)) verses = [{ padaccheda: book.padaccheda, commentary: book.commentary }];
        var items = verses.map(function (v) {
            var cms = (v.commentaries || []).filter(function (c) { return c && c.text; });
            if (!cms.length && v.commentary && v.commentary !== PH) cms = [{ name: 'व्याख्या', text: v.commentary }];
            // श्रीधरस्वामीको व्याख्या सधैं पहिलो
            var main = cms.filter(function (c) { return /श्रीधर/.test(c.name || ''); });
            cms = main.concat(cms.filter(function (c) { return main.indexOf(c) < 0; }));
            return { v: v, cms: cms };
        }).filter(function (x) { return x.v.padaccheda || x.cms.length; });
        items.forEach(function (x) {
            var v = x.v;
            if (v.ref && items.length > 1) panel.appendChild(el('div', 'bh-verse', (v.heading ? v.heading + ' · ' : '') + 'श्लोकः ॥ ' + v.ref + ' ॥'));
            if (v.padaccheda) {
                var a = card('अन्वयः'); a.appendChild(el('div', 'bh-anvaya', plain(v.padaccheda))); panel.appendChild(a);
            }
            if (x.cms.length) panel.appendChild(commentCard(x.cms));
        });
        panel.hidden = !panel.childElementCount;
    });

    // श्लोकको हरेक पाउ एउटै लाइनमा अटाउने: चौडाइ नाप्दै अक्षर सानो गर्ने
    function fitVerse() {
        document.querySelectorAll('#flipBookContainer .book-page-text p').forEach(function (p) {
            if (p.textContent.indexOf('॥') < 0 || !p.querySelector('br')) return;
            p.parentElement.style.paddingLeft = p.parentElement.style.paddingRight = '7px';
            p.style.padding = '10px 3px';
            p.style.whiteSpace = 'nowrap';
            p.style.fontSize = '';
            var size = parseFloat(getComputedStyle(p).fontSize);
            while (p.scrollWidth > p.clientWidth && size > 7) { size -= 0.25; p.style.fontSize = size + 'px'; }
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
