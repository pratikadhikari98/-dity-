// श्रीमद्भागवत: स्कन्ध → अध्याय → श्लोक अनुसार किताब (data/bhagavat/<स्कन्ध>/<अध्याय>.json)
// एक पटकमा एउटा अध्याय किताबमा देखिन्छ; नयाँ बटनबाट कुनै पनि स्कन्ध/अध्याय/श्लोकमा जान मिल्छ।
(function () {
    'use strict';
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;

    var SK = ['प्रथमः', 'द्वितीयः', 'तृतीयः', 'चतुर्थः', 'पञ्चमः', 'षष्ठः', 'सप्तमः', 'अष्टमः', 'नवमः', 'दशमः', 'एकादशः', 'द्वादशः'];
    function dev(n) { return String(n).replace(/[0-9]/g, function (d) { return '०१२३४५६७८९'.charAt(d); }); }
    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
    function emit(name, detail) { document.dispatchEvent(new CustomEvent('bh:' + name, { detail: detail || {} })); }
    function getJSON(url) {
        return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); });
    }

    var BH = window.BH = { index: null, meta: null, cache: {}, cur: null, sel: 0, pageVerses: [], dev: dev, esc: esc };

    BH.skName = function (s) { return SK[s - 1] + ' स्कन्धः'; };
    BH.heading = function (ch) { return ch.title || (BH.skName(ch.s) + ' · अध्यायः ' + dev(ch.a)); };

    BH.fetchIndex = function () {
        return BH.index ? Promise.resolve(BH.index) : getJSON('data/bhagavat/index.json').then(function (i) { BH.index = i; return i; });
    };
    BH.chapters = function (s) { var k = BH.index && BH.index.skandhas[s - 1]; return k ? k.chapters : []; };
    BH.hasChapter = function (s, a) { return BH.chapters(s).some(function (c) { return c.n === a; }); };
    BH.load = function (s, a) {
        var k = s + '.' + a;
        if (BH.cache[k]) return Promise.resolve(BH.cache[k]);
        return getJSON('data/bhagavat/' + pad2(s) + '/' + pad2(a) + '.json').then(function (ch) { BH.cache[k] = ch; return ch; });
    };
    // क्रम अनुसार अघिल्लो/अर्को अध्याय (स्कन्ध नाघेर पनि)
    BH.neighbour = function (dir) {
        var list = [];
        BH.index.skandhas.forEach(function (k) { k.chapters.forEach(function (c) { list.push([k.n, c.n]); }); });
        for (var i = 0; i < list.length; i++) {
            if (list[i][0] === BH.cur.s && list[i][1] === BH.cur.a) return list[i + dir] || null;
        }
        return null;
    };

    // श्लोकका पाउ → किताबको पाठ। हरेक श्लोक एउटै <p data-v="N"> (पानामा नटुक्रिने)
    function suffixes(n) {
        if (n === 1) return ['॥'];
        if (n === 2) return ['।', '॥'];
        if (n === 3) return ['', '।', '॥'];
        if (n === 4) return ['', '।', '', '॥'];
        var a = []; for (var i = 1; i <= n; i++) a.push(i === n ? '॥' : (i % 2 === 0 ? '।' : '')); return a;
    }
    BH.compose = function (ch) {
        var parts = ['<b>' + esc(BH.heading(ch)) + '</b>'];
        ch.verses.forEach(function (v) {
            var lines = String(v.text).split('\n'), sf = suffixes(lines.length);
            var html = lines.map(function (l, i) {
                var s = sf[i] === '॥' ? '॥ ' + dev(v.n) + '॥' : sf[i];
                return esc(l) + s;
            }).join('<br>');
            if (v.speaker) html = '<span class="bh-spk">' + esc(v.speaker) + '।</span><br>' + html;
            parts.push('<p data-v="' + v.n + '">' + html + '</p>');
        });
        return parts.join('\n\n');
    };

    // हालको ठाउँ: ?s=&a=&v= → पछिल्लो पटक पढेको → १.१
    function readPos() {
        var q = new URLSearchParams(location.search), s = +q.get('s'), a = +q.get('a'), v = +q.get('v');
        if (s && a) return { s: s, a: a, v: v || 0 };
        try { var o = JSON.parse(localStorage.getItem('bhPos') || 'null'); if (o && o.s && o.a) return o; } catch (e) {}
        return { s: 1, a: 1, v: 0 };
    }
    function writePos() {
        if (!BH.cur) return;
        try { localStorage.setItem('bhPos', JSON.stringify({ s: BH.cur.s, a: BH.cur.a, v: BH.sel })); } catch (e) {}
        try {
            var q = new URLSearchParams(location.search);
            q.set('s', BH.cur.s); q.set('a', BH.cur.a); q.set('v', BH.sel);
            history.replaceState(null, '', location.pathname + '?' + q.toString() + location.hash);
        } catch (e) {}
    }
    function pickVerse(ch, v) {
        for (var i = 0; i < ch.verses.length; i++) if (ch.verses[i].n === v) return v;
        return ch.verses.length ? ch.verses[0].n : 0;
    }

    // किताब बन्नुअघि चाहिने डाटा (मेटा + सूची + हालको अध्याय)
    BH.init = function () {
        return Promise.all([getJSON('data/bhagavat.json'), BH.fetchIndex()]).then(function (r) {
            var meta = r[0], pos = readPos();
            if (!BH.hasChapter(pos.s, pos.a)) pos = { s: 1, a: 1, v: 0 };
            return BH.load(pos.s, pos.a).then(function (ch) {
                BH.cur = ch; BH.sel = pickVerse(ch, pos.v);
                meta.text = BH.compose(ch); BH.meta = meta;
                emit('ready');
                return meta;
            });
        });
    };

    // ── श्लोकको हरेक पाउ एउटै लाइनमा अटाउने (पाना नाप्दा र देखाउँदा एउटै नियम) ──
    // चौडाइ नाप्दै अक्षर सानो गर्ने; धेरै लामो पाउमा ८०% भन्दा तल नझार्ने, नअटे लाइन मोडिन्छ।
    // नतिजा याद राखिन्छ (एउटै श्लोक बारम्बार नाप्न नपरोस्)।
    var fitCache = {};
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { fitCache = {}; });
    BH.fitIn = function (root) {
        // हरेक पानाको दायाँ-बायाँ किनारा एउटै (७px) — श्लोक नभएका पानामा पनि, ताकि नाप र असली पाना मिलून्
        var pages = root.classList && root.classList.contains('book-page-text') ? [root] : root.querySelectorAll('.book-page-text');
        pages.forEach(function (e) { e.style.paddingLeft = e.style.paddingRight = '7px'; });
        root.querySelectorAll('p').forEach(function (p) {
            if (p.textContent.indexOf('॥') < 0 || !p.querySelector('br')) return;
            var par = p.parentElement;
            p.style.padding = '6px 3px'; p.style.lineHeight = '1.4'; p.style.marginBottom = '5px';   // श्लोकका बाकस कसिलो — पानामा बढी श्लोक अटून्
            var key = par.clientWidth + '|' + p.innerHTML, hit = fitCache[key];
            if (hit) { p.style.whiteSpace = hit.ws; p.style.fontSize = hit.fs; return; }
            p.style.whiteSpace = 'nowrap'; p.style.fontSize = '';
            var base = parseFloat(getComputedStyle(p).fontSize), size = base, min = Math.max(9, base * 0.8);
            while (p.scrollWidth > p.clientWidth && size > min) { size -= 0.25; p.style.fontSize = size + 'px'; }
            if (p.scrollWidth > p.clientWidth) { p.style.whiteSpace = 'normal'; p.style.fontSize = (base * 0.92) + 'px'; }
            fitCache[key] = { ws: p.style.whiteSpace, fs: p.style.fontSize };
        });
    };

    // ── श्लोक छान्ने / पानामा जाने ──
    // श्लोक v का व्याख्या: आफ्नै + अघिल्लो श्लोकमा सुरु भएका (to ले यो श्लोकसम्म ढाक्ने) समूह व्याख्या
    BH.notes = function (ch, v) {
        var out = [];
        if (!ch || !v) return out;
        ch.verses.forEach(function (u) {
            (u.commentaries || []).forEach(function (c) {
                if (!c || !c.text) return;
                var to = +c.to || u.n;
                if (u === v || (u.n < v.n && to >= v.n)) out.push({ name: c.name, text: c.text, from: u.n, to: to, own: u === v });
            });
        });
        return out;
    };
    // श्लोक v को अन्वय: आफ्नै; नभए अघिल्लो श्लोकमा सुरु भई यही श्लोकसम्म ढाक्ने (anvayaTo) अन्वय
    BH.anvaya = function (ch, v) {
        if (!ch || !v) return null;
        if (v.anvaya) return { text: v.anvaya, from: v.n, to: Math.max(v.n, +v.anvayaTo || v.n) };
        var best = null;
        ch.verses.forEach(function (u) { if (u.anvaya && u.n < v.n && (+u.anvayaTo || u.n) >= v.n) best = u; });
        return best ? { text: best.anvaya, from: best.n, to: +best.anvayaTo } : null;
    };
    // अर्को/अघिल्लो अन्वयको समूहमा जाने ठाउँ ({s,a,n}); अध्यायको अन्त्य/सुरुमा अर्को/अघिल्लो अध्यायमा
    BH.stepTarget = function (dir) {
        var ch = BH.cur, v = ch && BH.verse(BH.sel); if (!v) return null;
        var vs = ch.verses, an = BH.anvaya(ch, v), i;
        if (dir > 0) {
            var end = an ? an.to : v.n;
            for (i = 0; i < vs.length; i++) if (vs[i].n > end) return { s: ch.s, a: ch.a, n: vs[i].n };
            var nb = BH.neighbour(1); return nb ? { s: nb[0], a: nb[1], n: 0 } : null;
        }
        var start = an ? an.from : v.n, pv = null;
        for (i = 0; i < vs.length; i++) if (vs[i].n < start) pv = vs[i];
        if (pv) { var pa = BH.anvaya(ch, pv); return { s: ch.s, a: ch.a, n: pa ? pa.from : pv.n }; }
        var pb = BH.neighbour(-1); return pb ? { s: pb[0], a: pb[1], n: -1 } : null;   // -1 = अघिल्लो अध्यायको अन्तिम श्लोक
    };
    BH.stepTo = function (t) {
        if (!t) return;
        if (t.s === BH.cur.s && t.a === BH.cur.a) BH.goVerse(t.n); else BH.go(t.s, t.a, t.n === -1 ? 'last' : t.n);
    };
    BH.verse = function (n) { var vs = BH.cur ? BH.cur.verses : []; for (var i = 0; i < vs.length; i++) if (vs[i].n === n) return vs[i]; return null; };
    BH.pageOf = function (n) { for (var i = 0; i < BH.pageVerses.length; i++) if (BH.pageVerses[i].indexOf(n) >= 0) return i + 1; return 1; };
    BH.highlight = function () {
        document.querySelectorAll('#flipBookContainer p[data-v]').forEach(function (p) {
            p.classList.toggle('bh-sel', +p.getAttribute('data-v') === BH.sel);
        });
    };
    BH.select = function (n, quiet) {
        BH.sel = n; BH.highlight(); writePos();
        if (!quiet) emit('verse', { n: n });
    };
    BH.goVerse = function (n) {
        BH.select(n);
        BH.hold = n;                                           // पाना पल्टिरहँदा बीचका पानाले श्लोक नबदलून्
        clearTimeout(BH.holdTimer); BH.holdTimer = setTimeout(function () { BH.hold = null; }, 4000);
        if (window.bookNav) window.bookNav.goToPage(BH.pageOf(n));
    };
    // पाना पल्टिएपछि (वा किताब बनेपछि): चुनिएको श्लोक देखिने दुई पानामा छैन भने पहिलो देखिने श्लोक छान्ने
    BH.onSpread = function (f) {
        var L = 2 * f, R = 2 * f + 1, vis = [];
        if (L >= 1 && BH.pageVerses[L - 1]) vis = vis.concat(BH.pageVerses[L - 1]);
        if (BH.pageVerses[R - 1]) vis = vis.concat(BH.pageVerses[R - 1]);
        if (BH.hold != null) {                                 // श्लोकमा जाँदै गर्दा: लक्ष्य पानामा पुगेपछि मात्र छोड्ने
            if (vis.indexOf(BH.hold) >= 0) { BH.hold = null; clearTimeout(BH.holdTimer); BH.highlight(); }
            return;
        }
        if (vis.length && vis.indexOf(BH.sel) < 0) BH.select(vis[0]);
        else BH.highlight();
    };
    // पहिलो पटक किताब बनेपछि: पढ्दै गरेको श्लोकको पानामा सीधै पुग्ने
    BH.start = function () {
        if (window.bookNav) window.bookNav.instantTo(Math.floor(BH.pageOf(BH.sel) / 2));
        BH.select(BH.sel, true);
        emit('chapter'); emit('verse', { n: BH.sel });
    };
    BH.go = function (s, a, v) {
        return BH.load(s, a).then(function (ch) {
            var n = v === 'last' ? ch.verses[ch.verses.length - 1].n : pickVerse(ch, v);
            if (BH.cur && BH.cur.s === s && BH.cur.a === a) { BH.goVerse(n); return; }
            BH.cur = ch; BH.sel = n;
            window.__bkRebuild(BH.compose(ch));                       // नयाँ अध्यायका पाना (पाना नम्बर-१ बाट)
            if (window.bookNav) window.bookNav.instantTo(Math.floor(BH.pageOf(n) / 2));
            BH.select(n, true);
            emit('chapter'); emit('verse', { n: n });
            window.scrollTo(0, 0);
        });
    };

    // ── नेभिगेटर (स्कन्ध · अध्याय · श्लोक) ──
    var css = document.createElement('style');
    css.textContent =
        '#bookEmbedSection.bk-bh #bookEmbedWrap.bk-tarka .book-page-text p:has(> b:only-child){margin-top:1px}' +   /* अध्यायको शीर्षक थोरै माथि */
        '.bn-btn[hidden]{display:none}.bh-spk{font-size:.82em;font-weight:600;color:#935447}' +
        '#bookEmbedSection.bk-bh .bn-row-zip{gap:6px}#bookEmbedSection.bk-bh .bn-row-zip .bn-btn{width:46px;height:46px;border-radius:15px}' +
        '#bookEmbedSection.bk-bh .bn-jump{display:none}   /* पाना नम्बरबाट जाने ठाउँमा अब नेभिगेटर */' +
        '.bhn-overlay{position:fixed;inset:0;z-index:2000;background:rgba(36,26,22,.55);display:flex;align-items:flex-end;justify-content:center}.bhn-overlay[hidden]{display:none}' +
        '.bhn-sheet{box-sizing:border-box;width:100%;max-width:560px;max-height:86vh;display:flex;flex-direction:column;background:#fdf8f5;border-radius:20px 20px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.3);color:#241a16;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif}' +
        '@media(min-width:600px){.bhn-overlay{align-items:center}.bhn-sheet{border-radius:20px}}' +
        '.bhn-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 6px}.bhn-title{font-weight:700;color:#5c2f26;font-size:1.05rem;line-height:1.4}' +
        '.bhn-x{flex:0 0 auto;width:36px;height:36px;border-radius:50%;border:1px solid #d9b8ab;background:#fff;color:#5c2f26;font-size:1.4rem;line-height:1;cursor:pointer;padding:0}' +
        '.bhn-crumbs{display:flex;gap:8px;padding:4px 16px 10px;flex-wrap:wrap}' +
        '.bhn-crumb{border:1px solid #d9b8ab;background:#fff;color:#5c2f26;border-radius:999px;padding:3px 12px;font:inherit;font-size:.88rem;cursor:pointer}.bhn-crumb.on{background:#5c2f26;border-color:#5c2f26;color:#fff}' +
        '.bhn-body{overflow-y:auto;padding:4px 16px 12px;-webkit-overflow-scrolling:touch;min-height:120px}' +
        '.bhn-label{margin:0 0 8px;color:#7a5a52;font-size:.9rem}' +
        '.bhn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:8px}.bhn-grid.wide{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}' +
        '.bhn-cell{border:1px solid #e3c9bd;background:#fff;color:#5c2f26;border-radius:12px;padding:8px 4px;font:inherit;font-size:1rem;line-height:1.3;cursor:pointer}.bhn-cell small{display:block;color:#935447;font-size:.72rem}' +
        '.bhn-cell.on{background:#5c2f26;border-color:#5c2f26;color:#fff}.bhn-cell.on small{color:#f1d9cf}.bhn-cell.has{box-shadow:inset 0 -3px 0 #c9a227}' +
        '.bhn-foot{display:flex;gap:8px;padding:10px 16px 16px;border-top:1px solid #ecd4c9}' +
        '.bhn-link{flex:1 1 0;min-width:0;white-space:nowrap;border:1px solid #d9b8ab;background:#fff;color:#5c2f26;border-radius:12px;padding:8px 4px;font:inherit;font-size:.82rem;cursor:pointer}.bhn-link:disabled{opacity:.4;cursor:default}' +
        '.bh-lock{overflow:hidden!important}';
    document.head.appendChild(css);

    var ov, crumbs, body, pick = { s: 1, a: 1 }, step = 3;
    function buildNav() {
        ov = document.createElement('div'); ov.className = 'bhn-overlay'; ov.lang = 'hi'; ov.hidden = true;
        ov.innerHTML = '<div class="bhn-sheet" role="dialog" aria-modal="true" aria-label="स्कन्ध, अध्याय र श्लोक छान्नुहोस्">' +
            '<div class="bhn-top"><div class="bhn-title">श्रीमद्भागवत — स्कन्ध · अध्याय · श्लोक</div><button type="button" class="bhn-x" aria-label="बन्द गर्नुहोस्">×</button></div>' +
            '<div class="bhn-crumbs"></div><div class="bhn-body"></div>' +
            '<div class="bhn-foot"><button type="button" class="bhn-link" data-act="prev">‹ अघिल्लो अध्याय</button><button type="button" class="bhn-link" data-act="start">अध्यायको सुरुमा</button><button type="button" class="bhn-link" data-act="next">अर्को अध्याय ›</button></div></div>';
        document.body.appendChild(ov);
        crumbs = ov.querySelector('.bhn-crumbs'); body = ov.querySelector('.bhn-body');
        ov.addEventListener('click', function (e) { if (e.target === ov) closeNav(); });
        ov.querySelector('.bhn-x').addEventListener('click', closeNav);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) closeNav(); });
        ov.querySelector('.bhn-foot').addEventListener('click', function (e) {
            var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
            var act = b.getAttribute('data-act');
            if (act === 'start') { closeNav(); BH.go(pick.s, pick.a, 0); return; }
            var nb = BH.neighbour(act === 'next' ? 1 : -1);
            if (nb) { closeNav(); BH.go(nb[0], nb[1], 0); }
        });
        crumbs.addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) { step = +b.getAttribute('data-step'); renderNav(); } });
        body.addEventListener('click', function (e) {
            var c = e.target.closest('[data-v]'); if (!c) return;
            var v = +c.getAttribute('data-v');
            if (step === 1) { pick.s = v; pick.a = 0; step = 2; renderNav(); }
            else if (step === 2) { pick.a = v; step = 3; renderNav(); }
            else { closeNav(); BH.go(pick.s, pick.a, v); }
        });
    }
    function openNav() {
        if (!BH.cur) return;
        if (!ov) buildNav();
        pick = { s: BH.cur.s, a: BH.cur.a }; step = 3;
        ov.hidden = false; document.documentElement.classList.add('bh-lock');
        renderNav();
    }
    function closeNav() { if (ov) { ov.hidden = true; document.documentElement.classList.remove('bh-lock'); } }
    function cell(v, label, on, sub, has) { return '<button type="button" class="bhn-cell' + (on ? ' on' : '') + (has ? ' has' : '') + '" data-v="' + v + '">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</button>'; }
    function renderNav() {
        var cs = pick.s ? BH.skName(pick.s) : 'स्कन्ध', ca = pick.a ? 'अध्यायः ' + dev(pick.a) : 'अध्याय';
        crumbs.innerHTML = '<button type="button" class="bhn-crumb' + (step === 1 ? ' on' : '') + '" data-step="1">' + esc(cs) + '</button>' +
            '<button type="button" class="bhn-crumb' + (step === 2 ? ' on' : '') + '" data-step="2"' + (pick.s ? '' : ' disabled') + '>' + esc(ca) + '</button>' +
            '<button type="button" class="bhn-crumb' + (step === 3 ? ' on' : '') + '" data-step="3"' + (pick.a ? '' : ' disabled') + '>श्लोक</button>';
        var html = '';
        if (step === 1) {
            html = '<p class="bhn-label">स्कन्ध छान्नुहोस्</p><div class="bhn-grid wide">' + SK.map(function (n, i) {
                return cell(i + 1, esc(n + ' स्कन्धः'), BH.cur.s === i + 1, dev(i + 1) + ' · ' + dev(BH.chapters(i + 1).length) + ' अध्याय');
            }).join('') + '</div>';
        } else if (step === 2) {
            html = '<p class="bhn-label">' + esc(BH.skName(pick.s)) + ' — अध्याय छान्नुहोस्</p><div class="bhn-grid">' +
                BH.chapters(pick.s).map(function (c) { return cell(c.n, dev(c.n), BH.cur.s === pick.s && BH.cur.a === c.n, dev(c.verses) + ' श्लो.'); }).join('') + '</div>';
        } else {
            var key = pick.s + '.' + pick.a;
            if (!BH.cache[key]) {
                html = '<p class="bhn-label">लोड हुँदै…</p>';
                BH.load(pick.s, pick.a).then(function () { if (!ov.hidden && step === 3) renderNav(); }).catch(function () { body.innerHTML = '<p class="bhn-label">अध्याय लोड गर्न सकिएन।</p>'; });
            } else {
                var ch = BH.cache[key], here = BH.cur.s === pick.s && BH.cur.a === pick.a;
                html = '<p class="bhn-label">' + esc(BH.heading(ch)) + ' — श्लोक छान्नुहोस् (' + dev(ch.verses.length) + ')</p><div class="bhn-grid">' +
                    ch.verses.map(function (v) { return cell(v.n, dev(v.n), here && BH.sel === v.n, '', !!(BH.anvaya(ch, v) || BH.notes(ch, v).length)); }).join('') + '</div>';
            }
        }
        body.innerHTML = html;
        var on = body.querySelector('.bhn-cell.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
        var nb = { prev: BH.neighbour(-1), next: BH.neighbour(1) };
        ov.querySelector('[data-act=prev]').disabled = !nb.prev;
        ov.querySelector('[data-act=next]').disabled = !nb.next;
    }

    // नियन्त्रण पट्टीको नयाँ बटन (पृष्ठ लोड भएपछि)
    function wireButton() {
        var b = document.getElementById('bnNavi');
        if (!b) return;
        b.hidden = false;
        b.addEventListener('click', openNav);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireButton); else wireButton();
})();
