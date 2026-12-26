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
    var css = el('style'); css.textContent = '.bh-x select{font:inherit;max-width:100%;padding:6px 10px;border-radius:999px;border:1px solid #c9ab8a;background:#fffaf2;color:#5c2f26}.bh-x .bh-body{white-space:pre-line;line-height:1.9;margin-top:8px;overflow-wrap:anywhere}.bh-x b{color:#8b0000}.bh-x small{display:block;margin-top:8px;opacity:.7}';
    document.head.appendChild(css);

    // options: [[नाम, function -> पाठ वा [[पद, अर्थ]]]]
    function chooser(box, options) {
        var sel = el('select'), body = el('div', 'bh-body');
        sel.setAttribute('aria-label', 'सामग्री छान्नुहोस्');
        options.forEach(function (o, i) { var p = el('option', '', o[0]); p.value = i; sel.appendChild(p); });
        function show() {
            var i = sel.value; body.textContent = 'लोड हुँदैछ…';
            Promise.resolve().then(options[i][1]).then(function (x) {
                if (sel.value !== i) return;
                body.textContent = '';
                if (Array.isArray(x) && x.length) x.forEach(function (w) { var l = el('div'); l.append(el('b', '', w[0]), ' — ' + w[1]); body.appendChild(l); });
                else body.textContent = (x && x.length) ? x : 'यो सामग्री उपलब्ध छैन।';
            }).catch(function () { if (sel.value === i) body.textContent = 'सामग्री ल्याउन सकिएन।'; });
        }
        sel.addEventListener('change', show);
        box.append(sel, body); show();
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
        var m = el('div', 'bh-card bh-x'); m.appendChild(el('h3', '', 'श्लोकार्थ'));
        var nep = el('div', 'bh-body'), more = el('div'), btn = el('button', 'bh-more', 'English');
        btn.type = 'button'; btn.style.width = 'auto'; btn.style.padding = '4px 16px';
        mine().then(function (d) { nep.textContent = d.artha || 'नेपाली अर्थ अहिलेसम्म थपिएको छैन।'; });
        btn.addEventListener('click', function () {
            btn.disabled = true;
            english().then(function (o) {
                chooser(more, o.map(function (x) { return [x[0], function () { return plain(x[1]); }]; }));
                more.appendChild(el('small', '', CREDIT + '; भक्तिवेदान्त भाष्य © BBT'));
            }).catch(function () { btn.disabled = false; more.textContent = 'ल्याउन सकिएन।'; });
        });
        m.append(nep, btn, more);
        panel.insertBefore(m, panel.firstChild);

        // २. अन्वयको बक्समा पदार्थ, सन्धि, समास
        var an = panel.querySelector('.bh-an-row');
        if (an) {
            var x = el('div', 'bh-x');
            chooser(x, [
                ['अन्वय', function () { var v = BH.anvaya(BH.cur, BH.verse(n)); return v ? plain(v.text) : full().then(function (d) { return plain(d.proseOrder['3']); }); }],
                ['पदार्थ (नेपाली)', function () { return mine().then(function (d) { return d.words || []; }); }],
                ['सन्धि', function () { return full().then(function (d) { return (d.grammar.sandhi || []).map(function (g) { return [g.joined, g.first + ' + ' + g.second + (g.rule ? ' (' + g.rule + ')' : '')]; }); }); }],
                ['समास', function () { return full().then(function (d) { return (d.grammar.samasa || []).map(function (g) { return [g.word, (g.vigraha || '') + (g.kind ? ' (' + g.kind + ')' : '')]; }); }); }]
            ]);
            var card = an.parentNode;
            Array.prototype.forEach.call(card.children, function (c) { if (c !== an) c.style.display = 'none'; });
            card.appendChild(x);
        }

        // ३. श्रीधरीपछि अरू व्याख्या
        var o = el('div', 'bh-card bh-x'), holder = el('div'), ob = el('button', 'bh-more', 'अरू व्याख्याहरू');
        ob.type = 'button'; ob.style.width = 'auto'; ob.style.padding = '4px 16px';
        ob.addEventListener('click', function () {
            ob.disabled = true;
            works().then(function (w) {
                var list = w.filter(function (k) { return k.texts && k.texts['3']; });
                chooser(holder, list.map(function (k) { return [k.name + ' — ' + k.author, function () { return plain(k.texts['3']); }]; }));
                holder.appendChild(el('small', '', CREDIT));
            }).catch(function () { ob.disabled = false; holder.textContent = 'ल्याउन सकिएन।'; });
        });
        o.append(ob, holder); panel.appendChild(o);
    }
    document.addEventListener('bh:ready', extend);
    document.addEventListener('bh:verse', extend);
    if (window.BH && window.BH.cur) extend();
})();
