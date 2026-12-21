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
        '.bh-lock{overflow:hidden!important}';
    document.head.appendChild(css);

    // ── नेभिगेटर: स्कन्ध : अध्याय : श्लोक — घुम्ने अङ्क (थिच्ने, तान्ने, पाङ्ग्रा घुमाउने वा अङ्क टाइप गर्ने) ──
    var nav = document.createElement('style');
    nav.textContent =
        '.bhn-overlay{position:fixed;inset:0;z-index:2000;display:flex;align-items:flex-end;justify-content:center;background:rgba(36,26,22,.5);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}.bhn-overlay[hidden]{display:none}' +
        '.bhn-sheet{position:relative;box-sizing:border-box;width:100%;max-width:440px;padding:10px 18px calc(18px + env(safe-area-inset-bottom,0px));border-radius:30px 30px 0 0;color:#241a16;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;' +
            'background:radial-gradient(120% 70% at 50% 0%,#fffdfb 0%,#f8ece5 100%);box-shadow:0 -12px 40px rgba(60,30,20,.35),inset 0 1px 0 #fff;animation:bhn-up .3s cubic-bezier(.2,.8,.2,1)}' +
        '@keyframes bhn-up{from{transform:translateY(44px);opacity:0}to{transform:none;opacity:1}}' +
        '@media(min-width:600px){.bhn-overlay{align-items:center}.bhn-sheet{border-radius:30px}}' +
        '.bhn-grab{width:46px;height:5px;margin:0 auto 12px;border-radius:3px;background:#dcc3b8}' +
        '.bhn-top{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
        '.bhn-title{font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.55px currentColor;font-size:1.65rem;line-height:1.35;color:#5c2f26}' +
        '.bhn-tools{display:flex;gap:8px}' +
        '.bhn-soft{width:42px;height:42px;border-radius:50%;border:0;background:linear-gradient(145deg,#fffaf7,#f1e1d8);color:#5c2f26;font-size:1.15rem;line-height:1;cursor:pointer;padding:0;box-shadow:4px 4px 10px rgba(120,70,50,.22),-3px -3px 8px rgba(255,255,255,.9)}' +
        '.bhn-soft:active{box-shadow:inset 3px 3px 7px rgba(120,70,50,.22),inset -3px -3px 7px rgba(255,255,255,.9)}' +
        '.bhn-cap{margin:2px 0 8px;color:#7a5a52;font-size:.95rem;line-height:1.5;min-height:1.5em}' +
        '.bhn-roll{position:relative;display:grid;grid-template-columns:1fr 1px 1fr 1px 1fr;align-items:stretch;padding:8px 6px 10px;border-radius:24px;background:linear-gradient(180deg,#f3e3da,#fbf3ee 45%,#f3e3da);box-shadow:inset 0 3px 10px rgba(120,70,50,.2),inset 0 -2px 6px rgba(255,255,255,.8)}' +
        '.bhn-roll:before{content:"";position:absolute;left:10px;right:10px;top:50%;height:74px;margin-top:-23px;border-radius:18px;background:rgba(255,255,255,.75);box-shadow:0 2px 8px rgba(120,70,50,.18),inset 0 0 0 1px rgba(147,84,71,.16);pointer-events:none}' +
        '.bhn-sep{margin:34px 0 10px;background:linear-gradient(transparent,rgba(147,84,71,.28),transparent)}' +
        '.bhn-col{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;outline:none;touch-action:none;user-select:none;-webkit-user-select:none}' +
        '.bhn-col:focus-visible{box-shadow:0 0 0 2px #935447;border-radius:16px}' +
        '.bhn-lab{font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.35px currentColor;font-size:1.05rem;color:#935447;margin:2px 0 0}' +
        '.bhn-stack{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;will-change:transform}' +
        '.bhn-n{display:flex;align-items:center;justify-content:center;width:100%;border:0;background:none;padding:0;cursor:pointer;color:#5c2f26;font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.45px currentColor;line-height:1.1}' +
        '.bhn-n.dim{min-height:42px;font-size:1.5rem;opacity:.3}.bhn-n.dim:hover:not(:disabled){opacity:.6}' +
        '.bhn-n.cur{min-height:62px;font-size:2.7rem;color:#5c2f26;position:relative}' +
        '.bhn-n.cur:after{content:"";position:absolute;left:50%;bottom:6px;width:26px;height:3px;margin-left:-13px;border-radius:2px;background:#c9a227}' +
        '.bhn-n:disabled,.bhn-col.off .bhn-n{cursor:default;opacity:.12}' +
        '.bhn-in{width:86%;max-width:92px;text-align:center;font:inherit;font-size:1.9rem;font-weight:700;color:#5c2f26;background:#fff;border:2px solid #935447;border-radius:14px;padding:4px 2px;outline:none}' +
        '.bhn-in.bad{animation:bhn-shake .3s;border-color:#b3261e}@keyframes bhn-shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}' +
        '.bhn-prev{margin:14px 4px 4px;min-height:3.2em;text-align:center;color:#5c2f26;font-size:1rem;line-height:1.6}.bhn-prev small{display:block;color:#935447;font-size:.82em}' +
        '.bhn-actions{display:flex;gap:10px;margin-top:10px}' +
        '.bhn-go{flex:1;border:0;border-radius:20px;padding:12px 16px;cursor:pointer;color:#fff;font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.5px currentColor;font-size:1.5rem;line-height:1.3;' +
            'background:linear-gradient(180deg,#86402f,#5c2f26);box-shadow:0 8px 18px rgba(92,47,38,.38),inset 0 1px 0 rgba(255,255,255,.25)}.bhn-go:active{transform:translateY(1px);box-shadow:0 3px 8px rgba(92,47,38,.35)}.bhn-go:disabled{opacity:.45;cursor:default}';
    document.head.appendChild(nav);

    var ov, host, capEl, prevEl, goBtn, rollers = [], pick = null, ac = null, sound = true;
    try { sound = localStorage.getItem('bhnSound') !== '0'; } catch (e) {}
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ananda(t) { return window.toPreeti ? window.toPreeti(String(t)) : esc(t); }
    function toNum(s) { return +String(s).trim().replace(/[०-९]/g, function (d) { return '०१२३४५६७८९'.indexOf(d); }); }
    function tick(freq, vol) {
        if (!sound) return;
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state === 'suspended') ac.resume();
            var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.05);
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14 * vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
            o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.08);
        } catch (e) {}
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {}
    }

    // हालको छनोटबाट तीन सूची
    function chaps() { return BH.chapters(pick.s); }
    function curChapter() { var c = chaps()[pick.ai]; return c ? BH.cache[pick.s + '.' + c.n] || null : null; }
    function itemsOf(kind) {
        if (kind === 's') return BH.index.skandhas.map(function (k) { return k.n; });
        if (kind === 'a') return chaps().map(function (c) { return c.n; });
        var ch = curChapter(); return ch ? ch.verses.map(function (v) { return v.n; }) : [];
    }
    function indexOf(kind) { return kind === 's' ? pick.s - 1 : kind === 'a' ? pick.ai : pick.vi; }
    function ensureChapter(keepVerse) {
        var c = chaps()[pick.ai]; if (!c) return renderAll();
        var key = pick.s + '.' + c.n;
        if (BH.cache[key]) { pick.loading = false; if (!keepVerse) pick.vi = 0; return renderAll(); }
        pick.loading = true; renderAll();
        BH.load(pick.s, c.n).then(function () {
            if (!ov.hidden && pick.s + '.' + (chaps()[pick.ai] || {}).n === key) { pick.loading = false; if (!keepVerse) pick.vi = 0; renderAll(); }
        }).catch(function () { pick.loading = false; renderAll(); });
    }
    function setIndex(kind, i) {
        if (kind === 's') { pick.s = i + 1; pick.ai = 0; pick.vi = 0; ensureChapter(); }
        else if (kind === 'a') { pick.ai = i; pick.vi = 0; ensureChapter(); }
        else { pick.vi = i; renderAll(); }
    }

    function makeRoller(label, kind, pitch) {
        var col = document.createElement('div'); col.className = 'bhn-col'; col.tabIndex = 0;
        col.setAttribute('role', 'spinbutton'); col.setAttribute('aria-label', label);
        var lab = document.createElement('div'); lab.className = 'bhn-lab'; lab.innerHTML = ananda(label);
        var mk = function (cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'bhn-n ' + cls; b.tabIndex = -1; return b; };
        var up = mk('dim'), cur = mk('cur'), dn = mk('dim');
        var stack = document.createElement('div'); stack.className = 'bhn-stack'; stack.append(up, cur, dn);
        col.append(lab, stack);
        function show(btn, n) { btn.innerHTML = n == null ? '' : ananda(dev(n)); }
        function render() {
            if (col.querySelector('.bhn-in')) return;
            var it = itemsOf(kind), i = indexOf(kind), off = !it.length || (kind !== 's' && pick.loading);
            col.classList.toggle('off', off);
            show(up, it[i - 1]); show(cur, off ? null : it[i]); show(dn, it[i + 1]);
            if (off && pick.loading) cur.textContent = '…';
            up.disabled = off || i <= 0; dn.disabled = off || i >= it.length - 1; cur.disabled = off;
            col.setAttribute('aria-valuetext', off ? '' : String(dev(it[i])));
        }
        function feel(d) {
            tick(pitch, d === 0 ? 0.8 : 1);
            if (reduce || !stack.animate) return;
            var ease = 'cubic-bezier(.2,.8,.2,1)';
            stack.animate(d ? [{ transform: 'translateY(' + (d * 46) + 'px)', opacity: 0.35 }, { transform: 'translateY(0)', opacity: 1 }] : [{ opacity: 0.35 }, { opacity: 1 }], { duration: 240, easing: ease });
            cur.animate([{ transform: 'scale(.78)' }, { transform: 'scale(1.06)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 280, easing: ease });
        }
        function step(d) {
            var it = itemsOf(kind), i = indexOf(kind), t = i + d;
            if (!it.length || (kind !== 's' && pick.loading) || t < 0 || t >= it.length) return;
            setIndex(kind, t); feel(d);
        }
        function edit() {
            if (col.querySelector('.bhn-in') || cur.disabled) return;
            var inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.className = 'bhn-in'; inp.lang = 'hi';
            inp.placeholder = String(dev(itemsOf(kind)[indexOf(kind)] || '')); cur.replaceWith(inp); inp.focus();
            var done = false;
            function end(commit) {
                if (done) return; done = true;
                var n = commit && inp.value.trim() ? toNum(inp.value) : null, it = itemsOf(kind), hit = n == null ? -2 : it.indexOf(n);
                inp.replaceWith(cur);
                if (hit >= 0) { setIndex(kind, hit); feel(0); } else if (hit === -1) { cur.animate && cur.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 260 }); }
                render();
            }
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') end(true); else if (e.key === 'Escape') end(false); });
            inp.addEventListener('blur', function () { end(true); });
        }
        up.addEventListener('click', function () { step(-1); }); dn.addEventListener('click', function () { step(1); }); cur.addEventListener('click', edit);
        col.addEventListener('keydown', function (e) {
            if (e.target !== col) return;
            if (e.key === 'ArrowUp') { step(-1); e.preventDefault(); } else if (e.key === 'ArrowDown') { step(1); e.preventDefault(); } else if (/^[0-9०-९]$/.test(e.key)) { edit(); }
        });
        var acc = 0, last = 0;                                                    // माउस पाङ्ग्रा
        col.addEventListener('wheel', function (e) { e.preventDefault(); acc += e.deltaY; var now = Date.now(); if (Math.abs(acc) >= 40 && now - last > 70) { step(acc > 0 ? 1 : -1); acc = 0; last = now; } }, { passive: false });
        var y0 = null, moved = false;                                             // औँलाले माथि/तल तान्ने
        col.addEventListener('pointerdown', function (e) { if (e.target.closest('.bhn-in')) return; y0 = e.clientY; moved = false; });
        col.addEventListener('pointermove', function (e) { if (y0 === null) return; var dy = e.clientY - y0; if (Math.abs(dy) >= 24) { moved = true; step(dy < 0 ? 1 : -1); y0 = e.clientY; } });
        var endDrag = function () { y0 = null; }; col.addEventListener('pointerup', endDrag); col.addEventListener('pointercancel', endDrag);
        col.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
        return { el: col, render: render };
    }

    function renderAll() {
        rollers.forEach(function (x) { x.render(); });
        var ch = curChapter(), c = chaps()[pick.ai], v = ch && ch.verses[pick.vi];
        capEl.textContent = BH.skName(pick.s) + ' · ' + (ch ? BH.heading(ch).replace(/^.*?· ?/, '') : 'अध्यायः ' + dev(c ? c.n : ''));
        if (pick.loading) prevEl.innerHTML = '<small>लोड हुँदै…</small>';
        else if (v) prevEl.innerHTML = (v.speaker ? '<small>' + esc(v.speaker) + '</small>' : '') + esc(String(v.text).split('\n')[0]) + '…';
        else prevEl.innerHTML = '';
        goBtn.disabled = !v;
    }

    function buildNav() {
        ov = document.createElement('div'); ov.className = 'bhn-overlay'; ov.hidden = true;
        ov.innerHTML = '<div class="bhn-sheet" role="dialog" aria-modal="true" aria-label="स्कन्ध, अध्याय र श्लोक छान्नुहोस्" lang="hi">' +
            '<div class="bhn-grab"></div>' +
            '<div class="bhn-top"><div class="bhn-title"></div><div class="bhn-tools"><button type="button" class="bhn-soft bhn-snd" aria-label="आवाज" title="आवाज खोल्ने / बन्द गर्ने"></button><button type="button" class="bhn-soft bhn-x" aria-label="बन्द गर्नुहोस्">✕</button></div></div>' +
            '<div class="bhn-cap"></div><div class="bhn-roll"></div><div class="bhn-prev"></div>' +
            '<div class="bhn-actions"><button type="button" class="bhn-go"></button></div></div>';
        document.body.appendChild(ov);
        ov.querySelector('.bhn-title').innerHTML = ananda('श्रीमद्भागवत');
        host = ov.querySelector('.bhn-roll'); capEl = ov.querySelector('.bhn-cap'); prevEl = ov.querySelector('.bhn-prev'); goBtn = ov.querySelector('.bhn-go');
        goBtn.innerHTML = ananda('जाउँ');
        var s = makeRoller('स्कन्ध', 's', 900), a = makeRoller('अध्याय', 'a', 1150), v = makeRoller('श्लोक', 'v', 1500);
        rollers = [s, a, v];
        var sep = function () { var d = document.createElement('div'); d.className = 'bhn-sep'; return d; };
        host.append(s.el, sep(), a.el, sep(), v.el);
        var snd = ov.querySelector('.bhn-snd');
        snd.textContent = sound ? '🔊' : '🔇';
        snd.addEventListener('click', function () { sound = !sound; snd.textContent = sound ? '🔊' : '🔇'; try { localStorage.setItem('bhnSound', sound ? '1' : '0'); } catch (e) {} if (sound) tick(1300, 1); });
        ov.addEventListener('click', function (e) { if (e.target === ov) closeNav(); });
        ov.querySelector('.bhn-x').addEventListener('click', closeNav);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) closeNav(); });
        goBtn.addEventListener('click', function () {
            var ch = curChapter(), c = chaps()[pick.ai], v = ch && ch.verses[pick.vi];
            if (!v) return;
            tick(1300, 1); closeNav(); BH.go(pick.s, c.n, v.n);
        });
    }
    function openNav() {
        if (!BH.cur) return;
        if (!ov) buildNav();
        var ai = Math.max(0, BH.chapters(BH.cur.s).findIndex(function (c) { return c.n === BH.cur.a; })), vi = Math.max(0, BH.cur.verses.findIndex(function (v) { return v.n === BH.sel; }));
        pick = { s: BH.cur.s, ai: ai, vi: vi, loading: false };
        ov.hidden = false; document.documentElement.classList.add('bh-lock');
        renderAll();
    }
    function closeNav() { if (ov) { ov.hidden = true; document.documentElement.classList.remove('bh-lock'); } }

    // नियन्त्रण पट्टीको नयाँ बटन (पृष्ठ लोड भएपछि)
    function wireButton() {
        var b = document.getElementById('bnNavi');
        if (!b) return;
        b.hidden = false;
        b.addEventListener('click', openNav);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireButton); else wireButton();
})();
