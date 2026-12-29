// साझा WYSIWYG सम्पादक — admin.html र साइटको admin-सम्पादनले चलाउँछ
const RE_TEXT_COLORS = [
  '#000000','#434343','#666666','#999999','#cccccc','#ffffff',
  '#ff0000','#dc143c','#b22222','#8b0000','#ff6b6b','#ff4d94',
  '#ff8c00','#ff6600','#ffa500','#d2691e','#a0522d','#8b4513',
  '#ffd700','#ffff00','#f0e68c','#daa520','#b8860b','#808000',
  '#00ff00','#32cd32','#228b22','#008000','#006400','#556b2f','#00a86b','#7cfc00',
  '#00ffff','#40e0d0','#20b2aa','#008080',
  '#87ceeb','#1e90ff','#4169e1','#0000ff','#0000cd','#00008b','#1a2a3a',
  '#9400d3','#8a2be2','#800080','#4b0082','#ba55d3','#dda0dd',
  '#ff1493','#ff69b4','#c71585','#ffc0cb'
];
const RE_HL_COLORS = [
  '#ffff00','#fff59d','#ffe082','#ffcc80','#ffab91','#ff9800',
  '#ff80ab','#f8bbd0','#e1bee7','#d1c4e9','#c5cae9','#bbdefb',
  '#00ffff','#b3e5fc','#b2ebf2','#b2dfdb','#c8e6c9','#dcedc8',
  '#00ff00','#f0f4c3','#e0e0e0','#bdbdbd','#000000','#ffffff'
];
let reLastEditor = null, reLastRange = null;
document.addEventListener('selectionchange', () => {
  const s = window.getSelection();
  if (!s || !s.rangeCount) return;
  const n = s.anchorNode;
  const el = n && (n.nodeType === 1 ? n : n.parentElement);
  const ed = el && el.closest && el.closest('.re-editor');
  if (ed) {
    reLastEditor = ed; reLastRange = s.getRangeAt(0).cloneRange();
    if (ed._reUpdate && !ed._reQ) ed._reQ = requestAnimationFrame(() => { ed._reQ = 0; ed._reUpdate(); });
  }
});
const _reCtx = document.createElement('canvas').getContext('2d');
function reHex(c) {
  if (!c) return '';
  c = String(c).trim().toLowerCase();
  if (c === 'transparent' || /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0\s*\)$/.test(c)) return '';
  _reCtx.fillStyle = '#123456';
  _reCtx.fillStyle = c;
  const r = _reCtx.fillStyle;
  if (r === '#123456' && c !== '#123456') return '';
  return /^#[0-9a-f]{6}$/i.test(r) ? r.toLowerCase() : '';
}
function reEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function reAttr(s) { return reEsc(s).replace(/"/g, '&quot;'); }
function reImgBlock(src, align) {
  return '<div class="ed-img" contenteditable="false"' + (align ? ' data-align="' + align + '"' : '') + '><img src="' + reAttr(src) + '"><button type="button" class="ed-img-del" title="फोटो हटाउनुहोस्">✕</button></div>';
}
function rePara(inner, align) {
  return '<p' + (align ? ' style="text-align:' + align + '"' : '') + '>' + (inner || '<br>') + '</p>';
}
// editor DOM node → सफा inline HTML (b, i, u, s, span color/background)
function reInline(node, base) {
  if (node.nodeType === 3) return reEsc(node.nodeValue.replace(/\u00a0/g, ' '));
  if (node.nodeType !== 1) return '';
  if (node.classList && node.classList.contains('ed-img-del')) return '';
  const tag = node.tagName.toLowerCase();
  if (tag === 'br') return '<br>';
  if (tag === 'img') return '';
  let inner = Array.from(node.childNodes).map(n => reInline(n, base)).join('');
  if (!inner) return '';
  const st = node.style || {};
  let bold = tag === 'b' || tag === 'strong', ital = tag === 'i' || tag === 'em',
      und = tag === 'u', strike = tag === 's' || tag === 'strike' || tag === 'del';
  let color = '', bg = '';
  if (tag === 'font' && node.getAttribute('color')) color = reHex(node.getAttribute('color'));
  if (tag === 'mark') bg = '#ffff00';
  if (st.color) color = reHex(st.color);
  if (st.backgroundColor) bg = reHex(st.backgroundColor);
  const fw = st.fontWeight;
  if (fw && (fw === 'bold' || fw === 'bolder' || +fw >= 600)) bold = true;
  if (st.fontStyle === 'italic') ital = true;
  const td = st.textDecorationLine || st.textDecoration || '';
  if (/underline/.test(td)) und = true;
  if (/line-through/.test(td)) strike = true;
  if (color && base && color === reHex(base)) color = '';
  let fs = '';
  if (st.fontSize && /^[\d.]+em$/.test(st.fontSize)) { const v = parseFloat(st.fontSize); if (v > 0.2 && v < 6 && Math.abs(v - 1) > 0.001) fs = +v.toFixed(3) + 'em'; }
  if (color || bg || fs) inner = '<span style="' + (color ? 'color:' + color + ';' : '') + (bg ? 'background-color:' + bg + ';' : '') + (fs ? 'font-size:' + fs + ';' : '') + '">' + inner + '</span>';
  if (strike) inner = '<s>' + inner + '</s>';
  if (und) inner = '<u>' + inner + '</u>';
  if (ital) inner = '<i>' + inner + '</i>';
  if (bold) inner = '<b>' + inner + '</b>';
  return inner;
}
// सेभ गरिएको text (साइटले पढ्ने ढाँचा) → editor भित्र देखिने HTML
function reLoad(raw) {
  const out = [];
  String(raw || '').split(/\n\s*\n/).forEach(b => {
    const t = b.trim();
    if (!t) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = t.replace(/\n/g, '<br>');
    const frag = tpl.content;
    const first = frag.firstElementChild;
    let nodes = Array.from(frag.childNodes), al = '';
    if (/^<p\b/i.test(t) && first && first.tagName === 'P' && frag.children.length === 1) {
      const a = first.style.textAlign;
      al = /^(left|center|right)$/.test(a) ? a : '';
      nodes = Array.from(first.childNodes);
    }
    let buf = [];
    const flush = () => {
      if (!buf.length) return;
      const html = buf.map(n => reInline(n, '')).join('').replace(/^(<br>)+|(<br>)+$/g, '');
      buf = [];
      if (html.replace(/<[^>]*>/g, '').trim()) out.push(rePara(html, al));
    };
    const walk = list => list.forEach(n => {
      if (n.nodeType === 1 && n.tagName === 'IMG') { flush(); out.push(reImgBlock(n.getAttribute('src') || '', al)); }
      else if (n.nodeType === 1 && /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|TABLE|TBODY|THEAD|TR)$/.test(n.tagName)) {
        flush();
        const prev = al, a = n.style.textAlign;
        if (/^(left|center|right)$/.test(a)) al = a;
        walk(Array.from(n.childNodes)); flush(); al = prev;
      } else buf.push(n);
    });
    walk(nodes);
    flush();
  });
  return out.join('');
}
// editor → सेभ हुने text (खाली लाइनले अनुच्छेद छुट्टिने, <img> अलग ब्लक)
function reSerialize(root, base, allowAlign) {
  const blocks = [];
  let buf = [];
  const pushPara = (nodes, align) => {
    let html = nodes.map(n => reInline(n, base)).join('').replace(/^(<br>)+|(<br>)+$/g, '');
    if (!html.replace(/<[^>]*>/g, '').trim()) return;
    html.replace(/<br>/g, '\n').split(/\n{2,}/).forEach(part => {
      part = part.replace(/^\n+|\n+$/g, '');
      if (!part.trim()) return;
      blocks.push(allowAlign && /^(left|center|right)$/.test(align) ? '<p style="text-align:' + align + '">' + part + '</p>' : part);
    });
  };
  const flush = () => { if (buf.length) { pushPara(buf, ''); buf = []; } };
  const walk = (nodes, inherited) => {
    Array.from(nodes).forEach(n => {
      if (n.nodeType === 1 && n.classList.contains('ed-img')) {
        flush();
        const im = n.querySelector('img');
        if (im) {
          const tag = '<img src="' + reAttr(im.getAttribute('src') || '') + '" alt="">';
          const a = n.getAttribute('data-align');
          blocks.push(allowAlign && /^(left|center|right)$/.test(a) ? '<p style="text-align:' + a + '">' + tag + '</p>' : tag);
        }
      } else if (n.nodeType === 1 && /^(P|DIV|H[1-6]|LI|BLOCKQUOTE)$/.test(n.tagName)) {
        flush();
        const al = n.style.textAlign || n.getAttribute('align') || inherited;
        if (n.querySelector('p,div,.ed-img')) walk(n.childNodes, al);
        else pushPara(Array.from(n.childNodes), al);
      } else buf.push(n);
    });
    flush();
  };
  walk(root.childNodes, '');
  return blocks.join('\n\n');
}
// opts: { html, baseColor, align(bool), upload(file)→path, onChange(text) }
function makeRichEditor(opts) {
  let baseColor = opts.baseColor || '#1a2a3a';
  let palKind = '';
  const root = document.createElement('div');
  root.className = 're-wrap';
  root.innerHTML =
    '<div class="re-toolbar">' +
      '<button type="button" data-c="bold" title="Bold"><b>B</b></button>' +
      '<button type="button" data-c="italic" title="Italic"><i>I</i></button>' +
      '<button type="button" data-c="underline" title="Underline"><u>U</u></button>' +
      '<button type="button" data-c="strikeThrough" title="Strike"><s>S</s></button>' +
      '<span class="re-sep"></span>' +
      '<button type="button" data-c="color">🎨 अक्षर रङ</button>' +
      '<button type="button" data-c="hilite">🖍 हाइलाइट</button>' +
      (opts.size ? '<button type="button" data-c="sizeDown" title="चयन गरेको अक्षर सानो बनाउनुहोस्">A−</button>' +
        '<button type="button" data-c="sizeUp" title="चयन गरेको अक्षर ठूलो बनाउनुहोस्">A+</button>' : '') +
      (opts.align ? '<span class="re-sep"></span>' +
        '<button type="button" data-c="justifyLeft">⬅ बायाँ</button>' +
        '<button type="button" data-c="justifyCenter">↔ बीचमा</button>' +
        '<button type="button" data-c="justifyRight">➡ दायाँ</button>' +
        '<button type="button" data-c="justifyFull">☰ सामान्य</button>' : '') +
      '<span class="re-sep"></span>' +
      ['।', '॥', 'ऽ'].map(ch => '<button type="button" data-c="ins" data-ch="' + ch + '" title="' + ch + ' थप्नुहोस्">' + ch + '</button>').join('') +
      '<button type="button" data-c="selectAll" title="सबै छान्नुहोस्">सबै</button>' +
      '<span class="re-sep"></span>' +
      (opts.upload ? '<button type="button" data-c="photo">📷 फोटो</button>' : '') +
      '<button type="button" data-c="undo" title="Undo">↶</button>' +
      '<button type="button" data-c="redo" title="Redo">↷</button>' +
      '<button type="button" data-c="clear" title="फर्म्याटिङ हटाउनुहोस्">Tx</button>' +
    '</div>' +
    '<div class="re-pal" hidden></div>' +
    '<div class="re-editor" contenteditable="true" spellcheck="false"></div>' +
    '<input type="file" accept="image/*" style="display:none">';
  const ed = root.querySelector('.re-editor');
  const pal = root.querySelector('.re-pal');
  const fileInput = root.querySelector('input[type=file]');
  const baseHex = () => reHex(baseColor) || '#000000';

  function ensureBlock() { if (!ed.innerHTML.trim()) ed.innerHTML = '<p><br></p>'; }
  function setText(raw) { ed.innerHTML = reLoad(raw); ensureBlock(); }
  function getText() { return reSerialize(ed, baseColor, !!opts.align); }
  function changed() { if (opts.onChange) opts.onChange(getText()); }
  function restore() {
    ed.focus();
    if (reLastEditor === ed && reLastRange) {
      const s = window.getSelection();
      s.removeAllRanges(); s.addRange(reLastRange);
    }
  }
  function css(on) { try { document.execCommand('styleWithCSS', false, on); } catch (e) {} }
  function exec(cmd, val, useCss) { restore(); css(!!useCss); document.execCommand(cmd, false, val); changed(); }
  function applyColor(kind, col) {
    restore(); css(true);
    if (kind === 'color') document.execCommand('foreColor', false, col || baseHex());
    else if (!document.execCommand('hiliteColor', false, col || 'transparent')) document.execCommand('backColor', false, col || 'transparent');
    changed();
  }
  // चयन गरेको पाठको साइज घटाउने/बढाउने — सापेक्ष (em) मा सेभ हुन्छ, त्यसैले साइटको अक्षर-नापसँगै मिल्छ।
  // चयन अनुच्छेद-अनुच्छेदमा छुट्याएर लगाइन्छ। (Ctrl+Z ले यो फर्काउँदैन — उल्टो बटन थिच्नुहोस्)
  const FS_STEPS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  function effScale(node) {                       // node (समेत) देखि editor सम्मका सबै em साइजको गुणन
    let v = 1;
    for (let n = node && (node.nodeType === 3 ? node.parentElement : node); n && n !== ed; n = n.parentElement) {
      const f = n.style && n.style.fontSize;
      if (f && /^[\d.]+em$/.test(f)) v *= parseFloat(f);
    }
    return v;
  }
  function flashSizeBtn(dir) {
    const b = root.querySelector('.re-toolbar [data-c=' + (dir > 0 ? 'sizeUp' : 'sizeDown') + ']');
    if (b && !b._flash) { const old = b.innerHTML; b._flash = true; b.textContent = 'पाठ छान्नुहोस्'; setTimeout(() => { b.innerHTML = old; b._flash = false; }, 1300); }
  }
  function resize(dir) {
    restore();
    const sel = window.getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !ed.contains(sel.anchorNode)) { flashSizeBtn(dir); return; }
    const r = sel.getRangeAt(0);
    // चयन छुने अनुच्छेदहरू, प्रत्येकको आफ्नै उप-range
    const parts = [];
    Array.from(ed.children).forEach(blk => {
      if (blk.classList.contains('ed-img') || !r.intersectsNode(blk)) return;
      const sr = document.createRange();
      sr.selectNodeContents(blk);
      if (blk.contains(r.startContainer)) sr.setStart(r.startContainer, r.startOffset);
      if (blk.contains(r.endContainer)) sr.setEnd(r.endContainer, r.endOffset);
      if (!sr.toString()) return;
      parts.push({ blk, sr });
    });
    if (!parts.length) { flashSizeBtn(dir); return; }
    // हालको साइज = चयनको पहिलो अक्षरको साइज; त्यसपछिको/अघिको चरण लक्ष्य
    const first = parts[0].sr;
    const walker = document.createTreeWalker(parts[0].blk, NodeFilter.SHOW_TEXT);
    let tn, cur = 1;
    while ((tn = walker.nextNode())) { if (tn.nodeValue && first.intersectsNode(tn)) { cur = effScale(tn); break; } }
    let target = cur;
    if (dir > 0) { const nx = FS_STEPS.find(x => x > cur + 0.001); if (nx) target = nx; }
    else { for (let i = FS_STEPS.length - 1; i >= 0; i--) if (FS_STEPS[i] < cur - 0.001) { target = FS_STEPS[i]; break; } }
    if (Math.abs(target - cur) < 0.001) return;   // सीमामा पुगिसक्यो
    ed.querySelectorAll('.re-fsn').forEach(e => e.classList.remove('re-fsn'));
    parts.forEach(({ sr }) => {
      const base = effScale(sr.startContainer);   // सम्मिलित हुने ठाउँको वरपरको साइज
      const rel = +(target / base).toFixed(3);
      const frag = sr.extractContents();          // वरपरको Bold/रङ जस्ता ढाँचा जस्ताको तस्तै रहन्छन्
      frag.querySelectorAll('*').forEach(el => { if (el.style) el.style.removeProperty('font-size'); if (el.getAttribute('style') === '') el.removeAttribute('style'); });
      frag.querySelectorAll('span:not([style]):not([class])').forEach(el => { while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el); el.remove(); });
      const span = document.createElement('span');
      span.className = 're-fsn';
      if (Math.abs(rel - 1) > 0.001) span.style.fontSize = rel + 'em';
      span.appendChild(frag);
      sr.insertNode(span);
    });
    ed.normalize();
    // चयन कायमै राख्ने — ताकि A+ / A− फेरि फेरि थिच्न मिलोस्
    const made = ed.querySelectorAll('.re-fsn');
    if (made.length) {
      const nr = document.createRange();
      nr.setStartBefore(made[0]); nr.setEndAfter(made[made.length - 1]);
      sel.removeAllRanges(); sel.addRange(nr);
    }
    changed();
  }
  function closePal() { palKind = ''; pal.hidden = true; root.querySelectorAll('.re-toolbar [data-c=color],.re-toolbar [data-c=hilite]').forEach(b => b.classList.remove('on')); }
  function openPal(kind) {
    if (palKind === kind) { closePal(); return; }
    palKind = kind;
    const list = kind === 'color' ? RE_TEXT_COLORS : RE_HL_COLORS;
    pal.innerHTML =
      '<div class="re-pal-title">' + (kind === 'color' ? 'अक्षरको रङ छान्नुहोस्' : 'हाइलाइट रङ छान्नुहोस्') + '</div>' +
      '<div class="re-swatches">' + list.map(c => '<button type="button" class="re-sw" data-col="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
      '<div class="re-pal-row"><label class="re-custom">अर्को रङ: <input type="color" value="' + (kind === 'color' ? '#ff0000' : '#ffff00') + '"></label>' +
      '<button type="button" class="re-pal-clear">✕ ' + (kind === 'color' ? 'रङ हटाउनुहोस्' : 'हाइलाइट हटाउनुहोस्') + '</button></div>';
    pal.hidden = false;
    root.querySelectorAll('.re-toolbar [data-c=color],.re-toolbar [data-c=hilite]').forEach(b => b.classList.toggle('on', b.dataset.c === kind));
  }
  function insertImage(path) {
    restore();
    const s = window.getSelection();
    let node = (s.rangeCount && ed.contains(s.anchorNode)) ? s.anchorNode : null;
    while (node && node.parentNode !== ed) node = node.parentNode;
    const tmp = document.createElement('div');
    tmp.innerHTML = reImgBlock(path);
    const blk = tmp.firstChild;
    ed.insertBefore(blk, node ? node.nextSibling : null);
    const nx = blk.nextSibling;
    if (!nx || (nx.classList && nx.classList.contains('ed-img'))) {
      const p = document.createElement('p'); p.innerHTML = '<br>';
      ed.insertBefore(p, nx);
    }
    changed();
  }
  ed._reUpdate = () => {
    ['bold', 'italic', 'underline', 'strikeThrough', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'].forEach(c => {
      const b = root.querySelector('.re-toolbar [data-c=' + c + ']');
      let on = false; try { on = document.queryCommandState(c); } catch (e) {}
      if (b) b.classList.toggle('on', on);
    });
  };

  // बटन थिच्दा editor बाट focus/selection नजाओस्
  root.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  root.addEventListener('click', e => {
    const del = e.target.closest('.ed-img-del');
    if (del) { del.closest('.ed-img').remove(); ensureBlock(); changed(); return; }
    const sw = e.target.closest('.re-sw');
    if (sw) { applyColor(palKind, sw.dataset.col); closePal(); return; }
    if (e.target.closest('.re-pal-clear')) { applyColor(palKind, null); closePal(); return; }
    const b = e.target.closest('.re-toolbar button');
    if (!b) return;
    const c = b.dataset.c;
    if (c === 'color' || c === 'hilite') { openPal(c); return; }
    if (c === 'sizeUp' || c === 'sizeDown') { resize(c === 'sizeUp' ? 1 : -1); return; }
    if (c === 'photo') { fileInput.click(); return; }
    if (c === 'clear') { exec('removeFormat'); return; }
    if (c === 'ins') { exec('insertText', b.dataset.ch); return; }
    if (c === 'selectAll') { restore(); document.execCommand('selectAll'); return; }
    if (c === 'undo' || c === 'redo') { exec(c); return; }
    exec(c, null, /^justify/.test(c));
  });
  pal.addEventListener('change', e => {
    if (e.target.type === 'color') { applyColor(palKind, e.target.value); closePal(); }
  });
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files[0];
    if (!f) return;
    const btn = root.querySelector('[data-c=photo]'); if (!btn || !opts.upload) return;
    const label = btn.innerHTML;
    btn.textContent = 'अपलोड हुँदैछ...'; btn.disabled = true;
    try { insertImage(await opts.upload(f)); }
    catch (err) { alert('फोटो अपलोड गर्न सकिएन: ' + err.message); }
    finally { btn.innerHTML = label; btn.disabled = false; fileInput.value = ''; }
  });
  ed.addEventListener('focus', () => { try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {} });
  ed.addEventListener('input', () => { ensureBlock(); changed(); });
  ed.addEventListener('paste', e => {
    e.preventDefault();
    const t = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t);
  });
  ed.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) e.preventDefault(); });

  ed.style.color = baseColor;
  setText(opts.html || '');
  return {
    root, getText, setText,
    setBaseColor(c) { baseColor = c || '#1a2a3a'; ed.style.color = baseColor; }
  };
}

