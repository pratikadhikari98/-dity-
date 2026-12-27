// पूरा स्क्रिनको व्याख्या editor: BHEditor.open({name, html, key, clean, save})
(function () {
    'use strict';
    var css = document.createElement('style');
    css.textContent = [
        '.be{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#f4f1ef;color:#241a16;font-family:Eczar,"Noto Serif Devanagari",serif}',
        '.be *{box-sizing:border-box}',
        '.be-head,.be-foot{display:flex;align-items:center;gap:8px;padding:8px 10px;background:rgba(255,255,255,.92)}',
        '.be-head{border-bottom:1px solid #e8dcd5;padding-top:calc(8px + env(safe-area-inset-top,0px))}',
        '.be-foot{justify-content:space-between;font-size:.82rem;color:#7a5a52;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}',
        '.be-name{flex:1;min-width:0;font:inherit;font-weight:700;border:0;border-bottom:2px solid #e3c9b8;background:transparent;padding:6px 2px;color:inherit}',
        '.be button,.be select{font:inherit;color:#3d2620;cursor:pointer;border:0;background:transparent;min-height:40px;min-width:40px;border-radius:10px}',
        '.be .be-save{background:#8b0000;color:#fff;padding:0 18px;border-radius:999px}',
        '.be .be-save:disabled{opacity:.5}',
        '.be-tools{background:#fff;border-bottom:1px solid #e8dcd5;box-shadow:0 4px 14px -10px #5c2f26}',
        '.be-row{display:flex;gap:6px;overflow-x:auto;padding:5px 8px;scrollbar-width:none}',
        '.be-group{display:flex;flex:0 0 auto;gap:2px;background:#f8f3f0;border-radius:12px;padding:2px}',
        '.be-tools button.on{background:#f0d5cc}',
        '.be-dot{display:block;width:24px;height:24px;margin:auto;border-radius:50%;border:1px solid #0003}',
        '.be-page{flex:1;overflow:auto;padding:10px 6px}',
        '.be-doc{max-width:720px;min-height:100%;margin:auto;background:#fff;border-radius:14px;box-shadow:0 2px 16px -8px #5c2f26;padding:18px 14px;outline:0;line-height:1.75;overflow-wrap:anywhere}',
        '.be-doc:empty:before{content:attr(data-hint);opacity:.45}',
        '.be-doc p,.be-doc div{margin:0 0 .2em}.be-doc ul{list-style:disc;padding-left:1.4em}.be-doc ol{list-style:decimal;padding-left:1.6em}',
        '.be-doc table{border-collapse:collapse;max-width:100%}.be-doc td,.be-doc th{border:1px solid #c9ab8a;padding:4px 6px;min-width:40px}',
        '.be-doc blockquote{margin:.4em 0;padding-left:12px;border-left:4px solid #e3c9b8;color:#0b4ea2}'
    ].join('');
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }

    function open(o) {
        var root = el('div', 'be'), head = el('div', 'be-head'), tools = el('div', 'be-tools'), page = el('div', 'be-page'), doc = el('div', 'be-doc'), foot = el('div', 'be-foot');
        root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'व्याख्या editor');
        var back = el('button', '', '✕'), name = el('input', 'be-name'), saveBtn = el('button', 'be-save', 'सेभ');
        back.setAttribute('aria-label', 'बन्द गर्नुहोस्'); name.placeholder = 'व्याख्याको नाम'; name.value = o.name || '';
        head.append(back, name, saveBtn);
        doc.contentEditable = 'true'; doc.setAttribute('role', 'textbox'); doc.setAttribute('aria-multiline', 'true');
        doc.dataset.hint = 'यहाँ लेख्नुहोस् वा Google Docs बाट पेस्ट गर्नुहोस्';
        doc.innerHTML = o.html || '';
        var count = el('span'), msg = el('span'); msg.setAttribute('role', 'status'); foot.append(count, msg);
        var draftKey = 'bhDraft_' + o.key, range = null, dirty = false, timer, plainPaste = false;

        function keep() { var s = getSelection(); if (s.rangeCount && doc.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); }
        function restore() { doc.focus(); if (range) { var s = getSelection(); s.removeAllRanges(); s.addRange(range); } }
        function cmd(c, v) { restore(); document.execCommand('styleWithCSS', false, true); document.execCommand(c, false, v); keep(); changed(); }
        function words() { var t = doc.innerText.trim(); count.textContent = (t ? t.split(/\s+/).length : 0) + ' शब्द · ' + t.length + ' अक्षर'; }
        function changed() {
            dirty = true; words(); clearTimeout(timer);
            timer = setTimeout(function () { try { localStorage.setItem(draftKey, JSON.stringify({ name: name.value, html: doc.innerHTML })); msg.textContent = 'मस्यौदा सुरक्षित'; } catch (e) {} }, 700);
        }

        var group;
        function row() { var r = el('div', 'be-row'); tools.appendChild(r); return r; }
        function grp(r) { group = el('div', 'be-group'); r.appendChild(group); }
        function btn(label, title, fn, state) {
            var b = el('button', '', label); b.title = title; b.setAttribute('aria-label', title);
            b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
            b.addEventListener('mousedown', function (e) { e.preventDefault(); });
            b.addEventListener('click', fn); if (state) b.dataset.state = state; group.appendChild(b); return b;
        }
        function select(title, items, fn) {
            var s = el('select'); s.setAttribute('aria-label', title);
            [[title, '']].concat(items).forEach(function (i) { var p = el('option', '', i[0]); p.value = i[1]; s.appendChild(p); });
            s.addEventListener('change', function () { if (s.value) fn(s.value); s.value = ''; });
            group.appendChild(s);
        }
        function swatches(r, title, command, colors) {
            grp(r); group.appendChild(el('button', '', title)).tabIndex = -1;
            colors.forEach(function (c) { var b = btn('', title + ' ' + c, function () { cmd(command, c); }); var d = el('span', 'be-dot'); d.style.background = c; b.appendChild(d); });
            var pick = el('input'); pick.type = 'color'; pick.setAttribute('aria-label', title + ' आफैँ छान्ने'); pick.style.cssText = 'width:40px;height:40px;border:0;background:none';
            pick.addEventListener('input', function () { cmd(command, pick.value); }); group.appendChild(pick);
        }

        var r1 = row();
        grp(r1); btn('↶', 'Undo', function () { cmd('undo'); }); btn('↷', 'Redo', function () { cmd('redo'); });
        grp(r1); select('शैली', [['सामान्य', 'P'], ['ठूलो शीर्षक', 'H2'], ['शीर्षक', 'H3'], ['उद्धरण', 'BLOCKQUOTE']], function (v) { cmd('formatBlock', v); });
        select('साइज', [['सानो', '2'], ['सामान्य', '3'], ['ठूलो', '4'], ['धेरै ठूलो', '5'], ['विशाल', '6']], function (v) { cmd('fontSize', v); });
        grp(r1);
        [['B', 'बोल्ड', 'bold'], ['I', 'इटालिक', 'italic'], ['U', 'अन्डरलाइन', 'underline'], ['S', 'काट्ने', 'strikeThrough']].forEach(function (x) { btn(x[0], x[1], function () { cmd(x[2]); }, x[2]); });
        var r2 = row();
        grp(r2);
        [['⇤', 'बायाँ', 'justifyLeft'], ['↔', 'बीचमा', 'justifyCenter'], ['⇥', 'दायाँ', 'justifyRight'], ['☰', 'दुवैतिर', 'justifyFull']].forEach(function (x) { btn(x[0], x[1], function () { cmd(x[2]); }, x[2]); });
        grp(r2); btn('•', 'बुँदा सूची', function () { cmd('insertUnorderedList'); }, 'insertUnorderedList'); btn('१.', 'अङ्क सूची', function () { cmd('insertOrderedList'); }, 'insertOrderedList');
        btn('→|', 'भित्र सार्ने', function () { cmd('indent'); }); btn('|←', 'बाहिर सार्ने', function () { cmd('outdent'); });
        grp(r2);
        btn('▦', 'तालिका', function () { cmd('insertHTML', '<table><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><p><br></p>'); });
        btn('―', 'रेखा', function () { cmd('insertHTML', '<hr><p><br></p>'); });
        btn('॥', 'दण्ड', function () { cmd('insertText', '॥'); }); btn('।', 'पूर्णविराम', function () { cmd('insertText', '।'); });
        var plain = btn('सादा पेस्ट', 'ढाँचा बिना पेस्ट', function () { plainPaste = !plainPaste; plain.classList.toggle('on', plainPaste); plain.setAttribute('aria-pressed', String(plainPaste)); });
        btn('✕ ढाँचा', 'ढाँचा हटाउने', function () { cmd('removeFormat'); });
        var r3 = row();
        swatches(r3, 'रङ', 'foreColor', ['#241a16', '#8b0000', '#0b4ea2', '#1b6b2a', '#6a1b9a', '#b45309']);
        swatches(r3, 'हाइलाइट', 'hiliteColor', ['#ffffff', '#fff59d', '#c8f7c5', '#cfe8ff', '#ffd6e0']);

        function states() {
            if (!doc.contains(getSelection().anchorNode)) return;
            keep(); tools.querySelectorAll('[data-state]').forEach(function (b) { b.classList.toggle('on', document.queryCommandState(b.dataset.state)); });
        }
        document.addEventListener('selectionchange', states);
        doc.addEventListener('input', changed);
        name.addEventListener('input', changed);
        doc.addEventListener('paste', function (e) {
            var d = e.clipboardData; if (!d) return;
            var h = !plainPaste && d.getData('text/html');
            e.preventDefault();
            if (h) document.execCommand('insertHTML', false, o.clean(h)); else document.execCommand('insertText', false, d.getData('text/plain'));
        });

        var oldOverflow = document.body.style.overflow;
        function close() { clearTimeout(timer); document.removeEventListener('selectionchange', states); document.body.style.overflow = oldOverflow; root.remove(); }
        back.addEventListener('click', function () {
            if (dirty && back.textContent === '✕') { back.textContent = 'छोड्ने?'; setTimeout(function () { back.textContent = '✕'; }, 3000); return; }
            close();
        });
        saveBtn.addEventListener('click', function () {
            var n = name.value.trim(), h = doc.textContent.trim() ? o.clean(doc.innerHTML) : '';
            if (!n || !h) { msg.textContent = 'नाम र व्याख्या दुवै लेख्नुहोस्'; return; }
            saveBtn.disabled = true; msg.textContent = 'सेभ हुँदैछ…';
            o.save(n, h).then(function () { try { localStorage.removeItem(draftKey); } catch (e) {} close(); })
                .catch(function (e) { saveBtn.disabled = false; msg.textContent = e.message; });
        });

        page.appendChild(doc); root.append(head, tools, page, foot); document.body.appendChild(root); document.body.style.overflow = 'hidden';
        try {
            var d = JSON.parse(localStorage.getItem(draftKey));
            if (d && d.html && d.html !== doc.innerHTML) {
                var use = el('button', '', 'पुरानो मस्यौदा फिर्ता ल्याउने');
                use.addEventListener('click', function () { name.value = d.name; doc.innerHTML = o.clean(d.html); use.remove(); changed(); });
                foot.appendChild(use);
            }
        } catch (e) {}
        words(); doc.focus();
    }
    window.BHEditor = { open: open };
})();
