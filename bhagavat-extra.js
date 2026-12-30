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
        '#bookEmbedSection.bk-bh .bh-panel{width:var(--bk-w,100%);max-width:100%;margin-left:auto;margin-right:auto;position:relative;left:var(--bk-x,0px)}#bookEmbedSection .bh-panel>.bh-card{padding-left:10px;padding-right:10px}' +
        '.bh-panel .bh-cm .bh-text{text-align:left;overflow-wrap:anywhere;padding-right:4px}' +
        '.bh-panel .bh-cm .bh-text *{max-width:100%;margin-right:0!important;text-indent:0!important;white-space:normal!important}' +
        '.bh-panel .bh-cm .bh-text p,.bh-panel .bh-cm .bh-text div,.bh-panel .bh-editing .re-editor p{margin:0 0 .2em!important}' +
        // शीर्षक पट्टी स्क्रोल नहुने (sticky): त्यसका लागि track मा overflow राख्नु हुँदैन, छानिएको slide मात्र देखिने
        '.bh-panel .bh-cm .bh-track{display:block;overflow:visible;height:auto!important;transition:none}.bh-panel .bh-cm .bh-slide:not(.on):not(:only-child){display:none}' +
        '#bookEmbedSection.bk-bh #bookStick::before{top:-14px}#bookEmbedSection .bh-panel{margin-top:0}.bh-panel>.bh-card.bh-cm{padding-top:0;border:0;box-shadow:none;background:#fff}.bh-panel .bh-cm .bh-menu{top:calc(100% + 4px);right:4px}' +
        // शीर्षक पट्टी (अन्वय र व्याख्या दुवै): तलको नेभिगेसन पट्टीकै शैली
        (function () {
            var row = function (x) { return ['.bh-title-row', '.bh-an-row'].map(function (r) { return '.bh-panel .bh-cm ' + r + (x || ''); }).join(','); };
            return row() + '{position:sticky;top:calc(var(--bh-st,110px) - 1px);z-index:5;box-sizing:border-box;min-height:50px;margin:0 -16px;padding:6px 7px;gap:8px;border:1px solid transparent;background:none}' +
                // पछाडि पृष्ठभूमिकै रङ (पाठको सेतो भाग सरेको नदेखियोस्), त्यसमाथि पट्टी
                row('::before') + '{content:"";position:absolute;z-index:-2;pointer-events:none;top:-1px;bottom:15px;left:-9px;right:-9px;background:#faf1ec}' +
                row('::after') + '{content:"";position:absolute;z-index:-1;inset:-1px;border:1px solid rgba(147,84,71,.45);border-radius:14px;background:linear-gradient(180deg,#fff,#f8f1ee)}' +
        // पाठको दुवैतिर बराबर खाली ठाउँ
        '#bookEmbedSection .bh-panel .bh-cm .bh-slide .bh-text,#bookEmbedSection .bh-panel .bh-cm .bh-slide .bh-anv-body{padding-left:0!important;padding-right:0!important;text-align:justify!important;text-align-last:auto}' +
        // व्याख्या/अन्वय छान्ने सूची: feather आइकनसहितको context menu शैली
        '.bh-panel .bh-cm .bh-menu{right:0;left:auto;width:max-content;min-width:230px;max-width:100%;padding:8px;border:0;border-radius:10px;background:#fff;box-shadow:0 10px 20px rgba(64,64,64,.15),0 0 0 1px rgba(64,64,64,.07)}' +
        '.bh-panel .bh-cm .bh-menu .bh-menu-it{position:relative;display:flex;align-items:center;gap:10px;margin:0;padding:8px 36px 8px 8px;border-radius:8px;background:#fff;color:#3a3c42;font-size:.9rem;font-weight:400}' +
        '.bh-panel .bh-cm .bh-menu .bh-menu-it:hover,.bh-panel .bh-cm .bh-menu .bh-menu-it:active{background:#f1f3f7}' +
        '.bh-panel .bh-cm .bh-menu .bh-menu-it svg{flex:0 0 20px;width:20px;height:20px;fill:none;stroke:#898c94;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
        '.bh-panel .bh-cm .bh-menu .bh-menu-it svg.bh-ck{position:absolute;right:8px;stroke:#935447}' +
        '.bh-panel .bh-cm .bh-menu .bh-menu-it.bh-first{margin-bottom:17px}.bh-panel .bh-cm .bh-menu .bh-menu-it.bh-first::after{content:"";position:absolute;left:-8px;right:-8px;bottom:-9px;height:1px;background:#ddd}' +
        // भागवत पृष्ठको पृष्ठभूमि सेतो
        'body:has(#bookEmbedSection.bk-bh:not([style*="display: none"])),body:has(#bookEmbedSection.bk-bh:not([style*="display: none"])) main,#bookEmbedSection.bk-bh{background:#fff!important}' +
        '#bookEmbedSection.bk-bh #bookStick{background:#fff!important}#bookEmbedSection.bk-bh #bookStick::before,#bookEmbedSection .bh-panel .bh-cm .bh-title-row::before,#bookEmbedSection .bh-panel .bh-cm .bh-an-row::before{background:#fff!important}' +
                '#bookEmbedSection .bh-panel>.bh-card.bh-cm{padding-left:0;padding-right:0;border-radius:0;background:transparent}' + row() + '{margin-left:-10px;margin-right:-10px;margin-bottom:8px}' + row('::before') + '{bottom:-9px}.bh-panel .bh-cm .bh-slide{padding-left:10px;padding-right:10px}' +
                '.bh-panel .bh-cm .bh-an-row .bh-nav{order:1}.bh-panel .bh-cm .bh-an-row .bh-add,.bh-panel .bh-cm .bh-an-row .bh-an-pen,.bh-panel .bh-cm .bh-an-row .bh-more{order:2}' +
                '.bh-panel .bh-cm .bh-slide .bh-text,.bh-panel .bh-cm .bh-slide .bh-anv-body{padding-top:8px}' +
                row(' h3') + '{margin:0;padding-left:5px;font-size:.95rem;line-height:1.55;color:#5c2f26}' +
                row(' .bh-ananda') + '{font-size:1.15rem}.bh-panel .bh-cm .bh-an-title{flex:0 0 auto;text-align:left}.bh-panel .bh-cm .bh-an-num{margin-right:auto;font-size:.95rem;color:#5c2f26}' +
                row(' .bh-more') + ',' + row(' .bh-nav') + ',' + row(' .bh-an-pen') + '{margin:0;display:inline-flex;align-items:center;justify-content:center;padding:0;flex:0 0 36px;width:36px;min-width:36px;height:36px;border-radius:13px;color:#935447;border:1px solid transparent;border-color:rgba(151,85,72,.14) rgba(151,85,72,.45) rgba(151,85,72,.55) rgba(151,85,72,.14);background:linear-gradient(135deg,#f3edeb,#fffdfc 70%);box-shadow:inset 3px 3px 6px rgba(92,47,38,.11),inset -2px -2px 3px #fff,0 0 0 1px #fff}' +
                row(' .bh-more svg') + ',' + row(' .bh-an-pen svg') + '{width:18px;height:18px;stroke-width:2.2}';
        })() +
        (function () {
            var both = function (sel) { return ['.bh-panel .bh-cm .bh-text', '.be .be-doc'].map(function (r) { return r + sel; }).join(','); };
            return both('') + '{font-family:Eczar,"Noto Serif Devanagari",serif!important;font-size:17px!important;line-height:1.6!important;text-align:left;color:#241a16;overflow-wrap:anywhere}' +
                both(' p') + ',' + both(' div') + '{margin:0 0 .2em!important}' +
                both(' h2') + '{font:700 1.4em/1.5 Eczar,serif;margin:.4em 0;color:inherit}' + both(' h3') + ',' + both(' h4') + '{font:700 1.15em/1.5 Eczar,serif;margin:.3em 0;color:inherit}' +
                both(' blockquote') + '{margin:.4em 0;padding-left:12px;border-left:4px solid #e3c9b8}';
        })() +
        '.bh-form button{font:inherit;padding:6px 14px;margin:4px 6px 4px 0;border:1px solid #c9ab8a;border-radius:999px;background:#fffaf2;color:#5c2f26;cursor:pointer}' +
        '.bh-an-pen{margin-left:auto;width:40px;height:40px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;border:1px solid #c9ab8a;border-radius:50%;background:#fffaf2;color:#5c2f26;cursor:pointer}.bh-an-pen svg{width:20px;height:20px}' +
        '.bh-anv-body p,.bh-anv-body div{margin:0 0 .2em}' +
        '.bh-anv .bh-anv-body,.bh-anv .bh-anv-body *{text-align:justify!important}' +   /* दुवै किनारा बराबर; ब्राकेट नटुक्रियोस् भनी शब्दबीच खाली बढ्न सक्छ */
        '.bh-anv-body{white-space:pre-line;line-height:1.65;overflow-wrap:anywhere}' +
        '.bh-anv,.bh-anv .bh-anv-body,.bh-anv h3{font-family:Eczar,"Noto Serif Devanagari",serif!important}' +
        '.bh-anv small{display:block;margin-top:8px;opacity:.7}';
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
            change(list, v);
            if (list.length) v.commentaries = list; else delete v.commentaries;
            var body = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
            return fetch(url, { method: 'PUT', headers: hd, body: JSON.stringify({ message: 'site: bhagavat commentary ' + s + '.' + a + '.' + n, content: body, sha: f.sha, branch: c.branch }) });
        }).then(function (r) {
            if (!r.ok) throw new Error('सेभ भएन (' + r.status + ')');
            return list;
        });
    }

    // Google Docs आदिबाट पेस्ट: ढाँचा र रङ राख्ने, बाँकी (script, class, फन्ट आदि) हटाउने
    var TAGS = /^(P|DIV|BR|SPAN|B|STRONG|I|EM|U|S|STRIKE|HR|SUP|SUB|UL|OL|LI|H1|H2|H3|H4|H5|H6|BLOCKQUOTE|TABLE|TBODY|THEAD|TR|TD|TH|A)$/;
    var STYLES = ['color', 'background-color', 'font-weight', 'font-style', 'text-decoration', 'text-align', 'font-size', 'margin-left', 'text-indent', 'line-height', 'vertical-align', 'border'];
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
        var BLOCK = /^(P|DIV|UL|OL|TABLE|H\d|BLOCKQUOTE)$/;
        out.querySelectorAll('br').forEach(function (br) {
            var prev = br.previousSibling, next = br.nextSibling;
            if ((prev && BLOCK.test(prev.nodeName)) && (!next || BLOCK.test(next.nodeName))) br.remove();
        });
        return out.innerHTML;
    }

    // पुरानो सादा पाठ वा span लाई editor का अनुच्छेदमा बदल्ने
    function asHtml(t) {
        if (/<(p|div|ul|ol|table|h\d)[\s>]/i.test(t)) return clean(t);
        return String(t).split(/\n\s*\n/).map(function (b) { return b.trim() ? '<p>' + b.trim().replace(/\n/g, '<br>') + '</p>' : ''; }).join('');
    }

    function openEditor(BH, old) {
        var s = BH.cur.s, a = BH.cur.a, n = BH.sel, verse = BH.verse(n);
        window.BHEditor.open({
            name: old ? old.name : '', html: old ? asHtml(old.text) : '', clean: clean,
            key: s + '.' + a + '.' + n + '.' + (old ? old.name : 'नयाँ'),
            remove: old ? function () {
                return save(s, a, n, function (list) {
                    var i = list.map(function (x) { return x.name; }).indexOf(old.name);
                    if (i >= 0) list.splice(i, 1);
                }).then(function (list) { verse.commentaries = list; document.dispatchEvent(new CustomEvent('bh:verse')); });
            } : null,
            save: function (nm, html) {
                return save(s, a, n, function (list) {
                    var names = list.map(function (x) { return x.name; }), i = old ? names.indexOf(old.name) : -1, j = names.indexOf(nm);
                    if (j >= 0 && j !== i) throw new Error('यो नामको व्याख्या पहिले नै छ');
                    if (old && i < 0) throw new Error('यो व्याख्या अर्को ठाउँबाट हटाइएको वा फेरिएको छ');
                    if (old) list[i] = { name: nm, text: html }; else list.push({ name: nm, text: html });
                }).then(function (list) { verse.commentaries = list; document.dispatchEvent(new CustomEvent('bh:verse')); });
            }
        });
    }

    // कलम बटन: पुरानो editor को सट्टा नयाँ editor मा त्यही व्याख्या खोल्ने
    document.addEventListener('click', function (e) {
        var pen = e.target.closest && e.target.closest('.bh-panel .bh-edit');
        var BH = window.BH;
        if (!pen || !BH || !BH.cur || !creds() || !window.BHEditor) return;
        var slide = pen.closest('.bh-slide'), title = slide && slide.querySelector('h3');
        var list = BH.verse(BH.sel).commentaries || [];
        var old = list.filter(function (c) { return title && c.name.trim() === title.textContent.trim(); })[0];
        if (!old) return;       // मिलेन भने पुरानो editor नै खुल्छ
        e.preventDefault(); e.stopImmediatePropagation();
        openEditor(BH, old);
    }, true);

    function form(box, BH) {
        var s = BH.cur.s, a = BH.cur.a, n = BH.sel, verse = BH.verse(n);
        var f = el('div', '', 'bh-form'), msg = el('div');
        msg.setAttribute('role', 'status');
        function done(list) { verse.commentaries = list; document.dispatchEvent(new CustomEvent('bh:verse')); }
        function edit(old) { openEditor(BH, old); }
        var add = el('button', '+ नयाँ व्याख्या');
        add.addEventListener('click', function () { edit(null); });
        f.append(add, msg);
        (verse.commentaries || []).forEach(function (cm) {
            var line = el('div'), del = el('button', 'हटाउने'), sure = false;
            del.addEventListener('click', function () {
                if (!sure) { sure = true; del.textContent = 'पक्का? फेरि थिच्नुहोस्'; return; }
                del.disabled = true; msg.textContent = 'सेभ हुँदैछ…';
                save(s, a, n, function (list) {
                    var i = list.map(function (x) { return x.name; }).indexOf(cm.name);
                    if (i >= 0) list.splice(i, 1);
                }).then(done).catch(function (e) { del.disabled = false; msg.textContent = e.message; });
            });
            line.append(el('strong', cm.name + ' '), del); f.appendChild(line);
        });
        box.appendChild(f);
    }

    // + बटन हरेक शीर्षकको कलमको अगाडि; थिच्दा मात्र फारम खुल्छ (खाली कार्ड देखिँदैन)
    function adminBox(panel, BH) {
        panel.querySelectorAll('.bh-adm, .bh-add').forEach(function (x) { x.remove(); });
        if (!creds()) return;
        var box = el('div', '', 'bh-card bh-adm'); box.style.display = 'none';
        function plus() {
            var p = el('button', '+', 'bh-more bh-add'); p.type = 'button';
            p.title = 'नयाँ व्याख्या थप्ने'; p.setAttribute('aria-label', p.title);
            p.style.fontSize = '1.4rem'; p.addEventListener('click', function (e) { e.stopPropagation(); openEditor(BH, null); }); return p;
        }
        panel.querySelectorAll('.bh-acts').forEach(function (acts) { acts.insertBefore(plus(), acts.querySelector('.bh-edit') || acts.firstChild); });
        var row = panel.querySelector('.bh-an-row');
        if (row) row.insertBefore(plus(), row.querySelector('.bh-an-pen') || row.lastChild);
        panel.insertBefore(box, panel.querySelector('.bh-cm'));
    }

    // editor ले बनाएको HTML ढाँचासहित, पुरानो सादा पाठ जस्ताको तस्तै
    function show(body, text) {
        if (/<(p|div|br|span|b|strong|i|em|u|ul|ol|table|h\d|blockquote)[\s>\/]/i.test(text)) { body.style.whiteSpace = 'normal'; body.innerHTML = clean(text); }
        else body.textContent = plain(text);
        keepBrackets(body);
    }
    // ( … ) एउटै लाइनमा: छोटो समूह पूरै जोड्ने; धेरै लामो भए कोष्ठक मात्र छेउको शब्दसँग टाँस्ने
    function keepBrackets(body) {
        var w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), t;
        while ((t = w.nextNode())) t.nodeValue = t.nodeValue.replace(/॥\s*([०-९]+)\s*॥/g, '॥\u00a0$1\u00a0॥').replace(/\(([^()]*)\)/g, function (m, inner) {
            var x = inner.trim();
            return '(\u00a0' + (x.length <= 32 ? x.replace(/\s+/g, '\u00a0') : x) + '\u00a0)';
        });
    }

    function extend() {
        var BH = window.BH, panel = document.querySelector('.bh-panel');
        var row = panel && panel.querySelector('.bh-an-row');
        if (!row || !BH || !BH.cur) return;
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
        // कलम: अन्वय पनि उही editor मा सम्पादन
        var current = own ? own.text : '';
        row.querySelectorAll('.bh-an-pen').forEach(function (x) { x.remove(); });
        if (creds() && window.BHEditor) {
            var pen = el('button', '', 'bh-an-pen'); pen.setAttribute('aria-label', 'अन्वय सम्पादन'); pen.title = 'अन्वय सम्पादन';
            pen.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/></svg>';
            pen.addEventListener('click', function () {
                var at = own ? own.from : n;
                window.BHEditor.open({
                    name: 'अन्वयः', fixedName: true, html: current ? asHtml(current) : '', clean: clean, key: s + '.' + a + '.' + at + '.anvaya',
                    save: function (nm, html) {
                        return save(s, a, at, function (list, v) { v.anvaya = html; })
                            .then(function () { BH.verse(at).anvaya = html; document.dispatchEvent(new CustomEvent('bh:verse')); });
                    }
                });
            });
            row.insertBefore(pen, row.querySelector('.bh-nav:last-of-type'));
        }
        adminBox(panel, BH);
        if (own) { show(body, own.text); return; }
        body.textContent = 'लोड हुँदैछ…';
        fetch(RAW + 'full-' + s + '-' + a + '-' + n + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) {
                current = plain(d.proseOrder['3']);
                body.textContent = current || 'अन्वय उपलब्ध छैन।'; keepBrackets(body);
                var c = document.createElement('small'); c.textContent = 'स्रोत: विश्लेषक, शास्त्रनिधि'; body.appendChild(c);
            }).catch(function () { body.textContent = 'अन्वय ल्याउन सकिएन।'; });
    }
    document.addEventListener('bh:ready', extend);
    document.addEventListener('bh:verse', extend);
    if (window.BH && window.BH.cur) extend();
})();
