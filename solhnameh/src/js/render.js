/* ============================================================
   موتور رندر سند — داده را به HTML قابل چاپ تبدیل می‌کند
   ============================================================ */
(function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const BLANK = '............................';

  const FONTS = {
    vazirmatn: { label: 'وزیرمتن', css: 'Vazirmatn', sample: 'وزیرمتن — خوانا و مدرن' },
    sahel: { label: 'ساحل', css: 'Sahel', sample: 'ساحل — نرم و ساده' },
    samim: { label: 'صمیم', css: 'Samim', sample: 'صمیم — گرم و دوستانه' },
    shabnam: { label: 'شبنم', css: 'Shabnam', sample: 'شبنم — سبک و ظریف' },
    naskh: { label: 'نسخ (رسمی)', css: 'NotoNaskh', sample: 'نسخ — مناسب متون حقوقی' },
    lalezar: { label: 'لاله‌زار (تیتر)', css: 'Lalezar', sample: 'لاله‌زار — نمایشی' }
  };

  /* ---------------- شماره‌گذاری مواد ---------------- */
  function numbering(doc) {
    const map = {};
    let n = 0;
    doc.sections.forEach((s) => {
      if (s.type === 'material') { n++; map[s.id] = n; }
    });
    return map;
  }

  /* ---------------- رندر بخش‌ها ---------------- */
  function renderFields(block) {
    const cols = Math.max(1, Math.min(4, block.columns || 2));
    let h = '<div class="fields cols-' + cols + '">';
    (block.items || []).forEach((f) => {
      h += '<div class="fld' + (f.wide ? ' wide' : '') + '">' +
        '<span class="fl">' + esc(f.label) + '</span>' +
        '<span class="fv' + (f.value ? '' : ' blank') + '">' + (f.value ? esc(f.value) : BLANK) + '</span>' +
        (f.unit ? '<span class="fu">' + esc(f.unit) + '</span>' : '') +
        '</div>';
    });
    return h + '</div>';
  }

  function renderBlock(b) {
    switch (b.type) {
      case 'para':
        return '<p class="para" data-k="b:' + b._i + ':text">' + esc(b.text) + '</p>';
      case 'subhead':
        return '<h4 class="subhead" data-k="b:' + b._i + ':text">' + esc(b.text) + '</h4>';
      case 'list': {
        const style = b.style === 'dash' ? 'dash' : b.style === 'alpha' ? 'alpha' : 'num';
        let h = '<ol class="lst ' + style + '">';
        (b.items || []).forEach((li, i) => {
          let marker = '';
          if (style === 'num') marker = '<span class="lk">' + FA.toFa(i + 1) + ')</span>';
          else if (style === 'dash') marker = '<span class="lk">—</span>';
          else marker = '<span class="lk">' + 'ابجد'[0] + '</span>';
          h += '<li>' + marker + '<span class="lt" data-k="b:' + b._i + ':li:' + i + '">' + esc(li.text) + '</span></li>';
        });
        return h + '</ol>';
      }
      case 'note':
        return '<div class="note"><span class="npill" data-k="b:' + b._i + ':label">' + esc(b.label || 'تبصره') + '</span>' +
          '<span class="ntext" data-k="b:' + b._i + ':text">' + esc(b.text) + '</span></div>';
      case 'fields':
        return renderFields(b);
      case 'quote':
        return '<blockquote class="qt" data-k="b:' + b._i + ':text">' + esc(b.text) + '</blockquote>';
      case 'table': {
        let h = '<div class="tbl-wrap"><table class="tbl"><thead><tr>';
        (b.headers || []).forEach((t, ci) => { h += '<th data-k="b:' + b._i + ':th:' + ci + '">' + esc(t) + '</th>'; });
        h += '</tr></thead><tbody>';
        (b.rows || []).forEach((row, ri) => {
          h += '<tr>';
          row.forEach((c, ci) => {
            h += '<td' + (ci === 0 ? ' class="idx"' : '') + ' data-k="b:' + b._i + ':td:' + ri + ':' + ci + '">' + (c ? esc(c) : BLANK) + '</td>';
          });
          h += '</tr>';
        });
        return h + '</tbody></table></div>';
      }
      case 'pagebreak':
        return '<div class="pgbreak"></div>';
      case 'clause':
        return '<div class="clause"><div class="clabel" data-k="b:' + b._i + ':label">' + esc(b.label) + '</div><div class="ctext" data-k="b:' + b._i + ':text">' + esc(b.text) + '</div></div>';
      default:
        return b.text ? '<p class="para">' + esc(b.text) + '</p>' : '';
    }
  }

  /* بخش طرفین */
  function renderParties(sec) {
    let h = '';
    (sec.roles || []).forEach((r, i) => {
      h += '<div class="role">' +
        '<div class="role-h"><span class="role-idx">' + FA.toFa(i + 1) + '</span>' +
        '<span class="role-name" data-k="r:' + i + ':label">' + esc(r.label) + '</span></div>' +
        '<div class="role-body"><span class="role-person" data-k="r:' + i + ':name">' + esc(r.name) + '</span>';
      if (r.fields && r.fields.length) {
        h += '<div class="role-fields">';
        r.fields.forEach((f, fi) => {
          h += '<span class="rf"><span class="rfl" data-k="r:' + i + ':f:' + fi + ':label">' + esc(f.label) + ':</span>' +
            '<span class="rfv' + (f.value ? '' : ' blank') + '" data-k="r:' + i + ':f:' + fi + ':value">' + (f.value ? esc(f.value) : '.............................') + '</span></span>';
        });
        h += '</div>';
      }
      if (r.tagline) h += '<div class="tagline" data-k="r:' + i + ':tagline">' + esc(r.tagline) + '</div>';
      h += '</div></div>';
    });
    (sec.notes || []).forEach((n, ni) => {
      h += '<div class="note"><span class="npill" data-k="n:' + ni + ':label">' + esc(n.label || 'تبصره') + '</span>' +
        '<span class="ntext" data-k="n:' + ni + ':text">' + esc(n.text) + '</span></div>';
    });
    return h;
  }

  /* بخش امضا */
  function renderSignatures(sec) {
    let h = '<div class="sigs">';
    (sec.items || []).forEach((it, si) => {
      h += '<div class="sig-card"><div class="sig-title" data-k="s:' + si + ':title">' + esc(it.title) + '</div>';
      if (it.intro) h += '<div class="sig-intro" data-k="s:' + si + ':intro">' + esc(it.intro) + '</div>';
      h += '<div class="sig-fields">';
      (it.fields || []).forEach((f, fi) => {
        if (f.type === 'sign') {
          h += '<div class="sig-row sign"><span class="sl" data-k="s:' + si + ':f:' + fi + ':label">' + esc(f.label) + '</span><span class="sig-space"></span></div>';
        } else {
          h += '<div class="sig-row"><span class="sl" data-k="s:' + si + ':f:' + fi + ':label">' + esc(f.label) + ':</span><span class="sv' + (f.value ? '' : ' blank') + '" data-k="s:' + si + ':f:' + fi + ':value">' +
            (f.value ? esc(f.value) : '..............................') + '</span></div>';
        }
      });
      h += '</div><div class="thumb"><span>اثر انگشت</span><div class="thumb-box"></div></div></div>';
    });
    return h + '</div>';
  }

  /* بخش اشخاص (شهود) */
  function renderPeople(sec) {
    let h = '<div class="people">';
    (sec.people || []).forEach((p, pi) => {
      h += '<div class="person-card"><div class="p-title" data-k="p:' + pi + ':title">' + esc(p.title) + '</div><div class="p-fields">';
      (p.fields || []).forEach((f, fi) => {
        if (f.type === 'sign') {
          h += '<div class="p-row"><span class="pl" data-k="p:' + pi + ':f:' + fi + ':label">' + esc(f.label) + ':</span><span class="p-sign"></span></div>';
        } else {
          h += '<div class="p-row"><span class="pl" data-k="p:' + pi + ':f:' + fi + ':label">' + esc(f.label) + ':</span><span class="pv' +
            (f.value ? '' : ' blank') + '" data-k="p:' + pi + ':f:' + fi + ':value">' + (f.value ? esc(f.value) : '..............................') + '</span></div>';
        }
      });
      h += '</div></div>';
    });
    return h + '</div>';
  }

  function renderSection(sec, num) {
    const attr = ' data-sec="' + esc(sec.id) + '"';
    switch (sec.type) {
      case 'material': {
        const numText = num != null ? FA.toFa(num) : '';
        return '<section class="sec material' + (sec.keepWithNext ? ' keep' : '') + '"' + attr + '>' +
          '<div class="mat-head"><span class="mat-num">' + (numText ? 'ماده ' + numText : '') + '</span>' +
          '<span class="mat-rule"></span>' +
          '<h3 class="mat-title" data-k="title">' + esc(sec.title) + '</h3></div>' +
          (sec.body || []).map((b, bi) => renderBlock(Object.assign({}, b, { _i: bi }))).join('') +
          '</section>';
      }
      case 'parties':
        return '<section class="sec parties' + (sec.keepWithNext ? ' keep' : '') + '"' + attr + '>' +
          '<div class="mat-head"><span class="mat-num">' + (sec.number != null ? FA.toFa(sec.number) : '') + '</span>' +
          '<span class="mat-rule"></span><h3 class="mat-title" data-k="title">' + esc(sec.title) + '</h3></div>' +
          renderParties(sec) + '</section>';
      case 'signatures':
        return '<section class="sec signatures' + (sec.keepWithNext ? ' keep' : '') + '"' + attr + '>' +
          '<div class="sig-head"><span class="sig-rule"></span><h3 class="sig-h">' + esc(sec.title) + '</h3><span class="sig-rule"></span></div>' +
          renderSignatures(sec) + '</section>';
      case 'people':
        return '<section class="sec people-sec' + (sec.keepWithNext ? ' keep' : '') + '"' + attr + '>' +
          '<div class="sig-head"><span class="sig-rule"></span><h3 class="sig-h">' + esc(sec.title) + '</h3><span class="sig-rule"></span></div>' +
          renderPeople(sec) + '</section>';
      case 'custom':
      case 'text': {
        const nb = sec.noNumber ? '' : (num != null ? FA.toFa(num) : '');
        return '<section class="sec custom' + (sec.keepWithNext ? ' keep' : '') + '"' + attr + '>' +
          (sec.title ? '<div class="mat-head"><span class="mat-num">' + (nb ? 'ماده ' + nb : '') + '</span>' +
            '<span class="mat-rule"></span><h3 class="mat-title" data-k="title">' + esc(sec.title) + '</h3></div>' : '') +
          (sec.body || []).map((b, bi) => renderBlock(Object.assign({}, b, { _i: bi }))).join('') + '</section>';
      }
      default:
        return '';
    }
  }

  /* ---------------- فهرست مواد ---------------- */
  function renderToc(doc, nums) {
    let rows = '';
    doc.sections.forEach((s) => {
      if (s.type !== 'material' && !(s.type === 'custom' && s.title)) return;
      const n = nums[s.id];
      rows += '<div class="toc-row"><span class="toc-num">' + (n != null ? FA.toFa(n) : '•') + '</span>' +
        '<span class="toc-dots"></span><span class="toc-t">' + esc(s.title) + '</span></div>';
    });
    if (!rows) return '';
    return '<section class="toc"><div class="toc-head">' + esc(doc.meta.tocTitle || 'فهرست مواد قرارداد') + '</div>' +
      '<div class="toc-grid">' + rows + '</div></section>';
  }

  /* ---------------- سربرگ سند ---------------- */
  function renderHead(doc) {
    const m = doc.meta;
    let h = '<header class="doc-head">';
    h += '<div class="head-top">';
    if (m.showLogo && m.logo) {
      h += '<div class="logo-box logo-' + (m.logoAlign || 'right') + '">' +
        '<img src="' + esc(m.logo) + '" alt="نشان" style="height:' + (m.logoSize || 72) + 'px">' +
        (m.showOrgLine && m.orgLine ? '<span class="org-line" data-k="m:orgLine">' + esc(m.orgLine) + '</span>' : '') +
        '</div>';
    }
    h += '<div class="head-mid">';
    if (m.showBasmala) {
      h += '<div class="basmala" style="font-size:calc(' + (m.basmalaSize || 1.45) + 'em)">' + esc(m.basmala || 'بسمه تعالی') + '</div>';
    }
    if (m.headerText) h += '<div class="head-note">' + esc(m.headerText) + '</div>';
    h += '</div>';
    if (m.showRegRow) {
      h += '<div class="reg-box"><div><span>شماره:</span><b>' + esc(m.docNo || '..............') + '</b></div>' +
        '<div><span>تاریخ:</span><b>' + esc(m.docDate || '..............') + '</b></div></div>';
    } else {
      h += '<div class="head-side"></div>';
    }
    h += '</div>';
    if (m.title) h += '<h1 class="doc-title" data-k="m:title" style="font-size:' + (m.titleSize || 20) + 'px">' + esc(m.title) + '</h1>';
    if (m.subtitle) h += '<div class="doc-subtitle" data-k="m:subtitle">' + esc(m.subtitle) + '</div>';
    if (m.preamble) h += '<p class="preamble" data-k="m:preamble">' + esc(m.preamble) + '</p>';
    h += '</header>';
    return h;
  }

  function renderBody(doc) {
    const nums = numbering(doc);
    return doc.sections.map((s) => renderSection(s, nums[s.id])).join('');
  }

  function renderFooterBar(doc) {
    const m = doc.meta;
    let h = '<div class="foot-bar">';
    if (m.footerText) h += '<span class="fb-text" data-k="m:footerText">' + esc(m.footerText) + '</span>';
    h += '<span class="fb-spacer"></span>';
    if (m.showFooterRule) h += '<span class="fb-mark">' + esc((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.docMark) || 'قرارداد رسمی') + '</span>';
    h += '</div>';
    return h;
  }

  /* مشتقات رنگ تأکیدی (برای سازگاری با html2canvas) */
  function mixHex(hex, ratio, base) {
    const h = String(hex || '').replace('#', '');
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h)) return '';
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const b = String(base || 'ffffff').replace('#', '');
    const n1 = parseInt(full, 16), n2 = parseInt(b, 16);
    const c1 = [(n1 >> 16) & 255, (n1 >> 8) & 255, n1 & 255];
    const c2 = [(n2 >> 16) & 255, (n2 >> 8) & 255, n2 & 255];
    const out = c1.map((v, i) => Math.round(v * ratio + c2[i] * (1 - ratio)));
    return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  /* ---------------- رندر کامل ---------------- */
  function render(doc, opts) {
    const o = opts || {};
    const m = doc.meta;
    const nums = numbering(doc);
    const font = FONTS[m.fontFamily] || FONTS.vazirmatn;
    const mArgins = { narrow: '12mm 14mm', normal: '22mm 18mm', wide: '28mm 26mm' }[m.margins || 'normal'];

    const varsArr = [
      '--doc-font:' + JSON.stringify(font.css).replace(/"/g, "'"),
      '--doc-fs:' + (m.fontSize || 12) + 'pt',
      '--doc-lh:' + (m.lineHeight || 1.95),
      '--doc-gap:' + (m.paraGap || 1),
      '--doc-sec-gap:' + (m.secGap || 1),
      '--doc-align:' + (m.textAlign || 'justify'),
      '--doc-ls:' + (m.letterSpacing || 0) + 'px',
      '--doc-heading:' + (m.headingSize || 14) + 'pt',
      '--doc-accent:' + (m.accent || 'var(--accent-default)')
    ];
    const vars = varsArr;
    if (m.accent) {
      const weak = mixHex(m.accent, 0.08, '#ffffff');
      const mid = mixHex(m.accent, 0.45, '#ffffff');
      vars.push('--accent-weak:' + weak, '--accent-mid:' + mid);
    }

    let h = '<div class="doc" data-theme="' + esc(m.theme || 'judicial') + '" style="' + vars.join(';') + ';--pg-margin:' + mArgins + '">';
    if (m.watermark) h += '<div class="watermark" style="opacity:' + (m.watermarkOpacity || 0.06) + '">' + esc(m.watermark) + '</div>';
    h += '<div class="doc-frame">';
    h += renderHead(doc);
    if (m.showToc) h += renderToc(doc, nums);
    h += '<main class="doc-body">';
    doc.sections.forEach((s) => { h += renderSection(s, nums[s.id]); });
    h += '</main>';
    h += renderFooterBar(doc);
    h += '</div></div>';
    return h;
  }

  /* ---------------- خروجی HTML مستقل (چاپ/ذخیره) ---------------- */
  function standalone(doc, opts) {
    const o = opts || {};
    const m = doc.meta;
    const fontFace = {
      vazirmatn: ['vazirmatn-regular.woff2', 'vazirmatn-bold.woff2'],
      sahel: ['sahel.woff2', 'sahel-bold.woff2'],
      samim: ['samim.woff2', 'samim-bold.woff2'],
      shabnam: ['shabnam.woff2', 'shabnam-bold.woff2'],
      naskh: ['noto-naskh-arabic.woff2', 'noto-naskh-arabic-bold.woff2'],
      lalezar: ['lalezar.woff2', 'lalezar.woff2']
    }[m.fontFamily] || ['vazirmatn-regular.woff2', 'vazirmatn-bold.woff2'];

    return '<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + esc(m.title || ((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.docMark) || 'قرارداد')) + '</title>' +
      '<style>' +
      (o.faces || (
        "@font-face{font-family:'docfont';src:url('" + (o.fontBase || 'src/fonts/') + fontFace[0] + "') format('woff2');font-weight:400}" +
        "@font-face{font-family:'docfont';src:url('" + (o.fontBase || 'src/fonts/') + fontFace[1] + "') format('woff2');font-weight:700}"
      )) +
      (o.css ? o.css : '') +
      '</style></head><body class="standalone">' + render(doc, opts) + '</body></html>';
  }

  window.DocRender = { render, renderBody, renderHead, renderToc, renderFooterBar, standalone, FONTS, numbering, esc, BLANK };
})();
