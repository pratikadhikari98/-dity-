// भागवतको किताबमुनि अन्वय र व्याख्या देखाउने (data/bhagavat.json बाट) + श्लोकको पाउ एउटै लाइनमा अटाउने
(function () {
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;

    var css = document.createElement('style');
    css.textContent =
        '.bh-panel{max-width:620px;margin:18px auto 0;padding:14px 16px;box-sizing:border-box;background:#fdf8f5;border:1px solid #ecd4c9;border-radius:14px;color:#241a16;text-align:left;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;line-height:1.9}' +
        '.bh-panel h3{margin:0 0 6px;color:#5c2f26;font-size:1.15rem}.bh-panel h3+div{margin-bottom:14px}' +
        '.bh-panel h3.bh-verse{margin-top:18px;padding-top:12px;border-top:1px solid #ecd4c9;font-size:1.25rem}.bh-panel details{margin:8px 0;border:1px solid #ecd4c9;border-radius:10px;padding:0 12px;background:#fff}.bh-panel summary{cursor:pointer;padding:9px 0;color:#5c2f26;font-weight:600;line-height:1.5}.bh-panel details>div{padding:0 0 12px;border-top:1px solid #f0ddd3;padding-top:8px}.bh-panel .bh-main-text p{margin:0 0 .8em}.bh-panel .bh-main-text img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}.bh-panel details p{margin:0 0 .8em}.bh-panel details img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}.bh-panel .bh-anvaya{color:#935447;line-height:1.9}.bh-panel .bh-anvaya,.bh-panel .bh-main-text,.bh-panel details>div{text-align:justify;text-justify:inter-word}.bh-panel .bh-main-text p,.bh-panel details>div p{text-align:inherit}.bh-panel small{display:block;color:#7a5a52}';
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

    // किताबमुनि अन्वय र व्याख्या
    var panel = el('div', 'bh-panel'); panel.lang = 'hi'; panel.hidden = true;
    var section = document.getElementById('bookEmbedSection');
    if (section) section.appendChild(panel);
    // admin एडिटरले बनाएको पाठ: खाली लाइनले अनुच्छेद छुट्याउँछ, एउटा नयाँ लाइन = <br>; <b>, रङ आदि जस्ताको तस्तै
    function richHtml(t) {
        return String(t).split(/\n\s*\n/).map(function (b) {
            b = b.trim(); if (!b) return '';
            b = b.replace(/\n/g, '<br>');
            return /^<p[\s>]/i.test(b) ? b : '<p>' + b + '</p>';
        }).join('');
    }
    // अन्वय: सादा पाठ (पुरानो HTML भए ट्याग हटाएर)
    function plain(txt) { var d = document.createElement('div'); d.innerHTML = String(txt); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
    fetch('data/bhagavat.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (book) {
        var PH = 'व्याख्या चाँडै थपिनेछ।';
        var verses = Array.isArray(book.verses) ? book.verses : [];
        // पुरानो ढाँचा: एउटै श्लोकको padaccheda/commentary
        if (!verses.length && (book.padaccheda || book.commentary)) verses = [{ padaccheda: book.padaccheda, commentary: book.commentary }];
        var items = verses.map(function (v) {
            var cms = (v.commentaries || []).filter(function (c) { return c && c.text; });
            if (!cms.length && v.commentary && v.commentary !== PH) cms = [{ name: 'व्याख्या', text: v.commentary }];
            return { v: v, cms: cms };
        }).filter(function (x) { return x.v.padaccheda || x.cms.length; });
        items.forEach(function (x) {
            var v = x.v;
            if (v.ref && items.length > 1) panel.appendChild(el('h3', 'bh-verse', (v.heading ? v.heading + ' · ' : '') + 'श्लोकः ॥ ' + v.ref + ' ॥'));
            if (v.padaccheda) {
                panel.appendChild(el('h3', '', 'अन्वयः'));
                panel.appendChild(el('div', 'bh-anvaya', plain(v.padaccheda)));
            }
            if (x.cms.length) {
                // श्रीधरस्वामीको व्याख्या सधैं खुला, बाकस बाहिर; अरू व्याख्या नाम छोएपछि मात्र खुल्ने बाकसमा
                var main = x.cms.filter(function (c) { return /श्रीधर/.test(c.name || ''); });
                var rest = x.cms.filter(function (c) { return main.indexOf(c) < 0; });
                main.forEach(function (c) {
                    panel.appendChild(el('h3', 'bh-main', c.name));
                    var bd = el('div', 'bh-main-text'); bd.innerHTML = richHtml(c.text); panel.appendChild(bd);
                });
                if (rest.length) {
                    panel.appendChild(el('h3', '', main.length ? 'अन्य व्याख्याः (' + rest.length + ')' : 'व्याख्याः (' + rest.length + ')'));
                    rest.forEach(function (c) {
                        var d = el('details'), sm = el('summary', '', c.name || 'व्याख्या'), bd = el('div');
                        bd.innerHTML = richHtml(c.text);
                        d.append(sm, bd); panel.appendChild(d);   // बन्द; छोएपछि मात्र खुल्छ
                    });
                }
            }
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
