// भागवतको किताबमुनि चुनिएको श्लोकको अन्वय र व्याख्या (BH.cur.verses बाट) + श्लोकको पाउ एउटै लाइनमा अटाउने
(function () {
    'use strict';
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;

    var css = document.createElement('style');
    css.textContent =
        '.bh-panel{max-width:620px;margin:14px auto 0;box-sizing:border-box;color:#241a16;text-align:left;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif;line-height:1.6}' +
        // बक्स लेअर: हरेक भाग आफ्नै कार्डमा, दुवै छेउ छुने पूरा चौडाइ
        '.bh-card{box-sizing:border-box;width:100%;background:#fff;border:1px solid #ecd4c9;border-radius:16px;padding:14px 16px;margin:0 0 12px;box-shadow:0 2px 10px -4px rgba(92,47,38,.28)}' +
        '.bh-card h3{margin:0 0 6px;color:#5c2f26;font-size:1.15rem;line-height:1.5}' +
        '.bh-range{display:inline-block;margin:0 0 10px;padding:1px 10px;border-radius:12px;background:#f0ddd3;color:#5c2f26;font-size:.8rem}' +
        '.bh-an-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}' +
        '.bh-an-title{flex:1;min-width:0;text-align:left;line-height:1.5}.bh-an-num{flex:0 0 auto;text-align:right;line-height:1.5}' +
        // आनन्द फन्ट (Preeti कुञ्जी) — toPreeti() ले नेपाली लेखलाई यही फन्टमा देखिने बनाउँछ
        '.bh-ananda{font-family:"Ananda Devanagari Round","Noto Serif Devanagari",serif;font-weight:normal;-webkit-text-stroke:.55px currentColor;font-size:1.5rem;line-height:1.4;color:#5c2f26}' +
        '.bh-none{color:#7a5a52;font-size:.92rem;text-align:center;margin:0}' +
        '.bh-anvaya{color:#935447;line-height:1.6;text-align:justify;text-justify:inter-word}' +
        '.bh-text *,.bh-editing .re-editor *{line-height:inherit}.bh-text{text-align:justify;text-justify:inter-word}.bh-text p{margin:0 0 .6em;text-align:inherit}.bh-text img{max-width:100%;height:auto;border-radius:8px;display:block;margin:6px auto}' +
        '.bh-empty{color:#7a5a52;font-size:.92rem;text-align:center;margin:0}' +
        // व्याख्या: साइडबाट सर्ने (swipe / तीर / नाम)
        '.bh-cmt-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}' +
        '.bh-nav{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:1px solid #d9b8ab;background:#fdf8f5;color:#5c2f26;font:inherit;font-size:1.5rem;line-height:1;padding:0;cursor:pointer}' +
        '.bh-nav:disabled{opacity:.35;cursor:default}.bh-count{color:#7a5a52;font-size:.9rem;text-align:center}' +
        '.bh-chips{display:flex;gap:8px;overflow-x:auto;margin:0 0 10px;padding-bottom:4px;scrollbar-width:none}.bh-chips::-webkit-scrollbar{display:none}' +
        '.bh-chip{flex:0 0 auto;max-width:15em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #d9b8ab;background:#fff;color:#5c2f26;border-radius:999px;padding:3px 12px;font:inherit;font-size:.85rem;line-height:1.7;cursor:pointer}' +
        '.bh-chip.on{background:#5c2f26;border-color:#5c2f26;color:#fff}' +
        '.bh-cm{position:relative}.bh-title-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding-bottom:12px;border-bottom:1px solid #f0ddd3}.bh-title-row h3{flex:1;min-width:0;margin:0}' +
        '.bh-more{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:1px solid #e6d3ca;background:#fff;color:#935447;border-radius:50%;cursor:pointer;transition:background .2s,border-color .2s,transform .15s}.bh-more:hover{background:#fbf3ef}.bh-more:active{transform:scale(.92)}.bh-more svg{width:20px;height:20px;display:block}.bh-more[aria-expanded=true]{background:#fbf3ef;border-color:#d9b8ab}' +
        '.bh-menu{position:absolute;z-index:5;right:12px;top:50px;max-width:calc(100% - 24px);max-height:60vh;overflow:auto;background:#fff;border:1px solid #d9b8ab;border-radius:12px;box-shadow:0 8px 24px -6px rgba(92,47,38,.4);padding:4px}' +
        '.bh-menu-it{display:block;width:100%;text-align:left;border:0;background:none;color:#5c2f26;font:inherit;font-size:.9rem;line-height:1.5;padding:7px 12px;border-radius:8px;cursor:pointer}.bh-menu-it:hover,.bh-menu-it.on{background:#f0ddd3}' +
        '.bh-acts{flex:0 0 auto;display:flex;align-items:center;gap:8px}' +
        '.bh-edit svg{width:19px;height:19px}.bh-editing .bh-acts{display:none}' +
        '.bh-editing .bh-title-row{margin-bottom:8px;padding-bottom:8px}' +
        '.bh-editing .re-editor{font-family:inherit;font-size:1rem;line-height:1.6;min-height:120px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:10px 12px;color:#241a16;background:#fffdfb;border:1.5px dashed #d9b8ab;border-radius:12px;outline:none}' +
        '.bh-editing .re-editor:focus{border-color:#935447}.bh-editing .re-editor p{margin:0 0 .6em;text-align:left}' +
        '#bookNav.bh-edmode>.bn-row,#bookNav.bh-edmode>.bn-panel{display:none!important}' +
        '#bookNav>.re-wrap{border:0;background:transparent;margin:0;padding:2px 0;min-width:0;width:100%;max-width:100%;box-sizing:border-box}' +
        '#bookNav .re-toolbar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:8px;align-items:center;padding:6px 8px 10px;border:0;border-radius:0;background:transparent;-webkit-overflow-scrolling:touch}#bookNav .re-toolbar::-webkit-scrollbar{display:none}' +
        '#bookNav .re-toolbar button{flex:0 0 auto;width:42px;min-width:42px;height:42px;padding:0;margin:0;border:1px solid rgba(255,255,255,.6);border-radius:13px;cursor:pointer;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#5c2f26;font:inherit;line-height:1;background:linear-gradient(135deg,#faf1ec,#fff);box-shadow:1px 2px 5px rgba(92,47,38,.2),-2px -2px 5px rgba(255,255,255,.9);transition:background-color .15s,color .15s;-webkit-tap-highlight-color:transparent;outline:0}' +
        '#bookNav .re-toolbar button:active{box-shadow:inset 1px 1px 3px rgba(92,47,38,.3);transform:scale(.96)}' +
        '#bookNav .re-toolbar button.on,#bookNav .re-toolbar .bh-sv{background:#935447;color:#fff;border-color:rgba(0,0,0,.12)}' +
        '#bookNav .re-toolbar button svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
        '#bookNav .re-toolbar button .g{font-size:1rem;line-height:1;font-weight:700}#bookNav .re-toolbar button span{font-size:.5rem;font-weight:700;line-height:1;white-space:nowrap}' +
        '#bookNav .re-toolbar .re-sep{flex:0 0 1px;width:1px;align-self:stretch;margin:6px 0;background:rgba(92,47,38,.18)}' +
        '#bookNav .re-toolbar .bh-fix{position:sticky;left:0;z-index:2;display:flex;gap:8px;flex:0 0 auto;background:#faf1ec;padding:0 8px 0 0;margin-right:-2px;box-shadow:8px 0 8px -6px #faf1ec}' +
        '.bh-editing .bh-title-row{position:sticky;top:var(--bh-tb,110px);z-index:5;background:#fff;margin:0 0 10px;padding:6px 0 10px}' +
        '.bh-panel.bh-edonly>:not(.bh-editing){display:none}#bookNav.bh-edmode{margin:6px auto 0;gap:0}' +
        '#bookNav .re-pal{max-height:34vh;overflow:auto;border:1px solid #e6d3ca;border-radius:14px;margin:0 10px 8px;background:#fff}' +
        '.bh-edstatus{font-size:.85rem;margin:6px 2px 0;color:#7a5a52}.bh-edstatus.err{color:#b3261e}.bh-edstatus.ok{color:#2e7d32}' +
        '.bh-track{display:flex;align-items:flex-start;overflow:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;transition:height .25s ease}.bh-track::-webkit-scrollbar{display:none}' +
        '.bh-slide{flex:0 0 100%;min-width:0;box-sizing:border-box;scroll-snap-align:start}';
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function dev(n) { return String(n).replace(/[0-9]/g, function (d) { return '०१२३४५६७८९'.charAt(d); }); }

    var activeStop = null;   // चलिरहेको सम्पादन बन्द गर्ने काम (श्लोक/पाना बदलिँदा सफा गर्न)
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
    // दण्ड (।) र श्लोक-संख्या (॥ ७ ॥) एक्लै अर्को लाइनमा नझरून् — अघिल्लो शब्दसँगै रहून्
    function glueDanda(node) {
        var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), t;
        while ((t = w.nextNode())) t.nodeValue = t.nodeValue
            .replace(/॥\s*([०-९]+)\s*॥/g, '॥\u00a0$1\u00a0॥')
            .replace(/[ \t]+(?=[।॥])/g, '\u00a0');
    }
    // अन्वय: सादा पाठ (पुरानो HTML भए ट्याग हटाएर)
    function plain(txt) { var d = document.createElement('div'); d.innerHTML = String(txt); return tidy((d.textContent || '').replace(/\s+/g, ' ').trim()); }

    // व्याख्याको शीर्षक पट्टी टाँसिने उचाइ: टाँसिएको किताबको ठीक मुनि
    function stickTop() {
        var st = document.getElementById('bookStick'); if (!st) return;
        var cs = getComputedStyle(st), top = 44;
        if (cs.position === 'sticky') {
            // किताब सुरुकै ठाउँमा अडिने: पहिलो स्क्रोलमा किताब र पट्टी अलिकति पनि नसरून्
            var p = st.parentElement, y = p.getBoundingClientRect().top + window.scrollY + (parseFloat(getComputedStyle(p).paddingTop) || 0) + p.clientTop;
            st.style.top = y + 'px';
            top = y + st.offsetHeight + 1;
        } else st.style.top = '';
        document.documentElement.style.setProperty('--bh-st', top + 'px');
    }
    window.addEventListener('resize', stickTop);
    window.addEventListener('scroll', stickTop, { passive: true });

    function card(heading, cls) { var c = el('div', 'bh-card' + (cls ? ' ' + cls : '')); if (heading) c.appendChild(el('h3', '', heading)); return c; }

    // कार्डको सुरु टाँसिएको किताबको ठीक मुनि ल्याउने (किताब टाँसिएको छ र कार्डको सुरु माथि छुटेको छ भने मात्र)
    function scrollUnderBook(target) {
        var st = document.getElementById('bookStick'), off = st ? st.getBoundingClientRect().bottom : 0;
        if (target.getBoundingClientRect().top < off) { target.style.scrollMarginTop = Math.round(off + 8) + 'px'; target.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    }

    // ── admin ले साइटबाटै व्याख्या सम्पादन: admin.html मा सेभ भएको GitHub token यही ब्राउजरमा भए मात्र बटन देखिन्छ ──
    function creds() {
        try {
            var g = function (k) { return (localStorage.getItem('adityaAdmin_' + k) || '').trim(); };
            var t = g('token'), o = g('owner'), r = g('repo');
            return t && o && r ? { token: t, owner: o, repo: r, branch: g('branch') || 'main' } : null;
        } catch (e) { return null; }
    }
    // टुल पट्टीलाई जिपर (किताबको नियन्त्रण) जस्तै: नरम गोल बटन, माथि चित्र, तल सानो नाम
    var IC = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
    var G = function (g, st) { return '<i class="g" style="font-style:normal;' + (st || '') + '">' + g + '</i>'; };
    var TOOLS = {
        bold: [G('B'), 'मोटो'], italic: [G('I', 'font-style:italic;font-family:serif'), 'ढल्के'], underline: [G('U', 'text-decoration:underline'), 'रेखा'], strikeThrough: [G('S', 'text-decoration:line-through'), 'काट्ने'],
        color: [IC('<path d="M12 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z"/>'), 'रङ'],
        hilite: [IC('<path d="M4 21h7M14 4l6 6-9 9H5v-6z"/>'), 'हाइलाइट'],
        sizeDown: [G('A−', 'font-size:.85rem'), 'सानो'], sizeUp: [G('A+', 'font-size:.95rem'), 'ठूलो'],
        justifyLeft: [IC('<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>'), 'बायाँ'], justifyCenter: [IC('<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>'), 'बीच'],
        justifyRight: [IC('<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>'), 'दायाँ'], justifyFull: [IC('<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>'), 'सामान्य'],
        undo: [IC('<path d="M9 14L4 9l5-5M4 9h9a6 6 0 0 1 0 12h-3"/>'), 'पछि'], redo: [IC('<path d="M15 14l5-5-5-5M20 9h-9a6 6 0 0 0 0 12h3"/>'), 'अघि'],
        clear: [G('Tx', 'font-size:.9rem'), 'सफा']
    };
    function skinToolbar(tb) {
        tb.querySelectorAll('button[data-c]').forEach(function (b) {
            var t = TOOLS[b.dataset.c]; if (!t) return;
            b.innerHTML = t[0] + '<span>' + t[1] + '</span>';
        });
    }
    var edLoad = null;
    function loadEditor() {
        if (window.makeRichEditor) return Promise.resolve();
        if (edLoad) return edLoad;
        edLoad = new Promise(function (ok, bad) {
            var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'rich-editor.css?v=1'; document.head.appendChild(l);
            var s = document.createElement('script'); s.src = 'rich-editor.js?v=3';
            s.onload = function () { ok(); }; s.onerror = function () { edLoad = null; bad(new Error('सम्पादक लोड हुन सकेन')); };
            document.head.appendChild(s);
        });
        return edLoad;
    }
    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    function b64(str) { return btoa(unescape(encodeURIComponent(str))); }
    // GitHub मा अध्यायको फाइल ताजा पढेर, त्यही व्याख्याको पाठ मात्र बदलेर फिर्ता राख्ने
    function saveComment(m, text) {
        var c = creds(); if (!c) return Promise.reject(new Error('admin सेटिङ भेटिएन'));
        var ch = window.BH.cur, path = 'data/bhagavat/' + pad2(ch.s) + '/' + pad2(ch.a) + '.json';
        var url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' + path;
        var hd = { 'Authorization': 'Bearer ' + c.token, 'Accept': 'application/vnd.github+json' };
        return fetch(url + '?ref=' + encodeURIComponent(c.branch), { headers: hd }).then(function (r) {
            if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Token ले अनुमति दिएन (' + r.status + ')' : 'फाइल पढ्न सकिएन (' + r.status + ')');
            return r.json();
        }).then(function (f) {
            var data = JSON.parse(decodeURIComponent(escape(atob(f.content.replace(/\n/g, '')))));
            var v = (data.verses || []).filter(function (x) { return x.n === m.from; })[0];
            var cm = v && (v.commentaries || []).filter(function (x) { return x.name === m.name; })[0];
            if (!cm) throw new Error('यो व्याख्या GitHub को फाइलमा भेटिएन');
            cm.text = text;
            return fetch(url, { method: 'PUT', headers: hd, body: JSON.stringify({
                message: 'site: edit bhagavat commentary ' + ch.s + '.' + ch.a + '.' + m.from, content: b64(JSON.stringify(data, null, 2)), branch: c.branch, sha: f.sha
            }) });
        }).then(function (r) {
            if (!r.ok) return r.text().then(function (t) { throw new Error('सेभ भएन (' + r.status + ') ' + t.slice(0, 120)); });
            var v = window.BH.verse(m.from), cm = v && (v.commentaries || []).filter(function (x) { return x.name === m.name; })[0];
            if (cm) cm.text = text;           // यही पानामा तुरुन्तै देखिने
            m.text = text;
        });
    }

    // व्याख्याको कार्ड: श्रीधरी मूल व्याख्या सुरुमा; शीर्षकको छेउको बटनले अरू व्याख्यामा जान मिल्ने (swipe बन्द; आइकनबाट मात्र)
    var chosen = '';
    function commentCard(cms, anv) {
        var c = card('', 'bh-cm'), slides = [], menuBtns = [];
        var track = el('div', 'bh-track');
        var idx = 0, timer = 0, menu = null;
        if (anv) cms = [{ name: 'अन्वयः', anv: anv }].concat(cms);
        var oldNames = document.getElementById('bhNames'); if (oldNames) oldNames.remove();
        function chooser() {
            var mb = el('button', 'bh-more'); mb.type = 'button';
            mb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>';
            mb.setAttribute('aria-haspopup', 'listbox'); mb.setAttribute('aria-expanded', 'false');
            mb.setAttribute('aria-label', 'अन्वय वा व्याख्या छान्नुहोस्'); mb.title = 'अन्वय / व्याख्या';
            mb.addEventListener('click', function (e) { e.stopPropagation(); toggleMenu(mb); });
            menuBtns.push(mb); return mb;
        }
        cms.forEach(function (m) {
            if (m.anv) {
                var a = el('div', 'bh-slide');
                while (m.anv.firstChild) a.appendChild(m.anv.firstChild);
                if (cms.length > 1) { var r = a.querySelector('.bh-an-row'); r.insertBefore(chooser(), r.lastChild); }
                track.appendChild(a); slides.push(a); return;
            }
            var s = el('div', 'bh-slide'), row = el('div', 'bh-title-row');
            row.appendChild(el('h3', '', m.name || 'व्याख्या'));
            var acts = el('div', 'bh-acts'); row.appendChild(acts);
            if (creds()) {
                var eb = el('button', 'bh-more bh-edit'); eb.type = 'button'; eb.title = 'व्याख्या सम्पादन'; eb.setAttribute('aria-label', 'व्याख्या सम्पादन गर्नुहोस्');
                eb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/></svg>';
                (function (mm, ss, ii) { eb.addEventListener('click', function () { startEdit(ii, mm, ss); }); })(m, s, slides.length);
                acts.appendChild(eb);
            }
            if (cms.length > 1) acts.appendChild(chooser());
            s.appendChild(row);
            if (m.to > m.from) s.appendChild(el('div', 'bh-range', 'श्लोक ' + dev(m.from) + '–' + dev(m.to) + ' को साझा व्याख्या'));
            var b = el('div', 'bh-text'); b.innerHTML = richHtml(m.text); tidyNodes(b); glueDanda(b); s.appendChild(b);
            track.appendChild(s); slides.push(s);
        });
        c.appendChild(track);
        var editing = false, fitHeight = function () {}, ro = null, roOn = function () {}, roOff = function () {};
        function startEdit(i, m, s) {
            if (editing) return; editing = true;
            if (menu) closeMenu();
            var txt = s.querySelector('.bh-text'), row = s.querySelector('.bh-title-row');
            loadEditor().then(function () {
                c.classList.add('bh-editing'); roOff();
                panel.classList.add('bh-edonly');   // किताब र जिपरको ठाउँको टुल पट्टी मुनि सिधै व्याख्या
                slides.forEach(function (x, k) { if (k !== i) x.style.display = 'none'; });
                track.style.cssText += ';display:block;overflow:visible;height:auto;transition:none';
                txt.hidden = true;
                var ed = makeRichEditor({ html: m.text, baseColor: '#241a16', align: true, size: true });
                var tb = ed.root.querySelector('.re-toolbar'), area = ed.root.querySelector('.re-editor'), nav = document.getElementById('bookNav');
                var SV = IC('<path d="M5 12.5l4.5 4.5L19 7"/>') + '<span>सेभ</span>', sv = el('button', 'bh-sv'), cx = el('button', 'bh-cx'), msg = el('div', 'bh-edstatus');
                sv.innerHTML = SV; cx.innerHTML = IC('<path d="M6 6l12 12M18 6L6 18"/>') + '<span>रद्द</span>'; skinToolbar(tb);
                sv.type = cx.type = 'button'; cx.title = 'रद्द गर्नुहोस्'; cx.setAttribute('aria-label', 'रद्द');
                var grp = el('span', 'bh-fix'); grp.append(sv, cx); tb.insertBefore(grp, tb.firstChild);
                // सम्पादकका टुल जिपर (किताबको नियन्त्रण पट्टी) को ठाउँमा; लेख्ने ठाउँ व्याख्याकै ठाउँमा
                if (nav) { nav.classList.add('bh-edmode'); nav.insertBefore(ed.root, nav.firstChild); } else { s.insertBefore(ed.root, txt); }
                area.setAttribute('spellcheck', 'false'); area.setAttribute('autocorrect', 'off'); area.setAttribute('autocapitalize', 'off');
                s.insertBefore(area, txt); s.insertBefore(msg, area.nextSibling);
                function stop() {
                    activeStop = null; editing = false; c.classList.remove('bh-editing');
                    ed.root.remove(); area.remove(); msg.remove(); if (nav) nav.classList.remove('bh-edmode'); txt.hidden = false;
                    slides.forEach(function (x) { x.style.display = ''; });
                    track.style.display = ''; track.style.overflow = ''; track.style.height = ''; track.style.transition = '';
                    panel.classList.remove('bh-edonly');
                    track.scrollLeft = idx * track.clientWidth; fitHeight(true); roOn();
                }
                // लेख्ने ठाउँ आफैँ स्क्रोल हुने (किताब/टुलमुनि पाठ नछिर्ने, ताकि कर्सर माथि नदेखियोस्)
                var vv = window.visualViewport, secEl = document.getElementById('bookEmbedSection');
                var VH = function () { return vv ? vv.height : innerHeight; }, fitTimer = 0;
                // किताब सधैँ देखिन्छ; कीबोर्ड खुल्दा देखिने उचाइ अनुसार लेख्ने बक्स मिल्छ
                function fitArea() {
                    var stk = document.getElementById('bookStick');
                    if (stk) { var cs = getComputedStyle(stk); c.style.setProperty('--bh-tb', Math.round((cs.position === 'sticky' ? (parseFloat(cs.top) || 0) : 0) + stk.offsetHeight) + 'px'); }
                    var top = area.getBoundingClientRect().top - (vv ? vv.offsetTop : 0);
                    area.style.maxHeight = Math.max(100, Math.round(VH() - top - 8)) + 'px';
                }
                var fitSoon = function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitArea, 50); };
                var fitBurst = function () { [0, 150, 350, 700].forEach(function (t) { setTimeout(fitArea, t); }); };
                window.addEventListener('resize', fitSoon); area.addEventListener('focus', fitBurst);
                if (vv) { vv.addEventListener('resize', fitSoon); vv.addEventListener('scroll', fitSoon); }
                activeStop = function () {
                    window.removeEventListener('resize', fitSoon); area.removeEventListener('focus', fitBurst);
                    if (vv) { vv.removeEventListener('resize', fitSoon); vv.removeEventListener('scroll', fitSoon); }
                    stop();
                };
                cx.addEventListener('click', function (e) { e.stopPropagation(); activeStop(); });
                sv.addEventListener('click', function (e) {
                    e.stopPropagation();
                    var t = ed.getText();
                    if (!t.trim()) { msg.className = 'bh-edstatus err'; msg.textContent = 'पाठ खाली छ — सेभ गरिएन'; return; }
                    sv.disabled = cx.disabled = true; sv.innerHTML = IC('<circle cx="12" cy="12" r="8" stroke-dasharray="30 20"/>') + '<span>सेभ…</span>'; msg.className = 'bh-edstatus'; msg.textContent = '';
                    saveComment(m, t).then(function () {
                        txt.innerHTML = richHtml(t); tidyNodes(txt); glueDanda(txt);
                        activeStop();
                    }).catch(function (err) {
                        sv.disabled = cx.disabled = false; sv.innerHTML = SV;
                        msg.className = 'bh-edstatus err'; msg.textContent = '✗ ' + err.message;
                    });
                });
                scrollUnderBook(c); fitArea(); setTimeout(fitArea, 350);
            }).catch(function (err) { editing = false; alert(err.message); });
        }
        if (cms.length === 1) { requestAnimationFrame(stickTop); return c; }

        function closeMenu() {
            if (menu) { menu.remove(); menu = null; }
            menuBtns.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
            document.removeEventListener('click', closeMenu);
        }
        function toggleMenu(btn) {
            if (menu) { closeMenu(); return; }
            menu = el('div', 'bh-menu'); menu.setAttribute('role', 'listbox');
            cms.forEach(function (m, i) {
                var it = el('button', 'bh-menu-it' + (i === idx ? ' on' : ''), (m.name || 'व्याख्या'));
            // feather आइकन (MIT): अन्वयमा align-left, व्याख्यामा file-text, छानिएकोमा check
            var anv = (m.name || '').indexOf('अन्वय') === 0, ic = function (d, c) { return '<svg class="' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
            var label = document.createElement('span'); label.textContent = it.textContent;
            it.innerHTML = ic(anv ? '<path d="M17 10H3M21 6H3M21 14H3M17 18H3"/>' : '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>');
            it.appendChild(label);
            if (i === idx) it.insertAdjacentHTML('beforeend', ic('<path d="M20 6L9 17l-5-5"/>', 'bh-ck'));
            if (anv) it.classList.add('bh-first');
                it.type = 'button'; it.setAttribute('role', 'option');
                it.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); go(i); });
                menu.appendChild(it);
            });
            (btn.closest('.bh-title-row,.bh-an-row') || c).appendChild(menu); btn.setAttribute('aria-expanded', 'true');
            setTimeout(function () { document.addEventListener('click', closeMenu); }, 0);
        }
        fitHeight = function (instant) {
            if (!slides[idx]) return;
            if (instant) track.style.transition = 'none';
            track.style.height = slides[idx].offsetHeight + 'px';
            if (instant) { void track.offsetHeight; track.style.transition = ''; }
        }
        function setActive(i, user) {
            idx = i; chosen = cms[i].name; slides.forEach(function (s, k) { s.classList.toggle('on', k === i); }); stickTop();
            if (user) scrollUnderBook(c);
        }
        function go(i) {
            i = Math.max(0, Math.min(cms.length - 1, i));
            setActive(i, true);
        }
        track.addEventListener('scroll', function () {
            clearTimeout(timer);
            timer = setTimeout(function () {
                var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
                if (i !== idx && i >= 0 && i < cms.length) setActive(i, true);
            }, 90);
        });
        cms.forEach(function (m, i) { if (m.name === chosen) idx = i; });   // श्लोक फेरिए पनि उही रोजाइ
        requestAnimationFrame(function () { track.scrollLeft = idx * track.clientWidth; setActive(idx); });
        if (window.ResizeObserver) {
            ro = new ResizeObserver(function () { track.scrollLeft = idx * track.clientWidth; fitHeight(); });
            roOn = function () { ro.observe(track); slides.forEach(function (s) { ro.observe(s); }); }; roOff = function () { ro.disconnect(); };
            roOn();
        }
        setActive(idx);
        return c;
    }

    // अन्वयको कार्ड: दुवै छेउमा ‹ › (अर्को/अघिल्लो अन्वयको समूहमा), बीचमा "श्लोक १ देखि ३ सम्मको अन्वयः" (आनन्द फन्टमा)
    function anvayaCard(BH, v) {
        var an = BH.anvaya(BH.cur, v), c = card();
        var row = el('div', 'bh-an-row'), pv = el('button', 'bh-nav', '‹'), nx = el('button', 'bh-nav', '›'), title = el('div', 'bh-an-title');
        pv.type = nx.type = 'button'; pv.setAttribute('aria-label', 'अघिल्लो अन्वय'); nx.setAttribute('aria-label', 'अर्को अन्वय');
        var tp = BH.stepTarget(-1), tn = BH.stepTarget(1);
        pv.disabled = !tp; nx.disabled = !tn;
        pv.addEventListener('click', function () { BH.stepTo(tp); });
        nx.addEventListener('click', function () { BH.stepTo(tn); });
        // बायाँ छेउमा शीर्षक "अन्वयः" (व्याख्याको नाम जस्तै), अर्को कुनामा अङ्क मात्र: "१" वा दायरा भए "१-३" — दुवै आनन्द फन्टमा
        function ananda(text, spoken, cls) {
            var t = el('span', 'bh-ananda ' + (cls || '')); t.setAttribute('aria-label', spoken);
            if (window.toPreeti) t.innerHTML = window.toPreeti(text); else { t.textContent = text; t.style.fontWeight = '700'; }
            return t;
        }
        var from = an ? an.from : v.n, range = an && an.to > an.from;
        title.appendChild(ananda('अन्वयः', 'अन्वय'));
        var num = el('div', 'bh-an-num');
        if (range) {      // आनन्द फन्टमा "-" चिह्नको आकार फरक छ — अङ्क आनन्दमा, बीचको रेखा सामान्य फन्टमा
            num.setAttribute('aria-label', 'श्लोक ' + dev(an.from) + ' देखि ' + dev(an.to) + ' सम्म');
            num.appendChild(ananda(dev(an.from), ''));
            var dash = el('span', 'bh-dash', '-'); dash.style.cssText = 'font-family:"Noto Serif Devanagari",serif;font-weight:700;color:#5c2f26;margin:0 2px';
            num.appendChild(dash);
            num.appendChild(ananda(dev(an.to), ''));
        } else num.appendChild(ananda(dev(from), 'श्लोक ' + dev(from)));
        row.append(pv, title, num, nx); c.appendChild(row);
        if (an) c.appendChild(el('div', 'bh-anvaya', plain(an.text)));
        else c.appendChild(el('p', 'bh-none', 'अन्वय अहिलेसम्म थपिएको छैन।'));
        return c;
    }

    // हालको श्लोकको अन्वय र व्याख्या देखाउने
    function render(userChange) {
        var BH = window.BH;
        if (activeStop) activeStop();
        panel.innerHTML = '';
        if (!BH || !BH.cur) { panel.hidden = true; return; }
        var v = BH.verse(BH.sel);

        var cms = BH.notes(BH.cur, v);
        // श्रीधरस्वामीको व्याख्या सधैं पहिलो
        var main = cms.filter(function (c) { return /श्रीधर/.test(c.name || ''); });
        cms = main.concat(cms.filter(function (c) { return main.indexOf(c) < 0; }));
        var anv = v ? anvayaCard(BH, v) : null;
        if (anv || cms.length) panel.appendChild(commentCard(cms, anv));
        panel.hidden = false;
        if (userChange && panel.firstElementChild) scrollUnderBook(panel.firstElementChild);
    }

    document.addEventListener('bh:ready', function () { render(false); });
    document.addEventListener('bh:verse', function () { render(true); });
    if (window.BH && window.BH.cur) render(false);

    // श्लोकको हरेक पाउ एउटै लाइनमा अटाउने — नियम bhagavat-reader.js (BH.fitIn) मा, पाना नाप्दा पनि त्यही
    function fitVerse() { var f = document.getElementById('flipBookContainer'); if (f && window.BH && BH.fitIn) BH.fitIn(f); }
    var flip = document.getElementById('flipBookContainer');
    if (flip) new MutationObserver(fitVerse).observe(flip, { childList: true, subtree: true });
    if (document.fonts) {
        document.fonts.ready.then(fitVerse);
        document.fonts.addEventListener('loadingdone', fitVerse);
    }
    fitVerse();
})();
