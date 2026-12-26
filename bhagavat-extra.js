// अर्थ, पदार्थ/सन्धि/समास र अरू व्याख्या। बाहिरी सामग्री: विश्लेषक (शास्त्रनिधि)
(function () {
    'use strict';
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;
    var RAW = 'https://raw.githubusercontent.com/pratikadhikari98/bhagavata/main/', cache = {};
    var CREDIT = 'स्रोत: विश्लेषक, शास्त्रनिधि';
    function get(u) {
        return cache[u] || (cache[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .catch(function (e) { delete cache[u]; throw e; }));
    }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function plain(h) {
        var d = new DOMParser().parseFromString(String(h || '').replace(/<br\s*\/?>|<\/(p|div)>/gi, '$&\n'), 'text/html');
        return d.body.textContent.replace(/\n\s*\n/g, '\n').trim();
    }
    var font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Eczar:wght@400..800&display=swap';
    document.head.appendChild(font);
    var css = el('style'); css.textContent = '.bh-body{white-space:pre-line;line-height:1.9;margin-top:8px;overflow-wrap:anywhere}.bh-body b{color:#8b0000}.bh-body small{display:block;margin-top:8px;opacity:.7}';
    css.textContent += '.bh-panel .bh-an-row{padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid #f0ddd3}.bh-panel .bh-title-row h3,.bh-panel .bh-an-title h3,.bh-panel .bh-an-num{font-family:Eczar,"Noto Serif Devanagari",serif!important;font-size:1.1rem;font-weight:700;color:#5c2f26;margin:0}.bh-an-body,.bh-an-body *{font-family:Eczar,"Noto Serif Devanagari",serif!important}.bh-pad{margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #f0ddd3}';
    document.head.appendChild(css);

    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>';

    // श्रीधरी कार्डकै जस्तो बटन र सूची। load() ले [[नाम, function -> पाठ वा [[पद, अर्थ]]]] दिन्छ
    function picker(card, body, load, first, onShow) {
        var btn = el('button', 'bh-more'), menu = null, options = null, current = first ? 0 : -1, run = 0;
        btn.type = 'button'; btn.innerHTML = ICON; btn.title = 'छान्नुहोस्';
        btn.setAttribute('aria-label', 'सामग्री छान्नुहोस्'); btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
        card.style.position = 'relative';
        function ready() {
            return options ? Promise.resolve(options) : load().then(function (o) { options = o; return o; });
        }
        function close() {
            if (!menu) return;
            menu.remove(); menu = null; btn.setAttribute('aria-expanded', 'false');
            document.removeEventListener('click', close);
        }
        function show(i) {
            var mine = ++run; current = i; body.textContent = 'लोड हुँदैछ…';
            ready().then(function (o) { return o[i][1](); }).then(function (x) {
                if (mine !== run) return;
                body.textContent = '';
                if (onShow) onShow(options[i][0]);
                else if (i > 0 || !first) body.appendChild(el('b', '', options[i][0] + '\n'));
                if (Array.isArray(x) && x.length) x.forEach(function (w) { var l = el('div'); l.appendChild(el('b', '', w[0]));
                    if (w.length > 2) { l.className = 'bh-pad'; ['संस्कृत', 'English', 'नेपाली'].forEach(function (k, j) { if (w[j + 1]) l.appendChild(el('div', '', k + ': ' + w[j + 1])); }); }
                    else l.append(' — ' + w[1]);
                    body.appendChild(l); });
                else body.append((x && x.length) ? x : 'यो सामग्री उपलब्ध छैन।');
                if (i > 0 || !first) body.appendChild(el('small', '', CREDIT + '; भक्तिवेदान्त भाष्य © BBT'));
            }).catch(function () { if (mine === run) body.textContent = 'सामग्री ल्याउन सकिएन।'; });
        }
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (menu) { close(); return; }
            btn.disabled = true;
            ready().then(function (o) {
                btn.disabled = false;
                menu = el('div', 'bh-menu'); menu.setAttribute('role', 'listbox');
                o.forEach(function (x, i) {
                    var it = el('button', 'bh-menu-it' + (i === current ? ' on' : ''), (i === current ? '✓ ' : '') + x[0]);
                    it.type = 'button'; it.setAttribute('role', 'option');
                    it.addEventListener('click', function (ev) { ev.stopPropagation(); close(); show(i); });
                    menu.appendChild(it);
                });
                card.appendChild(menu); btn.setAttribute('aria-expanded', 'true');
                setTimeout(function () { document.addEventListener('click', close); }, 0);
            }).catch(function () { btn.disabled = false; body.textContent = 'सामग्री ल्याउन सकिएन।'; });
        });
        if (first) show(0);
        return btn;
    }
    function titleRow(title) {
        var row = el('div', 'bh-title-row'); row.appendChild(el('h3', '', title)); return row;
    }

    function extend() {
        var BH = window.BH, panel = document.querySelector('.bh-panel');
        if (!panel || !BH || !BH.cur) return;
        panel.querySelectorAll('.bh-x').forEach(function (x) { x.remove(); });
        var s = BH.cur.s, a = BH.cur.a, n = BH.sel;
        function pad(k) { return (k < 10 ? '0' : '') + k; }
        function full() { return get(RAW + 'full-' + s + '-' + a + '-' + n + '.json'); }
        function mine() { return get('data/bhagavat-artha/' + pad(s) + '-' + pad(a) + '.json').then(function (d) { return d[n] || {}; }).catch(function () { return {}; }); }
        function works() {
            return full().then(function (d) {
                var out = [];
                (function walk(list) { list.forEach(function (w) { out.push(w); walk(w.subCommentaries || []); }); })(
                    d.commentaries.reduce(function (acc, c) { return acc.concat(c.works); }, []));
                return out;
            });
        }
        function english() {
            return Promise.all([full(), works()]).then(function (r) {
                var opts = [];
                (r[0].translations || []).forEach(function (t) { if (t.languageName === 'English') opts.push(['अनुवाद: ' + t.author, t.text]); });
                r[1].forEach(function (w) {
                    if (w.texts && w.texts['1']) opts.push([w.name, w.texts['1']]);
                    (w.translations || []).forEach(function (t) { if (t.languageName === 'English') opts.push([w.name + ' (' + t.translator + ')', t.text]); });
                });
                return opts;
            });
        }

        // १. नेपाली अर्थ + अंग्रेजी
        var m = el('div', 'bh-card bh-x'), head = titleRow('श्लोकार्थ'), nep = el('div', 'bh-body');
        head.appendChild(picker(m, nep, function () {
            var own = ['नेपाली श्लोकार्थ', function () { return mine().then(function (d) { return d.artha || 'नेपाली अर्थ अहिलेसम्म थपिएको छैन।'; }); }];
            return english().then(function (o) {
                return [own].concat(o.map(function (x) { return [x[0], function () { return plain(x[1]); }]; }));
            }).catch(function () { return [own]; });
        }, true, function (name) {
            var h = head.querySelector('h3'), who = name === 'नेपाली श्लोकार्थ' ? '' : name.replace('अनुवाद: ', '');
            h.textContent = who ? 'श्लोकार्थ  ' + who : 'श्लोकार्थ';
            h.style.whiteSpace = 'pre-wrap';
        }));
        // विश्लेषकको data नआए पनि नेपाली अर्थ देखियोस्
        m.append(head, nep);
        panel.insertBefore(m, panel.firstChild);

        // २. अन्वयको बक्समा पदार्थ, सन्धि, समास
        var an = panel.querySelector('.bh-an-row');
        if (an) {
            var card = an.parentNode, body = el('div', 'bh-body bh-x bh-an-body');
            Array.prototype.forEach.call(card.children, function (c) { if (c !== an) c.style.display = 'none'; });
            var title = an.querySelector('.bh-an-title'), num = an.querySelector('.bh-an-num');
            if (title) { title.textContent = ''; title.appendChild(el('h3', '', 'अन्वयः')); }
            if (num) {
                var r = BH.anvaya(BH.cur, BH.verse(n));
                num.textContent = r && r.to > r.from ? BH.dev(r.from) + '-' + BH.dev(r.to) : BH.dev(n);
            }
            var ab = picker(card, body, function () {
                return Promise.resolve([
                    ['अन्वयः', function () { var v = BH.anvaya(BH.cur, BH.verse(n)); return v ? plain(v.text) : full().then(function (d) { return plain(d.proseOrder['3']); }); }],
                    ['पदार्थः', function () { return mine().then(function (d) { return d.words || []; }); }],
                    ['सन्धिः', function () { return full().then(function (d) { return (d.grammar.sandhi || []).map(function (g) { return [g.joined, g.first + ' + ' + g.second + (g.rule ? ' (' + g.rule + ')' : '')]; }); }); }],
                    ['समासः', function () { return full().then(function (d) { return (d.grammar.samasa || []).map(function (g) { return [g.word, (g.vigraha || '') + (g.kind ? ' (' + g.kind + ')' : '')]; }); }); }]
                ]);
            }, true, function (name) {
                // शीर्षकमा छानिएको नाम नै देखाउने (श्लोकार्थ जस्तै)
                var t = an.querySelector('.bh-an-title h3');
                if (t) t.textContent = name;
            });
            ab.classList.add('bh-x');
            an.insertBefore(ab, an.lastElementChild);
            card.appendChild(body);
        }

        // ३. श्रीधरीपछि अरू व्याख्या
        var o = el('div', 'bh-card bh-x'), oh = titleRow('अरू व्याख्याहरू'), holder = el('div', 'bh-body');
        oh.appendChild(picker(o, holder, function () {
            return works().then(function (w) {
                return w.filter(function (k) { return k.texts && k.texts['3']; })
                    .map(function (k) { return [k.name + ' — ' + k.author, function () { return plain(k.texts['3']); }]; });
            });
        }, false));
        o.append(oh, holder); panel.appendChild(o);
    }
    document.addEventListener('bh:ready', extend);
    document.addEventListener('bh:verse', extend);
    if (window.BH && window.BH.cur) extend();
})();
