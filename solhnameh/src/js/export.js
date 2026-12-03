/* ============================================================
   خروجی‌ها: Word (docx) — PDF (چاپ/بوم) — HTML — JSON
   ============================================================ */
(function () {
  'use strict';

  const docxLib = () => (window.docx || (window.docx = {}));
  const BRAND = '#0f766e';

  /* ---------- ابزار ---------- */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
  }
  function safeName(s) {
    return (s || ((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.docMark) || 'قرارداد')).replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  function hexToRgb(hex) {
    const h = String(hex || '').replace('#', '');
    const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(s || '0f766e', 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function themeAccent(theme) {
    return {
      classic: '#7c2d12', judicial: '#0f766e', luxury: '#a37b26',
      modern: '#1d4ed8', minimal: '#334155', office: '#1e3a5f'
    }[theme] || '#0f766e';
  }
  function fontFor(k) {
    return {
      vazirmatn: 'Vazirmatn', sahel: 'Sahel', samim: 'Samim', shabnam: 'Shabnam',
      naskh: 'Noto Naskh Arabic', lalezar: 'Lalezar'
    }[k] || 'Vazirmatn';
  }

  /* ---------- خروجی Word ---------- */
  async function exportWord(doc) {
    const D = docxLib();
    if (!D.Document || !D.Packer) throw new Error('کتابخانه Word بارگذاری نشده است');
    const {
      Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, BorderStyle,
      Table, TableRow, TableCell, WidthType, ImageRun, Footer, PageNumber, ShadingType, TabStopType, TabStopPosition
    } = D;

    const m = doc.meta;
    const font = fontFor(m.fontFamily);
    const accent = themeAccent(m.theme);
    const rgb = hexToRgb(accent);
    const SIZE = Math.round((m.fontSize || 12) * 2); // half-points
    const accentColor = accent.replace('#', '').toUpperCase();

    /* شماره‌گذاری مواد */
    const nums = {};
    let n = 0;
    doc.sections.forEach((s) => { if (s.type === 'material') { n++; nums[s.id] = n; } });

    const fa = (x) => FA.toFa(x);
    const blank = '............................';

    // ضریب فاصله‌گذاری کاربر (همان مقادیر پنل تنظیمات)
    const PARA_GAP = Math.max(0.2, Math.min(3, m.paraGap || 1));
    const SEC_GAP = Math.max(0.2, Math.min(3, m.secGap || 1));
    const gap = (mm) => Math.round(mm * PARA_GAP);     // فاصله بین بندها/پاراگراف‌ها
    const sgap = (mm) => Math.round(mm * SEC_GAP);     // فاصله بین ماده‌ها/بخش‌ها

    const basePara = (opts) => Object.assign({
      bidirectional: true,
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: Math.round((m.lineHeight || 1.95) * 240), after: gap(60) },
      indent: { firstLine: 0 }
    }, opts || {});

    const run = (text, o) => new TextRun(Object.assign({
      text: String(text == null ? '' : text),
      rightToLeft: true,
      font,
      size: SIZE,
      color: '1F2937'
    }, o || {}));

    const para = (text, o) => {
      const opts = Object.assign({}, o);
      const rOpts = opts.run || {};
      delete opts.run;
      return new Paragraph(Object.assign(basePara(opts), {
        children: [run(text, rOpts)]
      }));
    };
    const empty = (h) => para('', { spacing: { after: 0, line: h || 120 } });

    /* --- سربرگ --- */
    const children = [];
    const headCells = [];
    const logoData = m.showLogo ? await loadLogoBytes(m.logo) : null;
    if (logoData) {
      const heightPx = Math.max(40, Math.min(150, m.logoSize || 72));
      const dims = await imageDims(m.logo, heightPx);
      headCells.push(new TableCell({
        width: { size: 22, type: WidthType.PERCENTAGE },
        borders: noBorders(),
        verticalAlign: D.VerticalAlign.CENTER,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER, bidirectional: true,
            children: [new ImageRun({
              data: logoData,
              transformation: { width: dims.w, height: dims.h }
            })]
          }),
          ...(m.showOrgLine && m.orgLine ? [new Paragraph({
            alignment: AlignmentType.CENTER, bidirectional: true, spacing: { before: 40 },
            children: [run(m.orgLine, { size: 13, color: '475569', bold: true })]
          })] : [])
        ]
      }));
    }

    const midChildren = [];
    if (m.showBasmala) {
      midChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER, bidirectional: true, spacing: { after: 80 },
        children: [new TextRun({
          text: m.basmala || 'بسمه تعالی', rightToLeft: true,
          font: 'Noto Naskh Arabic', size: Math.round(SIZE * 1.35), bold: true, color: accentColor
        })]
      }));
    }
    if (m.showRegRow) {
      midChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER, bidirectional: true,
        children: [run('شماره: ' + (m.docNo || '..............') + '     تاریخ: ' + (m.docDate || '..............'), { size: 16, color: '64748B' })]
      }));
    }
    if (m.headerText) {
      midChildren.push(para(m.headerText, { alignment: AlignmentType.CENTER, run: { size: 16, color: '64748B' } }));
    }
    if (!midChildren.length) midChildren.push(empty());

    headCells.push(new TableCell({
      width: { size: 56, type: WidthType.PERCENTAGE },
      borders: noBorders(),
      verticalAlign: D.VerticalAlign.CENTER,
      children: midChildren
    }));
    headCells.push(new TableCell({
      width: { size: 22, type: WidthType.PERCENTAGE },
      borders: noBorders(),
      children: [empty()]
    }));
    // RTL: سلول اول در سمت راست قرار می‌گیرد (visuallyRightToLeft)
    const headTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      visuallyRightToLeft: true,
      columnWidths: [1700, 4300, 1700],
      rows: [new TableRow({ children: headCells })]
    });
    children.push(headTable);

    // خط زیر سربرگ
    children.push(new Paragraph({
      spacing: { before: sgap(120), after: gap(120) },
      border: { bottom: { color: accentColor, size: 12, style: BorderStyle.SINGLE, space: 1 } },
      children: [run('')]
    }));

    /* --- عنوان --- */
    if (m.title) {
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER, bidirectional: true,
        spacing: { before: sgap(120), after: gap(80), line: 300 },
        children: [new TextRun({
          text: m.title, rightToLeft: true, font,
          size: Math.round((m.titleSize || 20) * 2), bold: true, color: accentColor
        })]
      }));
    }
    if (m.subtitle) {
      children.push(para(m.subtitle, { alignment: AlignmentType.CENTER, run: { color: '475569', size: Math.round(SIZE * 0.9) } }));
    }
    if (m.preamble) {
      children.push(new Paragraph(Object.assign(basePara({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { line: Math.round((m.lineHeight || 1.95) * 220), before: sgap(120), after: gap(160) },
        shading: { type: ShadingType.CLEAR, fill: 'F4FAF9', color: 'auto' }
      }), { children: [run(m.preamble, { size: Math.round(SIZE * 0.93), color: '334155' })] })));
    }

    /* --- فهرست --- */
    if (m.showToc) {
      children.push(new Paragraph(Object.assign(basePara({ spacing: { before: sgap(120), after: gap(60) } }), {
        children: [run(m.tocTitle || 'فهرست مواد قرارداد', { bold: true, color: accentColor, size: Math.round(SIZE * 0.95) })]
      })));
      doc.sections.forEach((s) => {
        if (s.type !== 'material' && !(s.type === 'custom' && s.title)) return;
        children.push(new Paragraph({
          bidirectional: true,
          spacing: { after: gap(20), line: 240 },
          tabStops: [{ type: TabStopType.RIGHT, position: 9000, leader: D.LeaderType ? D.LeaderType.DOT : 'dot' }],
          children: [
            run((nums[s.id] != null ? 'ماده ' + fa(nums[s.id]) : '•') + '  ', { size: Math.round(SIZE * 0.86), color: accentColor, bold: true }),
            run(s.title, { size: Math.round(SIZE * 0.86), color: '334155' })
          ]
        }));
      });
      children.push(new Paragraph({
        spacing: { before: sgap(80), after: gap(160) },
        border: { bottom: { color: 'CBD5E1', size: 4, style: BorderStyle.DOTED, space: 1 } },
        children: [run('')]
      }));
    }

    /* --- رندر بلوک‌ها --- */
    function blockParas(b) {
      const out = [];
      if (!b) return out;
      if (b.type === 'para') out.push(para(b.text));
      else if (b.type === 'subhead') {
        out.push(new Paragraph(Object.assign(basePara({ spacing: { before: sgap(160), after: gap(60) }, keepNext: true }), {
          children: [run(b.text, { bold: true, color: accentColor, size: Math.round(SIZE * 0.98) })]
        })));
      } else if (b.type === 'quote') {
        out.push(new Paragraph(Object.assign(basePara({ indent: { left: 400, right: 400 }, shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' } }), {
          children: [run(b.text, { color: '334155', italics: false })]
        })));
      } else if (b.type === 'note') {
        out.push(new Paragraph(Object.assign(basePara({ spacing: { before: sgap(60), after: gap(80) } }), {
          children: [
            run((b.label || 'تبصره') + ': ', { bold: true, color: accentColor, size: Math.round(SIZE * 0.88) }),
            run(b.text, { size: Math.round(SIZE * 0.93), color: '243B3A' })
          ]
        })));
      } else if (b.type === 'list') {
        (b.items || []).forEach((li, i) => {
          const marker = b.style === 'dash' ? '—' : (b.style === 'alpha' ? 'ابجد' : fa(i + 1) + ')');
          out.push(new Paragraph(Object.assign(basePara({ spacing: { after: gap(50) } }), {
            children: [
              run(marker + '  ', { bold: true, color: accentColor, size: Math.round(SIZE * 0.95) }),
              run(li.text, { size: Math.round(SIZE * 0.97) })
            ]
          })));
        });
      } else if (b.type === 'fields') {
        const items = b.items || [];
        const cols = Math.max(1, Math.min(3, b.columns || 2));
        for (let i = 0; i < items.length; i += cols) {
          const slice = items.slice(i, i + cols);
          const cells = slice.map((f) => new TableCell({
            borders: noBorders({ bottom: { color: '94A3B8', size: 2, style: BorderStyle.DOTTED, space: 0 } }),
            children: [new Paragraph({
              bidirectional: true, spacing: { after: gap(20), line: 260 },
              children: [
                run(f.label + ': ', { bold: true, color: '334155', size: Math.round(SIZE * 0.9) }),
                run(f.value || blank, { size: Math.round(SIZE * 0.93) }),
                ...(f.unit ? [run(' ' + f.unit, { size: Math.round(SIZE * 0.82), color: '64748B' })] : [])
              ]
            })]
          }));
          while (cells.length < cols) cells.push(new TableCell({ borders: noBorders(), children: [empty()] }));
          out.push(new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            visuallyRightToLeft: true,
            rows: [new TableRow({ children: cells })]
          }));
          out.push(new Paragraph({ spacing: { after: 20 }, children: [run('')] }));
        }
      } else if (b.type === 'table') {
        const rows = [];
        rows.push(new TableRow({
          children: (b.headers || []).map((h) => new TableCell({
            shading: { type: ShadingType.CLEAR, fill: 'F1F5F9', color: 'auto' },
            children: [new Paragraph({
              alignment: AlignmentType.CENTER, bidirectional: true, spacing: { after: 0 },
              children: [run(h, { bold: true, size: Math.round(SIZE * 0.88), color: accentColor })]
            })]
          }))
        }));
        (b.rows || []).forEach((r) => {
          rows.push(new TableRow({
            children: r.map((c) => new TableCell({
              children: [new Paragraph({
                bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 0 },
                children: [run(c || blank, { size: Math.round(SIZE * 0.88) })]
              })]
            }))
          }));
        });
        out.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          visuallyRightToLeft: true,
          rows
        }));
        out.push(new Paragraph({ spacing: { after: 120 }, children: [run('')] }));
      } else if (b.type === 'clause') {
        out.push(new Paragraph(Object.assign(basePara({ spacing: { after: gap(60) } }), {
          children: [
            run(b.label + ': ', { bold: true, color: accentColor }),
            run(b.text)
          ]
        })));
      }
      return out;
    }

    /* --- بخش‌ها --- */
    doc.sections.forEach((sec) => {
      if (sec.type === 'material') {
        children.push(new Paragraph({
          bidirectional: true, keepNext: true,
          spacing: { before: sgap(220), after: gap(80) },
          border: { bottom: { color: 'D9E7E4', size: 4, style: BorderStyle.SINGLE, space: 2 } },
          children: [
            run('ماده ' + fa(nums[sec.id]) + ' ـ ', { bold: true, color: accentColor, size: Math.round((m.headingSize || 14) * 2) }),
            run(sec.title, { bold: true, color: accentColor, size: Math.round((m.headingSize || 14) * 2) })
          ]
        }));
        (sec.body || []).forEach((b) => { blockParas(b).forEach((p) => children.push(p)); });
      } else if (sec.type === 'parties') {
        children.push(new Paragraph({
          bidirectional: true, keepNext: true, spacing: { before: 220, after: 80 },
          border: { bottom: { color: 'D9E7E4', size: 4, style: BorderStyle.SINGLE, space: 2 } },
          children: [run(sec.title, { bold: true, color: accentColor, size: Math.round((m.headingSize || 14) * 2) })]
        }));
        (sec.roles || []).forEach((r, i) => {
          children.push(new Paragraph(Object.assign(basePara({ spacing: { before: 100, after: 40 } }), {
            children: [run(fa(i + 1) + ') ' + r.label, { bold: true, color: '0B2E2B' })]
          })));
          children.push(new Paragraph(Object.assign(basePara({ indent: { right: 300 }, spacing: { after: 40 } }), {
            children: [run(r.name, { bold: true })]
          })));
          (r.fields || []).forEach((f) => {
            children.push(new Paragraph(Object.assign(basePara({ indent: { right: 300 }, spacing: { after: 20, line: 260 } }), {
              children: [
                run(f.label + ': ', { color: '475569', size: Math.round(SIZE * 0.92) }),
                run(f.value || '.............................', { size: Math.round(SIZE * 0.92) })
              ]
            })));
          });
          if (r.tagline) {
            children.push(new Paragraph(Object.assign(basePara({ indent: { right: 300 }, spacing: { after: 60 } }), {
              children: [run(r.tagline, { color: '475569', size: Math.round(SIZE * 0.9) })]
            })));
          }
        });
        (sec.notes || []).forEach((nt) => {
          children.push(new Paragraph(Object.assign(basePara({ spacing: { after: 60 } }), {
            children: [
              run((nt.label || 'تبصره') + ': ', { bold: true, color: accentColor, size: Math.round(SIZE * 0.9) }),
              run(nt.text, { size: Math.round(SIZE * 0.93) })
            ]
          })));
        });
      } else if (sec.type === 'custom' || sec.type === 'text') {
        if (sec.title) {
          children.push(new Paragraph({
            bidirectional: true, keepNext: true, spacing: { before: 220, after: 80 },
            border: { bottom: { color: 'D9E7E4', size: 4, style: BorderStyle.SINGLE, space: 2 } },
            children: [run((sec.noNumber ? '' : 'ماده ' + fa(nums[sec.id]) + ' ـ ') + sec.title, { bold: true, color: accentColor, size: Math.round((m.headingSize || 14) * 2) })]
          }));
        }
        (sec.body || []).forEach((b) => { blockParas(b).forEach((p) => children.push(p)); });
      } else if (sec.type === 'signatures') {
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER, bidirectional: true, spacing: { before: 300, after: 120 },
          children: [run(sec.title, { bold: true, color: accentColor, size: Math.round((m.headingSize || 14) * 2) })]
        }));
        const items = sec.items || [];
        for (let i = 0; i < items.length; i += 2) {
          const pair = items.slice(i, i + 2);
          const cells = pair.map((it) => new TableCell({
            borders: bordersBox('D7DEE7'),
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER, bidirectional: true, spacing: { after: 60 },
                children: [run(it.title, { bold: true, color: accentColor, size: Math.round(SIZE * 0.92) })]
              }),
              ...(it.intro ? [new Paragraph(Object.assign(basePara({}), {
                spacing: { after: 80, line: 230 },
                children: [run(it.intro, { size: Math.round(SIZE * 0.78), color: '475569' })]
              }))] : []),
              ...(it.fields || []).map((f) => {
                if (f.type === 'sign') {
                  return new Paragraph(Object.assign(basePara({ spacing: { before: 80, after: 40 } }), {
                    children: [run(f.label + ': ..................................', { size: Math.round(SIZE * 0.86), color: '475569' })]
                  }));
                }
                return new Paragraph(Object.assign(basePara({ spacing: { after: 30, line: 250 } }), {
                  children: [
                    run(f.label + ': ', { size: Math.round(SIZE * 0.84), color: '475569' }),
                    run(f.value || '..............................', { size: Math.round(SIZE * 0.86) })
                  ]
                }));
              })
            ]
          }));
          while (cells.length < 2) cells.push(new TableCell({ borders: bordersBox('FFFFFF'), children: [empty()] }));
          children.push(new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            visuallyRightToLeft: true,
            rows: [new TableRow({ children: cells })]
          }));
          children.push(new Paragraph({ spacing: { after: 80 }, children: [run('')] }));
        }
      } else if (sec.type === 'people') {
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER, bidirectional: true, spacing: { before: 260, after: 120 },
          children: [run(sec.title, { bold: true, color: accentColor, size: Math.round((m.headingSize || 14) * 2) })]
        }));
        const ppl = sec.people || [];
        for (let i = 0; i < ppl.length; i += 2) {
          const pair = ppl.slice(i, i + 2);
          const cells = pair.map((p) => new TableCell({
            borders: bordersBox('D7DEE7'),
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER, bidirectional: true, spacing: { after: 60 },
                children: [run(p.title, { bold: true, color: accentColor, size: Math.round(SIZE * 0.9) })]
              }),
              ...(p.fields || []).map((f) => new Paragraph(Object.assign(basePara({ spacing: { after: 30, line: 250 } }), {
                children: f.type === 'sign'
                  ? [run(f.label + ': ...........................', { size: Math.round(SIZE * 0.84), color: '475569' })]
                  : [
                    run(f.label + ': ', { size: Math.round(SIZE * 0.84), color: '475569' }),
                    run(f.value || '..............................', { size: Math.round(SIZE * 0.85) })
                  ]
              })))
            ]
          }));
          while (cells.length < 2) cells.push(new TableCell({ borders: bordersBox('FFFFFF'), children: [empty()] }));
          children.push(new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            visuallyRightToLeft: true,
            rows: [new TableRow({ children: cells })]
          }));
          children.push(new Paragraph({ spacing: { after: 80 }, children: [run('')] }));
        }
      }
    });

    if (m.footerText) {
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER, bidirectional: true, spacing: { before: 240 },
        border: { top: { color: 'E5EAF0', size: 4, style: BorderStyle.SINGLE, space: 4 } },
        children: [run(m.footerText, { size: 15, color: '94A3B8' })]
      }));
    }

    /* --- پاورقی صفحه --- */
    const footers = {};
    if (m.showPageNumbers) {
      footers.default = new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER, bidirectional: true,
          children: [
            run('صفحه ', { size: 15, color: '94A3B8' }),
            new TextRun({ children: [PageNumber.CURRENT], rightToLeft: true, font, size: 15, color: '94A3B8' }),
            run(' از ', { size: 15, color: '94A3B8' }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], rightToLeft: true, font, size: 15, color: '94A3B8' })
          ]
        })]
      });
    }

    const pageMargin = m.margins === 'narrow'
      ? { top: 700, bottom: 700, left: 800, right: 800 }
      : m.margins === 'wide'
        ? { top: 1600, bottom: 1400, left: 1500, right: 1500 }
        : { top: 1200, bottom: 1100, left: 1100, right: 1100 };

    const docxDoc = new Document({
      styles: {
        default: {
          document: {
            run: { font, size: SIZE, rightToLeft: true },
            paragraph: { alignment: AlignmentType.JUSTIFIED, bidirectional: true }
          }
        }
      },
      sections: [{
        properties: {
          page: {
            size: { width: m.paper === 'A5' ? 8391 : 11906, height: m.paper === 'A5' ? 11906 : 16838 },
            margin: pageMargin
          }
        },
        footers,
        children
      }]
    });

    const blob = await Packer.toBlob(docxDoc);
    downloadBlob(blob, safeName(m.title) + '-' + stamp() + '.docx');
    return true;
  }

  function noBorders(overrides) {
    const none = { style: 'nil', size: 0, color: 'auto' };
    return Object.assign({
      top: none, bottom: none, left: none, right: none,
      insideHorizontal: none, insideVertical: none
    }, overrides || {});
  }
  function bordersBox(color) {
    const b = { style: 'single', size: 4, color };
    return { top: b, bottom: b, left: b, right: b };
  }

  async function loadLogoBytes(src) {
    try {
      const res = await fetch(src);
      const buf = await res.arrayBuffer();
      return new Uint8Array(buf);
    } catch (e) { return null; }
  }
  async function imageDims(src, heightPx) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const ratio = img.naturalWidth / img.naturalHeight || 0.66;
        resolve({ w: Math.round(heightPx * ratio), h: heightPx });
      };
      img.onerror = () => resolve({ w: Math.round(heightPx * 0.66), h: heightPx });
      img.src = src;
    });
  }

  /* ---------- خروجی PDF (چاپ مرورگر — برداری و بی‌نقص فارسی) ---------- */
  function exportPDFPrint() {
    document.body.setAttribute('data-print', '1');
    const done = () => { document.body.removeAttribute('data-print'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => window.print(), 120);
    return true;
  }

  /* ---------- خروجی PDF (تصویری با html2canvas) ---------- */
  async function exportPDFImage(docEl, onProgress) {
    if (!window.html2canvas || !window.jspdf) throw new Error('کتابخانه PDF بارگذاری نشده است');
    const { jsPDF } = window.jspdf;
    const pages = docEl.querySelectorAll('.pg');
    const nodes = pages.length ? Array.from(pages) : [docEl.querySelector('.doc')];
    onProgress && onProgress(0, nodes.length);
    const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const canvas = await window.html2canvas(node, {
        scale: Math.min(2, window.devicePixelRatio || 1.6),
        useCORS: true, backgroundColor: '#ffffff', logging: false,
        windowWidth: node.scrollWidth, windowHeight: node.scrollHeight
      });
      const img = canvas.toDataURL('image/jpeg', 0.94);
      if (i > 0) pdf.addPage();
      const ratio = canvas.width / canvas.height;
      let w = pw, h = pw / ratio;
      if (h > ph) { h = ph; w = ph * ratio; }
      pdf.addImage(img, 'JPEG', (pw - w) / 2, 0, w, h, undefined, 'FAST');
      onProgress && onProgress(i + 1, nodes.length);
    }
    pdf.save(safeName(Store.doc.meta.title) + '-' + stamp() + '.pdf');
    return true;
  }

  /* ---------- HTML مستقل ---------- */
  async function toDataURL(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) return '';
      const blob = await res.blob();
      return await new Promise((resolve) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = () => resolve('');
        fr.readAsDataURL(blob);
      });
    } catch (e) { return ''; }
  }

  async function exportHTML(doc) {
    let cssText = '';
    // اول از CSS درون‌خطی (نسخه تک‌فایل) استفاده کن؛ در محیط سرور آن را واکشی کن
    if (window.__DOC_CSS__) {
      cssText = window.__DOC_CSS__;
    } else {
      try {
        const res = await fetch('src/css/doc.css');
        cssText = await res.text();
      } catch (e) { cssText = ''; }
    }

    const m = doc.meta;
    const fam = {
      vazirmatn: ['vazirmatn-regular', 'vazirmatn-bold'],
      sahel: ['sahel', 'sahel-bold'],
      samim: ['samim', 'samim-bold'],
      shabnam: ['shabnam', 'shabnam-bold'],
      naskh: ['noto-naskh-arabic', 'noto-naskh-arabic-bold'],
      lalezar: ['lalezar', 'lalezar']
    }[m.fontFamily] || ['vazirmatn-regular', 'vazirmatn-bold'];

    const base = 'src/fonts/';
    const faces = [];
    // فونت انتخاب‌شده + فونت بسمله
    const need = new Set([
      ...fam, 'noto-naskh-arabic', 'vazirmatn-regular', 'vazirmatn-bold'
    ]);
    for (const f of need) {
      // اول از داده درون‌خطی (نسخه تک‌فایل) استفاده کن؛ در غیر این صورت فایل را بخوان
      let d = (window.__FONT_DATA__ && window.__FONT_DATA__[f]) || '';
      if (!d) d = await toDataURL(base + f + '.woff2');
      if (!d) continue;
      const family = f.startsWith('vazirmatn') ? 'Vazirmatn' : f.startsWith('noto') ? 'NotoNaskh' : f.startsWith('lalezar') ? 'Lalezar' : f.split('-')[0];
      const weight = /bold/.test(f) ? 700 : 400;
      faces.push("@font-face{font-family:'" + family + "';src:url(" + d + ") format('woff2');font-weight:" + weight + ";font-display:swap}");
    }

    // لوگو
    let logoSrc = doc.meta.logo || '';
    if (logoSrc && !/^data:/.test(logoSrc)) {
      const d = await toDataURL(logoSrc);
      if (d) logoSrc = d;
    }

    // CSS کامل بدون @font-faceهای نسبی
    let css = cssText.replace(/@font-face\{[^}]*\}/g, '');
    css += '\nbody{background:#eef2f6;padding:18px;margin:0;display:flex;flex-direction:column;align-items:center}\n';

    const docCopy = JSON.parse(JSON.stringify(doc));
    docCopy.meta.logo = logoSrc;

    // ساخت HTML: نسخه پیوسته صفحه‌بندی‌شده (هر بخش در یک .doc)
    const html = DocRender.standalone(docCopy, { css: css, fontBase: base, faces: faces.join('\n') });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    downloadBlob(blob, safeName(doc.meta.title) + '-' + stamp() + '.html');
    return true;
  }

  /* ---------- JSON ---------- */
  function exportJSONFile() {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, safeName(Store.doc.meta.title) + '-' + stamp() + '.json');
    return true;
  }

  /* ---------- TXT / متن ساده ---------- */
  function plainText(doc) {
    const out = [];
    const m = doc.meta;
    if (m.showBasmala) out.push(m.basmala || 'بسمه تعالی', '');
    if (m.title) out.push(m.title, '');
    if (m.preamble) out.push(m.preamble, '');
    let n = 0;
    doc.sections.forEach((s) => {
      if (s.type === 'material') {
        n++;
        out.push('', 'ماده ' + FA.toFa(n) + ' ـ ' + s.title, '');
        (s.body || []).forEach((b) => {
          if (b.type === 'para' || b.type === 'subhead') out.push(b.text);
          else if (b.type === 'note') out.push((b.label || 'تبصره') + ': ' + b.text);
          else if (b.type === 'list') (b.items || []).forEach((li, i) => out.push('  ' + FA.toFa(i + 1) + ') ' + li.text));
          else if (b.type === 'fields') (b.items || []).forEach((f) => out.push(f.label + ': ' + (f.value || '....................') + (f.unit ? ' ' + f.unit : '')));
          else if (b.type === 'table') {
            (b.headers || []).length && out.push((b.headers || []).join(' | '));
            (b.rows || []).forEach((r) => out.push(r.join(' | ')));
          } else if (b.type === 'clause') out.push(b.label + ': ' + b.text);
        });
      } else if (s.type === 'parties') {
        out.push('', s.title, '');
        (s.roles || []).forEach((r) => {
          out.push(r.label + ': ' + r.name);
          (r.fields || []).forEach((f) => out.push('  ' + f.label + ': ' + (f.value || '....................')));
          if (r.tagline) out.push('  ' + r.tagline);
        });
        (s.notes || []).forEach((nt) => out.push((nt.label || 'تبصره') + ': ' + nt.text));
      } else if (s.type === 'signatures') {
        out.push('', s.title, '');
        (s.items || []).forEach((it) => {
          out.push(it.title, it.intro || '');
          (it.fields || []).forEach((f) => out.push(f.label + ': ' + (f.value || (f.type === 'sign' ? '....................' : ''))));
        });
      } else if (s.type === 'people') {
        out.push('', s.title, '');
        (s.people || []).forEach((p) => {
          out.push(p.title);
          (p.fields || []).forEach((f) => out.push(f.label + ': ' + (f.value || '....................')));
        });
      } else if (s.type === 'custom' || s.type === 'text') {
        if (s.title) out.push('', s.title, '');
        (s.body || []).forEach((b) => out.push(b.text || ''));
      }
    });
    return out.join('\n');
  }

  function exportTXT(doc) {
    const blob = new Blob(['\ufeff' + plainText(doc)], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, safeName(doc.meta.title) + '-' + stamp() + '.txt');
    return true;
  }

  /* ---------- کپی به کلیپ‌بورد ---------- */
  async function copyText(doc) {
    try {
      await navigator.clipboard.writeText(plainText(doc));
      return true;
    } catch (e) { return false; }
  }

  window.Exporter = {
    exportWord, exportPDFPrint, exportPDFImage, exportHTML, exportJSONFile, exportTXT,
    copyText, plainText, downloadBlob, safeName, themeAccent
  };
})();
