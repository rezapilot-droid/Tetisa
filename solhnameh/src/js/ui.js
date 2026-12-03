/* ============================================================
   رابط کاربری: ریبون، پنل‌ها، ویرایشگرها، بوم و صفحه‌بندی
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = DocRender.esc;
  const icon = ICONS.icon;
  const I = (n, c) => icon(n, c);

  const UI = {
    ui: null,           // تنظیمات رابط
    zoom: 1, fit: true,
    selected: null,     // شناسه بخش انتخاب‌شده
    editMode: true,
    pages: 0,
    paginating: false,
    pagedPreview: null,
    lastPageHTML: ''
  };

  /* ============================================================
     ذخیره تنظیمات رابط
     ============================================================ */
  function saveUI() {
    try { localStorage.setItem(((window.APP_CONFIG || {}).storageKey || 'mbayee') + '.ui.v1', JSON.stringify(UI.ui)); } catch (e) {}
  }

  /* ============================================================
     Toast
     ============================================================ */
  let toastWrap;
  function toast(msg, kind, ms) {
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'toast-wrap';
      document.body.appendChild(toastWrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    const ic = kind === 'ok' ? 'check' : kind === 'err' ? 'warning' : kind === 'warn' ? 'info' : 'info';
    el.innerHTML = I(ic) + '<span>' + esc(msg) + '</span>';
    toastWrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .3s, transform .3s';
      el.style.opacity = '0'; el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 320);
    }, ms || 2600);
  }

  /* ============================================================
     منو کشویی ساده
     ============================================================ */
  let openMenu = null;
  function menu(anchor, items) {
    closeMenu();
    const m = document.createElement('div');
    m.className = 'menu open';
    items.forEach((it) => {
      if (it.sep) { const s = document.createElement('div'); s.className = 'sep'; m.appendChild(s); return; }
      if (it.label) { const l = document.createElement('div'); l.className = 'mlabel'; l.textContent = it.label; m.appendChild(l); return; }
      const b = document.createElement('button');
      if (it.danger) b.className = 'danger';
      b.innerHTML = (it.icon ? I(it.icon) : '') + '<span>' + esc(it.text) + '</span>' + (it.kbd ? '<kbd>' + esc(it.kbd) + '</kbd>' : '');
      b.onclick = (e) => { e.stopPropagation(); closeMenu(); it.onClick && it.onClick(e); };
      m.appendChild(b);
    });
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect();
    const mw = 220;
    let left = r.left;
    if (left + mw > window.innerWidth - 8) left = window.innerWidth - mw - 8;
    m.style.left = Math.max(8, left) + 'px';
    const mh = m.offsetHeight;
    let top = r.bottom + 4;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    m.style.top = top + 'px';
    m.style.minWidth = mw + 'px';
    openMenu = m;
    setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
    return m;
  }
  function closeMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }

  /* ============================================================
     ساختار HTML اولیه
     ============================================================ */
  function buildShell(root) {
    const d = () => Store.doc;
    const C = window.APP_CONFIG || {};
    const brand = C.brand || {};
    root.innerHTML = `
      <div class="app-shell" data-x="1">
        <div class="splash" id="splash">
          <div>
            <div class="sp-mark">${esc(brand.mark || 'م')}</div>
            <div class="sp-t">${esc(brand.splashTitle || 'سامانه صلح‌نامه‌نویس حرفه‌ای')}</div>
            <div class="sp-s">${esc(brand.splashSub || 'در حال آماده‌سازی سند و قالب‌ها…')}</div>
            <div class="sp-brand">محصول اختصاصی هلدینگ تتیسا</div>
          </div>
        </div>

        <!-- نوار بالا -->
        <header class="topbar">
          <div class="brand">
            <div class="brand-mark">${esc(brand.mark || 'م')}</div>
            <div>
              <div class="brand-title">${esc(brand.title || 'صلح‌نامه‌نویس حرفه‌ای')}</div>
              <div class="brand-sub">${esc(brand.subtitle || 'استودیوی تنظیم و ویرایش قرارداد زمین')}</div>
              <div class="brand-owner">هلدینگ تتیسا</div>
            </div>
          </div>
          <div class="spacer"></div>
          <div class="doc-state" id="docState"></div>
          <button class="btn ghost sm mob-only" id="btnMobStruct" title="ساختار سند" style="display:none">${I('list')}</button>
          <button class="btn ghost sm mob-only" id="btnMobSettings" title="تنظیمات" style="display:none">${I('settings')}</button>
          <button class="btn ghost sm" id="btnCollapse" title="جمع کردن ریبون">${I('chevronDown')}</button>
        </header>

        <!-- ریبون -->
        <div class="ribbon" id="ribbon"></div>

        <div class="main">
          <!-- پنل راست: تنظیمات -->
          <aside class="sidebar" id="sideRight">
            <div class="sb-head">
              <span class="t">${I('settings')} تنظیمات و ظاهر</span>
              <span class="spacer"></span>
              <button class="btn xs ghost" id="closeRight" title="بستن پنل">${I('x')}</button>
            </div>
            <div class="tabs" id="tabs">
              <button class="tab active" data-tab="theme">${I('palette')}<span>قالب</span></button>
              <button class="tab" data-tab="font">${I('type')}<span>فونت</span></button>
              <button class="tab" data-tab="layout">${I('layout')}<span>چیدمان</span></button>
              <button class="tab" data-tab="head">${I('stamp')}<span>سربرگ</span></button>
              <button class="tab" data-tab="doc">${I('file')}<span>سند</span></button>
            </div>
            <div class="sb-body" id="rightBody"></div>
            <div class="sb-foot">
              <button class="btn sm ghost" id="btnResetDoc" title="بازنشانی سند">${I('refresh')} بازنشانی</button>
              <button class="btn sm ghost" id="btnLib" title="کتابخانه اسناد">${I('book')} کتابخانه</button>
              <button class="btn sm ghost" id="btnAbout" title="درباره نرم‌افزار">${I('info')}</button>
              <span class="kbd">Ctrl+S ذخیره</span>
            </div>
            <div class="sb-copyright">تمام حقوق ساخت و طراحی برای هلدینگ تتیسا محفوظ می‌باشد</div>
          </aside>

          <!-- بوم -->
          <section class="canvas-wrap" id="canvasWrap">
            <div class="canvas-toolbar">
              <div class="zoom-ctl">
                <button class="btn xs" id="zOut" title="کوچک‌تر">${I('zoomOut')}</button>
                <span class="zoom-val" id="zVal">۱۰۰٪</span>
                <button class="btn xs" id="zIn" title="بزرگ‌تر">${I('zoomIn')}</button>
              </div>
              <button class="btn xs ghost" id="zFit" title="تنظیم با عرض صفحه">${I('focus')} تناسب</button>
              <span class="page-ind" id="pageInd"></span>
              <span class="spacer"></span>
              <button class="btn xs ${UI.editMode ? 'accent' : 'ghost'}" id="editToggle" title="حالت ویرایش درجا">${I('pen')} ویرایش درجا</button>
              <button class="btn xs ghost" id="btnPreview" title="پیش‌نمایش چاپ">${I('eye')}</button>
              <button class="btn xs primary" id="btnPrint2" title="چاپ / PDF">${I('print')} چاپ</button>
            </div>
            <div class="pages" id="pages"></div>
          </section>

          <!-- پنل چپ: ساختار -->
          <aside class="sidebar left" id="sideLeft">
            <div class="sb-head">
              <span class="t">${I('list')} ساختار سند</span>
              <span class="spacer"></span>
              <button class="btn xs accent" id="btnAddSec">${I('plus')} افزودن</button>
              <button class="btn xs ghost" id="closeLeft" title="بستن پنل">${I('x')}</button>
            </div>
            <div class="sb-body" style="padding:8px">
              <div class="field" style="margin-bottom:8px">
                <input class="input" id="secSearch" placeholder="جستجو در مواد و بخش‌ها…">
              </div>
              <div id="outline"></div>
            </div>
            <div class="sb-foot">
              <button class="btn sm ghost" id="btnOutAdd" style="flex:1">${I('plus')} بخش جدید</button>
              <button class="btn sm ghost" id="btnTplLib" title="قالب‌ها">${I('template')}</button>
            </div>
          </aside>
        </div>

        <button class="fab" id="fabAdd" title="افزودن بخش">${I('plus')}</button>
        <div class="pick-banner" id="pickBanner">بخشی از سند را انتخاب کنید…</div>
        <div class="modal-back" id="modalBack"><div class="modal" id="modal"></div></div>
      </div>`;
  }

  /* ============================================================
     ریبون
     ============================================================ */
  function buildRibbon() {
    const rb = (iconName, label, id, cls, title) =>
      `<button class="rb ${cls || ''}" id="${id}" title="${esc(title || label)}">${I(iconName)}<span>${label}</span></button>`;
    const grp = (label, btns) => `<div class="rb-group"><div class="rb-btns">${btns}</div><div class="rb-label">${label}</div></div>`;

    $('#ribbon').innerHTML = `
      <div class="ribbon-row">
        ${grp('پرونده', `
          <button class="rb" id="rFile" title="منوی پرونده">${I('file')}<span>پرونده</span><span class="chev">▾</span></button>
          ${rb('save', 'ذخیره', 'rSave', '', 'ذخیره خودکار روشن است — برای ذخیره فوری')}
          ${rb('undo', 'واگرد', 'rUndo', 'small', 'واگرد (Ctrl+Z)')}
          ${rb('redoOf', 'ازنو', 'rRedo', 'small', 'ازنو (Ctrl+Y)')}
          ${rb('duplicate', 'کپی سند', 'rDup', 'small', 'تکثیر نسخه سند')}
        `)}
        ${grp('قالب', `
          <button class="rb" id="rTpl">${I('template')}<span>قالب‌های آماده</span><span class="chev">▾</span></button>
          ${rb('layers', 'قالب‌ها', 'rTheme', '', 'تغییر قالب ظاهری')}
          ${rb('grid', 'کارت‌ها', 'rGallery', '', 'گالری قالب‌های حرفه‌ای')}
        `)}
        ${grp('ویرایش متن', `
          ${rb('type', 'فونت', 'rFont', '', 'انتخاب فونت سند')}
          ${rb('hash', 'اندازه', 'rSize', '', 'اندازه فونت')}
          <button class="rb" id="rHeading" title="اندازه تیترها">${I('list')}<span>تیترها</span><span class="chev">▾</span></button>
          ${rb('alignJustify', 'تراز', 'rAlign', '', 'ترازبندی متن')}
        `)}
        ${grp('درج', `
          ${rb('plus', 'افزودن بخش', 'rAdd', 'accent', 'درج ماده یا بخش جدید')}
          ${rb('list', 'بند', 'rList', 'small', 'افزودن بند/شماره‌دار به بخش انتخابی')}
          ${rb('note', 'تبصره', 'rNote', 'small', 'افزودن تبصره')}
          ${rb('table', 'جدول', 'rTable', 'small', 'افزودن جدول')}
          ${rb('scale', 'مواد قانونی', 'rLegal', 'small', 'کتابخانه مواد قانونی')}
          ${rb('image', 'لوگو', 'rLogo', 'small', 'تنظیم لوگو و سربرگ')}
        `)}
        ${grp('صفحه', `
          ${rb('eye', 'پیش‌نمایش', 'rPreview', '', 'پیش‌نمایش بدون خطوط ویرایش')}
          ${rb('print', 'چاپ / PDF', 'rPrint', '', 'چاپ یا ذخیره PDF')}
          <button class="rb" id="rExport" title="خروجی‌ها">${I('download')}<span>خروجی‌ها</span><span class="chev">▾</span></button>
        `)}
        ${grp('پنل‌ها', `
          ${rb('sidebar', 'ساختار', 'rLeft', '', 'نمایش/پنهان پنل ساختار')}
          ${rb('settings', 'تنظیمات', 'rRight', '', 'نمایش/پنهان پنل تنظیمات')}
        `)}
      </div>`;

    // رویدادها
    $('#rFile').onclick = (e) => menu(e.currentTarget, [
      { label: 'سند' },
      { text: 'سند جدید از قالب قضایی', icon: 'file', onClick: () => confirmNew('judicial') },
      { text: 'بارگذاری فایل (JSON)', icon: 'upload', onClick: openImport },
      { text: 'کتابخانه اسناد من', icon: 'book', onClick: openLibrary },
      { sep: true },
      { label: 'خروجی' },
      { text: 'Word (docx)', icon: 'word', onClick: doWord },
      { text: 'PDF برداری (پیشنهادی)', icon: 'pdf', onClick: doPDFPrint },
      { text: 'PDF تصویری (اگر بالا نشد)', icon: 'download', onClick: doPDFImage },
      { text: 'HTML مستقل', icon: 'file', onClick: doHTML },
      { text: 'متن ساده (TXT)', icon: 'type', onClick: doTXT },
      { text: 'پشتیبان JSON', icon: 'save', onClick: doJSON },
      { sep: true },
      { text: 'راهنما و میان‌برها', icon: 'info', onClick: openHelp }
    ]);
    $('#rSave').onclick = () => { Store.persist(true); toast('سند ذخیره شد', 'ok'); };
    $('#rUndo').onclick = () => { if (!Store.undo()) toast('امکان واگرد نیست', 'warn'); };
    $('#rRedo').onclick = () => { if (!Store.redo()) toast('امکان ازنو نیست', 'warn'); };
    $('#rDup').onclick = () => { Store.saveToLibrary(Store.doc.meta.title + ' — نسخه ' + FA.todayJalali()); toast('نسخه‌ای در کتابخانه ذخیره شد', 'ok'); };
    $('#rTpl').onclick = (e) => menu(e.currentTarget, [
      { label: 'تغییر قالب' },
      { text: 'فقط ظاهر (حفظ محتوا)', icon: 'layers', onClick: openTemplateKeepData },
      { text: 'قالب + محتوای نمونه جدید', icon: 'template', onClick: () => openGallery(true) },
      { sep: true },
      { text: 'گالری کامل قالب‌ها', icon: 'grid', onClick: () => openGallery(false) }
    ]);
    $('#rTheme').onclick = openThemeTab;
    $('#rGallery').onclick = () => openGallery(false);
    $('#rFont').onclick = openFontTab;
    $('#rSize').onclick = openSizeTab;
    $('#rHeading').onclick = (e) => menu(e.currentTarget, [
      { label: 'اندازه تیتر ماده‌ها' },
      ...[13, 14, 15, 16, 18].map((v) => ({ text: v + ' پیکسل', icon: 'hash', onClick: () => { Store.setMeta('headingSize', v); } })),
      { sep: true },
      { label: 'اندازه عنوان سند' },
      ...[18, 20, 22, 24, 28].map((v) => ({ text: v + ' پیکسل', icon: 'type', onClick: () => { Store.setMeta('titleSize', v); } }))
    ]);
    $('#rAlign').onclick = (e) => menu(e.currentTarget, [
      { text: 'هم‌تراز (Justify)', icon: 'alignJustify', onClick: () => Store.setMeta('textAlign', 'justify') },
      { text: 'راست‌چین', icon: 'alignRight', onClick: () => Store.setMeta('textAlign', 'right') },
      { text: 'وسط‌چین', icon: 'alignCenter', onClick: () => Store.setMeta('textAlign', 'center') }
    ]);
    $('#rAdd').onclick = openAddSection;
    $('#rList').onclick = addListToSelected;
    $('#rNote').onclick = addNoteToSelected;
    $('#rTable').onclick = addTableToSelected;
    $('#rLegal').onclick = () => openLegalLibrary(null);
    $('#rLogo').onclick = openHeadTab;
    $('#rPreview').onclick = openPreview;
    $('#rPrint').onclick = doPDFPrint;
    $('#rExport').onclick = (e) => menu(e.currentTarget, [
      { label: 'خروجی سند' },
      { text: 'سند Word (docx)', icon: 'word', onClick: doWord },
      { text: 'PDF برداری (پیشنهادی)', icon: 'pdf', onClick: doPDFPrint },
      { text: 'PDF تصویری (اگر بالا نشد)', icon: 'download', onClick: doPDFImage },
      { text: 'HTML مستقل', icon: 'file', onClick: doHTML },
      { text: 'متن ساده', icon: 'type', onClick: doTXT },
      { text: 'کپی متن', icon: 'copy', onClick: async () => { (await Exporter.copyText(Store.doc)) ? toast('متن کپی شد', 'ok') : toast('کپی ناموفق بود', 'err'); } },
      { text: 'فایل پشتیبان JSON', icon: 'save', onClick: doJSON }
    ]);
    $('#rLeft').onclick = () => toggleLeft();
    $('#rRight').onclick = () => toggleRight();
    $('#btnCollapse').onclick = () => {
      UI.ui.ribbonCollapsed = !UI.ui.ribbonCollapsed;
      $('#ribbon').setAttribute('data-collapsed', UI.ui.ribbonCollapsed ? '1' : '0');
      saveUI();
    };
  }

  /* ============================================================
     ثبت واکنش‌ها و رندر
     ============================================================ */
  function wire() {
    $('#tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.tab');
      if (!b) return;
      UI.ui.tab = b.dataset.tab;
      saveUI();
      $$('#tabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === UI.ui.tab));
      renderPanel();
    });
    $('#closeRight').onclick = () => toggleRight(false);
    $('#closeLeft').onclick = () => toggleLeft(false);
    $('#btnAddSec').onclick = openAddSection;
    $('#btnOutAdd').onclick = openAddSection;
    $('#btnTplLib').onclick = () => openGallery(false);
    $('#btnResetDoc').onclick = () => confirmNew(Store.doc.meta.template || 'judicial');
    $('#btnLib').onclick = openLibrary;
    const aboutBtn = $('#btnAbout');
    if (aboutBtn) aboutBtn.onclick = openAbout;
    $('#editToggle').onclick = () => setEditMode(!UI.editMode);
    $('#btnPreview').onclick = openPreview;
    $('#btnPrint2').onclick = doPDFPrint;
    $('#zIn').onclick = () => setZoom(UI.zoom + 0.1);
    $('#zOut').onclick = () => setZoom(UI.zoom - 0.1);
    $('#zFit').onclick = () => { UI.fit = true; fitZoom(); };
    $('#secSearch').addEventListener('input', () => renderOutline());
    const fab = $('#fabAdd'); if (fab) fab.onclick = openAddSection;
    const bs = $('#btnMobStruct'), bt = $('#btnMobSettings');
    if (bs) bs.onclick = () => toggleLeft();
    if (bt) bt.onclick = () => toggleRight();
    const mq = window.matchMedia('(max-width: 900px)');
    const applyMob = () => {
      const on = mq.matches;
      [bs, bt].forEach((b) => { if (b) b.style.display = on ? 'inline-flex' : 'none'; });
      syncOverlay();
    };
    applyMob();
    mq.addEventListener('change', applyMob);
    window.addEventListener('resize', debounce(applyMob, 150));

    // زوم با Ctrl+Wheel
    $('#canvasWrap').addEventListener('wheel', (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setZoom(UI.zoom + (e.deltaY < 0 ? 0.08 : -0.08));
    }, { passive: false });

    window.addEventListener('resize', debounce(() => { if (UI.fit) fitZoom(); }, 160));

    Store.on(onStoreEvent);
    document.addEventListener('keydown', onKey);

    // modal
    $('#modalBack').addEventListener('click', (e) => { if (e.target.id === 'modalBack') closeModal(); });
  }

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

  function onStoreEvent(type, detail) {
    if (type === 'doc') {
      renderCanvas(detail && detail.reason);
      renderOutline();
      renderPanelKeepScroll();
      updateState('saving');
    } else if (type === 'saved') {
      updateState('saved');
    } else if (type === 'history') {
      const hs = Store.historyState();
      const u = $('#rUndo'), r = $('#rRedo');
      if (u) u.disabled = !hs.canUndo;
      if (r) r.disabled = !hs.canRedo;
    }
  }

  function updateState(kind) {
    const el = $('#docState');
    if (!el) return;
    if (kind === 'saving') el.innerHTML = '<span class="dot-save"></span> ذخیره‌سازی…';
    else {
      const t = Store.lastSaved ? new Date(Store.lastSaved).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }) : '';
      el.innerHTML = '<span class="dot-ok"></span> ذخیره شده' + (t ? ' — ' + t : '');
    }
  }

  /* ============================================================
     رندر بوم + صفحه‌بندی
     ============================================================ */
  const pageCache = { key: '', pages: [] };

  function docKey() {
    const d = Store.doc;
    return JSON.stringify({ m: d.meta, s: d.sections, w: $('#canvasWrap') ? $('#canvasWrap').clientWidth : 0 });
  }

  function renderCanvas(reason) {
    const pagesEl = $('#pages');
    if (!pagesEl) return;
    const wrap = $('#canvasWrap');
    const scrollTop = wrap ? wrap.scrollTop : 0;
    const doc = Store.doc;

    document.body.classList.toggle('preview-clean', !UI.editMode);

    // صفحه‌بندی واقعی
    let pages;
    const key = JSON.stringify({ m: doc.meta, s: doc.sections });
    // کش فقط برای همان درخت DOM زنده است؛ چون گره‌ها جابه‌جا می‌شوند، همیشه از نو صفحه‌بندی می‌کنیم
    if (false && pageCache.key === key && pageCache.pages.length && reason !== 'force') {
      pages = pageCache.pages;
    } else {
      try {
        pages = Paginator.paginate(doc);
      } catch (e) {
        console.error('pagination error', e);
        pages = [];
      }
      pageCache.key = key;
      pageCache.pages = [];   // نودها به DOM منتقل شده‌اند؛ کش دیگر معتبر نیست
    }

    pagesEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    pages.forEach((p) => frag.appendChild(p));
    pagesEl.appendChild(frag);
    UI.pages = pages.length;

    // اتصال ویرایش و انتخاب روی همه صفحات
    $$('.pg .doc').forEach((root) => {
      if (UI.editMode) wireInlineEditing(root);
      wireSelection(root);
    });
    if (UI.selected) {
      $$('[data-sec]', pagesEl).forEach((s) => s.classList.toggle('is-selected', s.getAttribute('data-sec') === UI.selected));
    }

    applyZoom();
    renderPageIndicator();
    if (reason !== 'inline' && wrap) {
      requestAnimationFrame(() => { wrap.scrollTop = scrollTop; });
    }

    // اعتبارسنجی پس از بارگذاری کامل فونت‌ها: اگر سرریزی ماند، با فاصله فشرده دوباره صفحه‌بندی کن
    overflowGuard(pagesEl, scrollTop);
  }

  /* اگر پس از بارگذاری فونت‌ها صفحه‌ای سرریز داشت، با هندسه فشرده از نو صفحه‌بندی می‌کند */
  function overflowGuard(pagesEl, scrollTop) {
    const run = () => {
      const bad = Array.from(pagesEl.querySelectorAll('.pg-body')).some((b) => b.scrollHeight > b.clientHeight + 1);
      if (!bad) return;
      const fixed = Paginator.paginate(Store.doc, true);
      pagesEl.innerHTML = '';
      const frag = document.createDocumentFragment();
      fixed.forEach((x) => frag.appendChild(x));
      pagesEl.appendChild(frag);
      UI.pages = fixed.length;
      $$('.pg .doc').forEach((root) => {
        if (UI.editMode) wireInlineEditing(root);
        wireSelection(root);
      });
      if (UI.selected) {
        $$('[data-sec]', pagesEl).forEach((s) => s.classList.toggle('is-selected', s.getAttribute('data-sec') === UI.selected));
      }
      applyZoom();
      renderPageIndicator();
      if (scrollTop != null) { const w = $('#canvasWrap'); if (w) w.scrollTop = scrollTop; }
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(run), () => requestAnimationFrame(run));
    } else {
      requestAnimationFrame(run);
    }
  }

  function renderPageIndicator() {
    const el = $('#pageInd');
    if (!el) return;
    el.textContent = UI.pages ? FA.toFa(UI.pages) + ' صفحه' : '';
  }

  function fitZoom() {
    const wrap = $('#canvasWrap');
    if (!wrap) return;
    const { w } = Paginator.pageSize(Store.doc.meta);
    const mmPx = 96 / 25.4;
    const avail = wrap.clientWidth - 64;
    const z = Math.max(0.3, Math.min(1.5, avail / (w * mmPx)));
    UI.zoom = Math.round(z * 100) / 100;
    applyZoom();
  }

  function setZoom(z) {
    UI.fit = false;
    UI.ui.autoFit = false;
    UI.zoom = Math.max(0.3, Math.min(2.2, Math.round(z * 100) / 100));
    applyZoom();
  }

  function applyZoom() {
    const v = $('#zVal');
    if (v) v.textContent = FA.toFa(Math.round(UI.zoom * 100)) + '٪';
    const pagesEl = $('#pages');
    if (!pagesEl) return;
    const mmPx = 96 / 25.4;
    const { w, h } = Paginator.pageSize(Store.doc.meta);
    const natW = w * mmPx;
    const natH = h * mmPx;
    const z = UI.zoom;
    pagesEl.style.display = 'flex';
    pagesEl.style.flexDirection = 'column';
    pagesEl.style.alignItems = 'center';
    pagesEl.style.gap = Math.round(22 * z) + 'px';
    pagesEl.style.paddingTop = '24px';
    pagesEl.style.paddingBottom = '70px';
    $$('.pg', pagesEl).forEach((p) => {
      p.style.transform = 'scale(' + z + ')';
      p.style.transformOrigin = 'top center';
      // جبران فضای اضافی/کم برای چیدمان بدون هم‌پوشانی
      p.style.marginBottom = Math.round((z - 1) * natH) + 'px';
      p.style.marginLeft = Math.round((z - 1) * natW / 2) + 'px';
      p.style.marginRight = Math.round((z - 1) * natW / 2) + 'px';
    });
    UI.ui.zoom = UI.zoom;
    saveUI();
  }

  /* ============================================================
     ویرایش درجا
     ============================================================ */
  function setEditMode(on) {
    UI.editMode = on;
    UI.ui.editMode = on;
    saveUI();
    const b = $('#editToggle');
    if (b) {
      b.classList.toggle('accent', on);
      b.classList.toggle('ghost', !on);
      b.innerHTML = I('pen') + ' ویرایش درجا' + (on ? ' ✓' : '');
    }
    document.body.classList.toggle('preview-clean', !on);
    const root = getDocRoot();
    if (root) {
      root.classList.toggle('edit-mode', on);
      const roots = on ? $$('#pages .pg .doc') : [root];
      roots.forEach((r) => {
        r.classList.toggle('edit-mode', on);
        if (on) wireInlineEditing(r);
        else $$('[contenteditable="true"]', r).forEach((e) => e.removeAttribute('contenteditable'));
      });
    }
    toast(on ? 'حالت ویرایش درجا فعال شد — روی متن‌ها کلیک کنید' : 'حالت پیش‌نمایش', 'ok', 1900);
  }

  function getDocRoot() {
    const all = document.querySelectorAll('#pages .pg .doc');
    return all.length ? all[0] : null;
  }

  function wireInlineEditing(root) {
    if (root.dataset.editingWired) return;
    root.dataset.editingWired = '1';

    const SEL = '[data-k]';

    /* اعمال مقدار روی داده بر اساس کلید */
    function applyKey(secId, key, value) {
      const sec = Store.findSection(secId);
      if (!sec) return;
      const v = String(value || '').replace(/\s+/g, ' ').trim();
      const parts = key.split(':').map((x) => (x === '' ? '' : x));

      if (parts[0] === 'm') {
        Store.setMeta(parts[1], v, { label: 'ویرایش عنوان' });
        return;
      }
      if (parts[0] === 'title') {
        Store.update((d) => {
          const t = d.sections.find((x) => x.id === secId);
          if (t) t.title = v;
        }, 'ویرایش عنوان بخش', { instant: true });
        return;
      }
      if (parts[0] === 'r') {
        const ri = +parts[2], r = (sec.roles || [])[ri];
        if (!r) return;
        if (parts[3] === 'f') {
          const f = (r.fields || [])[+parts[4]];
          if (f) f[parts[5]] = v;
        } else {
          r[parts[3]] = v;
        }
        Store.persist(true);
        return;
      }
      if (parts[0] === 'n') {
        const n = (sec.notes || [])[+parts[1]];
        if (n) n[parts[2]] = v;
        Store.persist(true);
        return;
      }
      if (parts[0] === 's') {
        const it = (sec.items || [])[+parts[1]];
        if (!it) return;
        if (parts[2] === 'f') {
          const f = (it.fields || [])[+parts[3]];
          if (f) f[parts[4]] = v;
        } else {
          it[parts[2]] = v;
        }
        Store.persist(true);
        return;
      }
      if (parts[0] === 'p') {
        const pc = (sec.people || [])[+parts[1]];
        if (!pc) return;
        if (parts[2] === 'f') {
          const f = (pc.fields || [])[+parts[3]];
          if (f) f[parts[4]] = v;
        } else {
          pc[parts[2]] = v;
        }
        Store.persist(true);
        return;
      }
      if (parts[0] === 'b') {
        const block = (sec.body || [])[+parts[1]];
        if (!block) return;
        const kind = parts[2];
        if (kind === 'f') {
          const f = (block.items || [])[+parts[3]];
          if (f) f[parts[4]] = v;
        } else if (kind === 'li') {
          const li = (block.items || [])[+parts[3]];
          if (li) li.text = v;
        } else if (kind === 'th') {
          if (block.headers) block.headers[+parts[3]] = v;
        } else if (kind === 'td') {
          const row = (block.rows || [])[+parts[3]];
          if (row) row[+parts[4]] = v;
        } else {
          block[kind] = v;
        }
        Store.persist(true);
      }
    }

    function getKey(el) {
      const raw = el.getAttribute('data-k');
      if (!raw) return null;
      const secEl = el.closest('[data-sec],[data-frag]');
      const secId = secEl ? (secEl.getAttribute('data-sec') || secEl.getAttribute('data-frag')) : null;
      return { raw, secId, tag: (secId || 'meta') + '|' + raw };
    }

    let reloadTimer = null;
    function scheduleReload() {
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => {
        renderCanvas('inline');
        renderOutline();
        renderPanelKeepScroll();
      }, 200);
    }

    function makeEditable(el, key) {
      el.classList.add('editable');
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'false');
      el.setAttribute('data-inline-key', key.tag);
      let before = el.textContent;
      el.addEventListener('focus', () => { before = el.textContent; });
      el.addEventListener('paste', (e) => {
        e.preventDefault();
        const t = (e.clipboardData || window.clipboardData).getData('text');
        document.execCommand('insertText', false, t.replace(/\n+/g, ' '));
      });
      el.addEventListener('blur', () => {
        const now = el.textContent.replace(/\s+/g, ' ').trim();
        el.removeAttribute('contenteditable');
        if (now !== before.replace(/\s+/g, ' ').trim()) {
          Store.snapshot('ویرایش متن');
          applyKey(key.secId, key.raw, now);
          Store.persist(true);
          scheduleReload();
        }
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
        if (e.key === 'Escape') { el.textContent = before; el.removeAttribute('contenteditable'); scheduleReload(); }
        e.stopPropagation();
      });
    }

    root.querySelectorAll(SEL).forEach((el) => {
      const k = getKey(el);
      if (k) makeEditable(el, k);
    });
  }

  /* --- انتخاب بخش --- */
  function wireSelection(root) {
    root.addEventListener('click', (e) => {
      if (e.target.isContentEditable) return;
      const holder = e.target.closest('[data-sec],[data-frag]');
      $$('#pages .is-selected').forEach((s) => s.classList.remove('is-selected'));
      if (!holder) return;
      const id = holder.getAttribute('data-sec') || holder.getAttribute('data-frag');
      $$('#pages [data-sec="' + id + '"], #pages [data-frag="' + id + '"]').forEach((s) => s.classList.add('is-selected'));
      UI.selected = id;
      renderOutline();
      renderPanel();
    });
  }

  /* ============================================================
     پنل ساختار (چپ)
     ============================================================ */
  function renderOutline() {
    const box = $('#outline');
    if (!box) return;
    const q = ($('#secSearch') && $('#secSearch').value.trim()) || '';
    const doc = Store.doc;
    const nums = DocRender.numbering(doc);
    let h = '';
    doc.sections.forEach((s, idx) => {
      const isMat = s.type === 'material';
      const numTxt = s.type === 'signatures' ? '✎' : s.type === 'people' ? 'ش' : s.type === 'parties' ? '۱' :
        (nums[s.id] != null ? FA.toFa(nums[s.id]) : '•');
      const title = s.title || 'بدون عنوان';
      if (q && !(title.includes(q) || (s.body || []).some((b) => (b.text || '').includes(q)))) return;
      h += `<div class="sec-row" draggable="true" data-id="${esc(s.id)}" data-idx="${idx}">
        <div class="outline-item ${UI.selected === s.id ? 'active' : ''}" data-sel="${esc(s.id)}">
          <span class="grip">${I('grip')}</span>
          <span class="num-badge">${numTxt}</span>
          <span class="otxt" title="${esc(title)}">${esc(title)}</span>
          <span class="sec-tools">
            <button class="btn xs" data-act="up" data-id="${esc(s.id)}" title="بالا">${I('up')}</button>
            <button class="btn xs" data-act="down" data-id="${esc(s.id)}" title="پایین">${I('down')}</button>
            <button class="btn xs" data-act="dup" data-id="${esc(s.id)}" title="تکثیر">${I('copy')}</button>
            <button class="btn xs" data-act="del" data-id="${esc(s.id)}" title="حذف">${I('trash')}</button>
            <button class="btn xs" data-act="edit" data-id="${esc(s.id)}" title="ویرایش بخش">${I('pen')}</button>
          </span>
        </div>
      </div>`;
    });
    box.innerHTML = h || `<div class="empty">${I('search')}<br>بخشی یافت نشد</div>`;

    box.onclick = (e) => {
      const act = e.target.closest('[data-act]');
      if (act) {
        e.stopPropagation();
        const id = act.dataset.id;
        if (act.dataset.act === 'up') Store.nudgeSection(id, -1);
        if (act.dataset.act === 'down') Store.nudgeSection(id, 1);
        if (act.dataset.act === 'dup') { Store.duplicateSection(id); toast('بخش تکثیر شد', 'ok'); }
        if (act.dataset.act === 'del') {
          const s = Store.findSection(id);
          if (s && confirm('بخش «' + (s.title || 'بدون عنوان') + '» حذف شود؟')) {
            Store.removeSection(id);
            if (UI.selected === id) UI.selected = null;
            toast('بخش حذف شد — با Ctrl+Z قابل بازگردانی است', 'warn', 3200);
          }
        }
        if (act.dataset.act === 'edit') { UI.selected = id; renderPanel(); openSectionEditor(id); }
        return;
      }
      const sel = e.target.closest('[data-sel]');
      if (sel) selectSection(sel.dataset.sel, true);
    };

    // Drag & drop
    let dragId = null;
    $$('.sec-row', box).forEach((row) => {
      row.addEventListener('dragstart', (e) => {
        dragId = row.dataset.id;
        row.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', dragId); } catch (er) {}
      });
      row.addEventListener('dragend', () => {
        row.classList.remove('dragging');
        $$('.sec-row', box).forEach((r) => r.classList.remove('drop-before', 'drop-after'));
      });
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        const before = (e.clientY - r.top) < r.height / 2;
        row.classList.toggle('drop-before', before);
        row.classList.toggle('drop-after', !before);
      });
      row.addEventListener('dragleave', () => row.classList.remove('drop-before', 'drop-after'));
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetId = row.dataset.id;
        const before = row.classList.contains('drop-before');
        row.classList.remove('drop-before', 'drop-after');
        if (!dragId || dragId === targetId) return;
        let ti = Store.sectionIndex(targetId);
        const from = Store.sectionIndex(dragId);
        if (!before) ti++;
        if (from < ti) ti--;
        Store.moveSection(dragId, ti);
      });
    });
  }

  function selectSection(id, scroll) {
    if (!Store.findSection(id)) return;
    UI.selected = id;
    renderOutline();
    renderPanel();
    $$('#pages [data-sec], #pages [data-frag]').forEach((s) => {
      const sid = s.getAttribute('data-sec') || s.getAttribute('data-frag');
      s.classList.toggle('is-selected', sid === id);
    });
    if (scroll) {
      const el = document.querySelector('[data-sec="' + id + '"]') || document.querySelector('[data-frag="' + id + '"]');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* ============================================================
     پنل راست: تب‌ها
     ============================================================ */
  function renderPanelKeepScroll() {
    const body = $('#rightBody');
    if (!body) return;
    if (body.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const sc = body.scrollTop;
    renderPanel();
    $('#rightBody').scrollTop = sc;
  }

  function renderPanel() {
    const body = $('#rightBody');
    if (!body) return;
    const m = Store.doc.meta;
    const tab = UI.ui.tab || 'theme';
    if (tab === 'theme') body.innerHTML = paneTheme(m);
    else if (tab === 'font') body.innerHTML = paneFont(m);
    else if (tab === 'layout') body.innerHTML = paneLayout(m);
    else if (tab === 'head') body.innerHTML = paneHead(m);
    else if (tab === 'doc') body.innerHTML = paneDoc(m);
    bindPanel();
  }

  const sw = (id, label, val) => `<div class="switch-row"><span class="lab">${label}</span>
    <label class="switch"><input type="checkbox" id="${id}" ${val ? 'checked' : ''}><span class="slider"></span></label></div>`;

  const inp = (id, val, ph, type, extra) => `<input class="input" id="${id}" type="${type || 'text'}" value="${esc(val == null ? '' : val)}" placeholder="${esc(ph || '')}" ${extra || ''}>`;

  function paneTheme(m) {
    const cards = window.APP_DATA.TEMPLATES.map((t) => `
      <button class="tpl-card ${m.theme === t.theme ? 'active' : ''}" data-tpl="${t.id}">
        <div class="tpl-thumb thumb-${t.theme}">
          <div class="mini">
            <div class="mtitle" style="background:${themeColor(t.theme)}"></div>
            <div class="mline mid"></div><div class="mline"></div><div class="mline short"></div>
            <div class="mline" style="background:${themeColor(t.theme)};opacity:.5;width:34%"></div>
            <div class="mline mid"></div><div class="mline"></div><div class="mline short"></div>
          </div>
          ${t.id === 'judicial' ? '<span class="tpl-badge">پیشنهاد</span>' : ''}
        </div>
        <div class="tpl-meta">
          <div class="n">${esc(t.name)}</div>
          <div class="d">${esc(t.desc)}</div>
          <div class="t">${esc(t.tag)}</div>
        </div>
      </button>`).join('');

    return `
      <details class="sb-section" open>
        <summary><span class="sicon">${I('palette')}</span> قالب‌های حرفه‌ای</summary>
        <div class="sb-inner">
          <div class="hint">قالب را انتخاب کنید؛ ساختار و متن شما حفظ می‌شود و تنها ظاهر سند عوض خواهد شد.</div>
          <div class="tpl-grid" style="grid-template-columns:1fr 1fr">${cards}</div>
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('wand')}</span> رنگ تأکیدی</summary>
        <div class="sb-inner">
          <div class="row" style="flex-wrap:wrap;gap:6px">
            ${['', '#0f766e', '#1d4ed8', '#7c2d12', '#a37b26', '#1e3a5f', '#334155', '#be123c', '#4338ca', '#15803d'].map((c) => `
              <button class="btn xs" data-accent="${c}" title="${c || 'پیش‌فرض قالب'}" style="width:26px;height:26px;padding:0;background:${c || '#e2e8f0'};border-color:${m.accent === c ? '#0f172a' : '#cbd5e1'};${m.accent === c ? 'box-shadow:0 0 0 2px #fff inset' : ''}"></button>`).join('')}
          </div>
          <div class="hint">رنگ دلخواه:</div>
          <input type="color" class="input" id="accentPick" value="${m.accent || '#0f766e'}" style="height:32px;padding:2px">
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('layers')}</span> واترمارک</summary>
        <div class="sb-inner">
          ${inp('wmText', m.watermark, 'مثلاً: پیش‌نویس، محرمانه، باطل')}
          <div class="field"><label>شفافیت: <b id="wmVal">${Math.round((m.watermarkOpacity || .06) * 100)}٪</b></label>
            <input type="range" id="wmOp" min="2" max="30" value="${Math.round((m.watermarkOpacity || .06) * 100)}" style="width:100%"></div>
        </div>
      </details>
      ${paneMore()}`;
  }

  function paneMore() {
    return `<details class="sb-section">
      <summary><span class="sicon">${I('info')}</span> نکات کاربردی</summary>
      <div class="sb-inner">
        <div class="hint">
          • در «حالت ویرایش درجا» روی هر متن کلیک کنید و مستقیم تایپ کنید.<br>
          • با نشانگر ماوس بخش‌ها را در پنل ساختار جابه‌جا کنید (بکشید و رها کنید).<br>
          • Ctrl+Z / Ctrl+Y برای واگرد و ازنو.<br>
          • Ctrl+S ذخیره فوری، Ctrl+P چاپ، Ctrl+Shift+P پیش‌نمایش.
        </div>
      </div>
    </details>`;
  }

  function themeColor(t) {
    return { classic: '#7c2d12', judicial: '#0f766e', luxury: '#a37b26', modern: '#1d4ed8', minimal: '#334155', office: '#1e3a5f' }[t] || '#0f766e';
  }

  function paneFont(m) {
    const fonts = Object.entries(DocRender.FONTS).map(([k, f]) => `
      <button class="font-chip ${m.fontFamily === k ? 'active' : ''}" data-font="${k}">
        <span style="font-family:'${f.css}',serif">${esc(f.sample)}</span>
        <span class="fn">${esc(f.label)}</span>
      </button>`).join('');
    return `
      <details class="sb-section" open>
        <summary><span class="sicon">${I('type')}</span> فونت سند</summary>
        <div class="sb-inner">
          <div class="font-list">${fonts}</div>
        </div>
      </details>
      <details class="sb-section" open>
        <summary><span class="sicon">${I('hash')}</span> اندازه‌ها</summary>
        <div class="sb-inner">
          <div class="field">
            <label>اندازه متن: <b>${FA.toFa((m.fontSize || 12).toFixed(1))} pt</b></label>
            <input type="range" id="fSize" min="9" max="18" step="0.5" value="${m.fontSize}" style="width:100%">
          </div>
          <div class="field">
            <label>فاصله خطوط: <b>${FA.toFa((m.lineHeight || 1.95).toFixed(2))}</b></label>
            <input type="range" id="fLine" min="1.4" max="2.6" step="0.05" value="${m.lineHeight}" style="width:100%">
          </div>
          <div class="field">
            <label>فاصله حروف: <b>${FA.toFa((m.letterSpacing || 0).toFixed(1))} px</b></label>
            <input type="range" id="fLs" min="-0.5" max="2" step="0.1" value="${m.letterSpacing}" style="width:100%">
          </div>
          <div class="field">
            <label>فاصله بین بندها و پاراگراف‌ها: <b>${FA.toFa(Math.round((m.paraGap || 1) * 100))}٪</b></label>
            <input type="range" id="fGap" min="0.4" max="2.2" step="0.1" value="${m.paraGap || 1}" style="width:100%">
            <div class="hint">فاصله سطرهای عنوان، پاراگراف، تبصره، بندهای فهرست و جدول‌ها</div>
          </div>
          <div class="field">
            <label>فاصله بین ماده‌ها و بخش‌ها: <b>${FA.toFa(Math.round((m.secGap || 1) * 100))}٪</b></label>
            <input type="range" id="fSecGap" min="0.4" max="2.5" step="0.1" value="${m.secGap || 1}" style="width:100%">
            <div class="hint">فاصله عمودی میان ماده‌ها، بخش‌ها و محل امضا</div>
          </div>
          <div class="grid2" style="margin-top:6px">
            <button class="btn xs ghost" id="fGapReset">بازگشت به حالت عادی</button>
            <button class="btn xs ghost" id="fGapWide"${''}>فاصله بازتر</button>
          </div>
          <div class="grid2">
            <div class="field"><label>اندازه عنوان</label>${inp('fTitle', m.titleSize, '', 'number', 'min="14" max="34"')}</div>
            <div class="field"><label>اندازه تیتر ماده</label>${inp('fHead', m.headingSize, '', 'number', 'min="11" max="24"')}</div>
          </div>
          <div class="field"><label>ترازبندی</label>
            <select class="select" id="fAlign">
              <option value="justify" ${m.textAlign === 'justify' ? 'selected' : ''}>هم‌تراز (دو طرفه)</option>
              <option value="right" ${m.textAlign === 'right' ? 'selected' : ''}>راست‌چین</option>
              <option value="center" ${m.textAlign === 'center' ? 'selected' : ''}>وسط‌چین</option>
            </select>
          </div>
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('type')}</span> بسمه تعالی</summary>
        <div class="sb-inner">
          ${sw('bShow', 'نمایش «بسمه تعالی»', m.showBasmala)}
          ${inp('bText', m.basmala, 'بسمه تعالی')}
          <div class="field">
            <label>اندازه نسبت به متن: <b>${FA.toFa((m.basmalaSize || 1.45).toFixed(2))}×</b></label>
            <input type="range" id="bSize" min="1" max="2.4" step="0.05" value="${m.basmalaSize}" style="width:100%">
          </div>
        </div>
      </details>`;
  }

  function paneLayout(m) {
    const papers = ['A4', 'A5', 'Letter'].map((p) => `<option value="${p}" ${m.paper === p ? 'selected' : ''}>${p === 'Letter' ? 'Letter (نامه)' : p}</option>`).join('');
    const margins = [['narrow', 'باریک'], ['normal', 'معمولی'], ['wide', 'پهن']].map(([v, t]) => `<option value="${v}" ${m.margins === v ? 'selected' : ''}>${t}</option>`).join('');
    return `
      <details class="sb-section" open>
        <summary><span class="sicon">${I('layout')}</span> صفحه</summary>
        <div class="sb-inner">
          <div class="grid2">
            <div class="field"><label>اندازه کاغذ</label><select class="select" id="paper">${papers}</select></div>
            <div class="field"><label>حاشیه</label><select class="select" id="margins">${margins}</select></div>
          </div>
          ${sw('showPageNum', 'شماره‌گذاری صفحات', m.showPageNumbers)}
          ${sw('showFooter', 'خط و نشان پاورقی', m.showFooterRule)}
          ${inp('footerText', m.footerText, 'متن پاورقی (مثلاً آدرس دفترخانه)')}
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('list')}</span> فهرست مواد</summary>
        <div class="sb-inner">
          ${sw('showToc', 'نمایش فهرست مواد', m.showToc)}
          ${inp('tocTitle', m.tocTitle, 'عنوان فهرست')}
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('book')}</span> جلد و صفحه آرایی</summary>
        <div class="sb-inner">
          ${sw('showCover', 'صفحه جلد مجزا', m.showCover)}
          <div class="hint">در صورت فعال بودن جلد، یک صفحه اختصاصی برای عنوان و نشان در ابتدای سند اضافه می‌شود.</div>
        </div>
      </details>`;
  }

  function paneHead(m) {
    return `
      <details class="sb-section" open>
        <summary><span class="sicon">${I('stamp')}</span> نشان و سربرگ</summary>
        <div class="sb-inner">
          ${sw('showLogo', 'نمایش لوگو', m.showLogo)}
          <div class="row">
            <div class="field"><label>ارتفاع لوگو (px)</label>${inp('logoSize', m.logoSize, '', 'number', 'min="24" max="180"')}</div>
            <div class="field"><label>جای لوگو</label>
              <select class="select" id="logoAlign">
                <option value="right" ${m.logoAlign === 'right' ? 'selected' : ''}>راست</option>
                <option value="left" ${m.logoAlign === 'left' ? 'selected' : ''}>چپ</option>
                <option value="center" ${m.logoAlign === 'center' ? 'selected' : ''}>وسط</option>
              </select>
            </div>
          </div>
          <label class="btn block" style="cursor:pointer">${I('upload')} بارگذاری لوگوی دلخواه
            <input type="file" id="logoFile" accept="image/*" style="display:none">
          </label>
          <div class="row">
            <button class="btn sm" id="logoQJ" style="flex:1">${I('scale')} نشان قوه قضاییه</button>
            <button class="btn sm ghost" id="logoNone" title="حذف">${I('x')}</button>
          </div>
          ${sw('showOrg', 'نمایش عنوان سازمان', m.showOrgLine)}
          ${inp('orgLine', m.orgLine, 'قوه قضائیه جمهوری اسلامی ایران')}
          <div class="hint">تصویر به‌صورت محلی ذخیره می‌شود و در خروجی Word/PDF نیز می‌آید.</div>
        </div>
      </details>
      <details class="sb-section" open>
        <summary><span class="sicon">${I('file')}</span> عنوان سند</summary>
        <div class="sb-inner">
          ${inp('titleIn', m.title, 'عنوان سند')}
          ${inp('subtitleIn', m.subtitle, 'زیرعنوان (اختیاری)')}
          ${sw('showReg', 'کادر شماره و تاریخ', m.showRegRow)}
          ${m.showRegRow ? `<div class="grid2">${inp('docNo', m.docNo, 'شماره')}${inp('docDate', m.docDate, 'تاریخ')}</div>` : ''}
          ${inp('headerText', m.headerText, 'متن سمت چپ سربرگ (اختیاری)')}
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('quote')}</span> مقدمه (بند ابتدایی)</summary>
        <div class="sb-inner">
          <textarea class="input" id="preambleIn" rows="5" style="resize:vertical">${esc(m.preamble)}</textarea>
          ${sw('showPreamble', 'نمایش مقدمه', !!m.preamble)}
        </div>
      </details>`;
  }

  function paneDoc(m) {
    const sec = UI.selected ? Store.findSection(UI.selected) : null;
    let secEditor = '';
    if (sec) {
      const bodyCount = (sec.body || []).length;
      secEditor = `
        <details class="sb-section" open>
          <summary><span class="sicon">${I('pen')}</span> ویرایش بخش انتخابی</summary>
          <div class="sb-inner">
            <div class="field"><label>عنوان</label>
              <input class="input" id="selTitle" value="${esc(sec.title || '')}">
            </div>
            <div class="hint">${bodyCount ? FA.toFa(bodyCount) + ' بلوک محتوا' : 'بدون بلوک'}</div>
            <button class="btn sm block primary" id="btnEditSec">${I('pen')} ویرایش کامل بخش (بلوک‌ها)</button>
            <div class="row">
              <button class="btn sm" id="btnSecDup" style="flex:1">${I('copy')} تکثیر</button>
              <button class="btn sm danger" id="btnSecDel" style="flex:1">${I('trash')} حذف</button>
            </div>
            <div class="row" style="margin-top:2px">
              <button class="btn sm ghost" id="btnSecUp" style="flex:1">${I('up')}</button>
              <button class="btn sm ghost" id="btnSecDown" style="flex:1">${I('down')}</button>
              <button class="btn sm ghost" id="btnAddToSec" style="flex:1" title="افزودن بند به این بخش">${I('plus')} بند</button>
            </div>
          </div>
        </details>`;
    }
    return `
      ${secEditor}
      <details class="sb-section" ${sec ? '' : 'open'}>
        <summary><span class="sicon">${I('file')}</span> تنظیمات سند</summary>
        <div class="sb-inner">
          <div class="grid2">
            <div class="field"><label>تعداد نسخ</label>${inp('copies', m.copies, '', 'number', 'min="1" max="10"')}</div>
            <div class="field"><label>تاریخ تنظیم</label><button class="btn sm block" id="btnToday">${I('calendar')} امروز</button></div>
          </div>
          <div class="hint">تعداد نسخ در ماده ۱۲ (نسخ قرارداد) به‌طور خودکار درج می‌شود.</div>
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('wand')}</span> ابزارهای هوشمند</summary>
        <div class="sb-inner">
          <button class="btn sm block" id="btnSmartPay">${I('hash')} تکمیل مبلغ به حروف</button>
          <button class="btn sm block" id="btnSmartToday">${I('calendar')} درج تاریخ شمسی امروز در فیلدهای خالی</button>
          <button class="btn sm block" id="btnSmartClean">${I('wand')} اصلاح فاصله‌ها و نویسه‌ها</button>
          <button class="btn sm block" id="btnSmartNum">${I('list')} بازشماری خودکار مواد</button>
        </div>
      </details>
      <details class="sb-section">
        <summary><span class="sicon">${I('book')}</span> کتابخانه اسناد</summary>
        <div class="sb-inner">
          <button class="btn sm block primary" id="btnLibSave">${I('save')} ذخیره نسخه در کتابخانه</button>
          <button class="btn sm block" id="btnLibOpen">${I('book')} مشاهده کتابخانه</button>
        </div>
      </details>
      ${paneLegal()}`;
  }

  /* ============================================================
     کتابخانه مواد قانونی — ارجاع به مواد قانون مدنی و قوانین مرتبط
     ============================================================ */
  function paneLegal() {
    const L = window.LEGAL || { groups: [] };
    const total = (L.groups || []).reduce((a, g) => a + (g.items || []).length, 0);
    return `<details class="sb-section">
      <summary><span class="sicon">${I('scale')}</span> مواد قانونی استنادی</summary>
      <div class="sb-inner">
        <div class="hint">${FA.toFa(total)} ماده از قانون مدنی و قوانین مرتبط که در تنظیم صلح‌نامه به کار می‌آید.</div>
        <button class="btn sm block primary" id="btnLegalLib">${I('book')} مشاهده کتابخانه مواد</button>
        <button class="btn sm block" id="btnLegalCite">${I('quote')} درج ماده استنادی در بند</button>
      </div>
    </details>`;
  }

  function openLegalLibrary(focusId) {
    const L = window.LEGAL || { groups: [] };
    const groupsHtml = (L.groups || []).map((g) => `
      <details class="legal-group" ${focusId && (g.items || []).some((it) => it.id === focusId) ? 'open' : ''}>
        <summary><span class="lg-t">${esc(g.title)}</span><span class="lg-n">${FA.toFa((g.items || []).length)} ماده</span></summary>
        ${(g.items || []).map((it) => `
          <div class="legal-item" id="lg-${esc(it.id)}" data-legal-id="${esc(it.id)}" data-cite="${esc(it.cite || '')}">
            <div class="li-head"><span class="li-num">${esc(it.cite || '')}</span>
              <span class="spacer"></span>
              <button class="btn xs ghost" data-copy="${esc(it.id)}" title="کپی متن">${I('copy')}</button>
              <button class="btn xs ghost" data-insert="${esc(it.id)}" title="درج در سند">${I('plus')}</button>
            </div>
            <div class="li-title">${esc(it.title || '')}</div>
            <div class="li-text">${esc(it.text || '')}</div>
          </div>`).join('')}
      </details>`).join('');

    openModal({
      title: 'کتابخانه مواد قانونی', icon: 'scale', wide: true,
      body: `
        <div class="hint" style="margin-bottom:10px">متن مواد به‌صورت عین عبارت قانون درج شده است. با دکمه «+» متن ماده به‌عنوان بند جدید به بخش انتخابی افزوده می‌شود.</div>
        <div class="legal-search"><input class="input" id="legalSearch" placeholder="جستجو در متن یا شماره ماده…">${I('search')}</div>
        <div id="legalList">${groupsHtml}</div>`,
      foot: `<span class="hint">${FA.toFa((L.groups || []).reduce((a, g) => a + (g.items || []).length, 0))} ماده</span><span class="spacer"></span><button class="btn primary" data-close>بستن</button>`
    });
    const mb = $('#modalBody');
    $('[data-close]', $('#modalFoot').parentElement).onclick = closeModal;
    const listEl = $('#legalList', mb);
    $$('[data-cite]', listEl).forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        el.classList.toggle('open');
      });
    });
    $$('[data-copy]', listEl).forEach((b) => {
      b.onclick = async () => {
        const it = (L.groups || []).flatMap((g) => g.items || []).find((x) => x.id === b.dataset.copy);
        if (!it) return;
        try { await navigator.clipboard.writeText(it.text || ''); toast('متن ماده کپی شد', 'ok'); }
        catch (e) { toast('کپی ناموفق بود', 'err'); }
      };
    });
    $$('[data-insert]', listEl).forEach((b) => {
      b.onclick = () => {
        const it = (L.groups || []).flatMap((g) => g.items || []).find((x) => x.id === b.dataset.insert);
        if (!it) return;
        citeLegalItem(it);
      };
    });
    const search = $('#legalSearch', mb);
    if (search) {
      search.addEventListener('input', () => {
        const q = FA.toEn(search.value || '').trim();
        const qq = search.value.trim();
        $$('.legal-item', listEl).forEach((el) => {
          const txt = el.textContent || '';
          const hit = !q && !qq ? true : (txt.indexOf(qq) >= 0 || (q && txt.indexOf(FA.toFa(q)) >= 0));
          el.style.display = hit ? '' : 'none';
        });
        $$('.legal-group', listEl).forEach((g) => {
          const any = Array.from(g.querySelectorAll('.legal-item')).some((el) => el.style.display !== 'none');
          g.style.display = any ? '' : 'none';
          if (any && (q || qq)) g.setAttribute('open', '');
        });
      });
    }
    if (focusId) {
      const el = document.getElementById('lg-' + focusId);
      if (el) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
    }
  }

  function citeLegalItem(it) {
    const sec = UI.selected ? Store.findSection(UI.selected) : null;
    const target = sec && sec.type !== 'signatures' && sec.type !== 'people' ? sec : Store.doc.sections.filter((s) => s.type === 'material').pop();
    if (!target) { toast('ابتدا یک ماده را انتخاب کنید', 'warn'); return; }
    const block = {
      id: APP_DATA.uid('b'), type: 'para',
      text: 'مستند به ' + (it.cite || 'مقررات قانونی') + ' قانون مدنی: ' + (it.text || '')
    };
    Store.update((d) => {
      const s = d.sections.find((x) => x.id === target.id);
      if (!s) return;
      s.body = s.body || [];
      s.body.push(block);
    }, 'درج ماده قانونی');
    toast('ماده قانونی به «' + (target.title || 'بخش') + '» افزوده شد', 'ok', 3000);
  }

  function openLegalByCite() {
    openLegalLibrary(null);
  }

  /* --- اتصال رویدادهای پنل --- */
  function bindPanel() {
    const body = $('#rightBody');
    if (!body) return;
    const d = () => Store.doc;

    // قالب‌ها
    $$('[data-tpl]', body).forEach((b) => {
      b.onclick = () => {
        Store.applyTemplate(b.dataset.tpl, true);
        toast('قالب اعمال شد', 'ok');
        UI.fit = true; setTimeout(fitZoom, 100);
        renderPanel();
      };
    });
    $$('[data-accent]', body).forEach((b) => {
      b.onclick = () => { Store.setMeta('accent', b.dataset.accent); renderPanel(); };
    });
    const ap = $('#accentPick', body);
    if (ap) ap.oninput = () => Store.setMetaMany({ accent: ap.value }, 'رنگ', { noSnapshot: true, instant: true });

    // فونت
    $$('[data-font]', body).forEach((b) => {
      b.onclick = () => { Store.setMeta('fontFamily', b.dataset.font); renderPanel(); };
    });
    const bindRange = (id, key, div, fmt) => {
      const el = $('#' + id, body);
      if (!el) return;
      el.oninput = () => {
        const v = parseFloat(el.value);
        const lab = el.parentElement.querySelector('b');
        if (lab && fmt) lab.textContent = fmt(v);
        Store.setMeta(key, v, { noSnapshot: true, instant: true });
      };
      el.onchange = () => { Store.snapshot('تنظیمات'); };
    };
    bindRange('fSize', 'fontSize', 1, (v) => FA.toFa(v.toFixed(1)) + ' pt');
    bindRange('fLine', 'lineHeight', 2, (v) => FA.toFa(v.toFixed(2)));
    bindRange('fGap', 'paraGap', 100, (v) => FA.toFa(Math.round(v * 100)) + '٪');
    bindRange('fSecGap', 'secGap', 100, (v) => FA.toFa(Math.round(v * 100)) + '٪');
    bindRange('fLs', 'letterSpacing', 1, (v) => FA.toFa(v.toFixed(1)) + ' px');
    bindRange('bSize', 'basmalaSize', 2, (v) => FA.toFa(v.toFixed(2)) + '×');
    bindRange('wmOp', 'watermarkOpacity', 2, (v) => FA.toFa(Math.round(v)) + '٪');

    const on = (id, fn) => { const el = $('#' + id, body); if (el) fn(el); };
    on('fGapReset', (el) => { el.onclick = () => Store.setMetaMany({ paraGap: 1, secGap: 1 }, 'فاصله‌گذاری'); });
    on('fGapWide', (el) => { el.onclick = () => Store.setMetaMany({ paraGap: 1.5, secGap: 1.6 }, 'فاصله بازتر'); });
    on('fTitle', (el) => { el.onchange = () => Store.setMeta('titleSize', Math.max(10, Math.min(40, +el.value || 20))); });
    on('fHead', (el) => { el.onchange = () => Store.setMeta('headingSize', Math.max(9, Math.min(30, +el.value || 14))); });
    on('fAlign', (el) => { el.onchange = () => Store.setMeta('textAlign', el.value); });
    on('bShow', (el) => { el.onchange = () => Store.setMeta('showBasmala', el.checked); });
    on('bText', (el) => { el.onchange = () => Store.setMeta('basmala', el.value); });
    on('paper', (el) => { el.onchange = () => { Store.setMeta('paper', el.value); UI.fit = true; setTimeout(fitZoom, 80); }; });
    on('margins', (el) => { el.onchange = () => Store.setMeta('margins', el.value); });
    on('showPageNum', (el) => { el.onchange = () => Store.setMeta('showPageNumbers', el.checked); });
    on('showFooter', (el) => { el.onchange = () => Store.setMeta('showFooterRule', el.checked); });
    on('footerText', (el) => { el.onchange = () => Store.setMeta('footerText', el.value); });
    on('showToc', (el) => { el.onchange = () => { Store.setMeta('showToc', el.checked); }; });
    on('tocTitle', (el) => { el.onchange = () => Store.setMeta('tocTitle', el.value); });
    on('showCover', (el) => { el.onchange = () => Store.setMeta('showCover', el.checked); });
    on('showLogo', (el) => { el.onchange = () => Store.setMeta('showLogo', el.checked); });
    on('logoSize', (el) => { el.onchange = () => Store.setMeta('logoSize', Math.max(20, Math.min(200, +el.value || 72))); });
    on('logoAlign', (el) => { el.onchange = () => Store.setMeta('logoAlign', el.value); });
    on('logoFile', (el) => {
      el.onchange = () => {
        const f = el.files && el.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => { Store.setMetaMany({ logo: rd.result, showLogo: true }, 'لوگو'); toast('لوگو بارگذاری شد', 'ok'); };
        rd.readAsDataURL(f);
      };
    });
    on('logoQJ', (el) => { el.onclick = () => Store.setMetaMany({ logo: 'src/assets/logo-full.png', showLogo: true }, 'نشان قوه قضاییه'); });
    on('logoNone', (el) => { el.onclick = () => Store.setMeta('showLogo', false); });
    on('showOrg', (el) => { el.onchange = () => Store.setMeta('showOrgLine', el.checked); });
    on('orgLine', (el) => { el.onchange = () => Store.setMeta('orgLine', el.value); });
    on('titleIn', (el) => { el.onchange = () => Store.setMeta('title', el.value); });
    on('subtitleIn', (el) => { el.onchange = () => Store.setMeta('subtitle', el.value); });
    on('showReg', (el) => { el.onchange = () => Store.setMeta('showRegRow', el.checked); });
    on('docNo', (el) => { el.onchange = () => Store.setMeta('docNo', el.value); });
    on('docDate', (el) => { el.onchange = () => Store.setMeta('docDate', el.value); });
    on('headerText', (el) => { el.onchange = () => Store.setMeta('headerText', el.value); });
    on('preambleIn', (el) => { el.onchange = () => Store.setMeta('preamble', el.value); });
    on('showPreamble', (el) => {
      el.onchange = () => Store.setMeta('preamble', el.checked ? (Store.doc.meta.preamble || window.APP_DATA.DEFAULT_META.preamble) : '');
    });
    on('wmText', (el) => { el.onchange = () => Store.setMeta('watermark', el.value); });
    on('copies', (el) => { el.onchange = () => Store.setMeta('copies', Math.max(1, +el.value || 3)); });
    on('btnToday', (el) => { el.onclick = () => Store.setMeta('docDate', FA.todayJalali()); });

    // بخش انتخابی
    on('selTitle', (el) => {
      el.onchange = () => {
        const s = Store.findSection(UI.selected);
        if (!s) return;
        Store.update((dd) => { const x = dd.sections.find((y) => y.id === s.id); if (x) x.title = el.value; }, 'عنوان بخش');
      };
    });
    on('btnEditSec', (el) => { el.onclick = () => openSectionEditor(UI.selected); });
    on('btnSecDup', (el) => { el.onclick = () => { Store.duplicateSection(UI.selected); toast('تکثیر شد', 'ok'); }; });
    on('btnSecDel', (el) => {
      el.onclick = () => {
        if (!UI.selected) return;
        Store.removeSection(UI.selected); UI.selected = null; toast('حذف شد', 'warn');
      };
    });
    on('btnSecUp', (el) => { el.onclick = () => Store.nudgeSection(UI.selected, -1); });
    on('btnSecDown', (el) => { el.onclick = () => Store.nudgeSection(UI.selected, 1); });
    on('btnAddToSec', (el) => { el.onclick = () => addBlockToSelected(); });

    // هوشمندها
    on('btnSmartPay', (el) => { el.onclick = smartAmountToWords; });
    on('btnSmartToday', (el) => { el.onclick = smartToday; });
    on('btnSmartClean', (el) => { el.onclick = smartClean; });
    on('btnSmartNum', (el) => { el.onclick = () => { renderCanvas(); toast('مواد بازشماری شد', 'ok'); }; });
    on('btnLibSave', (el) => { el.onclick = () => { Store.saveToLibrary(); toast('در کتابخانه ذخیره شد', 'ok'); }; });
    on('btnLibOpen', (el) => { el.onclick = openLibrary; });
    on('btnLegalLib', (el) => { el.onclick = () => openLegalLibrary(null); });
    on('btnLegalCite', (el) => { el.onclick = () => { if (UI.ui.legalPickTarget) {} openLegalLibrary(null); }; });
  }

  /* ============================================================
     ابزارهای هوشمند
     ============================================================ */
  function smartAmountToWords() {
    const doc = Store.doc;
    let found = 0, filled = 0;
    Store.update((d) => {
      d.sections.forEach((s) => (s.body || []).forEach((b) => {
        if (b.type !== 'fields' || !b.amount) return;
        const num = (b.items || []).find((f) => /عددی|مبلغ/.test(f.label) && !/حروف/.test(f.label));
        const words = (b.items || []).find((f) => /حروف/.test(f.label));
        if (!num || !words) return;
        found++;
        const raw = (num.value || '').replace(/[,\s٬]/g, '');
        if (raw) {
          const w = FA.numberToWords(FA.toEn(raw));
          if (w) { words.value = w + ' ' + (words.unit || ''); filled++; }
        }
      }));
    }, 'تبدیل مبلغ به حروف');
    if (!found) toast('بلوک مبلغ (عددی/حروف) پیدا نشد', 'warn');
    else if (!filled) toast('ابتدا مبلغ عددی را در سند وارد کنید', 'warn');
    else toast('به حروف نوشته شد ✓', 'ok');
  }

  function smartToday() {
    const d = FA.todayJalali();
    let n = 0;
    Store.update((dd) => {
      dd.sections.forEach((s) => (s.body || []).forEach((b) => {
        if (b.type !== 'fields') return;
        (b.items || []).forEach((f) => {
          if (/تاریخ/.test(f.label) && !f.value) { f.value = d; n++; }
        });
      }));
      dd.sections.forEach((s) => {
        (s.items || []).forEach((it) => (it.fields || []).forEach((f) => {
          if (f.type === 'date' && !f.value) { f.value = d; n++; }
        }));
      });
    }, 'درج تاریخ');
    toast(n ? FA.toFa(n) + ' تاریخ درج شد' : 'فیلد تاریخ خالی یافت نشد', n ? 'ok' : 'warn');
  }

  function smartClean() {
    const walk = (o) => {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (o && typeof o === 'object') {
        Object.keys(o).forEach((k) => {
          if (typeof o[k] === 'string' && ['title', 'text', 'intro', 'value', 'label', 'name', 'tagline', 'preamble'].includes(k)) {
            o[k] = FA.normalizeText(o[k]).replace(/ {2,}/g, ' ').trim();
          } else walk(o[k]);
        });
      }
    };
    Store.update((d) => { walk(d.sections); d.meta.preamble = FA.normalizeText(d.meta.preamble || ''); }, 'اصلاح نویسه‌ها');
    toast('متن اصلاح شد ✓', 'ok');
  }

  /* ============================================================
     افزودن بخش / بلوک
     ============================================================ */
  const SECTION_TYPES = [
    { id: 'material', icon: 'list', name: 'ماده جدید', desc: 'با عنوان، بندها و تبصره — شماره خودکار' },
    { id: 'custom', icon: 'pen', name: 'متن آزاد', desc: 'بخش بدون شماره با متن دلخواه' },
    { id: 'parties', icon: 'type', name: 'طرفین قرارداد', desc: 'فروشنده و خریدار با فیلدهای هویتی' },
    { id: 'signatures', icon: 'pen', name: 'امضا و اقرار', desc: 'کارت‌های امضا و اثر انگشت' },
    { id: 'people', icon: 'hash', name: 'شهود / اشخاص', desc: 'مشخصات شاهدین' },
    { id: 'extra', icon: 'shield', name: 'بندهای حقوقی آماده', desc: 'فورس ماژور، محرمانگی، پرداخت اقساطی، صورت‌جلسه' }
  ];

  function openAddSection() {
    openModal({
      title: 'افزودن بخش به سند', icon: 'plus', slim: false,
      body: `
        <div class="hint" style="margin-bottom:10px">نوع بخش را انتخاب کنید. بخش جدید به انتهای سند (قبل از امضاها در صورت امکان) افزوده می‌شود.</div>
        <div class="tpl-grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
          ${SECTION_TYPES.map((t) => `
            <button class="tpl-card" data-st="${t.id}" style="padding:0">
              <div style="padding:14px;display:flex;gap:10px;align-items:flex-start;text-align:right">
                <span style="width:32px;height:32px;border-radius:9px;background:#e8f6f3;color:#0f766e;display:grid;place-items:center;flex:0 0 auto">${I(t.icon)}</span>
                <span>
                  <span style="display:block;font-weight:800;font-size:12.5px">${t.name}</span>
                  <span style="display:block;font-size:10.5px;color:#94a3b8;margin-top:3px;line-height:1.7">${t.desc}</span>
                </span>
              </div>
            </button>`).join('')}
        </div>
        <div id="extraBox" style="display:none;margin-top:14px">
          <div class="sb-section" style="border-color:#bfe3dd">
            <div class="sb-inner">
              <div class="grid2">
                <button class="btn sm" data-ex="forceMajeure">فورس ماژور</button>
                <button class="btn sm" data-ex="confidentiality">محرمانگی</button>
                <button class="btn sm" data-ex="payments">جدول پرداخت اقساطی</button>
                <button class="btn sm" data-ex="handover">صورت‌جلسه تحویل</button>
              </div>
            </div>
          </div>
        </div>`,
      foot: `<span class="hint">بخش‌های استاندارد را می‌توانید چندین بار اضافه کنید.</span><span class="spacer"></span><button class="btn" data-close>بستن</button>`
    });

    const mb = $('#modalBody');
    $$('[data-st]', mb).forEach((b) => {
      b.onclick = () => {
        const t = b.dataset.st;
        if (t === 'extra') { $('#extraBox', mb).style.display = 'block'; return; }
        const insertAt = signIndex();
        let newSec = null;
        if (t === 'material') {
          newSec = {
            id: APP_DATA.uid('sec'), type: 'material', number: null, title: 'ماده جدید',
            body: [{ id: APP_DATA.uid('b'), type: 'para', text: 'متن این ماده را اینجا بنویسید…' }]
          };
        } else if (t === 'custom') {
          newSec = { id: APP_DATA.uid('sec'), type: 'custom', title: 'بخش جدید', noNumber: true, body: [{ id: APP_DATA.uid('b'), type: 'para', text: 'متن بخش…' }] };
        } else if (t === 'parties') {
          newSec = {
            id: APP_DATA.uid('sec'), type: 'parties', title: 'طرفین قرارداد',
            roles: [
              { id: APP_DATA.uid('role'), key: 'seller', label: 'طرف اول', name: 'نام و نام خانوادگی', fields: [
                { id: APP_DATA.uid('f'), label: 'فرزند', value: '' }, { id: APP_DATA.uid('f'), label: 'شماره ملی', value: '' }], tagline: '' }
            ],
            notes: []
          };
        } else if (t === 'signatures') newSec = APP_DATA.signaturesSection();
        else if (t === 'people') newSec = APP_DATA.peopleSection();
        if (!newSec) return;
        Store.insertSection(newSec, insertAt);
        closeModal();
        UI.selected = newSec.id;
        setTimeout(() => selectSection(newSec.id, true), 120);
        toast('بخش افزوده شد', 'ok');
        if (newSec.type === 'material' || newSec.type === 'custom') setTimeout(() => openSectionEditor(newSec.id), 220);
      };
    });
    $$('[data-ex]', mb).forEach((b) => {
      b.onclick = () => {
        const s = APP_DATA.extraSection(b.dataset.ex);
        if (!s) return;
        Store.insertSection(s, signIndex());
        closeModal();
        UI.selected = s.id;
        toast('بند حقوقی افزوده شد', 'ok');
      };
    });
  }

  function signIndex() {
    const i = Store.doc.sections.findIndex((s) => s.type === 'signatures' || s.type === 'people');
    return i < 0 ? Store.doc.sections.length : i;
  }

  function addBlockToSelected() {
    if (!UI.selected) { toast('ابتدا یک بخش را انتخاب کنید', 'warn'); return; }
    const s = Store.findSection(UI.selected);
    if (!s) return;
    if (!s.body) { toast('این بخش بلوک افزودنی ندارد', 'warn'); return; }
    Store.update((d) => {
      const sec = d.sections.find((x) => x.id === UI.selected);
      sec.body.push({ id: APP_DATA.uid('b'), type: 'para', text: 'بند جدید…' });
    }, 'افزودن بند');
    toast('بند افزوده شد', 'ok');
  }

  function addListToSelected() {
    if (!UI.selected) { toast('ابتدا بخشی را انتخاب کنید', 'warn'); return; }
    const s = Store.findSection(UI.selected);
    if (!s || !s.body) { toast('این بخش بندپذیر نیست', 'warn'); return; }
    Store.update((d) => {
      const sec = d.sections.find((x) => x.id === UI.selected);
      sec.body.push({ id: APP_DATA.uid('b'), type: 'list', style: 'num', items: [] });
    }, 'افزودن بند شماره‌دار');
    // ویرایشگر بلوک برای افزودن آیتم
    setTimeout(() => openSectionEditor(UI.selected), 80);
  }

  function addNoteToSelected() {
    if (!UI.selected) { toast('ابتدا بخشی را انتخاب کنید', 'warn'); return; }
    const s = Store.findSection(UI.selected);
    if (!s) return;
    if (s.type === 'parties') {
      Store.update((d) => {
        const sec = d.sections.find((x) => x.id === UI.selected);
        sec.notes = sec.notes || [];
        sec.notes.push({ id: APP_DATA.uid('n'), label: 'تبصره', text: 'متن تبصره…' });
      }, 'افزودن تبصره');
    } else if (s.body) {
      Store.update((d) => {
        const sec = d.sections.find((x) => x.id === UI.selected);
        sec.body.push({ id: APP_DATA.uid('b'), type: 'note', label: 'تبصره', text: 'متن تبصره…' });
      }, 'افزودن تبصره');
    } else toast('این بخش تبصره‌پذیر نیست', 'warn');
    toast('تبصره افزوده شد', 'ok');
  }

  function addTableToSelected() {
    if (!UI.selected) { toast('ابتدا بخشی را انتخاب کنید', 'warn'); return; }
    const s = Store.findSection(UI.selected);
    if (!s || !s.body) { toast('این بخش جدول‌پذیر نیست', 'warn'); return; }
    Store.update((d) => {
      const sec = d.sections.find((x) => x.id === UI.selected);
      sec.body.push({
        id: APP_DATA.uid('b'), type: 'table',
        headers: ['ردیف', 'شرح', 'مبلغ (ریال)'],
        rows: [['۱', '............................', '............................'], ['۲', '............................', '............................']]
      });
    }, 'افزودن جدول');
    toast('جدول افزوده شد', 'ok');
  }

  /* ============================================================
     ویرایشگر کامل بخش (بلوک‌ها)
     ============================================================ */
  function openSectionEditor(id) {
    const sec = Store.findSection(id);
    if (!sec) return;
    if (sec.type === 'signatures' || sec.type === 'people' || sec.type === 'parties') {
      openSpecialEditor(id);
      return;
    }
    if (!sec.body) { toast('این بخش محتوای بلوکی ندارد', 'warn'); return; }

    const BLOCK_KINDS = {
      para: 'پاراگراف', subhead: 'زیرعنوان', list: 'فهرست بندها', numlist: 'فهرست شماره‌دار (آماده)', note: 'تبصره', fields: 'فیلدهای فرم',
      table: 'جدول', quote: 'نقل قول', clause: 'بند حقوقی', pagebreak: 'شکست صفحه'
    };

    function blockUI(b, i) {
      let inner = '';
      if (b.type === 'para' || b.type === 'subhead' || b.type === 'quote') {
        inner = `<textarea class="input" data-bi="${i}" data-key="text" rows="${b.type === 'para' ? 3 : 2}" style="resize:vertical">${esc(b.text || '')}</textarea>`;
      } else if (b.type === 'note') {
        inner = `<div class="row"><div class="field" style="flex:0 0 105px"><label>عنوان</label><input class="input" data-bi="${i}" data-key="label" value="${esc(b.label || 'تبصره')}"></div>
          <div class="field"><label>متن تبصره</label><textarea class="input" data-bi="${i}" data-key="text" rows="2" style="resize:vertical">${esc(b.text || '')}</textarea></div></div>`;
      } else if (b.type === 'clause') {
        inner = `<div class="row"><div class="field" style="flex:0 0 120px"><label>عنوان بند</label><input class="input" data-bi="${i}" data-key="label" value="${esc(b.label || '')}"></div>
          <div class="field"><label>متن</label><textarea class="input" data-bi="${i}" data-key="text" rows="2" style="resize:vertical">${esc(b.text || '')}</textarea></div></div>`;
      } else if (b.type === 'list') {
        inner = `<div class="field"><label>سبک</label><select class="select" data-bi="${i}" data-key="style">
            <option value="num" ${b.style === 'num' ? 'selected' : ''}>شماره‌دار</option>
            <option value="dash" ${b.style === 'dash' ? 'selected' : ''}>خط تیره</option>
          </select></div>
          <div class="lst-edit" data-bi="${i}">
            ${(b.items || []).map((li, j) => `<div class="row" style="margin-bottom:4px">
                <textarea class="input" rows="2" data-bi="${i}" data-lij="${j}" style="resize:vertical">${esc(li.text || '')}</textarea>
                <button class="btn xs danger" data-del-li="${i}:${j}" title="حذف">${I('x')}</button>
              </div>`).join('')}
            <button class="btn xs" data-add-li="${i}">${I('plus')} بند</button>
          </div>`;
      } else if (b.type === 'fields') {
        inner = `<div class="grid2">
            <div class="field"><label>تعداد ستون</label><select class="select" data-bi="${i}" data-key="columns">
              ${[1, 2, 3].map((c) => `<option value="${c}" ${b.columns === c ? 'selected' : ''}>${FA.toFa(c)}</option>`).join('')}
            </select></div>
            <div class="field"><label>نوع</label><label class="switch-row" style="justify-content:flex-start;gap:6px"><input type="checkbox" id="amt-${i}" ${b.amount ? 'checked' : ''} data-amt="${i}"><span class="lab">بلوک مبلغ (تبدیل خودکار به حروف)</span></label></div>
          </div>
          ${(b.items || []).map((f, j) => `<div class="row" style="margin-bottom:4px">
              <input class="input" style="flex:0 0 96px" data-bi="${i}" data-fij="${j}" data-fk="label" value="${esc(f.label)}" placeholder="عنوان">
              <input class="input" data-bi="${i}" data-fij="${j}" data-fk="value" value="${esc(f.value || '')}" placeholder="مقدار">
              <button class="btn xs danger" data-del-fi="${i}:${j}">${I('x')}</button>
            </div>`).join('')}
          <button class="btn xs" data-add-fi="${i}">${I('plus')} فیلد</button>`;
      } else if (b.type === 'table') {
        inner = `<div class="hint">ستون‌ها با کاما (،) از هم جدا شوند:</div>
          <input class="input" data-bi="${i}" data-th="1" value="${esc((b.headers || []).join('، '))}" placeholder="سرستون‌ها">
          ${(b.rows || []).map((r, ri2) => `<div class="row" style="margin-bottom:4px">
            <input class="input" data-bi="${i}" data-tri="${ri2}" value="${esc(r.join('، '))}" placeholder="سطر ${FA.toFa(ri2 + 1)}">
            <button class="btn xs danger" data-del-tr="${i}:${ri2}">${I('x')}</button>
          </div>`).join('')}
          <div class="row"><button class="btn xs" data-add-tr="${i}">${I('plus')} سطر</button>
            <button class="btn xs" data-add-tc="${i}">${I('plus')} ستون</button></div>`;
      } else if (b.type === 'pagebreak') {
        inner = `<div class="hint">در این نقطه، صفحه جدید آغاز می‌شود.</div>`;
      }

      return `<div class="sb-section" style="margin-bottom:8px" data-blockcard="${i}">
        <summary style="display:flex;align-items:center;gap:6px;padding:7px 10px;background:#f8fafc;font-size:11.5px;font-weight:700;color:#334155;cursor:default">
          <span style="background:#e8f6f3;color:#0f766e;border-radius:6px;padding:1px 6px;font-size:10px">${FA.toFa(i + 1)}</span>
          ${BLOCK_KINDS[b.type] || b.type}
          <span style="margin-right:auto;display:flex;gap:2px">
            <button class="btn xs" data-bup="${i}" ${i === 0 ? 'disabled' : ''}>${I('up')}</button>
            <button class="btn xs" data-bdown="${i}" ${i === sec.body.length - 1 ? 'disabled' : ''}>${I('down')}</button>
            <button class="btn xs danger" data-bdel="${i}">${I('trash')}</button>
          </span>
        </summary>
        <div class="sb-inner">${inner}</div>
      </div>`;
    }

    openModal({
      title: 'ویرایش بخش: ' + (sec.title || ''), icon: 'pen', wide: true,
      body: `
        <div class="grid2" style="margin-bottom:12px">
          <div class="field"><label>عنوان بخش/ماده</label><input class="input" id="secEDTitle" value="${esc(sec.title || '')}"></div>
          <div class="field"><label>شماره دستی (اختیاری)</label><input class="input" id="secEDNumber" value="${esc(sec.number != null ? sec.number : '')}" placeholder="خودکار"></div>
        </div>
        <div id="blocksBox">${(sec.body || []).map(blockUI).join('')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;border-top:1px dashed #e2e8f0;padding-top:10px">
          <span class="hint" style="width:100%;margin-bottom:4px">افزودن بلوک جدید:</span>
          ${Object.entries(BLOCK_KINDS).filter(([k]) => k !== 'numlist').map(([k, v]) => `<button class="btn xs" data-addb="${k}">${I('plus')} ${v}</button>`).join('')}
        </div>`,
      foot: `<span class="hint">تغییرات پس از «ذخیره» اعمال می‌شود</span><span class="spacer"></span>
        <button class="btn" data-close>انصراف</button>
        <button class="btn primary" id="saveSecED">${I('check')} ذخیره بخش</button>`
    });

    const mb = $('#modalBody');
    // ویرایش زنده در سند (preview) — با تایپ
    mb.addEventListener('input', (e) => {
      const t = e.target;
      const bi = +(t.dataset.bi);
      const cur = () => Store.findSection(id).body[bi];
      if (isNaN(bi) || !cur()) return;
      if (t.dataset.key) { cur()[t.dataset.key] = t.value; }
      if (t.dataset.lij != null) { cur().items[+t.dataset.lij].text = t.value; }
      if (t.dataset.fij != null) { cur().items[+t.dataset.fij][t.dataset.fk] = t.value; }
      if (t.dataset.th) { cur().headers = t.value.split(/[،,]/).map((s) => s.trim()).filter(Boolean); }
      if (t.dataset.tri != null) { cur().rows[+t.dataset.tri] = t.value.split(/[،,]/).map((s) => s.trim()); }
      Store.persist();
    });
    mb.addEventListener('change', (e) => {
      const t = e.target;
      const bi = +(t.dataset.bi);
      const cur = () => Store.findSection(id).body[bi];
      if (isNaN(bi) || !cur()) return;
      if (t.dataset.amt != null) cur().amount = t.checked;
      clearTimeout(UI._edTimer);
      UI._edTimer = setTimeout(() => renderCanvas(), 150);
    });

    $('#secEDTitle', mb).oninput = (e) => { sec.title = e.target.value; Store.persist(); };
    $('#secEDNumber', mb).oninput = (e) => { sec.number = e.target.value ? +FA.toEn(e.target.value) : null; Store.persist(); };

    $('[data-close]', mb.parentElement).onclick = closeModal;
    $('#saveSecED', mb.parentElement).onclick = () => {
      Store.snapshot('ویرایش بخش');
      Store.persist(true);
      closeModal();
      renderCanvas();
      toast('بخش ذخیره شد', 'ok');
    };

    const rerender = () => {
      $('#blocksBox', mb).innerHTML = (Store.findSection(id).body || []).map(blockUI).join('');
      bindBlockEvents();
    };

    function bindBlockEvents() {
      $$('[data-bdel]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.bdel;
        Store.findSection(id).body.splice(i, 1); Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-bup]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.bup; const arr = Store.findSection(id).body;
        if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; Store.persist(); rerender(); renderCanvas(); }
      });
      $$('[data-bdown]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.bdown; const arr = Store.findSection(id).body;
        if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; Store.persist(); rerender(); renderCanvas(); }
      });
      $$('[data-add-li]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.addLi; Store.findSection(id).body[i].items.push({ id: APP_DATA.uid('li'), text: 'بند جدید…' });
        Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-del-li]', mb).forEach((b) => b.onclick = () => {
        const [i, j] = b.dataset.delLi.split(':').map(Number);
        Store.findSection(id).body[i].items.splice(j, 1); Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-add-fi]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.addFi; Store.findSection(id).body[i].items.push({ id: APP_DATA.uid('f'), label: 'عنوان', value: '' });
        Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-del-fi]', mb).forEach((b) => b.onclick = () => {
        const [i, j] = b.dataset.delFi.split(':').map(Number);
        Store.findSection(id).body[i].items.splice(j, 1); Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-add-tr]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.addTr; const tbl = Store.findSection(id).body[i];
        tbl.rows.push(tbl.headers.map(() => '............................'));
        Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-del-tr]', mb).forEach((b) => b.onclick = () => {
        const [i, j] = b.dataset.delTr.split(':').map(Number);
        Store.findSection(id).body[i].rows.splice(j, 1); Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-add-tc]', mb).forEach((b) => b.onclick = () => {
        const i = +b.dataset.addTc; const tbl = Store.findSection(id).body[i];
        tbl.headers.push('ستون'); tbl.rows.forEach((r) => r.push(''));
        Store.persist(); rerender(); renderCanvas();
      });
      $$('[data-addb]', mb).forEach((b) => b.onclick = () => {
        const k = b.dataset.addb;
        const s2 = Store.findSection(id);
        let nb = { id: APP_DATA.uid('b'), type: k };
        if (k === 'para' || k === 'subhead' || k === 'quote') nb.text = 'متن جدید…';
        if (k === 'note') { nb.label = 'تبصره'; nb.text = 'متن تبصره…'; }
        if (k === 'clause') { nb.label = 'بند'; nb.text = 'متن…'; }
        if (k === 'list') { nb.style = 'num'; nb.items = [{ id: APP_DATA.uid('li'), text: 'بند اول…' }]; }
        if (k === 'fields') { nb.columns = 2; nb.items = [{ id: APP_DATA.uid('f'), label: 'عنوان', value: '' }]; }
        if (k === 'table') { nb.headers = ['ردیف', 'شرح', 'مبلغ']; nb.rows = [['۱', '', '']]; }
        s2.body.push(nb); Store.persist(); rerender(); renderCanvas();
        $('#blocksBox', mb).scrollTop = 99999;
      });
    }
    bindBlockEvents();
  }

  /* ویرایشگر بخش‌های ویژه (طرفین / امضا / شهود) */
  function openSpecialEditor(id) {
    const sec = Store.findSection(id);
    if (!sec) return;
    let inner = '';

    if (sec.type === 'parties') {
      inner = `
        <div class="field" style="margin-bottom:10px"><label>عنوان بخش</label><input class="input" id="spTitle" value="${esc(sec.title)}"></div>
        ${(sec.roles || []).map((r, i) => `
          <div class="sb-section" style="margin-bottom:8px">
            <summary style="padding:7px 10px;background:#f8fafc;font-weight:700;font-size:11.5px;cursor:default;display:flex;gap:6px;align-items:center">
              ${FA.toFa(i + 1)}. ${esc(r.label)}
              <button class="btn xs danger" style="margin-right:auto" data-delrole="${i}">${I('trash')}</button>
            </summary>
            <div class="sb-inner">
              <div class="field"><label>عنوان نقش</label><input class="input" data-r="${i}" data-rk="label" value="${esc(r.label)}"></div>
              <div class="field"><label>نام کامل</label><input class="input" data-r="${i}" data-rk="name" value="${esc(r.name)}"></div>
              ${(r.fields || []).map((f, j) => `<div class="row">
                <input class="input" style="flex:0 0 100px" data-r="${i}" data-rf="${j}" data-rfk="label" value="${esc(f.label)}">
                <input class="input" data-r="${i}" data-rf="${j}" data-rfk="value" value="${esc(f.value || '')}" placeholder="مقدار">
                <button class="btn xs danger" data-delfield="${i}:${j}">${I('x')}</button>
              </div>`).join('')}
              <button class="btn xs" data-addfield="${i}">${I('plus')} فیلد</button>
              <div class="field"><label>جمله پایانی</label><input class="input" data-r="${i}" data-rk="tagline" value="${esc(r.tagline || '')}"></div>
            </div>
          </div>`).join('')}
        <button class="btn sm" id="addRole">${I('plus')} افزودن طرف جدید</button>
        <div style="margin-top:14px" class="hint">تبصره‌های این بخش:</div>
        ${(sec.notes || []).map((nt, i) => `<div class="row" style="margin-top:5px">
          <input class="input" style="flex:0 0 90px" data-note="${i}" data-nk="label" value="${esc(nt.label)}">
          <input class="input" data-note="${i}" data-nk="text" value="${esc(nt.text)}">
          <button class="btn xs danger" data-delnote="${i}">${I('x')}</button>
        </div>`).join('')}
        <button class="btn xs" id="addNoteP" style="margin-top:5px">${I('plus')} تبصره</button>`;
    } else if (sec.type === 'signatures') {
      inner = `
        <div class="field" style="margin-bottom:10px"><label>عنوان بخش</label><input class="input" id="spTitle" value="${esc(sec.title)}"></div>
        ${(sec.items || []).map((it, i) => `
          <div class="sb-section" style="margin-bottom:8px">
            <summary style="padding:7px 10px;background:#f8fafc;font-weight:700;font-size:11.5px;cursor:default;display:flex;gap:6px;align-items:center">
              ${esc(it.title)}<button class="btn xs danger" style="margin-right:auto" data-delsig="${i}">${I('trash')}</button>
            </summary>
            <div class="sb-inner">
              <div class="field"><label>عنوان کارت</label><input class="input" data-sig="${i}" data-sk="title" value="${esc(it.title)}"></div>
              <div class="field"><label>متن اقرار</label><textarea class="input" rows="3" data-sig="${i}" data-sk="intro" style="resize:vertical">${esc(it.intro || '')}</textarea></div>
              ${(it.fields || []).map((f, j) => `<div class="row">
                <input class="input" style="flex:0 0 110px" data-sig="${i}" data-sf="${j}" data-sfk="label" value="${esc(f.label)}">
                ${f.type === 'sign'
                  ? `<input class="input" value="(محل امضا و اثر انگشت)" disabled style="background:#f8fafc">`
                  : `<input class="input" data-sig="${i}" data-sf="${j}" data-sfk="value" value="${esc(f.value || '')}" placeholder="مقدار">`}
                <button class="btn xs danger" data-delsf="${i}:${j}">${I('x')}</button>
              </div>`).join('')}
              <button class="btn xs" data-addsf="${i}">${I('plus')} فیلد</button>
            </div>
          </div>`).join('')}
        <button class="btn sm" id="addSig">${I('plus')} افزودن کارت امضا</button>`;
    } else if (sec.type === 'people') {
      inner = `
        <div class="field" style="margin-bottom:10px"><label>عنوان بخش</label><input class="input" id="spTitle" value="${esc(sec.title)}"></div>
        ${(sec.people || []).map((p, i) => `
          <div class="sb-section" style="margin-bottom:8px">
            <summary style="padding:7px 10px;background:#f8fafc;font-weight:700;font-size:11.5px;cursor:default;display:flex;gap:6px;align-items:center">
              ${esc(p.title)}<button class="btn xs danger" style="margin-right:auto" data-delppl="${i}">${I('trash')}</button>
            </summary>
            <div class="sb-inner">
              <div class="field"><label>عنوان</label><input class="input" data-ppl="${i}" data-pk="title" value="${esc(p.title)}"></div>
              ${(p.fields || []).map((f, j) => `<div class="row">
                <input class="input" style="flex:0 0 110px" data-ppl="${i}" data-pf="${j}" data-pfk="label" value="${esc(f.label)}">
                ${f.type === 'sign'
                  ? `<input class="input" value="(محل امضا)" disabled style="background:#f8fafc">`
                  : `<input class="input" data-ppl="${i}" data-pf="${j}" data-pfk="value" value="${esc(f.value || '')}" placeholder="مقدار">`}
                <button class="btn xs danger" data-delpf="${i}:${j}">${I('x')}</button>
              </div>`).join('')}
              <button class="btn xs" data-addpf="${i}">${I('plus')} فیلد</button>
            </div>
          </div>`).join('')}
        <button class="btn sm" id="addPpl">${I('plus')} افزودن شخص</button>`;
    }

    openModal({
      title: 'ویرایش: ' + (sec.title || ''), icon: 'pen', wide: true, body: inner,
      foot: `<span class="hint">تغییرات بلافاصله در سند اعمال می‌شود</span><span class="spacer"></span>
        <button class="btn primary" data-close>${I('check')} پایان ویرایش</button>`
    });

    const mb = $('#modalBody');
    const s = () => Store.findSection(id);
    const refresh = () => { renderCanvas(); };

    mb.addEventListener('input', (e) => {
      const t = e.target;
      const sec2 = s();
      if (t.id === 'spTitle') sec2.title = t.value;
      if (t.dataset.r != null) {
        const r = sec2.roles[+t.dataset.r];
        if (t.dataset.rf != null) r.fields[+t.dataset.rf][t.dataset.rfk] = t.value;
        else r[t.dataset.rk] = t.value;
      }
      if (t.dataset.note != null) sec2.notes[+t.dataset.note][t.dataset.nk] = t.value;
      if (t.dataset.sig != null) {
        const it = sec2.items[+t.dataset.sig];
        if (t.dataset.sf != null) it.fields[+t.dataset.sf][t.dataset.sfk] = t.value;
        else it[t.dataset.sk] = t.value;
      }
      if (t.dataset.ppl != null) {
        const p = sec2.people[+t.dataset.ppl];
        if (t.dataset.pf != null) p.fields[+t.dataset.pf][t.dataset.pfk] = t.value;
        else p[t.dataset.pk] = t.value;
      }
      Store.persist();
      clearTimeout(UI._spTimer);
      UI._spTimer = setTimeout(refresh, 260);
    });

    const rebuild = () => { closeModal(); setTimeout(() => openSpecialEditor(id), 40); refresh(); };
    $('[data-close]', mb.parentElement).onclick = () => { closeModal(); refresh(); };

    // دکمه‌های ساختاری
    mb.querySelectorAll('[data-delrole]').forEach((b) => b.onclick = () => { s().roles.splice(+b.dataset.delrole, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-delfield]').forEach((b) => b.onclick = () => { const [i, j] = b.dataset.delfield.split(':').map(Number); s().roles[i].fields.splice(j, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-addfield]').forEach((b) => b.onclick = () => { s().roles[+b.dataset.addfield].fields.push({ id: APP_DATA.uid('f'), label: 'عنوان', value: '' }); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-delnote]').forEach((b) => b.onclick = () => { s().notes.splice(+b.dataset.delnote, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-delsig]').forEach((b) => b.onclick = () => { s().items.splice(+b.dataset.delsig, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-delsf]').forEach((b) => b.onclick = () => { const [i, j] = b.dataset.delsf.split(':').map(Number); s().items[i].fields.splice(j, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-addsf]').forEach((b) => b.onclick = () => { s().items[+b.dataset.addsf].fields.push({ id: APP_DATA.uid('f'), label: 'فیلد', value: '' }); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-delppl]').forEach((b) => b.onclick = () => { s().people.splice(+b.dataset.delppl, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-delpf]').forEach((b) => b.onclick = () => { const [i, j] = b.dataset.delpf.split(':').map(Number); s().people[i].fields.splice(j, 1); Store.persist(); rebuild(); });
    mb.querySelectorAll('[data-addpf]').forEach((b) => b.onclick = () => { s().people[+b.dataset.addpf].fields.push({ id: APP_DATA.uid('f'), label: 'فیلد', value: '' }); Store.persist(); rebuild(); });

    const addRole = $('#addRole', mb);
    if (addRole) addRole.onclick = () => {
      s().roles.push({ id: APP_DATA.uid('role'), label: 'طرف جدید', name: '', fields: [
        { id: APP_DATA.uid('f'), label: 'فرزند', value: '' }, { id: APP_DATA.uid('f'), label: 'شماره ملی', value: '' }], tagline: '' });
      Store.persist(); rebuild();
    };
    const addNoteP = $('#addNoteP', mb);
    if (addNoteP) addNoteP.onclick = () => { s().notes.push({ id: APP_DATA.uid('n'), label: 'تبصره', text: '' }); Store.persist(); rebuild(); };
    const addSig = $('#addSig', mb);
    if (addSig) addSig.onclick = () => {
      s().items.push({ id: APP_DATA.uid('sig'), title: 'امضای طرف جدید', intro: '', fields: [
        { id: APP_DATA.uid('f'), label: 'نام و نام خانوادگی', value: '' },
        { id: APP_DATA.uid('f'), label: 'امضا و اثر انگشت', type: 'sign' },
        { id: APP_DATA.uid('f'), label: 'تاریخ', type: 'date', value: '' }] });
      Store.persist(); rebuild();
    };
    const addPpl = $('#addPpl', mb);
    if (addPpl) addPpl.onclick = () => {
      s().people.push({ id: APP_DATA.uid('p'), title: 'شاهد جدید', fields: [
        { id: APP_DATA.uid('f'), label: 'نام و نام خانوادگی', value: '' },
        { id: APP_DATA.uid('f'), label: 'نام پدر', value: '' },
        { id: APP_DATA.uid('f'), label: 'شماره ملی', value: '' },
        { id: APP_DATA.uid('f'), label: 'امضا و اثر انگشت', type: 'sign' }] });
      Store.persist(); rebuild();
    };
  }

  /* ============================================================
     گالری قالب‌ها
     ============================================================ */
  function openGallery(withContent) {
    const cur = Store.doc.meta.theme;
    openModal({
      title: withContent ? 'انتخاب قالب با محتوای نمونه' : 'گالری قالب‌های حرفه‌ای', icon: 'template', wide: true,
      body: `
        <div class="hint" style="margin-bottom:12px">
          ${withContent ? 'هشدار: محتوای فعلی با محتوای نمونه قالب جدید جایگزین می‌شود (قابل واگرد با Ctrl+Z).' : 'با انتخاب قالب، ظاهر سند عوض می‌شود و متن و ساختار فعلی شما حفظ خواهد شد.'}
        </div>
        <div class="tpl-grid">
          ${APP_DATA.TEMPLATES.map((t) => `
            <div class="tpl-card ${cur === t.theme ? 'active' : ''}" data-gt="${t.id}">
              <div class="tpl-thumb thumb-${t.theme}" style="background:${t.theme === 'luxury' ? '#fffdf6' : t.theme === 'minimal' ? '#fff' : t.theme === 'office' ? '#f8fafc' : '#fff'}">
                <div class="mini">
                  <div style="display:flex;justify-content:space-between;align-items:center;height:16px">
                    <div style="width:9px;height:9px;border-radius:50%;background:${themeColor(t.theme)};opacity:.8"></div>
                    <div style="width:44%;height:4px;border-radius:2px;background:#0f172a;opacity:.75"></div>
                    <div style="width:9px"></div>
                  </div>
                  <div class="mtitle" style="background:${themeColor(t.theme)};width:52%"></div>
                  <div class="mline mid"></div><div class="mline"></div><div class="mline"></div><div class="mline short"></div>
                  <div class="mline" style="background:${themeColor(t.theme)};opacity:.45;width:30%;height:5px"></div>
                  <div class="mline mid"></div><div class="mline"></div><div class="mline short"></div>
                  <div class="mline" style="background:${themeColor(t.theme)};opacity:.45;width:30%;height:5px"></div>
                  <div class="mline"></div><div class="mline mid"></div>
                </div>
                ${t.id === 'judicial' ? '<span class="tpl-badge">پیشنهاد ویژه</span>' : ''}
              </div>
              <div class="tpl-meta">
                <div class="n">${esc(t.name)} <span class="t">${esc(t.tag)}</span></div>
                <div class="d">${esc(t.desc)}</div>
                <div style="display:flex;gap:5px;margin-top:6px">
                  <button class="btn xs primary" style="flex:1" data-apply="${t.id}">${withContent ? 'ساخت با این قالب' : 'اعمال ظاهر'}</button>
                  ${withContent ? '' : `<button class="btn xs" data-applyfull="${t.id}" title="محتوای نمونه">${I('refresh')}</button>`}
                </div>
              </div>
            </div>`).join('')}
        </div>`,
      foot: `<span class="hint">۶ قالب حرفه‌ای با فونت‌ها و رنگ‌بندی متفاوت</span><span class="spacer"></span><button class="btn" data-close>بستن</button>`
    });
    const mb = $('#modalBody');
    $('[data-close]', mb.parentElement).onclick = closeModal;
    $$('[data-apply]', mb).forEach((b) => b.onclick = () => {
      Store.applyTemplate(b.dataset.apply, !withContent);
      closeModal();
      toast('قالب اعمال شد ✓', 'ok');
      UI.fit = true; setTimeout(fitZoom, 100);
    });
    $$('[data-applyfull]', mb).forEach((b) => b.onclick = () => {
      if (!confirm('محتوای فعلی با نمونه قالب «' + b.dataset.applyfull + '» جایگزین شود؟ (Ctrl+Z قابل بازگردانی است)')) return;
      Store.applyTemplate(b.dataset.applyfull, false);
      closeModal();
      UI.selected = null;
      toast('سند با قالب جدید ساخته شد', 'ok');
      UI.fit = true; setTimeout(fitZoom, 100);
    });
  }

  function openTemplateKeepData() {
    openGallery(false);
  }
  function openThemeTab() { UI.ui.tab = 'theme'; saveUI(); syncTabs(); renderPanel(); openRight(); }
  function openFontTab() { UI.ui.tab = 'font'; saveUI(); syncTabs(); renderPanel(); openRight(); }
  function openSizeTab() { UI.ui.tab = 'font'; saveUI(); syncTabs(); renderPanel(); openRight(); setTimeout(() => { const e = $('#fSize'); if (e) e.focus(); }, 60); }
  function openHeadTab() { UI.ui.tab = 'head'; saveUI(); syncTabs(); renderPanel(); openRight(); }
  function syncTabs() {
    $$('#tabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === UI.ui.tab));
  }

  /* ============================================================
     مودال
     ============================================================ */
  function openModal(opts) {
    const back = $('#modalBack');
    const m = $('#modal');
    m.className = 'modal' + (opts.wide ? ' wide' : '') + (opts.slim ? ' slim' : '');
    m.innerHTML = `
      <div class="modal-head">
        <span class="mt">${opts.icon ? I(opts.icon) : ''} ${esc(opts.title || '')}</span>
        <span class="spacer"></span>
        <button class="x" data-x>${I('x')}</button>
      </div>
      <div class="modal-body" id="modalBody">${opts.body || ''}</div>
      ${opts.foot ? `<div class="modal-foot" id="modalFoot">${opts.foot}</div>` : ''}`;
    back.classList.add('open');
    document.body.classList.add('modal-open');
    const x = $('[data-x]', m); if (x) x.onclick = closeModal;
    return m;
  }
  function closeModal() {
    $('#modalBack').classList.remove('open');
    document.body.classList.remove('modal-open');
    $('#modal').innerHTML = '';
  }

  /* ============================================================
     خروجی‌ها (فراخوانی)
     ============================================================ */
  function busy(btn, on) {
    if (!btn) return;
    if (on) { btn.dataset.txt = btn.innerHTML; btn.innerHTML = '<span class="spin"></span> در حال ساخت…'; btn.disabled = true; }
    else { btn.innerHTML = btn.dataset.txt || btn.innerHTML; btn.disabled = false; }
  }

  async function doWord() {
    const b = $('#rExport');
    toast('در حال ساخت فایل Word…', '');
    try {
      await Exporter.exportWord(Store.doc);
      toast('فایل Word ساخته شد ✓', 'ok');
    } catch (e) {
      console.error(e);
      toast('خطا در ساخت Word: ' + e.message, 'err', 4200);
    }
  }
  async function doPDFPrint() {
    if (UI.editMode) document.body.classList.add('preview-clean');
    // اطمینان از بارگذاری کامل فونت‌ها پیش از چاپ (وگرنه حروف فارسی به‌هم می‌ریزد)
    toast('آماده‌سازی فونت‌ها…', '', 1600);
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch (e) { /* ادامه بده */ }
    // یک فریم صبر کن تا چیدمان با فونت واقعی نهایی شود
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    toast('در پنجره چاپ، مقصد را «ذخیره به PDF» انتخاب کنید', 'ok', 3600);
    Exporter.exportPDFPrint();
  }
  async function doPDFImage() {
    openModal({
      title: 'ساخت PDF تصویری', icon: 'pdf', slim: true,
      body: `<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:9px 11px;margin-bottom:12px;font-size:11.5px;color:#9a3412;line-height:1.8">
          <b>توجه:</b> در این روش صفحات به تصویر تبدیل می‌شوند و ممکن است حروف فارسی در برخی مرورگرها دقیق نباشد. برای متن برداری و کاملاً صحیح از «PDF برداری» استفاده کنید.
        </div>
        <div style="text-align:center;padding:0">
        <div class="spin dark" style="width:34px;height:34px;border-width:3px;margin:0 auto 12px"></div>
        <div id="pdfProg" style="font-size:12.5px;color:#475569">در حال آماده‌سازی…</div>
        <div style="height:6px;background:#eef2f6;border-radius:6px;overflow:hidden;margin-top:12px">
          <div id="pdfBar" style="height:100%;width:0;background:#0f766e;transition:width .25s"></div>
        </div>
      </div>`
    });
    try {
      const el = $('#pages');
      await Exporter.exportPDFImage(el, (i, n) => {
        const t = $('#pdfProg'), bar = $('#pdfBar');
        if (t) t.textContent = 'صفحه ' + FA.toFa(i) + ' از ' + FA.toFa(n);
        if (bar) bar.style.width = (i / n * 100) + '%';
      });
      closeModal();
      toast('فایل PDF ساخته شد ✓', 'ok');
    } catch (e) {
      console.error(e);
      closeModal();
      toast('خطا: ' + e.message, 'err', 4000);
    }
  }
  async function doHTML() {
    try {
      await Exporter.exportHTML(Store.doc);
      toast('فایل HTML مستقل ذخیره شد', 'ok');
    } catch (e) { toast('خطا: ' + e.message, 'err'); }
  }
  function doTXT() { Exporter.exportTXT(Store.doc); toast('فایل متنی ذخیره شد', 'ok'); }
  function doJSON() { Exporter.exportJSONFile(); toast('فایل پشتیبان ذخیره شد', 'ok'); }

  function openImport() {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          Store.importJSON(r.result);
          toast('فایل با موفقیت بارگذاری شد ✓', 'ok');
        } catch (e) { toast('فایل نامعتبر: ' + e.message, 'err', 3800); }
      };
      r.readAsText(f);
    };
    inp.click();
  }

  function openLibrary() {
    const lib = Store.listLibrary();
    openModal({
      title: 'کتابخانه اسناد من', icon: 'book', wide: true,
      body: lib.length ? `<div style="display:flex;flex-direction:column;gap:8px">
        ${lib.map((e) => `<div class="sb-section" style="margin:0">
          <div class="sb-inner" style="flex-direction:row;align-items:center;gap:10px">
            <span style="width:32px;height:32px;border-radius:8px;background:#e8f6f3;color:#0f766e;display:grid;place-items:center;flex:0 0 auto">${I('file')}</span>
            <span style="flex:1;min-width:0">
              <b style="display:block;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.name)}</b>
              <span style="font-size:10.5px;color:#94a3b8">${new Date(e.at).toLocaleString('fa-IR')} — ${FA.toFa((e.doc.sections || []).length)} بخش</span>
            </span>
            <button class="btn xs primary" data-lib-load="${e.id}">${I('upload')} بازیابی</button>
            <button class="btn xs danger" data-lib-del="${e.id}">${I('trash')}</button>
          </div>
        </div>`).join('')}
      </div>` : `<div class="empty">${I('book')}<br>کتابخانه خالی است.<br><span class="hint">از دکمه «ذخیره نسخه در کتابخانه» استفاده کنید.</span></div>`,
      foot: `<span class="hint">${FA.toFa(lib.length)} نسخه ذخیره‌شده</span><span class="spacer"></span>
        <button class="btn primary" id="libSaveNow">${I('save')} ذخیره نسخه فعلی</button>
        <button class="btn" data-close>بستن</button>`
    });
    const mb = $('#modalBody');
    $('[data-close]', mb.parentElement).onclick = closeModal;
    const sn = $('#libSaveNow'); if (sn) sn.onclick = () => { Store.saveToLibrary(); closeModal(); openLibrary(); toast('ذخیره شد', 'ok'); };
    $$('[data-lib-load]', mb).forEach((b) => b.onclick = () => {
      if (Store.loadFromLibrary(b.dataset.libLoad)) { closeModal(); toast('نسخه بازیابی شد ✓', 'ok'); }
    });
    $$('[data-lib-del]', mb).forEach((b) => b.onclick = () => {
      Store.removeFromLibrary(b.dataset.libDel); closeModal(); openLibrary();
    });
  }

  function confirmNew(templateId) {
    openModal({
      title: 'سند جدید', icon: 'refresh', slim: true,
      body: `<div class="hint" style="line-height:2">با ساخت سند جدید، محتوای فعلی جایگزین می‌شود. این عمل با Ctrl+Z قابل بازگردانی است. برای اطمینان می‌توانید ابتدا نسخه فعلی را در کتابخانه ذخیره کنید.</div>`,
      foot: `<button class="btn" id="mSaveFirst">${I('save')} ذخیره در کتابخانه</button><span class="spacer"></span>
        <button class="btn" data-close>انصراف</button><button class="btn primary" id="mNewOk">${I('check')} ساخت سند جدید</button>`
    });
    $('#mSaveFirst').onclick = () => { Store.saveToLibrary(); toast('ذخیره شد', 'ok'); };
    $('[data-close]', $('#modalFoot').parentElement).onclick = closeModal;
    $('#mNewOk').onclick = () => {
      Store.reset(templateId);
      UI.selected = null;
      closeModal();
      toast('سند جدید ساخته شد', 'ok');
    };
  }

  function openHelp() {
    openModal({
      title: 'راهنما و میان‌برها', icon: 'info', wide: true,
      body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:12.5px;line-height:2">
        <div>
          <h4 style="margin:0 0 6px;color:#0f766e">ویرایش</h4>
          <div>• کلیک روی متن در «ویرایش درجا» → تایپ مستقیم<br>
          • Enter یا کلیک بیرون → ثبت تغییر<br>
          • Esc → لغو تغییر جاری<br>
          • پنل ساختار (چپ) → کشیدن بخش‌ها برای جابه‌جایی<br>
          • دکمه ✎ هر بخش → ویرایش کامل بلوک‌ها</div>
          <h4 style="margin:14px 0 6px;color:#0f766e">میان‌بر صفحه‌کلید</h4>
          <div>Ctrl+S ذخیره • Ctrl+Z واگرد • Ctrl+Y ازنو<br>
          Ctrl+P چاپ • Ctrl+Shift+P پیش‌نمایش<br>
          Ctrl+M افزودن بخش • Ctrl+= / Ctrl+- زوم</div>
        </div>
        <div>
          <h4 style="margin:0 0 6px;color:#0f766e">خروجی‌ها</h4>
          <div>• <b>Word</b>: فایل docx قابل ویرایش در آفیس<br>
          • <b>PDF</b>: از طریق چاپ مرورگر (برداری و باکیفیت)<br>
          • <b>PDF تصویری</b>: عکس‌برداری از صفحات (برای اشتراک سریع)<br>
          • <b>HTML</b>: نسخه وب مستقل<br>
          • <b>JSON</b>: پشتیبان کامل برای بازیابی بعدی</div>
          <h4 style="margin:14px 0 6px;color:#0f766e">نکته ذخیره‌سازی</h4>
          <div>سند شما به‌طور خودکار در همین مرورگر ذخیره می‌شود و با بازگشت دوباره بازیابی خواهد شد. برای انتقال به دستگاه دیگر از فایل JSON استفاده کنید.</div>
        </div>
      </div>`,
      foot: `<span class="hint">${esc((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.title) || 'صلح‌نامه‌نویس حرفه‌ای')} — نسخه ۱٫۰</span><span class="spacer"></span><button class="btn primary" data-close>فهمیدم</button>`
    });
    $('[data-close]', $('#modalFoot').parentElement).onclick = closeModal;
  }

  /* ---------- درباره نرم‌افزار ---------- */
  function openAbout() {
    openModal({
      title: 'درباره نرم‌افزار', icon: 'info', slim: true,
      body: `<div style="text-align:center;padding:6px 0 2px">
        <div class="about-mark">${esc((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.mark) || 'ص')}</div>
        <div style="font-weight:800;font-size:15px;color:#0f2742;margin-top:8px">${esc((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.title) || 'صلح‌نامه‌نویس حرفه‌ای')}</div>
        <div style="font-size:12px;color:#64748b;margin-top:3px">${esc((window.APP_CONFIG && window.APP_CONFIG.brand && window.APP_CONFIG.brand.subtitle) || 'استودیوی تنظیم و ویرایش قرارداد صلح')} — نسخه ۱٫۰</div>
      </div>
      <div class="about-box">
        <div style="font-weight:700;color:#0f766e;margin-bottom:6px">هلدینگ تتیسا</div>
        <div style="line-height:1.9">تمام حقوق ساخت و طراحی برای هلدینگ تتیسا محفوظ می‌باشد.</div>
        <div style="line-height:1.9;margin-top:6px;color:#64748b">این نرم‌افزار به‌صورت اختصاصی طراحی و توسعه یافته است. هرگونه تکثیر، توزیع یا فروش آن بدون اجازه کتبی هلدینگ تتیسا ممنوع می‌باشد.</div>
      </div>
      <div style="font-size:11.5px;color:#94a3b8;text-align:center;margin-top:10px">© ${FA.toFa(1404)} — نسخه ۱٫۰</div>`,
      foot: `<span class="hint">محصول اختصاصی هلدینگ تتیسا</span><span class="spacer"></span><button class="btn primary" data-close>بستن</button>`
    });
    $('[data-close]', $('#modalFoot').parentElement).onclick = closeModal;
  }

  function openPreview() {
    document.body.classList.toggle('preview-clean');
    const on = document.body.classList.contains('preview-clean');
    toast(on ? 'پیش‌نمایش تمیز فعال شد (خطوط ویرایش مخفی)' : 'حالت ویرایش فعال شد', 'ok', 1800);
  }

  /* ============================================================
     پنل‌ها چپ/راست
     ============================================================ */
  function ensureOverlay() {
    let o = document.getElementById('panelOverlay');
    if (!o) {
      o = document.createElement('div');
      o.id = 'panelOverlay';
      o.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.42);z-index:19;display:none';
      o.onclick = () => { toggleLeft(false); toggleRight(false); };
      document.body.appendChild(o);
    }
    return o;
  }
  function syncOverlay() {
    if (window.innerWidth > 900) { const o = document.getElementById('panelOverlay'); if (o) o.style.display = 'none'; return; }
    const anyOpen = !$('#sideLeft').classList.contains('hidden') || !$('#sideRight').classList.contains('hidden');
    ensureOverlay().style.display = anyOpen ? 'block' : 'none';
  }

  function openRight() { UI.ui.rightOpen = true; saveUI(); $('#sideRight').classList.remove('hidden'); syncOverlay(); }
  function toggleRight(force) {
    const el = $('#sideRight');
    const show = force == null ? el.classList.contains('hidden') : force;
    el.classList.toggle('hidden', !show);
    UI.ui.rightOpen = show; saveUI();
    syncOverlay();
    if (UI.fit) setTimeout(fitZoom, 220);
  }
  function openLeft() { UI.ui.leftOpen = true; saveUI(); $('#sideLeft').classList.remove('hidden'); syncOverlay(); }
  function toggleLeft(force) {
    const el = $('#sideLeft');
    const show = force == null ? el.classList.contains('hidden') : force;
    el.classList.toggle('hidden', !show);
    UI.ui.leftOpen = show; saveUI();
    syncOverlay();
    if (UI.fit) setTimeout(fitZoom, 220);
  }

  /* ============================================================
     میان‌برها
     ============================================================ */
  function onKey(e) {
    const inField = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 's') { e.preventDefault(); Store.persist(true); toast('ذخیره شد', 'ok', 1400); return; }
    if (ctrl && e.key.toLowerCase() === 'z' && !e.shiftKey) { if (!inField) { e.preventDefault(); if (!Store.undo()) toast('واگرد ممکن نیست', 'warn', 1300); } return; }
    if ((ctrl && e.key.toLowerCase() === 'y') || (ctrl && e.shiftKey && e.key.toLowerCase() === 'z')) { if (!inField) { e.preventDefault(); Store.redo(); } return; }
    if (ctrl && e.key.toLowerCase() === 'p') { e.preventDefault(); if (e.shiftKey) openPreview(); else doPDFPrint(); return; }
    if (ctrl && e.key.toLowerCase() === 'm') { e.preventDefault(); openAddSection(); return; }
    if (ctrl && (e.key === '=' || e.key === '+')) { e.preventDefault(); setZoom(UI.zoom + 0.1); return; }
    if (ctrl && e.key === '-') { e.preventDefault(); setZoom(UI.zoom - 0.1); return; }
    if (ctrl && e.key === '0') { e.preventDefault(); UI.fit = true; fitZoom(); return; }
    if (e.key === 'Escape') { closeMenu(); if ($('#modalBack').classList.contains('open')) closeModal(); }
  }

  /* ============================================================
     راه‌اندازی
     ============================================================ */
  function init() {
    UI.ui = Store.loadUI();
    UI.zoom = UI.ui.zoom || 1;
    UI.fit = UI.ui.autoFit !== false;
    UI.editMode = UI.ui.editMode !== false;

    Store.init();
    buildShell(document.getElementById('app'));
    buildRibbon();
    wire();
    syncTabs();
    renderCanvas();
    renderOutline();
    renderPanel();
    UI.selected = null;

    const narrow = window.innerWidth < 900;
    if (narrow) {
      $('#sideLeft').classList.add('hidden');
      $('#sideRight').classList.add('hidden');
    } else {
      if (!UI.ui.leftOpen) $('#sideLeft').classList.add('hidden');
      if (!UI.ui.rightOpen) $('#sideRight').classList.add('hidden');
    }
    $('#ribbon').setAttribute('data-collapsed', UI.ui.ribbonCollapsed ? '1' : '0');
    $('#editToggle').innerHTML = I('pen') + ' ویرایش درجا' + (UI.editMode ? ' ✓' : '');
    $('#editToggle').className = 'btn xs ' + (UI.editMode ? 'accent' : 'ghost');
    document.body.classList.toggle('preview-clean', !UI.editMode);

    updateState('saved');
    setTimeout(() => {
      if (UI.fit) fitZoom();
      const sp = $('#splash');
      if (sp) { sp.classList.add('out'); setTimeout(() => sp.remove(), 400); }
      toast('خوش آمدید! سند شما آماده ویرایش است', 'ok', 3000);
    }, 500);
  }

  window.App = {
    init, toast, menu, openModal, closeModal, renderCanvas, selectSection, fitZoom, setZoom, UI,
    doWord, doPDFPrint, doPDFImage, doHTML, doTXT, doJSON, smartAmountToWords, smartToday, smartClean,
    openAddSection, openSectionEditor: (id) => openSectionEditor(id), openGallery, openLibrary, openHelp,
    toggleLeft, toggleRight, setEditMode, renderOutline, renderPanel,
    openFontTab, openThemeTab, openSizeTab, openHeadTab, openAbout,
    openLegalLibrary, citeLegalItem, openLegalByCite
  };
  window.UI = UI;
})();
