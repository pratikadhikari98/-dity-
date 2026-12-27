// भागवत प्यानलमा अन्वय मात्र। डेटा नभए विश्लेषक (शास्त्रनिधि) बाट
(function () {
    'use strict';
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;
    var RAW = 'https://raw.githubusercontent.com/pratikadhikari98/bhagavata/main/';
    var font = document.createElement('link'); font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Eczar:wght@400..800&display=swap';
    var css = document.createElement('style');
    css.textContent = '.bh-panel>.bh-card:not(.bh-anv):not(.bh-cm):not(.bh-adm){display:none!important}' +
        '.bh-plus{min-width:40px;height:40px;border-radius:50%;border:1px solid #e3c9b8;background:#fff;color:#8b0000;font-size:1.5rem;line-height:1;cursor:pointer}' +
        '.bh-adm{text-align:right}.bh-form{text-align:left;margin-top:10px}.bh-form input,.bh-form textarea{width:100%;box-sizing:border-box;font:inherit;padding:8px;margin:4px 0;border:1px solid #c9ab8a;border-radius:10px}' +
        '.bh-paste{min-height:9em;max-height:60vh;overflow:auto;padding:8px;margin:4px 0;border:1px solid #c9ab8a;border-radius:10px;background:#fff;white-space:pre-wrap}.bh-paste:empty:before{content:attr(data-hint);opacity:.55}' +
        '.bh-cm .bh-text ul{list-style:disc;padding-left:1.4em}.bh-cm .bh-text ol{list-style:decimal;padding-left:1.6em}.bh-cm .bh-text table{border-collapse:collapse;max-width:100%}.bh-cm .bh-text td{border:1px solid #e3c9b8;padding:4px}' +
        '@media(max-width:640px){#bookEmbedSection .bh-panel{margin-left:-14px;margin-right:-14px}#bookEmbedSection .bh-panel>.bh-card{padding-left:10px;padding-right:10px}}' +
        '.bh-panel .bh-cm .bh-text{text-align:left;overflow-wrap:anywhere;padding-right:4px}' +
        '.bh-panel .bh-cm .bh-text *{max-width:100%;margin-right:0!important;text-indent:0!important;white-space:normal!important}' +
        '.bh-panel .bh-cm .bh-text p,.bh-panel .bh-cm .bh-text div,.bh-panel .bh-editing .re-editor p{margin:0 0 .2em!important}' +
        '.bh-panel .bh-cm .bh-text p+br,.bh-panel .bh-cm .bh-text br+br,.bh-panel .bh-cm .bh-text p:empty{display:none}' +
        '.bh-panel .bh-cm .bh-track{clip-path:inset(-20px 2px -600px 0)}.bh-panel .bh-cm .bh-title-row{padding-right:4px}' +
        '.bh-form button{font:inherit;padding:6px 14px;margin:4px 6px 4px 0;border:1px solid #c9ab8a;border-radius:999px;background:#fffaf2;color:#5c2f26;cursor:pointer}' +
        '.bh-anv-body{white-space:pre-line;line-height:1.9;overflow-wrap:anywhere}' +
        '.bh-anv,.bh-anv .bh-anv-body,.bh-anv h3{font-family:Eczar,"Noto Serif Devanagari",serif!important}' +
        '.bh-panel .bh-anv .bh-an-row{padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid #f0ddd3}' +
        '.bh-panel .bh-anv .bh-an-title h3{margin:0;font-size:1.1rem;color:#5c2f26}.bh-anv small{display:block;margin-top:8px;opacity:.7}';
    document.head.append(font, css);

    function plain(h) {
        var d = new DOMParser().parseFromString(String(h || '').replace(/<br\s*\/?>/gi, '\n'), 'text/html');
        return d.body.textContent.trim();
    }
    // admin.html मा token सेभ भएको ब्राउजरमा मात्र। लेख्ने अनुमति GitHub ले नै जाँच्छ
    function creds() {
        try {
            var g = function (k) { return (localStorage.getItem('adityaAdmin_' + k) || '').trim(); };
            var t = g('token'), o = g('owner'), r = g('repo');
            return t && o && r ? { token: t, owner: o, repo: r, branch: g('branch') || 'main' } : null;
        } catch (e) { return null; }
    }
    function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; return e; }
    function pad(k) { return (k < 10 ? '0' : '') + k; }

    // GitHub को ताजा फाइल पढेर एउटा श्लोकको व्याख्या बदल्ने
    function save(s, a, n, change) {
        var c = creds(), url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/data/bhagavat/' + pad(s) + '/' + pad(a) + '.json';
        var hd = { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json' };
        var list;
        return fetch(url + '?ref=' + encodeURIComponent(c.branch), { headers: hd, cache: 'no-store' }).then(function (r) {
            if (!r.ok) throw new Error('फाइल पढ्न सकिएन (' + r.status + ')');
            return r.json();
        }).then(function (f) {
            var data = JSON.parse(decodeURIComponent(escape(atob(f.content.replace(/\n/g, '')))));
            var v = data.verses.filter(function (x) { return x.n === n; })[0];
            if (!v) throw new Error('श्लोक भेटिएन');
            list = v.commentaries || [];
            change(list);
            if (list.length) v.commentaries = list; else delete v.commentaries;
            var body = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
            return fetch(url, { method: 'PUT', headers: hd, body: JSON.stringify({ message: 'site: bhagavat commentary ' + s + '.' + a + '.' + n, content: body, sha: f.sha, branch: c.branch }) });
        }).then(function (r) {
            if (!r.ok) throw new Error('सेभ भएन (' + r.status + ')');
            return list;
        });
    }

    // Google Docs आदिबाट पेस्ट: ढाँचा र रङ राख्ने, बाँकी (script, class, फन्ट आदि) हटाउने
    var TAGS = /^(P|DIV|BR|SPAN|B|STRONG|I|EM|U|S|SUP|SUB|UL|OL|LI|H1|H2|H3|H4|H5|H6|BLOCKQUOTE|TABLE|TBODY|THEAD|TR|TD|TH|A)$/;
    var STYLES = ['color', 'background-color', 'font-weight', 'font-style', 'text-decoration', 'text-align', 'font-size', 'margin-left', 'text-indent', 'vertical-align', 'border'];
    function clean(html) {
        var doc = new DOMParser().parseFromString(String(html), 'text/html');
        function walk(from, to) {
            from.childNodes.forEach(function (x) {
                if (x.nodeType === 3) { to.appendChild(document.createTextNode(x.nodeValue.replace(/[\r\n]+/g, ' '))); return; }
                if (x.nodeType !== 1 || /^(SCRIPT|STYLE|META|TITLE|IFRAME|OBJECT)$/.test(x.tagName)) return;
                if (!TAGS.test(x.tagName)) { walk(x, to); return; }
                var e = document.createElement(x.tagName);
                STYLES.forEach(function (k) { var v = x.style.getPropertyValue(k); if (v && v !== 'transparent' && !/url\(/i.test(v)) e.style.setProperty(k, v); });
                if (x.tagName === 'A' && /^https?:/i.test(x.getAttribute('href') || '')) { e.href = x.getAttribute('href'); e.rel = 'noopener'; }
                ['colspan', 'rowspan'].forEach(function (k) { if (x.hasAttribute(k)) e.setAttribute(k, x.getAttribute(k)); });
                walk(x, e); to.appendChild(e);
            });
        }
        var out = document.createElement('div');
        walk(doc.body, out);
        return out.innerHTML;
    }

    function form(box, BH) {
        var s = BH.cur.s, a = BH.cur.a, n = BH.sel, verse = BH.verse(n);
        var f = el('div', '', 'bh-form'), name = el('input'), text = el('div', '', 'bh-paste'), add = el('button', 'थप्नुहोस्'), msg = el('div');
        name.placeholder = 'व्याख्याको नाम';
        text.contentEditable = 'true'; text.setAttribute('role', 'textbox'); text.setAttribute('aria-multiline', 'true');
        text.setAttribute('aria-label', 'व्याख्या'); text.dataset.hint = 'व्याख्या यहाँ लेख्नुहोस् वा पेस्ट गर्नुहोस्';
        text.addEventListener('paste', function (e) {
            var h = e.clipboardData && e.clipboardData.getData('text/html');
            if (!h) return;             // सादा पाठ: ब्राउजरकै पेस्ट
            e.preventDefault();
            document.execCommand('insertHTML', false, clean(h));
        });
        msg.setAttribute('role', 'status');
        function run(btn, change) {
            btn.disabled = true; msg.textContent = 'सेभ हुँदैछ…';
            save(s, a, n, change).then(function (list) {
                verse.commentaries = list;
                document.dispatchEvent(new CustomEvent('bh:verse'));
            }).catch(function (e) { btn.disabled = false; msg.textContent = e.message; });
        }
        add.addEventListener('click', function () {
            var nm = name.value.trim(), tx = text.textContent.trim() ? clean(text.innerHTML) : '';
            if (!nm || !tx) { msg.textContent = 'नाम र व्याख्या दुवै लेख्नुहोस्।'; return; }
            run(add, function (list) {
                if (list.some(function (x) { return x.name === nm; })) throw new Error('यो नामको व्याख्या पहिले नै छ');
                list.push({ name: nm, text: tx });
            });
        });
        f.append(name, text, add, msg);
        (verse.commentaries || []).forEach(function (cm) {
            var del = el('button', 'हटाउनुहोस्: ' + cm.name), sure = false;
            del.addEventListener('click', function () {
                if (!sure) { sure = true; del.textContent = 'पक्का हटाउने? फेरि थिच्नुहोस्'; return; }
                run(del, function (list) {
                    var i = list.map(function (x) { return x.name; }).indexOf(cm.name);
                    if (i >= 0) list.splice(i, 1);
                });
            });
            f.appendChild(del);
        });
        box.appendChild(f);
    }

    function adminBox(panel, BH) {
        panel.querySelectorAll('.bh-adm').forEach(function (x) { x.remove(); });
        if (!creds()) return;
        var box = el('div', '', 'bh-card bh-adm'), plus = el('button', '+', 'bh-plus');
        plus.title = 'व्याख्या थप्ने वा हटाउने'; plus.setAttribute('aria-label', plus.title); plus.setAttribute('aria-expanded', 'false');
        plus.addEventListener('click', function () {
            var open = box.querySelector('.bh-form');
            if (open) open.remove(); else form(box, BH);
            plus.setAttribute('aria-expanded', String(!open));
        });
        box.appendChild(plus);
        var cm = panel.querySelector('.bh-cm');
        panel.insertBefore(box, cm);
    }

    function extend() {
        var BH = window.BH, panel = document.querySelector('.bh-panel');
        var row = panel && panel.querySelector('.bh-an-row');
        if (!row || !BH || !BH.cur) return;
        adminBox(panel, BH);
        var card = row.parentNode, n = BH.sel, s = BH.cur.s, a = BH.cur.a;
        card.classList.add('bh-anv');
        Array.prototype.slice.call(card.children).forEach(function (c) {
            if (c !== row) { if (c.classList.contains('bh-anv-body')) c.remove(); else c.style.display = 'none'; }
        });
        var title = row.querySelector('.bh-an-title'), num = row.querySelector('.bh-an-num');
        if (title) { var h = document.createElement('h3'); h.textContent = 'अन्वयः'; title.textContent = ''; title.appendChild(h); }
        var own = BH.anvaya(BH.cur, BH.verse(n));
        if (num) num.textContent = own && own.to > own.from ? BH.dev(own.from) + '-' + BH.dev(own.to) : BH.dev(n);
        var body = document.createElement('div'); body.className = 'bh-anv-body'; card.appendChild(body);
        if (own) { body.textContent = plain(own.text); return; }
        body.textContent = 'लोड हुँदैछ…';
        fetch(RAW + 'full-' + s + '-' + a + '-' + n + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) {
                body.textContent = plain(d.proseOrder['3']) || 'अन्वय उपलब्ध छैन।';
                var c = document.createElement('small'); c.textContent = 'स्रोत: विश्लेषक, शास्त्रनिधि'; body.appendChild(c);
            }).catch(function () { body.textContent = 'अन्वय ल्याउन सकिएन।'; });
    }
    document.addEventListener('bh:ready', extend);
    document.addEventListener('bh:verse', extend);
    if (window.BH && window.BH.cur) extend();
})();
