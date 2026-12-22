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

    // ── नेभिगेटर: स्कन्ध · अध्याय · श्लोक — किताबको कभर जस्तै गाढा खैरो-सुनौलो पाना र चिल्लो ३-D घुम्ने चक्र ──
    var IH = 56;   // चक्रको एउटा अङ्कको उचाइ (px) — CSS सँग मिल्नुपर्छ
    var nav = document.createElement('style');
    nav.textContent =
        '.bhn-overlay{position:fixed;inset:0;z-index:2000;display:flex;align-items:flex-end;justify-content:center;background:rgba(48,26,20,.48);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}.bhn-overlay[hidden]{display:none}' +
        '.bhn-sheet{position:relative;box-sizing:border-box;width:100%;max-width:440px;padding:10px 18px calc(18px + env(safe-area-inset-bottom,0px));border-radius:32px 32px 0 0;color:#3b1f18;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;' +
            'background:radial-gradient(130% 70% at 50% -8%,#fffdfa 0%,#faf1ec 52%,#f2e0d6 100%);box-shadow:0 -14px 40px rgba(60,30,20,.32),inset 0 1px 0 #fff;animation:bhn-up .34s cubic-bezier(.2,.8,.2,1);max-height:calc(100vh - 8px);overflow-y:auto;overflow-x:hidden}' +
        '.bhn-sheet:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.06;background:radial-gradient(circle at 0 0,#935447 0 1px,transparent 1.5px) 0 0/18px 18px}' +
        '@keyframes bhn-up{from{transform:translateY(50px);opacity:0}to{transform:none;opacity:1}}' +
        '@media(min-width:600px){.bhn-overlay{align-items:center}.bhn-sheet{border-radius:32px}}' +
        '.bhn-grab{width:46px;height:5px;margin:0 auto 12px;border-radius:3px;background:#dcc3b8}' +
        '.bhn-top{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px}' +
        '.bhn-title{font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.55px currentColor;font-size:clamp(.95rem,5.3vw,1.5rem);line-height:1.3;color:#5c2f26;white-space:nowrap}' +
        '.bhn-sub{font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.55px currentColor;font-size:clamp(.95rem,5.3vw,1.5rem);line-height:1.3;color:#935447;white-space:nowrap}' +
        '.bhn-heading{display:flex;align-items:baseline;gap:6px;min-width:0;overflow:hidden}' +
        '.bhn-tools{display:flex;gap:8px}' +
        '.bhn-soft{width:40px;height:40px;border-radius:50%;border:0;background:linear-gradient(145deg,#fffaf7,#f1e1d8);color:#5c2f26;font-size:1.05rem;line-height:1;cursor:pointer;padding:0;box-shadow:4px 4px 10px rgba(120,70,50,.22),-3px -3px 8px rgba(255,255,255,.95)}' +
        '.bhn-soft:active{box-shadow:inset 3px 3px 7px rgba(120,70,50,.22),inset -3px -3px 7px rgba(255,255,255,.9)}' +
        '.bhn-labs,.bhn-drums{position:relative;display:grid;grid-template-columns:1fr 1fr 1fr}' +
        '.bhn-lab{text-align:center;height:38px;display:flex;align-items:center;justify-content:center;font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.5px currentColor;font-size:1.5rem;color:#ffd93d}' +
        '.bhn-chip{display:inline-block;height:34px;line-height:34px;padding:0 16px;border-radius:12px;background:linear-gradient(180deg,#7e3c2e,#5c2f26);color:#ffd93d;box-shadow:0 3px 8px rgba(92,47,38,.32),inset 0 1px 0 rgba(255,255,255,.2)}' +
        '.bhn-drums{height:' + (IH * 3) + 'px;margin-top:-2px}' +
        // चुनिने ठाउँ: बाकस होइन — माथि-तल सुनौलो दोहोरो रेखा (दुवै छेउतिर मधुरिँदै), बीचमा हल्का केसरी आभा र दुवै छेउमा ◆ बुट्टा
        '.bhn-drums:before{content:"";position:absolute;left:0;right:0;top:' + IH + 'px;height:' + IH + 'px;pointer-events:none;' +
            'background:linear-gradient(90deg,rgba(201,150,40,0),rgba(201,150,40,.13) 16%,rgba(201,150,40,.13) 84%,rgba(201,150,40,0));' +
            'border-top:2px solid transparent;border-bottom:2px solid transparent;border-image:linear-gradient(90deg,rgba(184,137,58,0),#b8893a 14%,#b8893a 86%,rgba(184,137,58,0)) 1}' +
        '.bhn-drums:after{content:"";position:absolute;left:8%;right:8%;top:' + (IH + 5) + 'px;height:1px;pointer-events:none;background:linear-gradient(90deg,rgba(184,137,58,0),rgba(184,137,58,.55),rgba(184,137,58,0))}' +
        '.bhn-orn{position:absolute;top:' + (IH * 1.5) + 'px;width:12px;height:12px;margin-top:-6px;background:#b8893a;transform:rotate(45deg) scale(.7);border-radius:2px;pointer-events:none;box-shadow:0 0 0 2px rgba(255,255,255,.7)}.bhn-orn.l{left:4px}.bhn-orn.r{right:4px}' +
        '.bhn-drum{position:relative;height:' + (IH * 3) + 'px;overflow-y:auto;overflow-x:hidden;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;outline:none;perspective:340px;-webkit-overflow-scrolling:touch;' +
            '-webkit-mask-image:linear-gradient(transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(transparent,#000 12%,#000 88%,transparent)}.bhn-drum::-webkit-scrollbar{display:none}' +
        '.bhn-drum:focus-visible{box-shadow:inset 0 0 0 2px rgba(147,84,71,.55);border-radius:14px}' +
        '.bhn-pad{height:' + IH + 'px;pointer-events:none}' +
        '.bhn-item{height:' + IH + 'px;display:flex;align-items:center;justify-content:center;scroll-snap-align:center;scroll-snap-stop:always;cursor:pointer;color:#8a5648;font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.55px currentColor;font-size:2.35rem;line-height:1;will-change:transform,opacity;transform-origin:center}' +
        '.bhn-item.sel{color:#3a150f;text-shadow:0 1px 0 rgba(255,255,255,.85)}' +
        '.bhn-sepv{position:absolute;top:' + (IH * 0.4) + 'px;bottom:' + (IH * 0.4) + 'px;width:1px;background:linear-gradient(transparent,rgba(147,84,71,.26),transparent);pointer-events:none}' +
        '.bhn-in{width:84%;max-width:84px;text-align:center;font:inherit;font-size:1.8rem;font-weight:700;color:#5c2f26;background:#fff;border:2px solid #935447;border-radius:12px;padding:3px 2px;outline:none}' +
        '.bhn-prev{position:relative;margin:12px 0 2px;padding:10px 12px;border-radius:16px;min-height:5.2em;max-height:8.6em;overflow:hidden;text-align:center;color:#5c2f26;font-size:.97rem;line-height:1.6;' +
            'background:#fff;border:1px solid rgba(147,84,71,.38);box-shadow:inset 0 0 0 3px rgba(147,84,71,.06),0 4px 12px rgba(120,70,50,.14)}' +
        '.bhn-prev small{display:block;color:#935447;font-weight:600;font-size:.84em}.bhn-prev .bhn-ph{color:#935447;opacity:.7}' +
        '.bhn-actions{display:flex;margin-top:14px}' +
        '.bhn-go{flex:1;border:0;border-radius:22px;padding:11px 16px;cursor:pointer;color:#fff6e6;font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;-webkit-text-stroke:.5px currentColor;font-size:1.6rem;line-height:1.3;' +
            'background:linear-gradient(180deg,#86402f,#5c2f26);box-shadow:0 8px 20px rgba(92,47,38,.38),inset 0 1px 0 rgba(255,255,255,.25)}.bhn-go:active{transform:translateY(1px);box-shadow:0 3px 8px rgba(92,47,38,.35)}.bhn-go:disabled{opacity:.45;cursor:default}';
    document.head.appendChild(nav);

    var ov, prevEl, goBtn, drums = {}, pick = null, ac = null, sound = true;
    try { sound = localStorage.getItem('bhnSound') !== '0'; } catch (e) {}
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ananda(t) { return window.toPreeti ? window.toPreeti(String(t)) : esc(t); }
    function toNum(s) { return +String(s).trim().replace(/[०-९]/g, function (d) { return '०१२३४५६७८९'.indexOf(d); }); }
    var lastTick = 0;
    function tick(freq, vol) {
        var now = Date.now(); if (!sound || now - lastTick < 28) return; lastTick = now;
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state === 'suspended') ac.resume();
            var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.05);
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12 * vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
            o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.08);
        } catch (e) {}
        try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) {}
    }

    function chaps() { return BH.chapters(pick.s); }
    function chapterNow() { var c = chaps()[pick.ai]; return c ? BH.cache[pick.s + '.' + c.n] || null : null; }

    // एउटा चक्र: अङ्कको सूची, औंलाले/पाङ्ग्राले घुमाउँदा बीचमा रोकिने, ३-D मा झुकिने
    function makeDrum(label, kind, pitch, onPick) {
        var lab = document.createElement('div'); lab.className = 'bhn-lab'; lab.innerHTML = '<span class="bhn-chip">' + ananda(label) + '</span>';
        var el = document.createElement('div'); el.className = 'bhn-drum'; el.tabIndex = 0;
        el.setAttribute('role', 'listbox'); el.setAttribute('aria-label', label);
        var st = { nums: [], items: [], idx: 0, quiet: true, timer: 0, raf: 0, near: -1 };
        function paint() {
            st.raf = 0;
            var f = el.scrollTop / IH, near = Math.round(f);
            for (var i = Math.max(0, near - 3); i <= Math.min(st.items.length - 1, near + 3); i++) {
                var d = i - f, ad = Math.abs(d), it = st.items[i];
                it.style.transform = reduce ? '' : 'rotateX(' + (-d * 26) + 'deg) scale(' + (1 - Math.min(ad, 3) * 0.13).toFixed(3) + ')';
                it.style.opacity = Math.max(0.12, 1 - ad * 0.34).toFixed(2);
            }
            if (near !== st.near) {
                if (st.items[st.near]) st.items[st.near].classList.remove('sel');
                if (st.items[near]) st.items[near].classList.add('sel');
                if (!st.quiet && st.near !== -1) tick(pitch, 1);
                st.near = near;
            }
        }
        function schedule() { if (!st.raf) st.raf = requestAnimationFrame(paint); }
        function jump(i, smooth) { el.scrollTo({ top: i * IH, behavior: smooth && !reduce ? 'smooth' : 'auto' }); }
        function settle() {
            if (!st.items.length) return;
            var i = Math.max(0, Math.min(st.items.length - 1, Math.round(el.scrollTop / IH)));
            st.quiet = false;
            if (Math.abs(el.scrollTop - i * IH) > 1) jump(i, false);
            if (i !== st.idx) { st.idx = i; onPick(i); }
        }
        el.addEventListener('scroll', function () { schedule(); clearTimeout(st.timer); st.timer = setTimeout(settle, 120); });
        el.addEventListener('click', function (e) {
            var it = e.target.closest('.bhn-item'); if (!it) return;
            var i = +it.getAttribute('data-i');
            if (i === st.idx) edit(it, i); else { st.quiet = false; jump(i, true); }
        });
        el.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); st.quiet = false; jump(Math.max(0, Math.min(st.items.length - 1, st.idx + (e.key === 'ArrowDown' ? 1 : -1))), true); }
            else if (/^[0-9०-९]$/.test(e.key) && st.items[st.idx]) edit(st.items[st.idx], st.idx);
        });
        // बीचको अङ्क थिचेर सिधै नम्बर टाइप गर्ने
        function edit(it, i) {
            if (el.querySelector('.bhn-in')) return;
            var inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.className = 'bhn-in'; inp.lang = 'hi'; inp.placeholder = dev(st.nums[i]);
            var keep = it.innerHTML; it.innerHTML = ''; it.appendChild(inp); inp.focus();
            var done = false;
            function end(commit) {
                if (done) return; done = true;
                var n = commit && inp.value.trim() ? toNum(inp.value) : null, hit = n == null ? -2 : st.nums.indexOf(n);
                it.innerHTML = keep;
                if (hit >= 0 && hit !== st.idx) { st.quiet = false; jump(hit, true); }
                else if (hit === -1 && it.animate) it.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 260 });
            }
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') end(true); else if (e.key === 'Escape') { e.stopPropagation(); end(false); } });
            inp.addEventListener('blur', function () { end(true); });
        }
        // अङ्कहरू भर्ने (idx मा सिधै; सुरुमा आवाजबिना)
        function fill(nums, idx, loading) {
            st.nums = nums; st.quiet = true; st.near = -1; el.innerHTML = '';
            var top = document.createElement('div'); top.className = 'bhn-pad'; el.appendChild(top);
            st.items = (loading ? ['…'] : nums).map(function (n, i) {
                var d = document.createElement('div'); d.className = 'bhn-item'; d.setAttribute('role', 'option'); d.setAttribute('data-i', i);
                d.innerHTML = loading ? '…' : ananda(dev(n)); el.appendChild(d); return d;
            });
            var bot = document.createElement('div'); bot.className = 'bhn-pad'; el.appendChild(bot);
            st.idx = Math.max(0, Math.min(st.items.length - 1, idx || 0));
            el.style.pointerEvents = loading ? 'none' : '';
            el.scrollTop = st.idx * IH; paint();
            clearTimeout(st.timer); setTimeout(function () { st.quiet = false; }, 160);
        }
        return { lab: lab, el: el, fill: fill, st: st };
    }

    function refreshPreview() {
        var ch = chapterNow(), v = ch && ch.verses[pick.vi];
        if (pick.loading) { prevEl.innerHTML = '<span class="bhn-ph">लोड हुँदै…</span>'; goBtn.disabled = true; return; }
        goBtn.disabled = !v;
        if (!v) { prevEl.innerHTML = ''; return; }
        var lines = String(v.text).split('\n'), sf = suffixes(lines.length);
        var html = lines.map(function (l, i) { return esc(l) + (sf[i] === '॥' ? '॥ ' + dev(v.n) + '॥' : sf[i]); }).join('<br>');
        prevEl.innerHTML = (v.speaker ? '<small>' + esc(v.speaker) + '।</small>' : '') + html;
    }
    function fillVerses(keep) {
        var ch = chapterNow();
        if (pick.loading || !ch) { drums.v.fill([], 0, true); } else drums.v.fill(ch.verses.map(function (v) { return v.n; }), keep ? pick.vi : 0);
        if (!keep) pick.vi = 0;
        refreshPreview();
    }
    function ensureChapter(keep) {
        var c = chaps()[pick.ai]; if (!c) return;
        var key = pick.s + '.' + c.n;
        if (BH.cache[key]) { pick.loading = false; return fillVerses(keep); }
        pick.loading = true; fillVerses(false);
        BH.load(pick.s, c.n).then(function () {
            if (!ov.hidden && chaps()[pick.ai] && pick.s + '.' + chaps()[pick.ai].n === key) { pick.loading = false; fillVerses(false); }
        }).catch(function () { pick.loading = false; refreshPreview(); });
    }

    function buildNav() {
        ov = document.createElement('div'); ov.className = 'bhn-overlay'; ov.hidden = true;
        ov.innerHTML = '<div class="bhn-sheet" role="dialog" aria-modal="true" aria-label="स्कन्ध, अध्याय र श्लोक छान्नुहोस्" lang="hi">' +
            '<div class="bhn-grab"></div>' +
            '<div class="bhn-top"><div class="bhn-heading"><div class="bhn-title"></div><div class="bhn-sub"></div></div><div class="bhn-tools"><button type="button" class="bhn-soft bhn-snd" aria-label="आवाज" title="आवाज खोल्ने / बन्द गर्ने"></button><button type="button" class="bhn-soft bhn-x" aria-label="बन्द गर्नुहोस्">✕</button></div></div>' +
            '<div class="bhn-labs"></div><div class="bhn-drums"></div><div class="bhn-prev"></div>' +
            '<div class="bhn-actions"><button type="button" class="bhn-go"></button></div></div>';
        document.body.appendChild(ov);
        // शीर्षक र उपशीर्षक: किताबको कभरकै पाठ (data/bhagavat.json को coverLines / coverSub)
        var m = BH.meta || {}, full = (m.coverLines && m.coverLines.length ? m.coverLines.join('') : 'श्रीमद्भागवतमहापुराणम्');
        ov.querySelector('.bhn-title').innerHTML = ananda(full);
        ov.querySelector('.bhn-sub').innerHTML = ananda(m.coverSub || 'अनेकव्याख्यासमलङ्कृतम्');
        prevEl = ov.querySelector('.bhn-prev'); goBtn = ov.querySelector('.bhn-go');
        goBtn.innerHTML = ananda('जाउँ');
        drums.s = makeDrum('स्कन्ध', 's', 900, function (i) {
            pick.s = i + 1; pick.ai = 0; pick.vi = 0; drums.a.fill(chaps().map(function (c) { return c.n; }), 0); ensureChapter(false);
        });
        drums.a = makeDrum('अध्याय', 'a', 1150, function (i) { pick.ai = i; pick.vi = 0; ensureChapter(false); });
        drums.v = makeDrum('श्लोक', 'v', 1500, function (i) { pick.vi = i; refreshPreview(); });
        var labs = ov.querySelector('.bhn-labs'), dr = ov.querySelector('.bhn-drums');
        ['s', 'a', 'v'].forEach(function (k, n) {
            labs.appendChild(drums[k].lab); dr.appendChild(drums[k].el);
            if (n) { var sp = document.createElement('div'); sp.className = 'bhn-sepv'; sp.style.left = (n * 100 / 3) + '%'; dr.appendChild(sp); }
        });
        ['l', 'r'].forEach(function (c) { var o = document.createElement('i'); o.className = 'bhn-orn ' + c; dr.appendChild(o); });
        var snd = ov.querySelector('.bhn-snd');
        snd.textContent = sound ? '🔊' : '🔇';
        snd.addEventListener('click', function () { sound = !sound; snd.textContent = sound ? '🔊' : '🔇'; try { localStorage.setItem('bhnSound', sound ? '1' : '0'); } catch (e) {} if (sound) { lastTick = 0; tick(1300, 1); } });
        ov.addEventListener('click', function (e) { if (e.target === ov) closeNav(); });
        ov.querySelector('.bhn-x').addEventListener('click', closeNav);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) closeNav(); });
        goBtn.addEventListener('click', function () {
            var ch = chapterNow(), c = chaps()[pick.ai], v = ch && ch.verses[pick.vi];
            if (!v) return;
            lastTick = 0; tick(1300, 1); closeNav(); BH.go(pick.s, c.n, v.n);
        });
    }
    function openNav() {
        if (!BH.cur) return;
        if (!ov) buildNav();
        var ai = Math.max(0, BH.chapters(BH.cur.s).findIndex(function (c) { return c.n === BH.cur.a; })), vi = Math.max(0, BH.cur.verses.findIndex(function (v) { return v.n === BH.sel; }));
        pick = { s: BH.cur.s, ai: ai, vi: vi, loading: false };
        ov.hidden = false; document.documentElement.classList.add('bh-lock');
        drums.s.fill(BH.index.skandhas.map(function (k) { return k.n; }), pick.s - 1);
        drums.a.fill(chaps().map(function (c) { return c.n; }), pick.ai);
        ensureChapter(true);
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
