// भागवतको किताबमा पद (.vp) छुँदा Vidyut ले निकालेको प्रक्रिया देखाउने
(function () {
    if (!/[?&]book=bhagavat(&|$)/.test(location.search)) return;
    var data = fetch('data/prakriya/bhagavat-1-1-1.json', { cache: 'no-cache' }).then(function (r) { return r.json(); });

    var css = document.createElement('style');
    css.textContent =
        '#bookEmbedWrap .vp{position:relative;z-index:101;display:inline-block;padding:0 3px;color:#935447;border-bottom:1px dashed #935447;cursor:pointer}' +
        // शब्द भएको पानाको पाठ पाना पल्टाउने तहभन्दा माथि राख्ने; शब्दबाहेक अन्त थिच्दा पाना नै पल्टिन्छ
        '#bookEmbedWrap .book-page-text:has(.vp){z-index:101;pointer-events:none}' +
        '#bookEmbedWrap .book-page-text .vp{pointer-events:auto}' +
        '.vp-back{position:fixed;inset:0;z-index:1000;background:rgba(40,20,16,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
        '.vp-back[hidden]{display:none}' +
        '.vp-box{background:#fdf8f5;color:#241a16;border-radius:14px;width:min(520px,100%);max-height:85vh;display:flex;flex-direction:column;font-family:"Eczar","Siddhanta","Noto Serif Devanagari",serif}' +
        '.vp-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #ecd4c9}' +
        '.vp-head h3{margin:0;color:#5c2f26;font-size:1.35rem}.vp-head small{display:block;font-size:.8rem;color:#7a5a52}' +
        '.vp-x{border:0;background:none;font-size:1.3rem;cursor:pointer;color:#5c2f26;padding:6px}' +
        '.vp-steps{overflow:auto;margin:0;padding:8px 16px 8px 44px}' +
        '.vp-steps li{padding:7px 0;border-bottom:1px solid #f0ddd3}.vp-steps b{font-size:1.05rem}' +
        '.vp-steps span{display:block;font-size:.82rem;color:#7a5a52}' +
        '.vp-foot{padding:8px 16px 12px;font-size:.72rem;color:#7a5a52}';
    document.head.appendChild(css);

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    var back = el('div', 'vp-back'); back.hidden = true;
    var box = el('div', 'vp-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var head = el('div', 'vp-head'), titles = el('div'), title = el('h3'), info = el('small');
    var close = el('button', 'vp-x', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'बन्द गर्नुहोस्');
    var list = el('ol', 'vp-steps');
    titles.append(title, info); head.append(titles, close);
    box.append(head, list, el('div', 'vp-foot', 'प्रक्रिया: Vidyut (Ambuda), MIT लाइसेन्स'));
    back.appendChild(box); document.body.appendChild(back);

    function hide() { back.hidden = true; }
    function show(word) {
        title.textContent = word; info.textContent = ''; list.textContent = ''; back.hidden = false;
        data.then(function (all) {
            var w = all[word]; if (!w) return;
            info.textContent = w.info;
            w.steps.forEach(function (s) {
                var li = el('li');
                var rule = (s.text ? s.text + ' ' : '') + (s.source === 'ashtadhyayi' ? s.code : '(' + s.source + ' ' + s.code + ')');
                li.append(el('b', '', s.form), el('span', '', rule));
                list.appendChild(li);
            });
            list.scrollTop = 0;
        }).catch(function () { info.textContent = 'प्रक्रिया लोड गर्न सकिएन।'; });
    }

    // पाना पल्टिनुभन्दा पहिले नै पकड्ने
    document.addEventListener('click', function (e) {
        var w = e.target.closest && e.target.closest('#bookEmbedWrap .vp');
        if (!w) return;
        e.preventDefault(); e.stopPropagation();
        show(w.getAttribute('data-w'));
    }, true);
    close.addEventListener('click', hide);
    back.addEventListener('click', function (e) { if (e.target === back) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
})();
