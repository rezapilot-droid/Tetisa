/* ============================================================
   صفحه‌بند اختصاصی (بدون وابستگی) — تقسیم دقیق سند روی صفحات A4
   ============================================================ */
(function () {
  'use strict';

  const SIZES = {
    A4: { w: 210, h: 297 },
    A5: { w: 148, h: 210 },
    Letter: { w: 215.9, h: 279.4 }
  };
  const MARGINS = { narrow: 14, normal: 18, wide: 26 };

  const esc = (s) => DocRender.esc(s);
  const docMark = (m) => (m && m.title) || ((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.docMark) || 'قرارداد');

  function pageSize(meta) { return SIZES[meta.paper] || SIZES.A4; }
  function margin(meta) { return MARGINS[meta.margins] || 18; }

  /* ساخت اسکلت یک صفحه */
  function makePage(doc, opts) {
    const m = doc.meta;
    const size = pageSize(m);
    const pad = margin(m);
    const pg = document.createElement('div');
    pg.className = 'pg';
    pg.style.width = size.w + 'mm';
    pg.style.height = size.h + 'mm';

    const inner = document.createElement('div');
    inner.className = 'doc paged-page';
    inner.setAttribute('data-theme', m.theme || 'judicial');
    inner.setAttribute('data-paper', m.paper || 'A4');
    inner.style.padding = pad + 'mm ' + pad + 'mm';
    // متغیرهای ظاهری سند (فونت، اندازه، فاصله خطوط، رنگ و ...) روی هر صفحه اعمال شود
    const fontDef = (DocRender.FONTS && DocRender.FONTS[m.fontFamily]) || null;
    inner.style.setProperty('--doc-font', "'" + ((fontDef && fontDef.css) || 'Vazirmatn') + "'");
    inner.style.setProperty('--doc-fs', (m.fontSize || 12) + 'pt');
    inner.style.setProperty('--doc-lh', String(m.lineHeight || 1.95));
    inner.style.setProperty('--doc-align', m.textAlign || 'justify');
    inner.style.setProperty('--doc-ls', (m.letterSpacing || 0) + 'px');
    inner.style.setProperty('--doc-heading', (m.headingSize || 14) + 'pt');
    inner.style.setProperty('--doc-gap', String(m.paraGap || 1));
    inner.style.setProperty('--doc-sec-gap', String(m.secGap || 1));
    if (m.accent) inner.style.setProperty('--doc-accent', m.accent);
    if (m.textColor) inner.style.setProperty('--doc-ink', m.textColor);
    pg.appendChild(inner);

    if (opts && opts.cover) {
      inner.classList.add('cover-page');
      inner.innerHTML = opts.cover;
      return { pg, inner, body: null, footer: null, runHead: null };
    }

    // واترمارک
    if (m.watermark) {
      const wm = document.createElement('div');
      wm.className = 'watermark';
      wm.style.opacity = (m.watermarkOpacity || 0.06);
      wm.textContent = m.watermark;
      inner.appendChild(wm);
    }

    const frame = document.createElement('div');
    frame.className = 'page-frame';
    inner.appendChild(frame);

    // سربرگ اجرایی صفحات بعدی
    const runHead = document.createElement('div');
    runHead.className = 'pg-run-head';
    if (!(opts && opts.first)) {
      runHead.innerHTML = '<span class="rh-title">' + esc(m.title || '') + '</span>' +
        '<span class="rh-rule"></span>' +
        (m.showOrgLine && m.orgLine ? '<span class="rh-org">' + esc(m.orgLine) + '</span>' : '');
    }
    frame.appendChild(runHead);

    const body = document.createElement('main');
    body.className = 'doc-body pg-body';
    frame.appendChild(body);

    const footer = document.createElement('div');
    footer.className = 'pg-foot';
    // ارتفاع پاورقی از ابتدا رزرو می‌شود تا اندازه‌گیری صفحه‌بندی دقیق باشد
    footer.innerHTML = '<span class="pf-text">&#8203;</span><span class="pf-spacer"></span>' +
      (m.showFooterRule ? '<span class="pf-mark">' + esc(docMark(m)) + '</span>' : '') +
      '<span class="pf-spacer"></span><span class="pf-page"><span>صفحه</span> <b>۱</b> <span>از</span> <b>۱</b></span>';
    frame.appendChild(footer);

    return { pg, inner, frame, body, footer, runHead };
  }

  function isOverflow(p) {
    const b = p.body;
    if (!b) return false;
    const limit = b.clientHeight;
    // حاشیه اطمینان ۲px تا خطاهای گردکردن زیرپیکسلی باعث سرریز واقعی نشوند
    if (b.scrollHeight > limit + 1) return true;
    const base = b.getBoundingClientRect();
    let maxBottom = 0;
    for (let i = 0; i < b.children.length; i++) {
      const el = b.children[i];
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      const bottom = r.bottom - base.top;
      if (bottom > maxBottom) maxBottom = bottom;
    }
    return maxBottom > limit + 1;
  }

  /* قابلیت شکستن یک بلوک به اجزا */
  function splitPlan(node) {
    if (!node || node.nodeType !== 1) return null;
    // بلوک‌های امضا و شهود به‌صورت اتمی نگه داشته می‌شوند (هیچ‌گاه شکسته نمی‌شوند)
    if (node.matches('.sigs, .people')) return null;
    if (node.matches('.tbl-wrap')) {
      const table = node.querySelector('table');
      const tb = table && table.tBodies[0];
      if (!tb || tb.children.length < 2) return null;
      return {
        kind: 'table', children: Array.from(tb.children),
        wrap: () => { const w = node.cloneNode(true); const b = w.querySelector('tbody'); if (b) b.innerHTML = ''; return w; },
        target: (w) => w.querySelector('tbody')
      };
    }
    if (node.matches('.lst')) {
      const kids = Array.from(node.children);
      if (kids.length < 2) return null;
      return { kind: 'list', children: kids, wrap: () => node.cloneNode(false), target: (w) => w };
    }
    if (node.matches('.sec')) {
      const kids = Array.from(node.children).filter((c) => !c.matches('.sig-head, .mat-head'));
      if (kids.length < 1) return null;
      const head = node.querySelector(':scope > .mat-head, :scope > .sig-head');
      return {
        kind: 'block', children: kids, head,
        wrap: () => { const w = node.cloneNode(false); if (head) w.appendChild(head.cloneNode(true)); return w; },
        target: (w) => w
      };
    }
    return null;
  }

  function makeHost() {
    const host = document.createElement('div');
    host.className = 'pagination-host';
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
    return host;
  }

  function coverHtml(doc) {
    const m = doc.meta;
    return '<div class="cover-inner">' +
      (m.showLogo && m.logo ? '<img src="' + esc(m.logo) + '" alt="نشان" class="cover-logo">' : '') +
      (m.showBasmala ? '<div class="cover-basmala">' + esc(m.basmala || 'بسمه تعالی') + '</div>' : '') +
      '<div class="cover-title">' + esc(m.title || '') + '</div>' +
      (m.subtitle ? '<div class="cover-sub">' + esc(m.subtitle) + '</div>' : '') +
      '<div class="cover-meta"><div>' + esc(m.docNo ? 'شماره: ' + m.docNo : '') + '</div><div>' + esc(m.docDate ? 'تاریخ: ' + m.docDate : '') + '</div></div>' +
      '</div>';
  }

  /* ------------- صفحه‌بندی ------------- */
  function paginateOnce(doc, tight) {
    const m = doc.meta;
    const host = makeHost();
    const pages = [];

    if (m.showCover) pages.push(makePage(doc, { cover: coverHtml(doc) }));

    function newPage(first) {
      const p = makePage(doc, { first: !!first });
      if (tight) p.pg.setAttribute('data-tight', '1');
      host.appendChild(p.pg);
      pages.push(p);
      return p;
    }

    let cur = newPage(true);

    /* ۱) سربرگ + فهرست روی صفحه اول */
    const startHtml = document.createElement('div');
    startHtml.innerHTML = DocRender.renderHead(doc) + (m.showToc ? DocRender.renderToc(doc, DocRender.numbering(doc)) : '');
    while (startHtml.firstChild) {
      cur.body.appendChild(startHtml.firstChild);
      if (isOverflow(cur) && cur.body.children.length > 1) {
        const last = cur.body.lastElementChild;
        cur.body.removeChild(last);
        cur = newPage(false);
        cur.body.appendChild(last);
      }
    }

    /* ۲) صف اتم‌ها */
    const sectionsRoot = document.createElement('div');
    sectionsRoot.innerHTML = DocRender.renderBody(doc);
    const sectionEls = Array.from(sectionsRoot.children);

    const queue = [];
    sectionEls.forEach((secEl) => {
      const kids = Array.prototype.slice.call(secEl.children);
      if (!kids.length) { queue.push({ secEl, node: secEl, empty: true }); return; }
      kids.forEach((k, i) => {
        // جداسازی اتم از بخش منبع (تا که بخش‌های ناتمام در سنجش ارتفاع اثری نداشته باشند)
        queue.push({ secEl, node: k, isHead: i === 0 && (k.matches('.mat-head') || k.matches('.sig-head')) });
      });
      // بخش منبع دیگر لازم نیست
      // توجه: secEl فقط برای ساخت اتم‌ها استفاده شد؛ در sectionsRoot نگه داشته می‌شود
    });

    let carryHead = null;   // سربرگ ماده‌ای که باید به صفحه بعد منتقل شود
    let lastSecId = null;

    function fragFor(page, secEl) {
      const id = secEl.getAttribute('data-sec') || secEl.getAttribute('data-frag');
      // اگر این بخش روی همین صفحه رَپر دارد، همان را استفاده کن
      const existing = Array.prototype.find.call(
        page.body.children,
        (el) => el.classList.contains('sec') && (el.getAttribute('data-frag') === id || el.getAttribute('data-sec') === id)
      );
      if (existing) return existing;
      const frag = secEl.cloneNode(false);
      frag.innerHTML = '';
      frag.classList.add('sec-frag');
      frag.removeAttribute('data-sec');
      frag.setAttribute('data-frag', id);
      page.body.appendChild(frag);
      return frag;
    }

    function pruneEmptySections(page) {
      Array.from(page.body.querySelectorAll(':scope > .sec')).forEach((s) => {
        if (!s.children.length) s.remove();
      });
    }

    function fragOnPage(page, secEl) {
      return fragFor(page, secEl);
    }

    function placeAtom(page, atom) {
      // هرگز خود بخش منبع را منتقل نکن؛ همیشه رَپر تازه بساز
      const frag = fragOnPage(page, atom.secEl);
      const isNewSec = frag.getAttribute('data-sec') !== lastSecId;
      // اگر اتم، سرآغاز یک بخش جدید است و «سربرگ معوق» داریم، اول آن را بگذار
      if (carryHead && isNewSec) {
        frag.appendChild(carryHead);
        carryHead = null;
      }
      frag.appendChild(atom.node);
      lastSecId = atom.secEl.getAttribute('data-sec');
      return frag;
    }

    let guard = 0;
    while (queue.length && guard++ < 6000) {
      const atom = queue.shift();

      if (atom.empty) {
        if (atom.secEl.parentNode !== cur.body) {
          const f = fragOnPage(cur, atom.secEl);
          f.appendChild(atom.secEl.cloneNode(true));
        }
        continue;
      }

      placeAtom(cur, atom);
      if (!isOverflow(cur)) continue;
      // اندازه‌گیری مجدد برای پایداری (رفع جابه‌جایی چیدمان)
      void cur.body.offsetHeight;

      // ---------- سرریز ----------
      const frag = cur.body.lastElementChild;
      const justPlaced = frag && frag.contains(atom.node);

      // (۱) اتم، سربرگ یک ماده است: اگر در انتهای صفحه تنها می‌ماند، به صفحه بعد ببر
      if (justPlaced && atom.isHead) {
        // اگر سربرگ تنها نیست (محتوا بعد از آن هست) نیازی به جابه‌جایی نیست
        if (frag.children.length > 1) {
          // رها کن؛ پاک‌سازی نهایی سربرگ‌های انتهایی را منتقل می‌کند
          continue;
        }
        frag.removeChild(atom.node);
        let emptied = false;
        if (!frag.children.length) { frag.remove(); emptied = true; }
        if (!cur.body.children.length) {
          // صفحه خالی است؛ اجبار
          const f2 = fragOnPage(cur, atom.secEl);
          f2.appendChild(atom.node);
        } else {
          cur = newPage(false);
          const f2 = fragOnPage(cur, atom.secEl);
          f2.appendChild(atom.node);
        }
        carryHead = null;
        continue;
      }

      // (۲) اتم معمولی: از صفحه بردار
      if (justPlaced) {
        frag.removeChild(atom.node);
        if (!frag.children.length) frag.remove();
      }

      pruneEmptySections(cur);
      const pageHasContent = cur.body.children.length > 0;

      if (!pageHasContent) {
        // صفحه خالی: اتم را دوباره بگذار و اگر باز سرریز کرد، بشکن
        placeAtom(cur, atom);
        if (isOverflow(cur)) {
          const ok = trySplitHere(atom);
          if (!ok) { /* اجبار: همان‌جا بماند */ }
        }
        continue;
      }

      // (۳) صفحه محتوا دارد → تلاش برای شکستن/جای‌دادن در فضای باقی‌مانده
      {
        const okSplit = trySplitHere(atom);
        if (okSplit) continue;
      }

      // (۴) نشد → صفحه جدید
      cur = newPage(false);
      placeAtom(cur, atom);
      if (isOverflow(cur)) {
        // روی صفحه تازه هم جا نشد → بشکن (اگر ممکن بود) وگرنه اجبار
        const frag2 = cur.body.lastElementChild;
        if (frag2 && frag2.contains(atom.node) && frag2.children.length === 1) {
          frag2.removeChild(atom.node);
          if (!frag2.children.length) frag2.remove();
          const ok = trySplitHere(atom);
          if (!ok) placeAtom(cur, atom);
        }
      }
    }

    /* ---------- شکستن محتوا روی صفحه ---------- */

    /* یک بلوک/بخش را روی صفحه می‌چیند؛ هرچه جا نشد را به «چند» صفحه بعد می‌برد.
       خروجی true: حداقل بخشی جا شد و ادامه مدیریت شد. */
    function flowNode(page, secEl, node, plan) {
      // ساخت رَپر روی صفحه
      let holder = fragOnPage(page, secEl);
      let wrap = plan ? plan.wrap() : node;
      let target = plan ? plan.target(wrap) : null;

      if (!plan) {
        // بدون شکستن: یک‌جا بگذار
        holder.appendChild(node);
        return holder;
      }

      holder.appendChild(wrap);
      const kids = plan.children;
      let i = 0;
      // صفحه جاری
      while (i < kids.length) {
        target.appendChild(kids[i]);
        if (isOverflow(page)) {
          target.removeChild(kids[i]);
          if (target.children.length === 0) {
            // صفحه خالی است و حتی یک جزء جا نمی‌شود → اجبار
            target.appendChild(kids[i]);
            i++;
            continue;
          }
          break;
        }
        i++;
      }
      // ادامه در صفحه‌های بعد
      while (i < kids.length) {
        cur = newPage(false);
        holder = fragOnPage(cur, secEl);
        wrap = plan.wrap();
        target = plan.target(wrap);
        holder.appendChild(wrap);
        let progressed = false;
        while (i < kids.length) {
          target.appendChild(kids[i]);
          if (isOverflow(cur)) {
            target.removeChild(kids[i]);
            if (target.children.length === 0) {
              // اجبار روی صفحه خالی
              target.appendChild(kids[i]); i++; progressed = true; continue;
            }
            break;
          }
          i++; progressed = true;
        }
        if (!progressed) break; // جلوگیری از حلقه بی‌پایان
      }
      return true;
    }

    /* تلاش برای شکستن اتم روی صفحه جاری */
    function trySplitHere(atom) {
      // ۱) خود بلوک قابل شکستن است؟
      let plan = splitPlan(atom.node);
      if (plan) {
        // حذف بلوک از صفحه
        if (atom.node.parentNode) atom.node.parentNode.removeChild(atom.node);
        return flowNode(cur, atom.secEl, atom.node, plan);
      }
      // ۲) بخش دربرگیرنده قابل شکستن است؟
      const wrapEl = atom.node.parentNode;
      if (wrapEl && wrapEl.classList && wrapEl.classList.contains('sec') &&
          !wrapEl.classList.contains('signatures') && !wrapEl.classList.contains('people-sec')) {
        if (isOverflow(cur)) {
          // از انتها بردار تا جا شود
          const moved = [];
          while (isOverflow(cur) && wrapEl.children.length > 1) {
            const last = wrapEl.lastElementChild;
            wrapEl.removeChild(last);
            moved.unshift(last);
          }
          if (isOverflow(cur)) { moved.forEach((m) => wrapEl.appendChild(m)); return false; }
          if (!moved.length) return true;
          let idx = 0;
          while (idx < moved.length) {
            cur = newPage(false);
            const f2 = fragOnPage(cur, atom.secEl);
            let progressed = false;
            while (idx < moved.length) {
              f2.appendChild(moved[idx]);
              if (isOverflow(cur)) {
                f2.removeChild(moved[idx]);
                if (!f2.children.length) { f2.appendChild(moved[idx]); idx++; progressed = true; continue; }
                break;
              }
              idx++; progressed = true;
            }
            if (!progressed) break;
          }
          return true;
        }
      }
      return false;
    }

    /* جمع‌کردن فاصله‌های صفحاتی که سرریز ریز دارند — با اعمال و اندازه‌گیری مجدد */
    for (let pi = 0; pi < pages.length; pi++) {
      const pg = pages[pi];
      if (!pg.body) continue;
      if (!isOverflow(pg)) continue;
      pg.pg.setAttribute('data-tight', '1');
      // اجبار به محاسبه مجدد چیدمان
      void pg.body.offsetHeight;
      if (!isOverflow(pg)) continue;
      // اگر هنوز سرریز دارد، محتوای اضافی را به صفحه بعد منتقل کن
      let safety = 0;
      while (isOverflow(pg) && safety++ < 10) {
        const blocks = Array.from(pg.body.children);
        if (blocks.length < 2) break;
        const lastSec = blocks[blocks.length - 1];
        if (lastSec.classList.contains('signatures') || lastSec.classList.contains('people-sec')) break;
        const lastKid = lastSec.lastElementChild;
        if (!lastKid) { lastSec.remove(); continue; }
        let next = pages[pi + 1];
        if (!next || !next.body) next = newPage(false);
        const holder = fragOnPage(next, lastSec);
        next.body.insertBefore(holder, next.body.firstChild);
        holder.insertBefore(lastKid, holder.firstChild);
        if (!lastSec.children.length) lastSec.remove();
      }
    }

    // اعتبارسنجی نهایی با اجبار به محاسبه مجدد چیدمان
    pages.forEach((p) => { if (p.body) void p.body.offsetHeight; });
    /* پاک‌سازی نهایی: هر صفحه‌ای که سرریز دارد، «سربرگ ماده» بعدی را به صفحه بعد ببرد (نه محتوای قبلی) */
    for (let pi = 0; pi < pages.length; pi++) {
      const pg = pages[pi];
      if (!pg.body) continue;
      let safety = 0;
      while (isOverflow(pg) && safety++ < 40) {
        const blocks = Array.from(pg.body.children);
        if (blocks.length < 2) {
          /* صفحه فقط یک بخش دارد و همان یک بخش هم سرریز کرده است
             («سرریز ذاتی»). آخرین جزء آن بخش را — به‌ترتیب — به ابتدای
             صفحهٔ بعد منتقل می‌کنیم تا صفحه از سرریز بیرون بیاید. */
          const solo = blocks[0];
          if (!solo || solo.classList.contains('signatures') || solo.classList.contains('people-sec')) break;
          if (solo.children.length < 2) break;
          let next = pages[pi + 1];
          if (!next || !next.body) next = newPage(false);
          const sid = solo.getAttribute('data-frag');
          let holder = Array.prototype.find.call(
            next.body.children,
            (el) => el.classList.contains('sec') && el.getAttribute('data-frag') === sid
          );
          if (!holder) {
            holder = solo.cloneNode(false);
            holder.innerHTML = '';
            holder.classList.add('sec-frag');
            holder.setAttribute('data-frag', sid);
            next.body.insertBefore(holder, next.body.firstChild);
          }
          // «نگه‌داشتن سربرگ با محتوا»: اگر جزءِ انتقالی سربرگ نبود و سربرگ بالای
          // همین صفحه تنها می‌ماند، سربرگ هم همراه آن به صفحهٔ بعد می‌رود.
          const kid = solo.lastElementChild;
          solo.removeChild(kid);
          if (solo.children.length === 1 && solo.firstElementChild.matches('.mat-head, .sig-head')) {
            const head = solo.firstElementChild;
            solo.removeChild(head);
            holder.insertBefore(head, holder.firstChild);
          }
          holder.insertBefore(kid, holder.firstChild);
          if (!solo.children.length) solo.remove();
          continue;
        }
        const lastSec = blocks[blocks.length - 1];
        // اگر بلوک انتهایی «اتمی» است (امضا/شهود) و تنها بلوک صفحه نیست، کل آن را به صفحه بعد ببر
        if (lastSec.classList.contains('signatures') || lastSec.classList.contains('people-sec')) {
          let next = pages[pi + 1];
          if (!next || !next.body) next = newPage(false);
          next.body.insertBefore(lastSec, next.body.firstChild);
          continue;
        }
        const kids = Array.from(lastSec.children);
        if (!kids.length) { lastSec.remove(); continue; }
        const firstKid = kids[0];
        const isHead = firstKid.matches('.mat-head, .sig-head');
        if (isHead && kids.length === 1) {
          // سربرگ تنها در انتصاب صفحه → کل بخش را به صفحه بعد ببر
          let next = pages[pi + 1];
          if (!next || !next.body) next = newPage(false);
          const holder = fragOnPage(next, lastSec);
          next.body.insertBefore(holder, next.body.firstChild);
          holder.appendChild(firstKid);
          lastSec.remove();
          continue;
        }
        // انتقال آخرین بلوک انتهایی به صفحه بعد (فقط اگر ترتیب شکسته نشود)
        let next = pages[pi + 1];
        if (!next || !next.body) next = newPage(false);
        const holder = fragOnPage(next, lastSec);
        next.body.insertBefore(holder, next.body.firstChild);
        const movedKid = lastSec.lastElementChild;
        holder.insertBefore(movedKid, holder.firstChild);
        if (!lastSec.children.length) lastSec.remove();
        if (!holder.children.length) holder.remove();
      }
    }

    /* کنترل یتیمی سربرگ: «سربرگ ماده/امضا» یا «عنوان فرعی»ی که تنها در
       انتهای صفحه مانده است، به ابتدای صفحهٔ بعد منتقل می‌شود (فقط همان
       عنصر، نه کل بخش). */
    for (let pi = 0; pi < pages.length; pi++) {
      const pg = pages[pi];
      if (!pg.body) continue;
      const blocks = Array.from(pg.body.children);
      if (!blocks.length) continue;
      const last = blocks[blocks.length - 1];
      const kids = Array.from(last.children);
      if (!kids.length) continue;
      const tail = kids[kids.length - 1];
      const loneHead = kids.length === 1 && tail.matches('.mat-head, .sig-head');
      const orphanSub = kids.length > 1 && tail.matches('.subhead');
      if (!loneHead && !orphanSub) continue;
      // صفحهٔ بعد (اگر نبود، بساز؛ صفحهٔ جلد را رد نکن چون جلد همیشه اول است)
      let next = pages[pi + 1];
      if (!next || !next.body) next = newPage(false);
      // رَپر همان بخش را در ابتدای صفحهٔ بعد پیدا/بساز
      const sid = last.getAttribute('data-frag');
      let holder = sid ? Array.prototype.find.call(
        next.body.children,
        (el) => el.classList.contains('sec') && el.getAttribute('data-frag') === sid
      ) : null;
      if (!holder) {
        holder = last.cloneNode(false);
        holder.innerHTML = '';
        holder.classList.add('sec-frag');
        if (sid) holder.setAttribute('data-frag', sid);
        next.body.insertBefore(holder, next.body.firstChild);
      }
      last.removeChild(tail);
      holder.insertBefore(tail, holder.firstChild);
      if (!last.children.length) last.remove();
    }

    /* پس‌پردازش: جابه‌جایی سربرگ/عنوان تنها ممکن است صفحهٔ مقصد را کمی
       سرریز کند. اینجا با همان منطق پیشین (انتقال آخرین جزء بخش به
       صفحهٔ بعد) تا رفع کامل سرریز ادامه می‌دهیم. */
    for (let pi = 0; pi < pages.length; pi++) {
      const pg = pages[pi];
      if (!pg.body) continue;
      let guard2 = 0;
      while (isOverflow(pg) && guard2++ < 20) {
        const blocks = Array.from(pg.body.children);
        const last = blocks[blocks.length - 1];
        if (!last) break;
        if (last.classList.contains('signatures') || last.classList.contains('people-sec')) {
          /* بلوک امضا/شهود اتمی است: اگر با بقیهٔ صفحه جا نمی‌شود و تنها
             بلوک صفحه نیست، کل آن به صفحهٔ بعد می‌رود. */
          if (blocks.length < 2) break;
          let np = pages[pi + 1];
          if (!np || !np.body) np = newPage(false);
          np.body.insertBefore(last, np.body.firstChild);
          continue;
        }
        if (last.children.length < 2) break;
        let next = pages[pi + 1];
        if (!next || !next.body) next = newPage(false);
        const sid = last.getAttribute('data-frag');
        let holder = sid ? Array.prototype.find.call(
          next.body.children,
          (el) => el.classList.contains('sec') && el.getAttribute('data-frag') === sid
        ) : null;
        if (!holder) {
          holder = last.cloneNode(false);
          holder.innerHTML = '';
          holder.classList.add('sec-frag');
          if (sid) holder.setAttribute('data-frag', sid);
          next.body.insertBefore(holder, next.body.firstChild);
        }
        const kid = last.lastElementChild;
        last.removeChild(kid);
        // سربرگ تنها نماند
        if (last.children.length === 1 && last.firstElementChild.matches('.mat-head, .sig-head')) {
          const head = last.firstElementChild;
          last.removeChild(head);
          holder.insertBefore(head, holder.firstChild);
        }
        // «عنوان فرعی» تازه‌آشکارشده هم همراه محتوایش برود (عنوان بی‌محتوا نماند)
        const newTail = last.lastElementChild;
        if (newTail && newTail.matches('.subhead') && last.children.length > 1) {
          last.removeChild(newTail);
          holder.insertBefore(newTail, holder.firstChild);
        }
        holder.insertBefore(kid, holder.firstChild);
        if (!last.children.length) last.remove();
      }
    }

    // شماره‌گذاری و پاورقی
    const totalPages = pages.filter((p) => p.footer).length;
    let n = 0;
    pages.forEach((p) => {
      if (!p.footer) return;
      n++;
      setFooter(p, n, totalPages, m);
      p.pg.setAttribute('data-page', n);
    });

    const overflow = pages.some((p) => p.body && isOverflow(p));
    const out = pages.map((p) => p.pg);
    out.forEach((el) => el.remove());   // جدا کردن از میزبان پیش از حذف آن
    host.remove();
    return { pages: out, overflow: overflow };
  }

  /* پوشش دوپاسه: ابتدا با فاصله عادی؛ اگر سرریزی ماند، با فاصله فشرده از نو */
  function paginate(doc, forceTight) {
    if (forceTight) return paginateOnce(doc, true).pages;
    const first = paginateOnce(doc, false);
    if (!first.overflow) return first.pages;
    return paginateOnce(doc, true).pages;
  }

  function setFooter(p, num, total, m) {
    let h = '';
    if (m.footerText) h += '<span class="pf-text">' + esc(m.footerText) + '</span>';
    h += '<span class="pf-spacer"></span>';
    if (m.showFooterRule) h += '<span class="pf-mark">' + esc(docMark(m)) + '</span>';
    h += '<span class="pf-spacer"></span>';
    if (m.showPageNumbers) {
      h += '<span class="pf-page"><span>صفحه</span> <b>' + FA.toFa(num) + '</b> <span>از</span> <b>' + FA.toFa(total) + '</b></span>';
    }
    p.footer.innerHTML = h;
  }

  window.Paginator = { paginate, pageSize, margin, SIZES, MARGINS };
})();
