// भागवतको किताबमा पद (.vp) छुँदा Vidyut ले निकालेको प्रक्रिया देखाउने
(function () {
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;
    var data = fetch('data/prakriya/bhagavat-1-1-1.json', { cache: 'no-cache' }).then(function (r) { return r.json(); });

    var css = document.createElement('style');
    css.textContent =
        '.bh-panel .vp{display:inline-block;padding:0 3px;color:#935447;border-bottom:1px dashed #935447;cursor:pointer}' +
        '.vp-back{position:fixed;inset:0;z-index:1000;background:rgba(40,20,16,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
        '.vp-back[hidden]{display:none}' +
        '.vp-box{background:#fdf8f5;color:#241a16;border-radius:14px;width:min(520px,100%);max-height:85vh;display:flex;flex-direction:column;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif}' +
        '.vp-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #ecd4c9}' +
        '.vp-head h3{margin:0;color:#5c2f26;font-size:1.35rem}.vp-head small{display:block;font-size:.8rem;color:#7a5a52}' +
        '.vp-x{border:0;background:none;font-size:1.3rem;cursor:pointer;color:#5c2f26;padding:6px}' +
        '.vp-steps{overflow:auto;margin:0;padding:8px 16px 8px 44px}' +
        '.vp-steps li{padding:7px 0;border-bottom:1px solid #f0ddd3}.vp-steps b{font-size:1.05rem}' +
        '.vp-steps span{display:block;font-size:.82rem;color:#7a5a52}' +
        '.vp-foot{padding:8px 16px 12px;font-size:.72rem;color:#7a5a52}';
    css.textContent +=
        '.bh-panel{max-width:620px;margin:18px auto 0;padding:14px 16px;box-sizing:border-box;background:#fdf8f5;border:1px solid #ecd4c9;border-radius:14px;color:#241a16;text-align:left;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;line-height:1.9}' +
        '.bh-panel h3{margin:0 0 6px;color:#5c2f26;font-size:1.15rem}.bh-panel h3+div{margin-bottom:14px}' +
        '.bh-panel h3.bh-verse{margin-top:18px;padding-top:12px;border-top:1px solid #ecd4c9;font-size:1.25rem}.bh-panel details{margin:8px 0;border:1px solid #ecd4c9;border-radius:10px;padding:0 12px;background:#fff}.bh-panel summary{cursor:pointer;padding:9px 0;color:#5c2f26;font-weight:600;line-height:1.5}.bh-panel details>div{padding:0 0 12px;border-top:1px solid #f0ddd3;padding-top:8px}.bh-panel .bh-main-text p{margin:0 0 .8em}.bh-panel .bh-main-text img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}.bh-panel details p{margin:0 0 .8em}.bh-panel details img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}.bh-panel .vp{line-height:1.6;margin:2px 0}.bh-panel small{display:block;color:#7a5a52}';
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    var back = el('div', 'vp-back'); back.hidden = true;
    var box = el('div', 'vp-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var head = el('div', 'vp-head'), titles = el('div'), title = el('h3'), info = el('small');
    var close = el('button', 'vp-x', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'बन्द गर्नुहोस्');
    var list = el('ol', 'vp-steps');
    titles.append(title, info); head.append(titles, close);
    box.append(head, list, el('div', 'vp-foot', 'प्रक्रिया: Vidyut (Ambuda), MIT लाइसेन्स'));
    back.appendChild(box); document.body.appendChild(back);
    back.lang = 'hi';

    // किताबमुनि पदच्छेद र व्याख्या (data/bhagavat.json बाट)
    var panel = el('div', 'bh-panel'); panel.lang = 'hi'; panel.hidden = true;
    var section = document.getElementById('bookEmbedSection');
    if (section) section.appendChild(panel);
    function part(heading, html) {
        var body = el('div'); body.innerHTML = String(html).replace(/\n/g, '<br>');
        panel.append(el('h3', '', heading), body);
        return body;
    }
    // admin एडिटरले बनाएको पाठ: खाली लाइनले अनुच्छेद छुट्याउँछ, एउटा नयाँ लाइन = <br>; <b>, रङ आदि जस्ताको तस्तै
    function richHtml(t) {
        return String(t).split(/\n\s*\n/).map(function (b) {
            b = b.trim(); if (!b) return '';
            b = b.replace(/\n/g, '<br>');
            return /^<p[\s>]/i.test(b) ? b : '<p>' + b + '</p>';
        }).join('');
    }
    function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
    // पदच्छेद: पुरानो HTML जस्ताको तस्तै; सादा टेक्स्ट भए प्रक्रिया भएका पदलाई मात्र छुन मिल्ने बनाउने
    function padHtml(txt, all) {
        if (/<span/.test(txt)) return txt;
        return String(txt).split(/\s+/).filter(Boolean).map(function (w) {
            return all[w] ? '<span class="vp" data-w="' + esc(w).replace(/"/g, '&quot;') + '">' + esc(w) + '</span>' : esc(w);
        }).join(' ');
    }
    Promise.all([
        fetch('data/bhagavat.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }),
        data.catch(function () { return {}; })
    ]).then(function (res) {
        var book = res[0], all = res[1] || {}, PH = 'व्याख्या चाँडै थपिनेछ।';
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
                var body = part('अन्वयः', padHtml(v.padaccheda, all));
                if (body.querySelector('.vp')) body.appendChild(el('small', '', 'रेखाङ्कित पद छुनुहोस्, प्रक्रिया खुल्छ।'));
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

    function hide() { back.hidden = true; }
    function show(word) {
        title.textContent = word; info.textContent = ''; list.textContent = ''; back.hidden = false;
        data.then(function (all) {
            var w = all[word]; if (!w) return;
            info.textContent = w.info;
            w.steps.forEach(function (s) {
                var li = el('li');
                var rule = (s.text ? s.text + ' ' : '') + (s.source === 'ashtadhyayi' ? s.code : '(' + s.source + ' ' + s.code + ')');
                li.append(el('b', '', s.form), el('span', '', rule));
                list.appendChild(li);
            });
            list.scrollTop = 0;
        }).catch(function () { info.textContent = 'प्रक्रिया लोड गर्न सकिएन।'; });
    }

    document.addEventListener('click', function (e) {
        var w = e.target.closest && e.target.closest('.bh-panel .vp');
        if (!w) return;
        e.preventDefault(); e.stopPropagation();
        show(w.getAttribute('data-w'));
    }, true);
    close.addEventListener('click', hide);
    back.addEventListener('click', function (e) { if (e.target === back) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
})();
