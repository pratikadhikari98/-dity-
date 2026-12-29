// पूरा स्क्रिनको व्याख्या editor: BHEditor.open({name, html, key, clean, save})
(function () {
    'use strict';
    var css = document.createElement('style');
    css.textContent = [
        '.be{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#f4f1ef;color:#241a16;font-family:Eczar,"Noto Serif Devanagari",serif}',
        '.be *{box-sizing:border-box}',
        'html.be-lock,html.be-lock body{overflow:hidden!important;overscroll-behavior:none}',
        'html.be-lock body>*:not(.be):not(.pk-back){opacity:0!important;pointer-events:none!important}',
        '.be{overscroll-behavior:none}.be-page{overscroll-behavior:contain;background:#f4f1ef}',
        '.be-head,.be-foot{display:flex;align-items:center;gap:8px;padding:8px 10px;background:rgba(255,255,255,.92)}',
        '.be-head{border-bottom:1px solid #e8dcd5;padding-top:calc(8px + env(safe-area-inset-top,0px))}',
        '.be-foot{justify-content:space-between;font-size:.82rem;color:#7a5a52;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}',
        '.be-name{flex:1;min-width:0;font:inherit;font-weight:700;border:0;border-bottom:2px solid #e3c9b8;background:transparent;padding:6px 2px;color:inherit}',
        '.be button,.be select{font:inherit;color:#3d2620;cursor:pointer;border:0;background:transparent;min-height:40px;min-width:40px;border-radius:10px}',
        '.be .be-save{background:#8b0000;color:#fff;padding:0 18px;border-radius:999px}',
        '.be .be-save:disabled{opacity:.5}',
        '.be-tools{background:#fff;padding:8px 8px 10px;border-bottom:1px solid #e8dcd5;box-shadow:0 10px 24px -18px #5c2f26}',
        '.be-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#f6efeb;border-radius:14px;padding:4px;margin-bottom:8px}',
        '.be .be-tabs button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:38px;font-size:.9rem;color:#7a5a52}',
        '.be .be-tabs button.on{background:#fff;color:#8b0000;font-weight:700;box-shadow:0 2px 8px -3px #5c2f2666}',
        '.be-panel{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px}.be-panel[hidden]{display:none}',
        '.be .be-panel button{display:flex;align-items:center;justify-content:center;height:44px;border:1px solid #efe3dd;background:#fdfbfa;border-radius:12px;transition:transform .12s,background .12s}',
        '.be .be-panel button:active{transform:scale(.92)}',
        '.be .be-panel button.on{background:#8b0000;border-color:#8b0000;color:#fff}',
        '.be svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}',
        '.be svg text{fill:currentColor;stroke:none;font:700 19px Eczar,serif}',
        '.be .be-panel select,.be-wide{grid-column:span 3;height:44px;border:1px solid #efe3dd;background:#fdfbfa;padding:0 8px;min-width:0;border-radius:12px;font:inherit}',
        '::highlight(bhsel){background:#ffd59a;color:inherit}',
        '.be-label{grid-column:1/-1;font-size:.8rem;color:#7a5a52;margin-top:2px}',
        '.be-dot{display:block;width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #0003}',
        '.be input[type=color]{width:100%;height:44px;border:1px solid #efe3dd;border-radius:12px;background:#fdfbfa;padding:4px}',
        '.be-bar{display:flex;gap:6px;padding:6px 10px;background:#fff;border-bottom:1px solid #e8dcd5}.be-bar[hidden]{display:none}',
        '.be-bar input{flex:1;min-width:0;font:inherit;padding:6px 10px;border:1px solid #e3c9b8;border-radius:10px}',
        '.be-page{flex:1;overflow:auto;padding:10px 6px}',
        '.be-doc{max-width:720px;min-height:100%;margin:auto;background:#fff;border-radius:14px;box-shadow:0 2px 16px -8px #5c2f26;padding:18px 14px;outline:0;line-height:1.75;overflow-wrap:anywhere}',
        '.be-doc:empty:before{content:attr(data-hint);opacity:.45}',
        '.be-doc p,.be-doc div{margin:0 0 .2em}.be-doc ul{list-style:disc;padding-left:1.4em}.be-doc ol{list-style:decimal;padding-left:1.6em}',
        '.be-doc table{border-collapse:collapse;max-width:100%}.be-doc td,.be-doc th{border:1px solid #c9ab8a;padding:4px 6px;min-width:40px}',
        '.be-doc a{color:#0b4ea2}.be-doc hr{border:0;border-top:2px solid #e3c9b8}',
        '.be-doc blockquote{margin:.4em 0;padding-left:12px;border-left:4px solid #e3c9b8;color:#0b4ea2}',
        '.be-tools{margin:6px 8px;padding:6px;border:1px solid rgba(147,84,71,.45);border-radius:14px;background:linear-gradient(180deg,#fff,#f8f1ee);box-shadow:0 4px 12px rgba(92,47,38,.12)}',
        '.be-tabs{margin-bottom:6px}',
        '.be .be-panel{display:flex;gap:7px;overflow-x:auto;padding:3px 2px;scrollbar-width:none;align-items:center}.be .be-panel[hidden]{display:none}.be-panel::-webkit-scrollbar{display:none}',
        '.be .be-panel button{flex:0 0 40px;width:40px;height:40px;min-width:40px;color:#935447;border:1px solid transparent;border-color:rgba(151,85,72,.14) rgba(151,85,72,.45) rgba(151,85,72,.55) rgba(151,85,72,.14);border-radius:13px;background:linear-gradient(135deg,#f3edeb,#fffdfc 70%);box-shadow:inset 3px 3px 6px rgba(92,47,38,.11),inset -2px -2px 3px #fff}',
        '.be .be-panel button.on{background:#935447;color:#fff}',
        '.be .be-panel select{flex:0 0 auto;width:8.5em;height:40px}.be .be-panel input[type=color]{flex:0 0 44px;width:44px;height:40px}',
        '.be-panel .be-label{flex:0 0 auto;margin:0 2px;font-weight:700}',
        '.be-tools.view .be-panel>:not([aria-label="पूर्वावलोकन"]){opacity:.35;pointer-events:none}',
        '.be-page{padding-top:2px}',
        '.be .be-panel button.be-wide{flex:0 0 auto;width:auto;padding:0 12px;color:#b3261e;white-space:nowrap}'
    ].join('');
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }

    var P = {
        close: 'M18 6 6 18M6 6l12 12', save: 'M20 6 9 17l-5-5',
        text: 'M4 7V4h16v3M9 20h6M12 4v16', para: 'M21 6H3M15 12H3M17 18H3', color: 'M12 22a10 10 0 1 1 10-10c0 3-2 4-4 4h-2a2 2 0 0 0-1 4c0 1-1 2-3 2zM7.5 11h.01M10.5 7h.01M15 7.5h.01', more: 'M12 5v14M5 12h14',
        undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', redo: 'm15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h4',
        bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z', italic: 'M19 4h-9M14 20H5M15 4 9 20', underline: 'M6 4v6a6 6 0 0 0 12 0V4M4 20h16',
        strike: 'M16 4H9a3 3 0 0 0-2.8 4M14 12a4 4 0 0 1 0 8H6M4 12h16', sup: 'm4 19 8-10M12 19 4 9M16 6a2 2 0 1 1 4 1l-4 4h4', sub: 'm4 5 8 10M12 5 4 15M16 15a2 2 0 1 1 4 1l-4 4h4',
        left: 'M21 6H3M15 12H3M17 18H3', center: 'M21 6H3M17 12H7M19 18H5', right: 'M21 6H3M21 12H9M21 18H7', justify: 'M3 6h18M3 12h18M3 18h18',
        ul: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', ol: 'M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1',
        indent: 'm3 8 4 4-4 4M21 12H11M21 6H11M21 18H11', outdent: 'm7 8-4 4 4 4M21 12H11M21 6H11M21 18H11',
        quote: 'M3 6v12M8 8h13M8 12h10M8 16h12', table: 'M3 5h18v14H3zM3 10h18M9 5v14M15 5v14', rowAdd: 'M3 4h18v8H3zM12 15v6M9 18h6', rowDel: 'M3 4h18v8H3zM9 18h6', colAdd: 'M4 3h8v18H4zM18 9v6M15 12h6', colDel: 'M4 3h8v18H4zM15 12h6',
        link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700', unlink: 'm18.800 12.200 1.700-1.700a5 5 0 0 0-7-7l-1.700 1.700M5.200 11.800l-1.700 1.700a5 5 0 0 0 7 7l1.700-1.700M8 2v3M2 8h3M16 19v3M19 16h3',
        rule: 'M3 12h18', clear: 'M4 7V4h16v3M5 20h6M13 4 8 20M15 15l6 6M21 15l-6 6', paste: 'M9 3h6v4H9zM15 5h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3M8 12h8M8 16h5',
        search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.300-4.300', eye: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', select: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8'
    };
    function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (name.charAt(0) === '#' ? '<text x="12" y="18" text-anchor="middle">' + name.slice(1) + '</text>' : '<path d="' + P[name] + '"/>') + '</svg>'; }

    function open(o) {
        var root = el('div', 'be'), head = el('div', 'be-head'), tools = el('div', 'be-tools'), page = el('div', 'be-page'), doc = el('div', 'be-doc'), foot = el('div', 'be-foot');
        root.lang = 'hi'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'व्याख्या editor');
        var back = el('button'), name = el('input', 'be-name'), saveBtn = el('button', 'be-save', 'सेभ');
        back.innerHTML = svg('close');
        back.setAttribute('aria-label', 'बन्द गर्नुहोस्'); name.placeholder = 'व्याख्याको नाम'; name.value = o.name || ''; if (o.fixedName) name.readOnly = true;
        head.append(back, name, saveBtn);
        doc.contentEditable = 'true'; doc.setAttribute('role', 'textbox'); doc.setAttribute('aria-multiline', 'true');
        doc.dataset.hint = 'यहाँ लेख्नुहोस् वा Google Docs बाट पेस्ट गर्नुहोस्';
        doc.innerHTML = o.html || '';
        var count = el('span'), msg = el('span'); msg.setAttribute('role', 'status'); foot.append(count, msg);
        var draftKey = 'bhDraft_' + o.key, range = null, dirty = false, timer, plainPaste = false, saved = false;

        function mark() { if (window.Highlight && CSS.highlights) { if (range && !range.collapsed) CSS.highlights.set('bhsel', new Highlight(range)); else CSS.highlights.delete('bhsel'); } }
        function keep() { var s = getSelection(); if (s.rangeCount && doc.contains(s.anchorNode) && doc.contains(s.focusNode)) { range = s.getRangeAt(0).cloneRange(); mark(); } }
        function restore() { doc.focus(); if (range) { var s = getSelection(); s.removeAllRanges(); s.addRange(range); } }
        function cmd(c, v) { restore(); document.execCommand('styleWithCSS', false, true); document.execCommand(c, false, v); keep(); changed(); reselect(); }
        // केही कामपछि मोबाइलले selection छोड्छ, त्यसैले फेरि लगाउने
        function reselect() { setTimeout(function () { if (root.isConnected && doc.contentEditable === 'true' && bar.hidden) { restore(); mark(); showSize(); } }, 60); }
        function words() { var t = doc.innerText.trim(); count.textContent = (t ? t.split(/\s+/).length : 0) + ' शब्द · ' + t.length + ' अक्षर'; }
        function changed() {
            dirty = true; words(); clearTimeout(timer);
            timer = setTimeout(draft, 700);
        }
        function draft() { try { localStorage.setItem(draftKey, JSON.stringify({ name: name.value, html: doc.innerHTML })); msg.textContent = 'मस्यौदा सुरक्षित'; } catch (e) {} }

        // execCommand को साइज 7 लाई अस्थायी चिनो बनाएर छानिएको px साइज राख्ने
        var pendingSize = null;
        function applySize() {
            var made = [], caret = getSelection().isCollapsed;
            doc.querySelectorAll('font[size="7"]').forEach(function (f) {
                var x = document.createElement('span'); x.style.fontSize = pendingSize + 'px';
                if (f.color) x.style.color = f.color;
                while (f.firstChild) x.appendChild(f.firstChild);
                x.querySelectorAll('[style]').forEach(function (c) { c.style.fontSize = ''; });
                f.replaceWith(x); made.push(x);
            });
            if (!made.length) return;
            var r = document.createRange(), s = getSelection();
            r.setStart(made[0], 0); r.setEnd(made[made.length - 1], made[made.length - 1].childNodes.length);
            if (caret) r.collapse(false);
            s.removeAllRanges(); s.addRange(r); keep();
        }
        function setSize(v) {
            restore(); pendingSize = v;
            document.execCommand('styleWithCSS', false, false); document.execCommand('fontSize', false, '7');
            applySize(); changed(); reselect();
        }

        var tabs = el('div', 'be-tabs'), panel, bar = el('div', 'be-bar');
        tools.appendChild(tabs); bar.hidden = true;
        function tab(label, icon) {
            var t = el('button'), p = el('div', 'be-panel'); t.innerHTML = svg(icon) + '<span>' + label + '</span>';
            function pick() { tabs.querySelectorAll('button').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); tools.querySelectorAll('.be-panel').forEach(function (x) { x.hidden = true; }); t.classList.add('on'); t.setAttribute('aria-pressed', 'true'); p.hidden = false; }
            hold(t); t.addEventListener('click', pick); tabs.appendChild(t); tools.appendChild(p); p.hidden = true; panel = p; if (tabs.children.length === 1) pick();
        }
        function hold(b) { ['pointerdown', 'mousedown'].forEach(function (n) { b.addEventListener(n, function (e) { e.preventDefault(); }); }); }
        function btn(icon, title, fn, state) {
            var b = el('button'); b.innerHTML = svg(icon); b.title = title; b.setAttribute('aria-label', title);
            hold(b); b.addEventListener('click', fn); if (state) b.dataset.state = state; panel.appendChild(b); return b;
        }
        function run(c, v) { return function () { cmd(c, v); }; }
        function label(t) { panel.appendChild(el('div', 'be-label', t)); }
        function select(title, items, fn) {
            var s = el('select'); s.setAttribute('aria-label', title);
            [[title, '']].concat(items).forEach(function (i) { var p = el('option', '', i[0]); p.value = i[1]; s.appendChild(p); });
            s.addEventListener('change', function () { if (s.value) fn(s.value); s.value = ''; });
            s.options[0].setAttribute('data-ph', ''); panel.appendChild(s);
            return s;
        }
        function swatches(title, command, colors) {
            label(title);
            colors.forEach(function (c) { var b = btn('rule', title + ' ' + c, run(command, c)); b.innerHTML = '<span class="be-dot" style="background:' + c + '"></span>'; });
            var pick = el('input'); pick.type = 'color'; pick.setAttribute('aria-label', title + ' आफैँ छान्ने');
            pick.addEventListener('input', function () { cmd(command, pick.value); }); panel.appendChild(pick);
        }
        function near(sel) { restore(); var n = getSelection().anchorNode; n = n && (n.nodeType === 1 ? n : n.parentElement); var x = n && n.closest(sel); return x && doc.contains(x) ? x : null; }
        function table(kind) {
            var cell = near('td,th');
            if (!cell) { msg.textContent = 'पहिले तालिकाभित्र cursor राख्नुहोस्'; return; }
            var tr = cell.parentNode, t = cell.closest('table'), i = cell.cellIndex;
            if (kind === 'rowAdd') { var c = tr.cloneNode(true); Array.prototype.forEach.call(c.cells, function (x) { x.innerHTML = '<br>'; }); tr.after(c); }
            if (kind === 'rowDel') { tr.remove(); if (!t.rows.length) t.remove(); }
            if (kind === 'colAdd') Array.prototype.forEach.call(t.rows, function (r) { if (r.cells[i]) { var td = document.createElement('td'); td.style.border = '1px solid #c9ab8a'; td.innerHTML = '<br>'; r.cells[i].after(td); } });
            if (kind === 'colDel') { Array.prototype.forEach.call(t.rows, function (r) { if (r.cells[i]) r.deleteCell(i); }); if (!t.rows[0] || !t.rows[0].cells.length) t.remove(); }
            changed();
        }
        function ask(fields, action, go) {
            bar.innerHTML = ''; bar.hidden = false;
            var inputs = fields.map(function (f) { var i = el('input'); i.placeholder = f; i.setAttribute('aria-label', f); bar.appendChild(i); return i; });
            var ok = el('button', 'be-save', action), no = el('button'); no.innerHTML = svg('close'); no.setAttribute('aria-label', 'बन्द');
            ok.addEventListener('click', function () { go(inputs.map(function (i) { return i.value; })); });
            no.addEventListener('click', function () { bar.hidden = true; });
            bar.append(ok, no); inputs[0].focus();
        }

        tab('पाठ', 'text');
        btn('undo', 'Undo', run('undo')); btn('redo', 'Redo', run('redo'));
        btn('bold', 'बोल्ड', run('bold'), 'bold'); btn('italic', 'इटालिक', run('italic'), 'italic'); btn('underline', 'अन्डरलाइन', run('underline'), 'underline');
        btn('strike', 'काट्ने रेखा', run('strikeThrough'), 'strikeThrough'); btn('sup', 'माथिल्लो अक्षर', run('superscript'), 'superscript'); btn('sub', 'तल्लो अक्षर', run('subscript'), 'subscript');
        btn('select', 'सबै छान्ने', run('selectAll')); btn('clear', 'ढाँचा हटाउने', run('removeFormat'));
        select('शैली', [['सामान्य', 'P'], ['ठूलो शीर्षक', 'H2'], ['शीर्षक', 'H3'], ['उपशीर्षक', 'H4']], function (v) { cmd('formatBlock', v); });
        var sizes = []; for (var i = 0; i <= 40; i++) sizes.push(i); sizes = sizes.concat([44, 48, 56, 64, 72]);
        var sizeSel = select('साइज', sizes.map(function (n) { return [String(n).replace(/\d/g, function (d) { return '०१२३४५६७८९'[d]; }), String(n)]; }), setSize);
        sizeSel.dataset.custom = '1';
        sizeSel.addEventListener('pick-custom', function (e) { setSize(e.detail); });
        function deva(n) { return String(n).replace(/\d/g, function (d) { return '०१२३४५६७८९'[d]; }); }
        // छानिएको पाठ (वा cursor) को साइज देखाउने
        function showSize() {
            if (!range) return;
            var nodes = [], c = range.commonAncestorContainer;
            if (c.nodeType === 3 || range.collapsed) nodes = [range.startContainer];
            else { var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), t; while ((t = w.nextNode())) if (range.intersectsNode(t) && t.nodeValue.trim() && !(t === range.startContainer && range.startOffset === t.length) && !(t === range.endContainer && !range.endOffset)) nodes.push(t); }
            var found = [];
            nodes.forEach(function (n) { var e = n.nodeType === 1 ? n : n.parentElement; if (!e || !doc.contains(e)) return; var px = Math.round(parseFloat(getComputedStyle(e).fontSize)); if (found.indexOf(px) < 0) found.push(px); });
            if (!found.length) return;
            sizeSel.dataset.current = found.length === 1 ? found[0] : '';
            sizeSel.options[0].textContent = 'साइज: ' + (found.length === 1 ? deva(found[0]) : 'मिश्रित');
        }

        tab('अनुच्छेद', 'para');
        [['left', 'बायाँ', 'justifyLeft'], ['center', 'बीचमा', 'justifyCenter'], ['right', 'दायाँ', 'justifyRight'], ['justify', 'दुवैतिर', 'justifyFull']].forEach(function (x) { btn(x[0], x[1], run(x[2]), x[2]); });
        btn('ul', 'बुँदा सूची', run('insertUnorderedList'), 'insertUnorderedList'); btn('ol', 'अङ्क सूची', run('insertOrderedList'), 'insertOrderedList');
        btn('indent', 'भित्र सार्ने', run('indent')); btn('outdent', 'बाहिर सार्ने', run('outdent')); btn('quote', 'उद्धरण', run('formatBlock', 'BLOCKQUOTE'));
        select('लाइनको दूरी', [['कसिलो', '1.3'], ['सामान्य', '1.75'], ['खुला', '2.2']], function (v) { var b = near('p,div,li,h2,h3,h4,blockquote'); if (!b) { cmd('formatBlock', 'P'); b = near('p'); } if (b) { b.style.lineHeight = v; changed(); reselect(); } });

        tab('रङ', 'color');
        swatches('अक्षरको रङ', 'foreColor', ['#241a16', '#8b0000', '#d32f2f', '#0b4ea2', '#1b6b2a', '#6a1b9a', '#b45309', '#00695c', '#616161']);
        swatches('हाइलाइट', 'hiliteColor', ['#ffffff', '#fff59d', '#c8f7c5', '#cfe8ff', '#ffd6e0', '#ffe0b2', '#e1d5f5']);

        tab('थप', 'more');
        label('तालिका');
        btn('table', 'नयाँ तालिका', function () { cmd('insertHTML', '<table><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><p><br></p>'); });
        btn('rowAdd', 'पङ्क्ति थप्ने', function () { table('rowAdd'); }); btn('rowDel', 'पङ्क्ति हटाउने', function () { table('rowDel'); });
        btn('colAdd', 'स्तम्भ थप्ने', function () { table('colAdd'); }); btn('colDel', 'स्तम्भ हटाउने', function () { table('colDel'); });
        label('सामग्री');
        btn('link', 'लिङ्क', function () { keep(); ask(['https://…'], 'थप्ने', function (v) { if (!/^https?:\/\//i.test(v[0])) { msg.textContent = 'लिङ्क https:// बाट सुरु गर्नुहोस्'; return; } bar.hidden = true; cmd('createLink', v[0]); }); });
        btn('unlink', 'लिङ्क हटाउने', run('unlink')); btn('rule', 'तेर्सो रेखा', function () { cmd('insertHTML', '<hr><p><br></p>'); });
        btn('#।', 'पूर्णविराम', run('insertText', '।')); btn('#॥', 'दण्ड', run('insertText', '॥')); btn('#ऽ', 'अवग्रह', run('insertText', 'ऽ')); btn('#ॐ', 'ओम्', run('insertText', 'ॐ'));
        label('सहायक');
        var plain = btn('paste', 'ढाँचा बिना पेस्ट', function () { plainPaste = !plainPaste; plain.classList.toggle('on', plainPaste); plain.setAttribute('aria-pressed', String(plainPaste)); msg.textContent = plainPaste ? 'सादा पेस्ट चालु' : 'ढाँचासहित पेस्ट'; });
        btn('search', 'खोज्ने र फेर्ने', function () {
            ask(['खोज्ने', 'यसले फेर्ने'], 'सबै फेर्ने', function (v) {
                var n = 0, w = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT), t;
                if (!v[0]) return;
                while ((t = w.nextNode())) { var parts = t.nodeValue.split(v[0]); if (parts.length > 1) { n += parts.length - 1; t.nodeValue = parts.join(v[1]); } }
                msg.textContent = n + ' ठाउँमा फेरियो'; if (n) changed();
            });
        });
        var eye = btn('eye', 'पूर्वावलोकन', function () { var on = doc.contentEditable === 'true'; doc.contentEditable = String(!on); eye.classList.toggle('on', on); tools.classList.toggle('view', on); msg.textContent = on ? 'पूर्वावलोकन' : 'सम्पादन'; });

        if (o.remove) {
            var del = el('button', 'be-wide', 'यो व्याख्या हटाउने'); panel.appendChild(del);
            del.addEventListener('click', function () {
                if (!confirm('यो व्याख्या सधैँका लागि हटाउने?')) return;
                del.disabled = true; msg.textContent = 'हट्दैछ…';
                o.remove().then(function () { saved = true; try { localStorage.removeItem(draftKey); } catch (e) {} close(); })
                    .catch(function (e) { del.disabled = false; msg.textContent = e.message; });
            });
        }

        function states() {
            if (!doc.contains(getSelection().anchorNode)) return;
            keep(); showSize(); tools.querySelectorAll('[data-state]').forEach(function (b) { b.classList.toggle('on', document.queryCommandState(b.dataset.state)); });
        }
        document.addEventListener('selectionchange', states);
        doc.addEventListener('input', function () { if (pendingSize !== null) applySize(); changed(); });
        name.addEventListener('input', changed);
        root.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!saveBtn.disabled) saveBtn.click(); } });
        doc.addEventListener('paste', function (e) {
            var d = e.clipboardData; if (!d) return;
            var h = !plainPaste && d.getData('text/html');
            e.preventDefault();
            if (h) document.execCommand('insertHTML', false, o.clean(h)); else document.execCommand('insertText', false, d.getData('text/plain'));
        });

        var oldOverflow = document.body.style.overflow;
        function close() { if (dirty && !saved) draft(); if (window.CSS && CSS.highlights) CSS.highlights.delete('bhsel'); clearTimeout(timer); document.removeEventListener('selectionchange', states); document.body.style.overflow = oldOverflow; document.documentElement.classList.remove('be-lock'); root.remove(); }
        back.addEventListener('click', function () {
            if (dirty && !back.dataset.ask) {
                back.dataset.ask = '1'; back.textContent = 'छोड्ने?'; msg.textContent = 'सेभ भएको छैन — छोड्न फेरि थिच्नुहोस्';
                setTimeout(function () { delete back.dataset.ask; back.innerHTML = svg('close'); }, 3000); return;
            }
            close();
        });
        saveBtn.addEventListener('click', function () {
            var n = name.value.trim(), h = doc.textContent.trim() ? o.clean(doc.innerHTML) : '';
            if (!n || !h) { msg.textContent = 'नाम र व्याख्या दुवै लेख्नुहोस्'; return; }
            saveBtn.disabled = true; msg.textContent = 'सेभ हुँदैछ…';
            o.save(n, h).then(function () { saved = true; try { localStorage.removeItem(draftKey); } catch (e) {} close(); })
                .catch(function (e) { saveBtn.disabled = false; msg.textContent = e.message; });
        });

        page.appendChild(doc); root.append(head, tools, bar, page, foot); document.body.appendChild(root); document.body.style.overflow = 'hidden'; document.documentElement.classList.add('be-lock');
        try {
            var d = JSON.parse(localStorage.getItem(draftKey));
            if (d && d.html && d.html !== doc.innerHTML) {
                var use = el('button', '', 'पुरानो मस्यौदा फिर्ता ल्याउने');
                use.addEventListener('click', function () { name.value = d.name; doc.innerHTML = o.clean(d.html); use.remove(); changed(); });
                foot.appendChild(use);
            }
        } catch (e) {}
        words(); (name.value ? doc : name).focus();
    }
    window.BHEditor = { open: open };
})();
